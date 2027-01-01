/**
 * Central Deck AI Vault & Multi-User Google Account client
 * (Cloudflare Worker + Android Signature-Shared Vault).
 * Zero API keys are ever bundled into source code, APKs, or Web OTA archives.
 */
export const DECK_VAULT_URL = "https://deck-ai-vault.turantoprakbilge.workers.dev";
const LOCAL_BUNDLE_KEY = "deck_ai_shared_bundle_v1";
const HEALTH_CACHE_KEY = "deck_ai_vault_health_v1";
const PENDING_GOOGLE_KEY = "deck_ai_pending_google_v1";
const HEALTH_CACHE_MS = 2 * 60 * 1000;
const PENDING_GOOGLE_TTL_MS = 10 * 60 * 1000;
const GOOGLE_POLL_TIMEOUT_MS = 300_000;
const TAILNET_PROXY_RE = /\.ts\.net(:\d+)?(\/|$)/i;
const SESSION_ID_RE = /^[0-9a-f]{48}$/i;

export const VAULT_CHANGED_EVENT = "deck-ai-vault-changed";
export const OAUTH_DEEPLINK_EVENT = "deck-oauth-deeplink";

export interface DeckUserInfo {
  sub: string;
  email: string;
  name: string;
  picture: string;
  isOwner: boolean;
}

export interface DeckSharedBundle {
  geminiApiKey: string;
  aiProxyUrl: string;
  aiProxyToken: string;
  vaultToken: string;
  accountToken: string;
  role: "owner" | "user" | "";
  isOwner: boolean;
  keyVersion: number;
  updatedAtMs: number;
  sourceApp: string;
  email: string;
  name: string;
  picture: string;
  googleSub: string;
  user: DeckUserInfo | null;
  driveBackupReady: boolean;
}

export interface DeckVaultStatus {
  unlocked: boolean;
  signedIn: boolean;
  isOwner: boolean;
  role: "owner" | "user" | "";
  email: string;
  name: string;
  picture: string;
  googleSub: string;
  user: DeckUserInfo | null;
  driveBackupReady: boolean;
  hasVaultToken: boolean;
  hasAccountToken: boolean;
  keyVersion: number;
  updatedAtMs: number;
  sourceApp: string;
  isAndroidShared: boolean;
}

export interface DeckVaultHealth {
  ok: boolean;
  service: string;
  keyVersion: number;
  hasGeminiKey: boolean;
  hasAiProxy: boolean;
  methods: { passcode: boolean; google: boolean };
  updatedAt: string | null;
}

interface NativeDeckVault {
  getSharedBundle?: () => string;
  setSharedBundle?: (json: string) => boolean;
  pushToPeers?: (json: string) => number;
  clearSharedBundle?: () => boolean;
  syncFromPeers?: () => string;
}

interface PendingGoogleState {
  sessionId: string;
  appSlug: string;
  startedAt: number;
}

let activeGooglePoll = false;
let lastResumeSyncMs = 0;
let lifecycleBound = false;
let registeredAppSlug = "deutschdeck";
let lastAppliedFingerprint = "";
let __deckCachedBundleRaw: string | null = null;
let __deckCachedBundleAt = 0;
const __DECK_CACHE_TTL_MS = 3000;
function __invalidateDeckCache(): void { __deckCachedBundleRaw = null; __deckCachedBundleAt = 0; }
if (typeof window !== 'undefined') {
  window.addEventListener('deck-peer-vault-synced', __invalidateDeckCache);
}

let registeredOnApplied: ((b: DeckSharedBundle) => void) | null = null;
let pendingResumePromise: Promise<DeckSharedBundle | null> | null = null;

export function isTailnetProxyUrl(url?: string | null): boolean {
  return TAILNET_PROXY_RE.test(String(url || "").trim());
}

function getNativeVault(): NativeDeckVault | null {
  if (typeof window === "undefined") return null;
  return (window as unknown as { DeckSecureVault?: NativeDeckVault }).DeckSecureVault || null;
}

function hasAndroidSharedVault(): boolean {
  return typeof getNativeVault()?.getSharedBundle === "function";
}

function dispatchVaultChanged(bundle: DeckSharedBundle | null): void {
  if (typeof window === "undefined") return;
  try {
    window.dispatchEvent(new CustomEvent(VAULT_CHANGED_EVENT, { detail: bundle }));
  } catch {}
}

function bundleHasIdentityOrSecret(b: DeckSharedBundle | null): boolean {
  return Boolean(b && (b.geminiApiKey || b.vaultToken || b.accountToken));
}

