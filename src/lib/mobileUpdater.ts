import { Capacitor, registerPlugin } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';

const VERSIONS_URL = 'https://turantoprakbilge.github.io/DeckApps/versions.json';
const PUBLIC_OTA_MANIFEST_URL = 'https://github.com/turantoprakbilge/DeutschDeck/releases/download/ota-web-latest/ota-manifest.json';
const CHECK_INTERVAL_MS = 30 * 60 * 1000;
const MANAGED_STORES = new Set([
  'com.android.vending',
  'com.sec.android.app.samsungapps',
  'com.amazon.venezia',
  'com.huawei.appmarket',
  'org.fdroid.fdroid',
  'org.fdroid.basic',
  'com.looker.droidify',
]);

interface DeckRemoteAppInfo {
  version: string;
  versionCode: number;
  apkUrl?: string;
  apkSha256?: string;
  webVersion?: string;
  webBundleUrl?: string;
  webBundleSha256?: string;
  minNativeVersionCode?: number;
  releaseUrl?: string;
  notes?: string;
}

interface AppUpdaterPluginApi {
  getAppInfo: () => Promise<{ versionName: string; versionCode: number; webVersion: string; isOtaActive: boolean; lastRollbackVersion?: string }>;
  notifyAppReady: () => Promise<{ ok: boolean }>;
  fetchJson: (opts: { url: string }) => Promise<{ body: string }>;
  applyWebUpdate: (opts: { url: string; sha256: string; version: string; minNativeVersionCode: number; reloadNow: boolean }) => Promise<{ ok: boolean }>;
  resetToBundled: () => Promise<{ ok: boolean }>;
  downloadAndInstallApk: (opts: { url: string; sha256: string; version: string }) => Promise<{ status: string }>;
  addListener: (event: string, cb: (ev: { kind?: string; percent?: number }) => void) => Promise<{ remove: () => Promise<void> }>;
}

interface DeckUpdateBridgeApi {
  getInstallerPackage?: () => string;
  openExternalUrl?: (url: string) => boolean;
  setSystemTheme?: (isDark: boolean, bgHex: string) => boolean;
}

declare global {
  interface Window {
    DeckUpdateBridge?: DeckUpdateBridgeApi;
    __deckCheckUpdate?: () => Promise<DeckRemoteAppInfo | null>;
  }
}

const AppUpdaterNative = registerPlugin<AppUpdaterPluginApi>('AppUpdater');

export function compareSemver(a: string, b: string): number {
  const clean = (v: string) => String(v || '0.0.0').replace(/^v/i, '').split('-')[0].split('.').map((x) => Number(x) || 0);
  const pa = clean(a);
  const pb = clean(b);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
  }
  return 0;
}

function getInstallerPackage(): string {
  try {
    return String((window as Window)?.DeckUpdateBridge?.getInstallerPackage?.() || '').trim();
  } catch {
    return '';
  }
}

function openDownloadUrl(url?: string): void {
  if (!url || !url.startsWith('https://')) return;
  try {
    if ((window as Window)?.DeckUpdateBridge?.openExternalUrl?.(url)) return;
  } catch {}
  window.open(url, '_blank', 'noopener,noreferrer');
}

