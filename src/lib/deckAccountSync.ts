/**
 * Multi-user isolated Google Account cloud sync client for Deck Series apps.
 * Backed by deck-ai-vault Worker KV + owner's central Google Drive (DeckApps Cloud Storage).
 *
 * Security guarantees:
 * - Never uploads API keys, passwords, passcodes, vault tokens, account tokens, or bearer secrets.
 * - Keys local sync metadata by googleSub so switching Google accounts never clobbers another user's backup.
 */
import {
  DECK_VAULT_URL,
  VAULT_CHANGED_EVENT,
  getSharedAccountToken,
  getSharedVaultBundle,
  openExternalAuthUrl,
} from "./deckAiVault.ts";

export const SYNC_STATUS_EVENT = "deck-account-sync-status";

const META_PREFIX = "deck_account_sync_meta_v1";
const ACTIVE_SUB_PREFIX = "deck_account_sync_active_sub_v1";
const AUTO_SYNC_DEBOUNCE_MS = 20_000;
const FOCUS_PULL_THROTTLE_MS = 60_000;
const APPLY_SUPPRESS_MS = 1_500;

const EXACT_SENSITIVE_KEYS = new Set([
  "geminiapikey",
  "mistralapikey",
  "qwenapikey",
  "dashscopeapikey",
  "openrouterapikey",
  "fishapikey",
  "elevenlabsapikey",
  "openaiapikey",
  "simliapikey",
  "anamapikey",
  "liveavatarapikey",
  "aiproxytoken",
  "vaulttoken",
  "accounttoken",
  "accesstoken",
  "refreshtoken",
  "idtoken",
  "authtoken",
  "bearertoken",
  "authorization",
  "apikey",
  "api_key",
  "password",
  "passcode",
  "secret",
  "clientsecret",
  "client_secret",
  "_gkey",
  "_gwtok",
  "deutschdeck_gemini_key",
  "deutschdeck_anam_key",
  "deutschdeck_liveavatar_key",
  "deutschdeck_simli_key",
  "dd_gemini_api_key",
  "dd_ai_proxy_token",
  "vd_gemini_api_key",
  "vd_ai_proxy_token",
  "deck_ai_shared_bundle_v1",
  "deck_ai_pending_google_v1",
]);

const SENSITIVE_KEY_PATTERNS: RegExp[] = [
  /api[_-]?key$/i,
  /(gemini|mistral|qwen|dashscope|openrouter|anam|liveavatar|simli|fish|elevenlabs|openai|proxy|auth|vault|account|access|refresh|bearer|session|secret|private|client)[_-]?(api)?[_-]?key$/i,
  /(vault|account|proxy|auth|access|refresh|id|bearer|session|csrf)[_-]?token$/i,
  /(password|passcode|client_?secret|api_?secret|secret_?key|authorization)$/i,
  /^deck_ai_/i,
];

export function isSensitiveSyncKey(key: string): boolean {
  const clean = String(key || "").trim();
  if (!clean) return false;
  const lower = clean.toLowerCase();
  if (EXACT_SENSITIVE_KEYS.has(lower)) return true;
  return SENSITIVE_KEY_PATTERNS.some((re) => re.test(clean));
}

function sanitizeInternal(value: unknown, depth: number): unknown {
  if (depth > 24) return null;
  if (value === null || value === undefined) return value;
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sanitizeInternal(item, depth + 1));
  }
  if (typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (isSensitiveSyncKey(k)) continue;
      if (typeof v === "string" && (k === "storage" || k.endsWith("-v1") || k.endsWith("-v2") || k.endsWith("_v1") || k.endsWith("_v2"))) {
        // Attempt to sanitize JSON strings stored under versioned storage keys
        const trimmed = v.trim();
        if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
          try {
            const parsed = JSON.parse(trimmed);
            out[k] = JSON.stringify(sanitizeInternal(parsed, depth + 1));
            continue;
          } catch {
            // keep non-JSON string as-is
          }
        }
      }
      out[k] = sanitizeInternal(v, depth + 1);
    }
    return out;
  }
  return undefined;
}

export function sanitizeSyncPayload<T = unknown>(value: T): T {
  return sanitizeInternal(value, 0) as T;
}

function hashString(input: string): string {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}