function bundleFingerprint(b: DeckSharedBundle | null): string {
  if (!b) return "";
  return [
    b.keyVersion || 0,
    b.updatedAtMs || 0,
    b.aiProxyUrl || "",
    b.geminiApiKey ? b.geminiApiKey.slice(-6) : "",
    b.accountToken ? b.accountToken.slice(-6) : "",
    b.googleSub || "",
    b.role || "",
    b.driveBackupReady ? "1" : "0",
  ].join("|");
}

function normalizeBundle(o: Partial<DeckSharedBundle> | null | undefined, appSlug = ""): DeckSharedBundle | null {
  if (!o || typeof o !== "object") return null;
  const geminiApiKey = String(o.geminiApiKey || "").trim();
  const aiProxyToken = String(o.aiProxyToken || "").trim();
  let aiProxyUrl = String(o.aiProxyUrl || "").trim();
  const vaultToken = String(o.vaultToken || "").trim();
  const accountToken = String(o.accountToken || "").trim();
  if (!geminiApiKey && !vaultToken && !accountToken) return null;
  if (aiProxyUrl && isTailnetProxyUrl(aiProxyUrl) && !aiProxyToken) {
    aiProxyUrl = "";
  }

  const rawUser = o.user && typeof o.user === "object" ? o.user : null;
  const email = String(o.email || rawUser?.email || "").trim();
  const name = String(o.name || rawUser?.name || "").trim();
  const picture = String(o.picture || rawUser?.picture || "").trim();
  const googleSub = String(o.googleSub || rawUser?.sub || "").trim();

  const rawRole = String(o.role || "").trim().toLowerCase();
  const explicitOwner = typeof o.isOwner === "boolean"
    ? o.isOwner
    : typeof rawUser?.isOwner === "boolean"
      ? rawUser.isOwner
      : null;

  let isOwner = false;
  let role: "owner" | "user" | "" = "";
  if (rawRole === "owner" || explicitOwner === true) {
    isOwner = true;
    role = "owner";
  } else if (rawRole === "user" || explicitOwner === false) {
    isOwner = false;
    role = "user";
  } else if (vaultToken || geminiApiKey) {
    // Legacy passcode/owner vault bundle without explicit role fields
    isOwner = true;
    role = "owner";
  } else if (accountToken) {
    isOwner = false;
    role = "user";
  }

  const user: DeckUserInfo | null = (googleSub || email || name || picture)
    ? { sub: googleSub, email, name, picture, isOwner }
    : null;

  const keyVersionRaw = Number(o.keyVersion);
  const keyVersion = Number.isFinite(keyVersionRaw) && keyVersionRaw > 0
    ? keyVersionRaw
    : (isOwner && (geminiApiKey || vaultToken) ? 1 : 0);

  return {
    geminiApiKey,
    aiProxyUrl,
    aiProxyToken,
    vaultToken,
    accountToken,
    role,
    isOwner,
    keyVersion,
    updatedAtMs: Number(o.updatedAtMs || Date.now()),
    sourceApp: String(o.sourceApp || appSlug || ""),
    email,
    name,
    picture,
    googleSub,
    user,
    driveBackupReady: Boolean(o.driveBackupReady),
  };
}

function parseBundle(raw?: string | null): DeckSharedBundle | null {
  if (!raw || typeof raw !== "string") return null;
  try {
    return normalizeBundle(JSON.parse(raw) as Partial<DeckSharedBundle>);
  } catch {
    return null;
  }
}

export function getSharedVaultBundle(): DeckSharedBundle | null {
  if (hasAndroidSharedVault()) {
    try {
      const now = Date.now();
      if (__deckCachedBundleRaw === null || now - __deckCachedBundleAt > __DECK_CACHE_TTL_MS) {
        __deckCachedBundleRaw = String(getNativeVault()!.getSharedBundle!() || '');
        __deckCachedBundleAt = now;
      }
      const parsed = parseBundle(__deckCachedBundleRaw);
      if (parsed) return parsed;
    } catch {}
  }
  try {
    return parseBundle(localStorage.getItem(LOCAL_BUNDLE_KEY));
  } catch {
    return null;
  }
}