async function fetchJsonNative(url: string): Promise<any> {
  try {
    const res = await AppUpdaterNative.fetchJson({ url });
    return JSON.parse(res.body);
  } catch {
    const ctrl = new AbortController();
    const timer = window.setTimeout(() => ctrl.abort(), 7000);
    try {
      const resp = await fetch(`${url}?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store', signal: ctrl.signal });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await resp.json();
    } finally {
      window.clearTimeout(timer);
    }
  }
}

function mountBanner(appSlug: string, opts: { kind: "web-ota" | "apk" | "rollback"; version: string; versionCode: number; notes?: string; onApply?: () => Promise<void> }): void {
  const existing = document.getElementById('deck-update-banner');
  if (existing) existing.remove();

  const isDark = document.documentElement.dataset.theme === 'moria';
  const bar = document.createElement('div');
  bar.id = 'deck-update-banner';
  bar.setAttribute('role', 'status');
  bar.setAttribute('aria-live', 'polite');
  Object.assign(bar.style, {
    position: 'fixed',
    top: 'calc(env(safe-area-inset-top, 0px) + 10px)',
    left: 'max(12px, env(safe-area-inset-left, 0px))',
    right: 'max(12px, env(safe-area-inset-right, 0px))',
    zIndex: '2147483000',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: '10px',
    padding: '10px 12px',
    borderRadius: '10px',
    background: isDark ? '#1c1b19' : '#151412',
    color: '#faf8f3',
    border: opts.kind === 'rollback' ? '1.5px solid #f87171' : '1.5px solid #ff5f2e',
    boxShadow: '0 14px 36px rgba(0,0,0,0.44)',
    fontFamily: "var(--font-ui, system-ui, -apple-system, sans-serif)",
    fontSize: '13px',
    lineHeight: '1.35',
  });

  const left = document.createElement('div');
  Object.assign(left.style, { display: 'flex', flexDirection: 'column', gap: '2px', minWidth: '0', flex: '1' });
  const title = document.createElement('div');
  title.style.fontWeight = '700';
  title.textContent = opts.kind === 'web-ota'
    ? `Hızlı OTA hazır: v${opts.version}`
    : opts.kind === 'rollback'
      ? `Güvenli sürüme dönüldü (v${opts.version})`
      : `Yeni sürüm: v${opts.version} (APK)`;

  const sub = document.createElement('div');
  Object.assign(sub.style, {
    fontSize: '11.5px',
    color: '#d2cdc2',
    lineHeight: '1.3',
    display: '-webkit-box',
    webkitLineClamp: '2',
    webkitBoxOrient: 'vertical',
    overflow: 'hidden',
  });
  sub.textContent = opts.notes || (opts.kind === 'web-ota'
    ? 'APK kurmadan anında uygulanır.'
    : 'Uygulama içinden güncellenir (verileriniz korunur).');
  left.append(title, sub);

  const actions = document.createElement('div');
  Object.assign(actions.style, { display: 'flex', alignItems: 'center', gap: '6px', flexShrink: '0' });

  if (opts.onApply) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = opts.kind === 'web-ota' ? 'Güncelle' : 'İndir & Kur';
    Object.assign(btn.style, {
      background: '#ff5f2e',
      color: '#0f0f0e',
      border: 'none',
      borderRadius: '6px',
      minHeight: '44px',
      padding: '0 14px',
      fontWeight: '700',
      fontSize: '12.5px',
      cursor: 'pointer',
    });
    btn.addEventListener('click', async () => {
      btn.disabled = true;
      btn.textContent = 'İndiriliyor…';
      const listener = await AppUpdaterNative.addListener('otaProgress', (ev) => {
        if (typeof ev?.percent === 'number') btn.textContent = `%${ev.percent}`;
      }).catch(() => null);
      try {
        await opts.onApply?.();
        bar.remove();
      } catch (err: any) {
        btn.disabled = false;
        btn.textContent = 'Tekrar Dene';
        sub.textContent = err?.message || 'Güncelleme başarısız.';
      } finally {
        if (listener) listener.remove().catch(() => {});
      }
    });
    actions.append(btn);
  }

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.setAttribute('aria-label', 'Kapat');
  closeBtn.textContent = '×';
  Object.assign(closeBtn.style, {
    background: 'transparent',
    color: '#d2cdc2',
    border: '1px solid rgba(244,241,234,0.28)',
    borderRadius: '6px',
    minWidth: '44px',
    minHeight: '44px',
    fontSize: '18px',
    lineHeight: '1',
    cursor: 'pointer',
  });
  closeBtn.addEventListener('click', () => {
    try { localStorage.setItem(`deck_upd_dismissed_${appSlug}`, `${opts.kind}:${opts.version}`); } catch {}
    bar.remove();
  });

  actions.append(closeBtn);
  bar.append(left, actions);
  document.body.appendChild(bar);
}

export async function checkDeckAppUpdate(
  appSlug: string,
  options: { force?: boolean } = {},
): Promise<DeckRemoteAppInfo | null> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return null;

  const installer = getInstallerPackage();
  if (installer && MANAGED_STORES.has(installer)) return null;

  const force = Boolean(options.force);
  const cacheKey = `deck_upd_cache_${appSlug}`;
  const dismissedKey = `deck_upd_dismissed_${appSlug}`;

  // Confirm healthy boot (disarms crash rollback for any active OTA bundle)
  AppUpdaterNative.notifyAppReady().catch(() => {});

  let localBuild = 0;
  let currentWebVersion = '0.0.0';
  let lastRollback: string | undefined = undefined;
  try {
    const info = await AppUpdaterNative.getAppInfo();
    localBuild = Number(info.versionCode) || 0;
    currentWebVersion = info.webVersion || info.versionName || '0.0.0';
    lastRollback = info.lastRollbackVersion;
  } catch {
    try {
      const capInfo = await CapApp.getInfo();
      localBuild = Number.parseInt(String(capInfo?.build || '0'), 10) || 0;
      currentWebVersion = capInfo?.version || '0.0.0';
    } catch { return null; }
  }

  if (lastRollback) {
    mountBanner(appSlug, { kind: 'rollback', version: lastRollback, versionCode: localBuild, notes: 'Önceki OTA paketi başlatılamadı; APK içindeki güvenli sürüme dönüldü.' });
  }

  let manifest: { apps?: Record<string, DeckRemoteAppInfo> } | null = null;
  try {
    const raw = localStorage.getItem(cacheKey);
    if (raw && !force) {
      const parsed = JSON.parse(raw);
      if (parsed?.ts && Date.now() - parsed.ts < CHECK_INTERVAL_MS && parsed?.data) {
        manifest = parsed.data;
      }
    }
  } catch {}

  if (!manifest) {
    try {
      manifest = await fetchJsonNative(VERSIONS_URL);
      try { localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), data: manifest })); } catch {}
    } catch {}
  }

  const remote = manifest?.apps?.[appSlug] || null;
  let webOta: { version?: string; webVersion?: string; appVersion?: string; webBundleUrl?: string; webBundleSha256?: string; minNativeVersionCode?: number; notes?: string } | null = remote?.webBundleUrl ? remote : null;

  if (PUBLIC_OTA_MANIFEST_URL) {
    try {
      const pubOta = await fetchJsonNative(PUBLIC_OTA_MANIFEST_URL);
      const pubVer = pubOta?.webVersion || pubOta?.appVersion || '0.0.0';
      const curVer = webOta?.webVersion || webOta?.version || '0.0.0';
      if (pubOta?.webBundleUrl && (!webOta || compareSemver(pubVer, curVer) > 0)) {
        webOta = pubOta;
      }
    } catch {}
  }

  const webVer = webOta?.webVersion || webOta?.appVersion || '';
  const hasValidWebOta = Boolean(
    webOta?.webBundleUrl &&
    /^[a-f0-9]{64}$/i.test(String(webOta?.webBundleSha256 || '')) &&
    compareSemver(webVer, currentWebVersion) > 0 &&
    Number(webOta?.minNativeVersionCode || 0) <= localBuild
  );

  if (hasValidWebOta && webOta?.webBundleUrl && webOta?.webBundleSha256) {
    const dismissed = localStorage.getItem(dismissedKey);
    if (force || dismissed !== `web-ota:${webVer}`) {
      mountBanner(appSlug, {
        kind: 'web-ota',
        version: webVer,
        versionCode: localBuild,
        notes: webOta.notes,
        onApply: async () => {
          await AppUpdaterNative.applyWebUpdate({
            url: webOta!.webBundleUrl!,
            sha256: webOta!.webBundleSha256!,
            version: webVer,
            minNativeVersionCode: Number(webOta!.minNativeVersionCode || 0),
            reloadNow: true,
          });
        },
      });
    }
    return remote;
  }

  if (remote && remote.versionCode > localBuild) {
    const dismissed = localStorage.getItem(dismissedKey);
    if (force || dismissed !== `apk:${remote.version}`) {
      mountBanner(appSlug, {
        kind: 'apk',
        version: remote.version,
        versionCode: remote.versionCode,
        notes: remote.notes,
        onApply: async () => {
          const url = remote.apkUrl || remote.releaseUrl;
          if (!url) return;
          if (url.endsWith('.apk')) {
            const res = await AppUpdaterNative.downloadAndInstallApk({
              url,
              sha256: remote.apkSha256 || '',
              version: remote.version,
            });
            if (res?.status === 'NEEDS_PERMISSION') {
              throw new Error('Bilinmeyen kaynaklardan yükleme izni verip tekrar dokunun.');
            }
          } else {
            openDownloadUrl(url);
          }
        },
      });
    }
    return remote;
  }
  return null;
}

export function scheduleDeckUpdateCheck(appSlug: string): void {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;
  try { (window as Window).__deckCheckUpdate = () => checkDeckAppUpdate(appSlug, { force: true }); } catch {}
  // Disarm rollback promptly on boot even before remote check runs
  AppUpdaterNative.notifyAppReady().catch(() => {});
  window.setTimeout(() => { checkDeckAppUpdate(appSlug).catch(() => {}); }, 2200);
}


export async function getInstalledAppInfo(_appSlug?: string): Promise<{ versionName: string; versionCode: number; webVersion: string; isOtaActive: boolean; lastRollbackVersion?: string }> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    return { versionName: 'Web', versionCode: 0, webVersion: 'Web', isOtaActive: false };
  }
  try {
    return await AppUpdaterNative.getAppInfo();
  } catch {
    try {
      const capInfo = await CapApp.getInfo();
      return {
        versionName: capInfo?.version || '1.0.0',
        versionCode: Number.parseInt(String(capInfo?.build || '0'), 10) || 0,
        webVersion: capInfo?.version || '1.0.0',
        isOtaActive: false,
      };
    } catch {
      return { versionName: '1.0.0', versionCode: 0, webVersion: '1.0.0', isOtaActive: false };
    }
  }
}

export async function addOtaProgressListener(cb: (ev: { kind?: string; percent?: number }) => void): Promise<{ remove: () => Promise<void> } | null> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android' || typeof cb !== 'function') return null;
  try {
    return await AppUpdaterNative.addListener('otaProgress', cb);
  } catch {
    return null;
  }
}

export async function applyWebOtaUpdate(decision: { bundleUrl: string; sha256: string; version: string; minNativeVersionCode?: number }, reloadNow = true) {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    throw new Error('Web OTA yalnızca Android uygulamasındadır.');
  }
  return AppUpdaterNative.applyWebUpdate({
    url: decision.bundleUrl,
    sha256: decision.sha256,
    version: decision.version,
    minNativeVersionCode: Number(decision.minNativeVersionCode || 0),
    reloadNow,
  });
}

export async function installApkUpdate(decision: { apkUrl?: string | null; apkSha256?: string | null; releaseUrl?: string | null; version?: string }) {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    if (decision?.apkUrl || decision?.releaseUrl) openDownloadUrl(decision.apkUrl || decision.releaseUrl || undefined);
    return { status: 'OPENED_BROWSER' };
  }
  return AppUpdaterNative.downloadAndInstallApk({
    url: decision.apkUrl || '',
    sha256: decision.apkSha256 || '',
    version: decision.version || '',
  });
}

export async function resetOtaBundle() {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') return;
  return AppUpdaterNative.resetToBundled();
}

export async function checkDeckAppUpdateStatus(appSlug: string, _options: { force?: boolean } = {}) {
  const installed = await getInstalledAppInfo(appSlug);
  const localBuild = Number(installed?.versionCode) || 0;
  const currentWebVersion = installed?.webVersion || installed?.versionName || '0.0.0';
  let manifest: { apps?: Record<string, DeckRemoteAppInfo> } | null = null;
  try {
    manifest = await fetchJsonNative(VERSIONS_URL);
  } catch {
    const resp = await fetch(`${VERSIONS_URL}?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    manifest = await resp.json();
  }
  const remote = manifest?.apps?.[appSlug] || null;
  let webOta: { version?: string; webVersion?: string; appVersion?: string; webBundleUrl?: string; webBundleSha256?: string; minNativeVersionCode?: number; notes?: string } | null = remote?.webBundleUrl ? remote : null;
  if (PUBLIC_OTA_MANIFEST_URL) {
    try {
      const pubOta = await fetchJsonNative(PUBLIC_OTA_MANIFEST_URL);
      const pubVer = pubOta?.webVersion || pubOta?.appVersion || '0.0.0';
      const curVer = webOta?.webVersion || webOta?.version || '0.0.0';
      if (pubOta?.webBundleUrl && (!webOta || compareSemver(pubVer, curVer) > 0)) webOta = pubOta;
    } catch {}
  }
  const webVer = webOta?.webVersion || webOta?.appVersion || '';
  const hasValidWebOta = Boolean(
    webOta?.webBundleUrl &&
    /^[a-f0-9]{64}$/i.test(String(webOta?.webBundleSha256 || '')) &&
    compareSemver(webVer, currentWebVersion) > 0 &&
    Number(webOta?.minNativeVersionCode || 0) <= localBuild
  );
  if (hasValidWebOta && webOta?.webBundleUrl && webOta?.webBundleSha256) {
    return {
      installed,
      decision: {
        action: 'web-ota',
        version: webVer,
        bundleUrl: webOta.webBundleUrl,
        sha256: webOta.webBundleSha256,
        minNativeVersionCode: Number(webOta.minNativeVersionCode || 0),
        notes: webOta.notes || '',
        apkUrl: remote?.apkUrl || null,
        apkSha256: remote?.apkSha256 || null,
        releaseUrl: remote?.releaseUrl || null,
      },
    };
  }
  if (remote && Number(remote.versionCode || 0) > localBuild) {
    return {
      installed,
      decision: {
        action: 'apk',
        version: remote.version,
        apkUrl: remote.apkUrl || null,
        apkSha256: remote.apkSha256 || null,
        releaseUrl: remote.releaseUrl || null,
        notes: remote.notes || '',
      },
    };
  }
  return { installed, decision: { action: 'up-to-date', version: currentWebVersion } };
}