function getDeviceName(): string {
  if (typeof window === "undefined") return "Unknown";
  try {
    const cap = (window as unknown as { Capacitor?: { isNativePlatform?: () => boolean; getPlatform?: () => string } }).Capacitor;
    if (cap?.isNativePlatform?.()) {
      const p = String(cap.getPlatform?.() || "android");
      return p === "ios" ? "iOS App" : "Android App";
    }
  } catch {}
  const ua = typeof navigator !== "undefined" ? String(navigator.userAgent || "") : "";
  if (/Edg\//i.test(ua) && /Windows/i.test(ua)) return "Windows Desktop";
  if (/Android/i.test(ua)) return "Android Web";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS Web";
  if (/Windows/i.test(ua)) return "Windows Web";
  if (/Mac OS X|Macintosh/i.test(ua)) return "macOS Web";
  return "Web Browser";
}

export interface AccountSyncMeta {
  sub: string;
  revision: number;
  updatedAt: string | null;
  driveSyncedAt: string | null;
  driveFileId: string | null;
  driveError: string | null;
  byteSize: number;
  lastHash: string;
}

export type SyncStateKind = "signed_out" | "idle" | "pending" | "syncing" | "synced" | "conflict" | "error";

export interface AccountSyncState {
  appSlug: string;
  state: SyncStateKind;
  sub: string;
  revision: number;
  updatedAt: string | null;
  driveSyncedAt: string | null;
  driveFileId: string | null;
  driveError: string | null;
  byteSize: number;
  lastError: string;
  dirty: boolean;
}

export interface AccountStorageGetResponse {
  ok: boolean;
  app: string;
  exists: boolean;
  data: unknown;
  revision: number;
  updatedAt: string | null;
  byteSize: number;
  deviceName: string | null;
  driveFileId: string | null;
  driveSyncedAt: string | null;
  driveError: string | null;
}

export interface AccountStoragePutResponse {
  ok: boolean;
  conflict?: boolean;
  status: number;
  app: string;
  revision: number;
  updatedAt: string | null;
  byteSize: number;
  driveFileId: string | null;
  driveSyncedAt: string | null;
  driveError: string | null;
  error?: string;
}

export interface DriveAdminStatus {
  ok: boolean;
  connected?: boolean;
  email?: string;
  folderId?: string;
  folderName?: string;
  updatedAt?: string | null;
  error?: string;
  [k: string]: unknown;
}

interface SyncController {
  appSlug: string;
  collect: () => unknown;
  apply: (data: unknown) => void | Promise<void>;
  onStatus?: (state: AccountSyncState) => void;
  debounceTimer: ReturnType<typeof setTimeout> | null;
  inFlight: boolean;
  pendingFlush: boolean;
  suppressUntilMs: number;
  lastFocusPullMs: number;
  state: AccountSyncState;
}

const controllers = new Map<string, SyncController>();

function metaStorageKey(appSlug: string, sub: string): string {
  return `${META_PREFIX}:${appSlug}:${encodeURIComponent(sub)}`;
}

function activeSubKey(appSlug: string): string {
  return `${ACTIVE_SUB_PREFIX}:${appSlug}`;
}

function readMeta(appSlug: string, sub: string): AccountSyncMeta | null {
  if (typeof localStorage === "undefined" || !sub) return null;
  try {
    const raw = localStorage.getItem(metaStorageKey(appSlug, sub));
    if (!raw) return null;
    const o = JSON.parse(raw) as Partial<AccountSyncMeta>;
    if (!o || typeof o !== "object") return null;
    return {
      sub: String(o.sub || sub),
      revision: Number(o.revision || 0),
      updatedAt: o.updatedAt ? String(o.updatedAt) : null,
      driveSyncedAt: o.driveSyncedAt ? String(o.driveSyncedAt) : null,
      driveFileId: o.driveFileId ? String(o.driveFileId) : null,
      driveError: o.driveError ? String(o.driveError) : null,
      byteSize: Number(o.byteSize || 0),
      lastHash: String(o.lastHash || ""),
    };
  } catch {
    return null;
  }
}

function writeMeta(appSlug: string, sub: string, meta: AccountSyncMeta): void {
  if (typeof localStorage === "undefined" || !sub) return;
  try {
    localStorage.setItem(metaStorageKey(appSlug, sub), JSON.stringify(meta));
    localStorage.setItem(activeSubKey(appSlug), sub);
  } catch {}
}

function removeMeta(appSlug: string, sub: string): void {
  if (typeof localStorage === "undefined" || !sub) return;
  try {
    localStorage.removeItem(metaStorageKey(appSlug, sub));
  } catch {}
}

function readActiveSub(appSlug: string): string {
  if (typeof localStorage === "undefined") return "";
  try {
    return String(localStorage.getItem(activeSubKey(appSlug)) || "").trim();
  } catch {
    return "";
  }
}

function getCurrentIdentity(): { accountToken: string; sub: string; vaultToken: string; isOwner: boolean } {
  const b = getSharedVaultBundle();
  return {
    accountToken: String(b?.accountToken || "").trim(),
    sub: String(b?.googleSub || b?.user?.sub || "").trim(),
    vaultToken: String(b?.vaultToken || "").trim(),
    isOwner: Boolean(b?.isOwner),
  };
}

function buildStateFromMeta(appSlug: string, sub: string, meta: AccountSyncMeta | null, overrides: Partial<AccountSyncState> = {}): AccountSyncState {
  if (!sub) {
    return {
      appSlug,
      state: "signed_out",
      sub: "",
      revision: 0,
      updatedAt: null,
      driveSyncedAt: null,
      driveFileId: null,
      driveError: null,
      byteSize: 0,
      lastError: "",
      dirty: false,
      ...overrides,
    };
  }
  return {
    appSlug,
    state: meta && meta.revision > 0 ? "synced" : "idle",
    sub,
    revision: meta?.revision || 0,
    updatedAt: meta?.updatedAt || null,
    driveSyncedAt: meta?.driveSyncedAt || null,
    driveFileId: meta?.driveFileId || null,
    driveError: meta?.driveError || null,
    byteSize: meta?.byteSize || 0,
    lastError: "",
    dirty: false,
    ...overrides,
  };
}

function emitStatus(appSlug: string, next: AccountSyncState): void {
  const ctrl = controllers.get(appSlug);
  if (ctrl) {
    ctrl.state = next;
    try { ctrl.onStatus?.(next); } catch {}
  }
  if (typeof window !== "undefined") {
    try {
      window.dispatchEvent(new CustomEvent(SYNC_STATUS_EVENT, { detail: next }));
    } catch {}
  }
}

export function getSyncState(appSlug: string): AccountSyncState {
  const ctrl = controllers.get(appSlug);
  if (ctrl) return ctrl.state;
  const { accountToken, sub } = getCurrentIdentity();
  if (!accountToken || !sub) return buildStateFromMeta(appSlug, "", null);
  return buildStateFromMeta(appSlug, sub, readMeta(appSlug, sub));
}

function requireAccountToken(): string {
  const token = getSharedAccountToken();
  if (!token) throw new Error("Google hesabıyla giriş yapılmamış.");
  return token;
}

export async function fetchAccountOverview(): Promise<Record<string, unknown>> {
  const token = requireAccountToken();
  const resp = await fetch(`${DECK_VAULT_URL}/v1/account/me`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = (await resp.json().catch(() => ({}))) as Record<string, unknown> & { ok?: boolean; error?: string };
  if (!resp.ok || data?.ok === false) {
    throw new Error(data?.error || `Hesap bilgisi alınamadı (HTTP ${resp.status})`);
  }
  return data;
}

export async function pullAppCloudData(appSlug: string): Promise<AccountStorageGetResponse> {
  const token = requireAccountToken();
  const resp = await fetch(`${DECK_VAULT_URL}/v1/account/storage/${encodeURIComponent(appSlug)}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  const data = (await resp.json().catch(() => ({}))) as Partial<AccountStorageGetResponse> & { error?: string };
  if (!resp.ok || !data?.ok) {
    throw new Error(data?.error || `Bulut verisi alınamadı (HTTP ${resp.status})`);
  }
  return {
    ok: true,
    app: String(data.app || appSlug),
    exists: Boolean(data.exists),
    data: data.data ?? null,
    revision: Number(data.revision || 0),
    updatedAt: data.updatedAt ? String(data.updatedAt) : null,
    byteSize: Number(data.byteSize || 0),
    deviceName: data.deviceName ? String(data.deviceName) : null,
    driveFileId: data.driveFileId ? String(data.driveFileId) : null,
    driveSyncedAt: data.driveSyncedAt ? String(data.driveSyncedAt) : null,
    driveError: data.driveError ? String(data.driveError) : null,
  };
}

export async function pushAppCloudData(
  appSlug: string,
  data: unknown,
  opts: {
    baseRevision?: number;
    force?: boolean;
    syncDrive?: boolean;
    deviceName?: string;
    keepalive?: boolean;
  } = {},
): Promise<AccountStoragePutResponse> {
  const token = requireAccountToken();
  const sanitized = sanitizeSyncPayload(data);
  const bodyObj: Record<string, unknown> = {
    data: sanitized,
    deviceName: opts.deviceName || getDeviceName(),
  };
  if (typeof opts.baseRevision === "number" && Number.isFinite(opts.baseRevision)) {
    bodyObj.baseRevision = opts.baseRevision;
  }
  if (opts.force) bodyObj.force = true;
  if (opts.syncDrive) bodyObj.syncDrive = true;

  const serialized = JSON.stringify(bodyObj);
  const useKeepalive = Boolean(opts.keepalive && serialized.length < 60_000);

  const resp = await fetch(`${DECK_VAULT_URL}/v1/account/storage/${encodeURIComponent(appSlug)}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: serialized,
    keepalive: useKeepalive,
  });
  const resData = (await resp.json().catch(() => ({}))) as Partial<AccountStoragePutResponse> & { error?: string };
  if (resp.status === 409) {
    return {
      ok: false,
      conflict: true,
      status: 409,
      app: appSlug,
      revision: Number(resData.revision || 0),
      updatedAt: resData.updatedAt ? String(resData.updatedAt) : null,
      byteSize: Number(resData.byteSize || 0),
      driveFileId: resData.driveFileId ? String(resData.driveFileId) : null,
      driveSyncedAt: resData.driveSyncedAt ? String(resData.driveSyncedAt) : null,
      driveError: resData.driveError ? String(resData.driveError) : null,
      error: resData.error || "Bulutta daha yeni bir yedek var.",
    };
  }
  if (!resp.ok || !resData?.ok) {
    throw new Error(resData?.error || `Bulut kaydı başarısız (HTTP ${resp.status})`);
  }
  return {
    ok: true,
    conflict: false,
    status: resp.status,
    app: String(resData.app || appSlug),
    revision: Number(resData.revision || 0),
    updatedAt: resData.updatedAt ? String(resData.updatedAt) : null,
    byteSize: Number(resData.byteSize || 0),
    driveFileId: resData.driveFileId ? String(resData.driveFileId) : null,
    driveSyncedAt: resData.driveSyncedAt ? String(resData.driveSyncedAt) : null,
    driveError: resData.driveError ? String(resData.driveError) : null,
  };
}

export async function backupAppToDriveNow(
  appSlug: string,
  opts: { data?: unknown; force?: boolean } = {},
): Promise<AccountStoragePutResponse> {
  const { accountToken, sub } = getCurrentIdentity();
  if (!accountToken || !sub) throw new Error("Google hesabıyla giriş yapılmamış.");
  const ctrl = controllers.get(appSlug);
  const meta = readMeta(appSlug, sub);
  const rawPayload = opts.data !== undefined ? opts.data : ctrl?.collect?.();

  emitStatus(appSlug, buildStateFromMeta(appSlug, sub, meta, { state: "syncing", dirty: Boolean(ctrl?.pendingFlush) }));

  try {
    if (rawPayload !== undefined) {
      const sanitized = sanitizeSyncPayload(rawPayload);
      const dataHash = hashString(JSON.stringify(sanitized));
      const putRes = await pushAppCloudData(appSlug, sanitized, {
        ...(meta && meta.revision > 0 && !opts.force ? { baseRevision: meta.revision } : {}),
        ...(opts.force ? { force: true } : {}),
        syncDrive: true,
      });
      if (putRes.conflict) {
        emitStatus(appSlug, buildStateFromMeta(appSlug, sub, meta, {
          state: "conflict",
          lastError: putRes.error || "Bulutta daha yeni bir yedek var.",
        }));
        return putRes;
      }
      const nextMeta: AccountSyncMeta = {
        sub,
        revision: putRes.revision,
        updatedAt: putRes.updatedAt || new Date().toISOString(),
        driveSyncedAt: putRes.driveSyncedAt || null,
        driveFileId: putRes.driveFileId || null,
        driveError: putRes.driveError || null,
        byteSize: putRes.byteSize,
        lastHash: dataHash,
      };
      writeMeta(appSlug, sub, nextMeta);
      if (ctrl) {
        if (ctrl.debounceTimer) { clearTimeout(ctrl.debounceTimer); ctrl.debounceTimer = null; }
        ctrl.pendingFlush = false;
      }
      emitStatus(appSlug, buildStateFromMeta(appSlug, sub, nextMeta, {
        state: putRes.driveError ? "error" : "synced",
        lastError: putRes.driveError || "",
      }));
      return putRes;
    }

    const resp = await fetch(`${DECK_VAULT_URL}/v1/account/storage/${encodeURIComponent(appSlug)}/backup-drive`, {
      method: "POST",
      headers: { Authorization: `Bearer ${accountToken}` },
    });
    const resData = (await resp.json().catch(() => ({}))) as Partial<AccountStoragePutResponse> & { error?: string };
    if (!resp.ok || !resData?.ok) {
      throw new Error(resData?.error || `Drive yedeği başarısız (HTTP ${resp.status})`);
    }
    const nextMeta: AccountSyncMeta = {
      sub,
      revision: Number(resData.revision || meta?.revision || 0),
      updatedAt: resData.updatedAt ? String(resData.updatedAt) : (meta?.updatedAt || null),
      driveSyncedAt: resData.driveSyncedAt ? String(resData.driveSyncedAt) : new Date().toISOString(),
      driveFileId: resData.driveFileId ? String(resData.driveFileId) : (meta?.driveFileId || null),
      driveError: resData.driveError ? String(resData.driveError) : null,
      byteSize: Number(resData.byteSize || meta?.byteSize || 0),
      lastHash: meta?.lastHash || "",
    };
    writeMeta(appSlug, sub, nextMeta);
    emitStatus(appSlug, buildStateFromMeta(appSlug, sub, nextMeta, {
      state: resData.driveError ? "error" : "synced",
      lastError: resData.driveError || "",
    }));
    return {
      ok: true,
      conflict: false,
      status: resp.status,
      app: appSlug,
      revision: nextMeta.revision,
      updatedAt: nextMeta.updatedAt,
      byteSize: nextMeta.byteSize,
      driveFileId: nextMeta.driveFileId,
      driveSyncedAt: nextMeta.driveSyncedAt,
      driveError: nextMeta.driveError,
    };
  } catch (e: unknown) {
    const errMsg = (e as Error)?.message || "Drive yedekleme hatası.";
    emitStatus(appSlug, buildStateFromMeta(appSlug, sub, meta, { state: "error", lastError: errMsg }));
    throw e;
  }
}

export async function deleteAppCloudData(appSlug: string): Promise<{ ok: boolean }> {
  const { accountToken, sub } = getCurrentIdentity();
  if (!accountToken || !sub) throw new Error("Google hesabıyla giriş yapılmamış.");
  const resp = await fetch(`${DECK_VAULT_URL}/v1/account/storage/${encodeURIComponent(appSlug)}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accountToken}` },
  });
  const resData = (await resp.json().catch(() => ({}))) as { ok?: boolean; error?: string };
  if (!resp.ok || !resData?.ok) {
    throw new Error(resData?.error || `Bulut verisi silinemedi (HTTP ${resp.status})`);
  }
  removeMeta(appSlug, sub);
  emitStatus(appSlug, buildStateFromMeta(appSlug, sub, null, { state: "idle" }));
  return { ok: true };
}