export function saveSharedVaultBundle(bundle: Partial<DeckSharedBundle>, appSlug = ""): DeckSharedBundle {
  const normalized = normalizeBundle(bundle, appSlug);
  if (!normalized) {
    throw new Error("Geçersiz oturum paketi.");
  }
  const raw = JSON.stringify(normalized);
  if (hasAndroidSharedVault()) {
    try { getNativeVault()!.setSharedBundle!(raw); } catch {}
  }
  try {
    if (hasAndroidSharedVault()) {
      localStorage.setItem(LOCAL_BUNDLE_KEY, JSON.stringify({
        keyVersion: normalized.keyVersion,
        updatedAtMs: normalized.updatedAtMs,
        sourceApp: normalized.sourceApp,
        email: normalized.email,
        name: normalized.name,
        picture: normalized.picture,
        googleSub: normalized.googleSub,
        role: normalized.role,
        isOwner: normalized.isOwner,
        user: normalized.user,
        driveBackupReady: normalized.driveBackupReady,
      }));
    } else {
      localStorage.setItem(LOCAL_BUNDLE_KEY, raw);
    }
  } catch {}
  __invalidateDeckCache();
  lastAppliedFingerprint = bundleFingerprint(normalized);
  dispatchVaultChanged(normalized);
  return normalized;
}

function savePendingGoogle(sessionId: string, appSlug: string): void {
  try {
    localStorage.setItem(PENDING_GOOGLE_KEY, JSON.stringify({
      sessionId,
      appSlug,
      startedAt: Date.now(),
    }));
  } catch {}
}

function readPendingGoogle(): PendingGoogleState | null {
  try {
    const raw = localStorage.getItem(PENDING_GOOGLE_KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as Partial<PendingGoogleState>;
    if (!o?.sessionId || !SESSION_ID_RE.test(String(o.sessionId))) return null;
    if (!o?.startedAt || Date.now() - Number(o.startedAt) > PENDING_GOOGLE_TTL_MS) {
      localStorage.removeItem(PENDING_GOOGLE_KEY);
      return null;
    }
    return {
      sessionId: String(o.sessionId),
      appSlug: String(o.appSlug || "deutschdeck"),
      startedAt: Number(o.startedAt),
    };
  } catch {
    return null;
  }
}

function clearPendingGoogle(): void {
  try { localStorage.removeItem(PENDING_GOOGLE_KEY); } catch {}
}

export function clearSharedVaultBundle(): void {
  clearPendingGoogle();
  if (hasAndroidSharedVault()) {
    try { getNativeVault()!.clearSharedBundle!(); } catch {}
  }
  try { localStorage.removeItem(LOCAL_BUNDLE_KEY); } catch {}
  __invalidateDeckCache();
  lastAppliedFingerprint = "";
  dispatchVaultChanged(null);
}

export function getSharedGeminiKey(): string {
  return getSharedVaultBundle()?.geminiApiKey || "";
}

export function getSharedAccountToken(): string {
  return getSharedVaultBundle()?.accountToken || "";
}

export function getSharedGatewayConfig(): { aiProxyUrl: string; aiProxyToken: string } {
  const b = getSharedVaultBundle();
  return { aiProxyUrl: b?.aiProxyUrl || "", aiProxyToken: b?.aiProxyToken || "" };
}

export function getDeckVaultStatus(): DeckVaultStatus {
  const b = getSharedVaultBundle();
  const isOwner = Boolean(b?.isOwner);
  const role: "owner" | "user" | "" = b?.role || (isOwner ? "owner" : b?.accountToken ? "user" : "");
  return {
    unlocked: Boolean(b?.geminiApiKey),
    signedIn: Boolean(b?.accountToken || b?.vaultToken),
    isOwner,
    role,
    email: b?.email || "",
    name: b?.name || "",
    picture: b?.picture || "",
    googleSub: b?.googleSub || "",
    user: b?.user || null,
    driveBackupReady: Boolean(b?.driveBackupReady),
    hasVaultToken: Boolean(b?.vaultToken),
    hasAccountToken: Boolean(b?.accountToken),
    keyVersion: b?.keyVersion || 0,
    updatedAtMs: b?.updatedAtMs || 0,
    sourceApp: b?.sourceApp || "",
    isAndroidShared: hasAndroidSharedVault(),
  };
}

export async function fetchVaultHealth(force = false): Promise<DeckVaultHealth> {
  if (!force) {
    try {
      const cached = JSON.parse(localStorage.getItem(HEALTH_CACHE_KEY) || "null") as { ts?: number; data?: DeckVaultHealth } | null;
      if (cached?.ts && Date.now() - cached.ts < HEALTH_CACHE_MS && cached?.data) {
        return cached.data;
      }
    } catch {}
  }
  const resp = await fetch(`${DECK_VAULT_URL}/health`, { cache: "no-store" });
  if (!resp.ok) throw new Error(`Vault HTTP ${resp.status}`);
  const data = (await resp.json()) as DeckVaultHealth;
  try { localStorage.setItem(HEALTH_CACHE_KEY, JSON.stringify({ ts: Date.now(), data })); } catch {}
  return data;
}

export async function unlockDeckAiWithPasscode(passcode: string, appSlug = "deutschdeck"): Promise<DeckSharedBundle> {
  const clean = String(passcode || "").trim();
  if (!clean) throw new Error("Şifre boş olamaz.");
  const resp = await fetch(`${DECK_VAULT_URL}/v1/unlock/passcode`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ passcode: clean, app: appSlug }),
  });
  const data = (await resp.json().catch(() => ({}))) as Partial<DeckSharedBundle> & { ok?: boolean; error?: string };
  if (!resp.ok || !data?.ok) {
    throw new Error(data?.error || `Kilit açılamadı (HTTP ${resp.status})`);
  }
  return saveSharedVaultBundle({
    ...data,
    role: data.role || "owner",
    isOwner: data.isOwner ?? true,
    updatedAtMs: Date.now(),
    sourceApp: appSlug,
  }, appSlug);
}

export function openExternalAuthUrl(url: string): boolean {
  try {
    if ((window as unknown as { DeckUpdateBridge?: { openExternalUrl?: (u: string) => boolean } }).DeckUpdateBridge?.openExternalUrl?.(url)) {
      return true;
    }
  } catch {}
  try {
    const win = window.open(url, "_blank", "noopener,noreferrer");
    if (win) return true;
  } catch {}
  return false;
}

async function pollGoogleSessionOnce(
  sessionId: string,
  appSlug = "deutschdeck",
): Promise<{ state: "pending" | "verified"; bundle: DeckSharedBundle | null }> {
  const pollRes = await fetch(`${DECK_VAULT_URL}/v1/auth/google/poll?sessionId=${encodeURIComponent(sessionId)}`, {
    cache: "no-store",
  });
  const pollData = (await pollRes.json().catch(() => ({}))) as Partial<DeckSharedBundle> & { ok?: boolean; status?: string; error?: string };
  if (pollRes.status === 200 && pollData?.status === "pending") {
    return { state: "pending", bundle: null };
  }
  if (pollRes.status === 200 && pollData?.status === "verified" && pollData?.ok) {
    clearPendingGoogle();
    const saved = saveSharedVaultBundle({
      ...pollData,
      role: pollData.role || (pollData.isOwner || pollData.vaultToken || pollData.geminiApiKey ? "owner" : "user"),
      isOwner: typeof pollData.isOwner === "boolean"
        ? pollData.isOwner
        : Boolean(pollData.role === "owner" || pollData.vaultToken || pollData.geminiApiKey),
      updatedAtMs: Date.now(),
      sourceApp: appSlug,
    }, appSlug);
    return { state: "verified", bundle: saved };
  }
  clearPendingGoogle();
  throw new Error(pollData?.error || "Google doğrulaması tamamlanamadı.");
}

function waitForPollWake(delayMs = 1500): Promise<void> {
  return new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      if (typeof window !== "undefined") {
        window.removeEventListener("focus", finish);
        window.removeEventListener(OAUTH_DEEPLINK_EVENT, finish);
      }
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVis);
      }
      resolve();
    };
    const onVis = () => {
      if (typeof document !== "undefined" && !document.hidden) finish();
    };
    const timer = setTimeout(finish, delayMs);
    if (typeof window !== "undefined") {
      window.addEventListener("focus", finish, { once: true });
      window.addEventListener(OAUTH_DEEPLINK_EVENT, finish, { once: true });
    }
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVis);
    }
  });
}

export async function resumePendingGoogleAuth(
  appSlug = registeredAppSlug,
  overrideSessionId = "",
): Promise<DeckSharedBundle | null> {
  if (pendingResumePromise) return pendingResumePromise;
  const override = String(overrideSessionId || "").trim();
  const pending = readPendingGoogle();
  const sessionId = SESSION_ID_RE.test(override) ? override : (pending?.sessionId || "");
  if (!sessionId) return null;

  pendingResumePromise = (async () => {
    try {
      const res = await pollGoogleSessionOnce(sessionId, appSlug || pending?.appSlug || "deutschdeck");
      return res.state === "verified" ? res.bundle : null;
    } catch {
      return null;
    } finally {
      pendingResumePromise = null;
    }
  })();
  return pendingResumePromise;
}