export async function fetchDriveAdminStatus(): Promise<DriveAdminStatus | null> {
  const { vaultToken, isOwner } = getCurrentIdentity();
  if (!isOwner || !vaultToken) return null;
  const resp = await fetch(`${DECK_VAULT_URL}/v1/admin/drive/status`, {
    method: "GET",
    headers: { Authorization: `Bearer ${vaultToken}` },
    cache: "no-store",
  });
  const data = (await resp.json().catch(() => ({}))) as DriveAdminStatus;
  if (!resp.ok) {
    throw new Error(data?.error || `Drive durumu alınamadı (HTTP ${resp.status})`);
  }
  return data;
}

export async function startDriveAdminConnect(openBrowser = true): Promise<{ ok: boolean; authUrl: string }> {
  const { vaultToken, isOwner } = getCurrentIdentity();
  if (!isOwner || !vaultToken) throw new Error("Bu işlem yalnızca sahip hesabı içindir.");
  const resp = await fetch(`${DECK_VAULT_URL}/v1/admin/drive/connect/start`, {
    method: "POST",
    headers: { Authorization: `Bearer ${vaultToken}` },
  });
  const data = (await resp.json().catch(() => ({}))) as { ok?: boolean; authUrl?: string; error?: string };
  if (!resp.ok || !data?.ok || !data?.authUrl) {
    throw new Error(data?.error || `Drive bağlantısı başlatılamadı (HTTP ${resp.status})`);
  }
  if (openBrowser) {
    openExternalAuthUrl(data.authUrl);
  }
  return { ok: true, authUrl: data.authUrl };
}