export async function unlockDeckAiWithGoogle(
  appSlug = "deutschdeck",
  opts: { onStatus?: (msg: string) => void } = {},
): Promise<DeckSharedBundle> {
  opts.onStatus?.("Google giriş oturumu başlatılıyor…");
  const startRes = await fetch(`${DECK_VAULT_URL}/v1/auth/google/start`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ app: appSlug, mode: "user" }),
  });
  const startData = (await startRes.json().catch(() => ({}))) as { ok?: boolean; sessionId?: string; authUrl?: string; error?: string };
  if (!startRes.ok || !startData?.ok || !startData?.authUrl || !startData?.sessionId) {
    throw new Error(startData?.error || `Google girişi başlatılamadı (HTTP ${startRes.status})`);
  }

  savePendingGoogle(startData.sessionId, appSlug);
  openExternalAuthUrl(startData.authUrl);
  opts.onStatus?.("Tarayıcıda Google hesabını seç ve onayla…");

  activeGooglePoll = true;
  const deadline = Date.now() + GOOGLE_POLL_TIMEOUT_MS;
  try {
    while (Date.now() < deadline) {
      await waitForPollWake(1500);
      let res: { state: "pending" | "verified"; bundle: DeckSharedBundle | null };
      try {
        res = await pollGoogleSessionOnce(startData.sessionId, appSlug);
      } catch (e) {
        if (!readPendingGoogle()) throw e;
        continue;
      }
      if (res.state === "verified" && res.bundle) {
        return res.bundle;
      }
    }
    throw new Error("Google giriş süresi doldu (5 dk). Tekrar dene.");
  } finally {
    activeGooglePoll = false;
  }
}

export async function syncDeckAiVaultNow(appSlug = "deutschdeck"): Promise<DeckSharedBundle | null> {
  let local: DeckSharedBundle | null = null;
  if (hasAndroidSharedVault()) {
    try { local = parseBundle(getNativeVault()!.syncFromPeers!()); } catch {}
  }
  if (!local) local = getSharedVaultBundle();
  if (!local?.vaultToken) return local;
  const resp = await fetch(`${DECK_VAULT_URL}/v1/sync`, {
    method: "GET",
    headers: { Authorization: `Bearer ${local.vaultToken}` },
    cache: "no-store",
  });
  if (resp.status === 401) throw new Error("Kasa oturumu iptal edilmiş. Lütfen tekrar giriş yap.");
  const data = (await resp.json().catch(() => ({}))) as Partial<DeckSharedBundle> & { ok?: boolean; error?: string };
  if (!resp.ok || !data?.ok) throw new Error(data?.error || `Senkronizasyon hatası (HTTP ${resp.status})`);
  return saveSharedVaultBundle({
    ...local,
    geminiApiKey: data.geminiApiKey,
    aiProxyUrl: String(data.aiProxyUrl || "").trim(),
    aiProxyToken: String(data.aiProxyToken || "").trim(),
    keyVersion: data.keyVersion,
    updatedAtMs: Date.now(),
    sourceApp: appSlug,
  }, appSlug);
}

function registerGlobalOAuthCallback(): void {
  if (typeof window === "undefined") return;
  (window as unknown as { __deckOAuthCallback?: (sid: string) => void }).__deckOAuthCallback = (sid: string) => {
    const clean = String(sid || "").trim();
    if (!SESSION_ID_RE.test(clean)) return;
    try {
      window.dispatchEvent(new CustomEvent(OAUTH_DEEPLINK_EVENT, { detail: { sessionId: clean } }));
    } catch {}
    if (!activeGooglePoll) {
      resumePendingGoogleAuth(registeredAppSlug, clean).then((bundle) => {
        if (bundleHasIdentityOrSecret(bundle) && registeredOnApplied) {
          registeredOnApplied(bundle!);
        }
      }).catch(() => {});
    }
  };
}

registerGlobalOAuthCallback();

async function runSyncPass(
  appSlug: string,
  onApplied?: (b: DeckSharedBundle) => void,
  forceHealth = false,
): Promise<DeckSharedBundle | null> {
  try {
    const resumed = await resumePendingGoogleAuth(appSlug);
    if (bundleHasIdentityOrSecret(resumed)) {
      onApplied?.(resumed!);
      return resumed;
    }

    let applied: DeckSharedBundle | null = null;
    if (hasAndroidSharedVault()) {
      try {
        applied = parseBundle(getNativeVault()!.syncFromPeers!());
      } catch {}
    } else {
      applied = getSharedVaultBundle();
    }

    const fp = bundleFingerprint(applied);
    if (bundleHasIdentityOrSecret(applied) && fp && fp !== lastAppliedFingerprint) {
      lastAppliedFingerprint = fp;
      dispatchVaultChanged(applied);
      onApplied?.(applied!);
    } else if (bundleHasIdentityOrSecret(applied) && !lastAppliedFingerprint) {
      lastAppliedFingerprint = fp;
      onApplied?.(applied!);
    }

    if (applied?.vaultToken) {
      const health = await fetchVaultHealth(forceHealth).catch(() => null);
      const needsCloudSync = Boolean(
        health?.keyVersion && (
          Number(health.keyVersion) > Number(applied.keyVersion || 0) ||
          (applied.aiProxyUrl && isTailnetProxyUrl(applied.aiProxyUrl) && !health.hasAiProxy)
        ),
      );
      if (needsCloudSync) {
        const synced = await syncDeckAiVaultNow(appSlug).catch(() => null);
        if (bundleHasIdentityOrSecret(synced)) {
          onApplied?.(synced!);
          return synced;
        }
      }
    }
    return applied;
  } catch {
    return null;
  }
}

export async function bootstrapDeckAiVault(
  appSlug = "deutschdeck",
  opts: { onApplied?: (b: DeckSharedBundle) => void } = {},
): Promise<DeckSharedBundle | null> {
  registeredAppSlug = appSlug || registeredAppSlug;
  registeredOnApplied = opts.onApplied || registeredOnApplied;
  registerGlobalOAuthCallback();

  if (typeof window !== "undefined" && !lifecycleBound) {
    lifecycleBound = true;
    const onResume = () => {
      const now = Date.now();
      if (now - lastResumeSyncMs < 2000) return;
      lastResumeSyncMs = now;
      runSyncPass(registeredAppSlug, registeredOnApplied || undefined, false).catch(() => {});
    };
    window.addEventListener("focus", onResume);
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) onResume();
    });
    window.addEventListener(OAUTH_DEEPLINK_EVENT, (ev: Event) => {
      if (!activeGooglePoll) {
        const sid = (ev as CustomEvent<{ sessionId?: string }>)?.detail?.sessionId || "";
        resumePendingGoogleAuth(registeredAppSlug, sid).then((b) => {
          if (bundleHasIdentityOrSecret(b)) registeredOnApplied?.(b!);
        }).catch(() => {});
      }
    });
    window.addEventListener(VAULT_CHANGED_EVENT, (ev: Event) => {
      const b = (ev as CustomEvent<DeckSharedBundle | null>)?.detail;
      if (bundleHasIdentityOrSecret(b) && registeredOnApplied) {
        registeredOnApplied(b!);
      }
    });
    try {
      const cap = (window as unknown as {
        Capacitor?: {
          isNativePlatform?: () => boolean;
          Plugins?: { App?: { addListener?: (ev: string, cb: (st: { isActive?: boolean }) => void) => void } };
        };
      }).Capacitor;
      if (cap?.isNativePlatform?.() && cap?.Plugins?.App?.addListener) {
        cap.Plugins.App.addListener("appStateChange", (st) => {
          if (st?.isActive) onResume();
        });
      }
    } catch {}
  }

  return runSyncPass(appSlug, opts.onApplied, false);
}

export async function testGeminiKeyLive(apiKey?: string): Promise<{ ok: boolean; latencyMs: number; error: string }> {
  const key = String(apiKey || getSharedGeminiKey() || "").trim();
  if (!key) return { ok: false, latencyMs: 0, error: "Gemini API anahtarı bulunamadı." };
  const t0 = Date.now();
  try {
    const resp = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=1", {
      method: "GET",
      headers: { "x-goog-api-key": key },
    });
    const latencyMs = Date.now() - t0;
    if (!resp.ok) {
      const txt = await resp.text().catch(() => "");
      return { ok: false, latencyMs, error: `HTTP ${resp.status}: ${txt.slice(0, 120)}` };
    }
    return { ok: true, latencyMs, error: "" };
  } catch (e: unknown) {
    return { ok: false, latencyMs: Date.now() - t0, error: (e as Error)?.message || "Bağlantı hatası" };
  }
}