async function applyRemoteRecord(ctrl: SyncController, sub: string, remote: AccountStorageGetResponse): Promise<void> {
  ctrl.suppressUntilMs = Date.now() + APPLY_SUPPRESS_MS;
  try {
    await ctrl.apply(remote.data);
  } finally {
    ctrl.suppressUntilMs = Date.now() + APPLY_SUPPRESS_MS;
  }
  let postHash = "";
  try {
    postHash = hashString(JSON.stringify(sanitizeSyncPayload(ctrl.collect())));
  } catch {}
  const nextMeta: AccountSyncMeta = {
    sub,
    revision: remote.revision,
    updatedAt: remote.updatedAt,
    driveSyncedAt: remote.driveSyncedAt,
    driveFileId: remote.driveFileId,
    driveError: remote.driveError,
    byteSize: remote.byteSize,
    lastHash: postHash,
  };
  writeMeta(ctrl.appSlug, sub, nextMeta);
  emitStatus(ctrl.appSlug, buildStateFromMeta(ctrl.appSlug, sub, nextMeta, { state: "synced" }));
}

async function runPush(ctrl: SyncController, opts: { keepalive?: boolean; syncDrive?: boolean } = {}): Promise<void> {
  const { accountToken, sub } = getCurrentIdentity();
  if (!accountToken || !sub) return;
  if (ctrl.inFlight) {
    ctrl.pendingFlush = true;
    return;
  }

  let sanitized: unknown;
  try {
    sanitized = sanitizeSyncPayload(ctrl.collect());
  } catch {
    return;
  }
  const serialized = JSON.stringify(sanitized);
  const nextHash = hashString(serialized);
  const meta = readMeta(ctrl.appSlug, sub);
  if (!opts.syncDrive && meta && meta.sub === sub && meta.revision > 0 && meta.lastHash === nextHash) {
    ctrl.pendingFlush = false;
    emitStatus(ctrl.appSlug, buildStateFromMeta(ctrl.appSlug, sub, meta, { state: "synced", dirty: false }));
    return;
  }

  ctrl.inFlight = true;
  ctrl.pendingFlush = false;
  emitStatus(ctrl.appSlug, buildStateFromMeta(ctrl.appSlug, sub, meta, { state: "syncing", dirty: false }));
  try {
    const putRes = await pushAppCloudData(ctrl.appSlug, sanitized, {
      ...(meta && meta.revision > 0 ? { baseRevision: meta.revision } : {}),
      syncDrive: opts.syncDrive,
      keepalive: opts.keepalive,
    });
    if (putRes.conflict) {
      // Pull newer remote revision instead of overwriting another device's data
      const remote = await pullAppCloudData(ctrl.appSlug).catch(() => null);
      if (remote?.exists && remote.revision > (meta?.revision || 0)) {
        await applyRemoteRecord(ctrl, sub, remote);
      } else {
        emitStatus(ctrl.appSlug, buildStateFromMeta(ctrl.appSlug, sub, meta, {
          state: "conflict",
          lastError: putRes.error || "Bulut çakışması oluştu.",
        }));
      }
      return;
    }
    const nextMeta: AccountSyncMeta = {
      sub,
      revision: putRes.revision,
      updatedAt: putRes.updatedAt || new Date().toISOString(),
      driveSyncedAt: putRes.driveSyncedAt || meta?.driveSyncedAt || null,
      driveFileId: putRes.driveFileId || meta?.driveFileId || null,
      driveError: putRes.driveError || null,
      byteSize: putRes.byteSize,
      lastHash: nextHash,
    };
    writeMeta(ctrl.appSlug, sub, nextMeta);
    emitStatus(ctrl.appSlug, buildStateFromMeta(ctrl.appSlug, sub, nextMeta, {
      state: "synced",
      lastError: putRes.driveError || "",
    }));
  } catch (e: unknown) {
    const errMsg = (e as Error)?.message || "Otomatik yedekleme hatası.";
    emitStatus(ctrl.appSlug, buildStateFromMeta(ctrl.appSlug, sub, meta, {
      state: "error",
      lastError: errMsg,
      dirty: true,
    }));
  } finally {
    ctrl.inFlight = false;
  }
}

export async function syncAccountCloudNow(appSlug: string): Promise<void> {
  const ctrl = controllers.get(appSlug);
  const { accountToken, sub } = getCurrentIdentity();
  if (!accountToken || !sub) {
    emitStatus(appSlug, buildStateFromMeta(appSlug, "", null));
    return;
  }
  if (!ctrl) {
    const remote = await pullAppCloudData(appSlug);
    if (remote.exists) {
      const nextMeta: AccountSyncMeta = {
        sub,
        revision: remote.revision,
        updatedAt: remote.updatedAt,
        driveSyncedAt: remote.driveSyncedAt,
        driveFileId: remote.driveFileId,
        driveError: remote.driveError,
        byteSize: remote.byteSize,
        lastHash: readMeta(appSlug, sub)?.lastHash || "",
      };
      writeMeta(appSlug, sub, nextMeta);
      emitStatus(appSlug, buildStateFromMeta(appSlug, sub, nextMeta, { state: "synced" }));
    }
    return;
  }
  if (ctrl.inFlight) return;
  ctrl.inFlight = true;
  const meta = readMeta(appSlug, sub);
  const activeSub = readActiveSub(appSlug);
  emitStatus(appSlug, buildStateFromMeta(appSlug, sub, meta, { state: "syncing" }));

  try {
    const remote = await pullAppCloudData(appSlug);
    if (!remote.exists) {
      // First sync for this Google account on the server: push local state
      ctrl.inFlight = false;
      await runPush(ctrl);
      return;
    }

    const shouldPull = (
      !meta ||
      meta.sub !== sub ||
      (activeSub && activeSub !== sub) ||
      remote.revision > meta.revision
    );

    if (shouldPull) {
      await applyRemoteRecord(ctrl, sub, remote);
      return;
    }

    // Same account & same revision: check if local state has unsynced edits
    const localHash = hashString(JSON.stringify(sanitizeSyncPayload(ctrl.collect())));
    if (localHash !== meta.lastHash) {
      ctrl.inFlight = false;
      await runPush(ctrl);
      return;
    }

    const refreshedMeta: AccountSyncMeta = {
      ...meta,
      sub,
      driveSyncedAt: remote.driveSyncedAt ?? meta.driveSyncedAt,
      driveFileId: remote.driveFileId ?? meta.driveFileId,
      driveError: remote.driveError ?? null,
      updatedAt: remote.updatedAt ?? meta.updatedAt,
      byteSize: remote.byteSize || meta.byteSize,
    };
    writeMeta(appSlug, sub, refreshedMeta);
    emitStatus(appSlug, buildStateFromMeta(appSlug, sub, refreshedMeta, { state: "synced" }));
  } catch (e: unknown) {
    emitStatus(appSlug, buildStateFromMeta(appSlug, sub, meta, {
      state: "error",
      lastError: (e as Error)?.message || "Bulut eşitleme hatası.",
    }));
  } finally {
    ctrl.inFlight = false;
  }
}

export function scheduleCloudSync(appSlug: string, opts: { immediate?: boolean } = {}): void {
  const ctrl = controllers.get(appSlug);
  if (!ctrl) return;
  if (Date.now() < ctrl.suppressUntilMs) return;
  const { accountToken, sub } = getCurrentIdentity();
  if (!accountToken || !sub) return;

  ctrl.pendingFlush = true;
  if (ctrl.debounceTimer) {
    clearTimeout(ctrl.debounceTimer);
    ctrl.debounceTimer = null;
  }
  if (opts.immediate) {
    void runPush(ctrl);
    return;
  }
  const meta = readMeta(appSlug, sub);
  emitStatus(appSlug, buildStateFromMeta(appSlug, sub, meta, { state: "pending", dirty: true }));
  ctrl.debounceTimer = setTimeout(() => {
    ctrl.debounceTimer = null;
    void runPush(ctrl);
  }, AUTO_SYNC_DEBOUNCE_MS);
}

export function initAccountAutoSync(opts: {
  appSlug: string;
  collect: () => unknown;
  apply: (data: unknown) => void | Promise<void>;
  onStatus?: (state: AccountSyncState) => void;
}): () => void {
  const { appSlug, collect, apply, onStatus } = opts;

  const existing = controllers.get(appSlug);
  if (existing?.debounceTimer) {
    clearTimeout(existing.debounceTimer);
  }

  const { accountToken, sub } = getCurrentIdentity();
  const initialState = accountToken && sub
    ? buildStateFromMeta(appSlug, sub, readMeta(appSlug, sub))
    : buildStateFromMeta(appSlug, "", null);

  const ctrl: SyncController = {
    appSlug,
    collect,
    apply,
    onStatus,
    debounceTimer: null,
    inFlight: false,
    pendingFlush: false,
    suppressUntilMs: 0,
    lastFocusPullMs: 0,
    state: initialState,
  };
  controllers.set(appSlug, ctrl);
  emitStatus(appSlug, initialState);

  let lastSub = sub;
  let lastToken = accountToken;

  const handleVaultChange = () => {
    const next = getCurrentIdentity();
    if (!next.accountToken || !next.sub) {
      if (ctrl.debounceTimer) { clearTimeout(ctrl.debounceTimer); ctrl.debounceTimer = null; }
      ctrl.pendingFlush = false;
      lastSub = "";
      lastToken = "";
      emitStatus(appSlug, buildStateFromMeta(appSlug, "", null));
      return;
    }
    if (next.sub !== lastSub || next.accountToken !== lastToken) {
      if (ctrl.debounceTimer) { clearTimeout(ctrl.debounceTimer); ctrl.debounceTimer = null; }
      ctrl.pendingFlush = false;
      lastSub = next.sub;
      lastToken = next.accountToken;
      void syncAccountCloudNow(appSlug);
    }
  };

  const handleVisibility = () => {
    if (typeof document === "undefined") return;
    if (document.hidden) {
      if (ctrl.pendingFlush || ctrl.debounceTimer) {
        if (ctrl.debounceTimer) { clearTimeout(ctrl.debounceTimer); ctrl.debounceTimer = null; }
        void runPush(ctrl, { keepalive: true });
      }
      return;
    }
    const now = Date.now();
    if (now - ctrl.lastFocusPullMs > FOCUS_PULL_THROTTLE_MS) {
      ctrl.lastFocusPullMs = now;
      const cur = getCurrentIdentity();
      if (cur.accountToken && cur.sub && !ctrl.pendingFlush) {
        void syncAccountCloudNow(appSlug);
      }
    }
  };

  if (typeof window !== "undefined") {
    window.addEventListener(VAULT_CHANGED_EVENT, handleVaultChange);
  }
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", handleVisibility);
  }

  if (accountToken && sub) {
    ctrl.lastFocusPullMs = Date.now();
    void syncAccountCloudNow(appSlug);
  }

  return () => {
    if (ctrl.debounceTimer) {
      clearTimeout(ctrl.debounceTimer);
      ctrl.debounceTimer = null;
    }
    if (typeof window !== "undefined") {
      window.removeEventListener(VAULT_CHANGED_EVENT, handleVaultChange);
    }
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", handleVisibility);
    }
    if (controllers.get(appSlug) === ctrl) {
      controllers.delete(appSlug);
    }
  };
}
