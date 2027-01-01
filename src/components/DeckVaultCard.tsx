import React, { useCallback, useEffect, useState } from 'react';
import {
  VAULT_CHANGED_EVENT,
  clearSharedVaultBundle,
  fetchVaultHealth,
  getDeckVaultStatus,
  getSharedVaultBundle,
  resumePendingGoogleAuth,
  syncDeckAiVaultNow,
  testGeminiKeyLive,
  unlockDeckAiWithGoogle,
  unlockDeckAiWithPasscode,
} from '../lib/deckAiVault';
import {
  SYNC_STATUS_EVENT,
  backupAppToDriveNow,
  fetchDriveAdminStatus,
  getSyncState,
  startDriveAdminConnect,
  syncAccountCloudNow,
  type AccountSyncState,
  type DriveAdminStatus,
} from '../lib/deckAccountSync';
import { useI18n } from '../lib/i18n.tsx';

function formatSyncTime(iso: string | null, lang: string): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return '';
  try {
    return new Intl.DateTimeFormat(lang === 'tr' ? 'tr-TR' : 'en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

export default function DeckVaultCard({
  appSlug,
  manualKey = '',
  onUnlocked,
  onLocked,
  compact = false,
}: {
  appSlug: string;
  manualKey?: string;
  onUnlocked?: (b: any) => void;
  onLocked?: () => void;
  compact?: boolean;
}) {
  const { lang, tx } = useI18n();
  const [status, setStatus] = useState(() => getDeckVaultStatus());
  const [syncState, setSyncState] = useState<AccountSyncState>(() => getSyncState(appSlug));
  const [driveAdmin, setDriveAdmin] = useState<DriveAdminStatus | null>(null);
  const [health, setHealth] = useState<any>(null);
  const [passcode, setPasscode] = useState('');
  const [busy, setBusy] = useState('');
  const [imgErr, setImgErr] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const refresh = useCallback(() => {
    setStatus(getDeckVaultStatus());
    setSyncState(getSyncState(appSlug));
  }, [appSlug]);

  const refreshDriveAdmin = useCallback(() => {
    const st = getDeckVaultStatus();
    if (!st.isOwner || !st.hasVaultToken) {
      setDriveAdmin(null);
      return;
    }
    fetchDriveAdminStatus().then(setDriveAdmin).catch(() => {});
  }, []);

  useEffect(() => {
    setImgErr(false);
  }, [status.picture]);

  useEffect(() => {
    fetchVaultHealth(false).then(setHealth).catch(() => {});
    refreshDriveAdmin();

    const tryResume = () => {
      try {
        const nv = (window as unknown as { DeckSecureVault?: { syncFromPeers?: () => string } }).DeckSecureVault;
        if (nv && typeof nv.syncFromPeers === 'function') nv.syncFromPeers();
      } catch {}
      refresh();
      refreshDriveAdmin();
      resumePendingGoogleAuth(appSlug).then((b) => {
        if (b?.geminiApiKey || b?.accountToken) {
          refresh();
          refreshDriveAdmin();
          onUnlocked?.(b);
          setMsg({
            ok: true,
            text: b.geminiApiKey
              ? tx(
                  `AI Aktif ✓ (Google doğrulandı · v${b.keyVersion})`,
                  `AI Active ✓ (Google verified · v${b.keyVersion})`,
                )
              : tx(
                  'Google hesabıyla giriş yapıldı · Bulut yedekleme aktif ✓',
                  'Signed in with Google · Cloud backup active ✓',
                ),
          });
        }
      }).catch(() => {});
    };
    tryResume();

    const onChanged = () => {
      refresh();
      refreshDriveAdmin();
    };
    const onSyncStatus = (ev: Event) => {
      const detail = (ev as CustomEvent<AccountSyncState>)?.detail;
      if (detail && detail.appSlug === appSlug) {
        setSyncState(detail);
      }
    };
    const onVis = () => { if (!document.hidden) tryResume(); };
    window.addEventListener(VAULT_CHANGED_EVENT, onChanged);
    window.addEventListener(SYNC_STATUS_EVENT, onSyncStatus);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener(VAULT_CHANGED_EVENT, onChanged);
      window.removeEventListener(SYNC_STATUS_EVENT, onSyncStatus);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [appSlug, refresh, refreshDriveAdmin, onUnlocked]); // eslint-disable-line react-hooks/exhaustive-deps

  const hasActiveKey = Boolean(status.unlocked || String(manualKey || '').trim());

  const handleGoogle = async () => {
    setBusy('google');
    setMsg({ ok: true, text: tx('Google girişi açılıyor…', 'Opening Google sign-in…') });
    try {
      const b = await unlockDeckAiWithGoogle(appSlug, {
        onStatus: (text: string) => setMsg({ ok: true, text }),
      });
      refresh();
      refreshDriveAdmin();
      onUnlocked?.(b);
      if (b.geminiApiKey) {
        const t = await testGeminiKeyLive(b.geminiApiKey);
        setMsg(
          t.ok
            ? {
                ok: true,
                text: tx(
                  `AI Aktif ✓ (Google doğrulandı · ${t.latencyMs} ms · v${b.keyVersion})`,
                  `AI Active ✓ (Google verified · ${t.latencyMs}ms · v${b.keyVersion})`,
                ),
              }
            : {
                ok: false,
                text: tx(
                  `Kasa açıldı ama canlı test uyarısı: ${t.error}`,
                  `Vault unlocked, live test warning: ${t.error}`,
                ),
              },
        );
      } else {
        setMsg({
          ok: true,
          text: tx(
            'Google hesabıyla giriş yapıldı · Bulut yedekleme aktif ✓',
            'Signed in with Google · Cloud backup active ✓',
          ),
        });
      }
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || tx('Google girişi başarısız.', 'Google sign-in failed.') });
    } finally {
      setBusy('');
    }
  };

  const handlePasscode = async () => {
    if (!passcode.trim()) return;
    setBusy('pass');
    setMsg(null);
    try {
      const b = await unlockDeckAiWithPasscode(passcode.trim(), appSlug);
      setPasscode('');
      refresh();
      refreshDriveAdmin();
      const t = await testGeminiKeyLive(b.geminiApiKey);
      onUnlocked?.(b);
      setMsg(
        t.ok
          ? {
              ok: true,
              text: tx(
                `AI Aktif ✓ (Şifre doğrulandı · ${t.latencyMs} ms · v${b.keyVersion})`,
                `AI Active ✓ (Passcode verified · ${t.latencyMs}ms · v${b.keyVersion})`,
              ),
            }
          : {
              ok: false,
              text: tx(
                `Kasa açıldı ama canlı test uyarısı: ${t.error}`,
                `Vault unlocked, live test warning: ${t.error}`,
              ),
            },
      );
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || tx('Şifre doğrulanamadı.', 'Passcode could not be verified.') });
    } finally {
      setBusy('');
    }
  };

  const handleSync = async () => {
    setBusy('sync');
    setMsg(null);
    try {
      let didAny = false;
      if (status.hasVaultToken) {
        const b = await syncDeckAiVaultNow(appSlug);
        if (b?.geminiApiKey) onUnlocked?.(b);
        didAny = true;
      }
      if (status.hasAccountToken) {
        await syncAccountCloudNow(appSlug);
        didAny = true;
      }
      refresh();
      if (didAny) {
        setMsg({
          ok: true,
          text: status.hasVaultToken
            ? tx(`Eşitlendi (v${getDeckVaultStatus().keyVersion})`, `Synced (v${getDeckVaultStatus().keyVersion})`)
            : tx('Hesap ve bulut verileri eşitlendi ✓', 'Account & cloud data synced ✓'),
        });
      } else {
        setMsg({
          ok: false,
          text: tx(
            'Önce Google veya şifre ile giriş yap.',
            'Sign in with Google or passcode first.',
          ),
        });
      }
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || tx('Eşitleme hatası.', 'Sync error.') });
    } finally {
      setBusy('');
    }
  };

  const handleBackupDrive = async () => {
    setBusy('drive');
    setMsg(null);
    try {
      const res = await backupAppToDriveNow(appSlug);
      refresh();
      if (res.conflict) {
        setMsg({
          ok: false,
          text: tx(
            'Bulutta daha yeni bir sürüm bulundu. Önce Eşitle butonunu dene.',
            'A newer backup exists in the cloud. Try Sync first.',
          ),
        });
      } else if (res.driveError) {
        setMsg({
          ok: false,
          text: tx(
            `Buluta kaydedildi ancak Drive uyarısı: ${res.driveError}`,
            `Saved to cloud, Drive warning: ${res.driveError}`,
          ),
        });
      } else {
        setMsg({
          ok: true,
          text: tx(
            `Google Drive'a yedeklendi ✓ (r${res.revision})`,
            `Backed up to Google Drive ✓ (r${res.revision})`,
          ),
        });
      }
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || tx('Drive yedekleme başarısız.', 'Drive backup failed.') });
    } finally {
      setBusy('');
    }
  };

  const handleConnectDrive = async () => {
    setBusy('connectDrive');
    setMsg(null);
    try {
      await startDriveAdminConnect(true);
      setMsg({
        ok: true,
        text: tx(
          'Tarayıcıda Google Drive bağlantısını onayla, ardından Eşitle ile yenile.',
          'Approve Google Drive access in your browser, then refresh.',
        ),
      });
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || tx('Drive bağlantısı başlatılamadı.', 'Could not start Drive connection.') });
    } finally {
      setBusy('');
    }
  };

  const handleTest = async () => {
    setBusy('test');
    setMsg(null);
    const key = getSharedVaultBundle()?.geminiApiKey || manualKey;
    const t = await testGeminiKeyLive(key);
    setMsg(
      t.ok
        ? { ok: true, text: tx(`AI Aktif ✓ · Gemini API ${t.latencyMs} ms`, `AI Active ✓ · Gemini API ${t.latencyMs}ms`) }
        : { ok: false, text: t.error },
    );
    setBusy('');
  };

  const handleSignOut = () => {
    clearSharedVaultBundle();
    setDriveAdmin(null);
    refresh();
    onLocked?.();
    setMsg({ ok: true, text: tx('Hesaptan çıkış yapıldı.', 'Signed out.') });
  };

  const boxStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: compact ? 7 : 9,
    padding: compact ? 10 : 12,
    borderRadius: 10,
    border: status.signedIn || hasActiveKey
      ? '1px solid rgba(16,185,129,0.5)'
      : '1px solid rgba(255,107,61,0.4)',
    background: status.signedIn || hasActiveKey
      ? 'rgba(16,185,129,0.06)'
      : 'rgba(255,107,61,0.05)',
    fontSize: 12,
  };
  const btnStyle = (primary = false, danger = false) => ({
    padding: compact ? '7px 10px' : '8px 12px',
    minHeight: 36,
    borderRadius: 8,
    border: primary ? 'none' : danger ? '1px solid rgba(244,63,94,0.45)' : '1px solid rgba(148,163,184,0.35)',
    background: primary ? 'linear-gradient(135deg,#2563eb,#4f46e5)' : danger ? 'rgba(244,63,94,0.08)' : 'rgba(148,163,184,0.12)',
    color: primary ? '#fff' : danger ? '#f43f5e' : 'inherit',
    fontWeight: 700,
    fontSize: 12,
    cursor: busy ? 'wait' : 'pointer',
    opacity: busy ? 0.7 : 1,
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  });

  const displayName = status.name || (status.email ? status.email.split('@')[0] : tx('Google Hesabı', 'Google Account'));
  const avatarInitial = (displayName || 'G').trim().charAt(0).toUpperCase();
  const roleBadgeLabel = status.isOwner
    ? tx('Sahip · AI + Bulut', 'Owner · AI + Cloud')
    : tx('Google Hesabı · Bulut Yedek', 'Google Account · Cloud Backup');

  const syncLabel = (() => {
    switch (syncState.state) {
      case 'syncing': return tx('Eşitleniyor…', 'Syncing…');
      case 'pending': return tx('Kaydedilecek…', 'Pending sync…');
      case 'synced': return tx('Eşitlendi ✓', 'Synced ✓');
      case 'conflict': return tx('Çakışma', 'Conflict');
      case 'error': return tx('Hata', 'Error');
      default: return tx('Hazır', 'Ready');
    }
  })();

  const syncColor =
    syncState.state === 'error' || syncState.state === 'conflict'
      ? '#f43f5e'
      : syncState.state === 'syncing' || syncState.state === 'pending'
        ? '#f59e0b'
        : '#10b981';

  const lastSyncedStr = formatSyncTime(syncState.driveSyncedAt || syncState.updatedAt, lang);
  const driveConnected = Boolean(driveAdmin?.connected ?? status.driveBackupReady);

  return (
    <div style={boxStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 12.5 }}>
          {tx('🔐 Google Hesabı, Bulut Yedek & Deck AI Kasası', '🔐 Google Account, Cloud Backup & Deck AI Vault')}
        </strong>
        <span
          style={{
            padding: '3px 8px',
            borderRadius: 999,
            fontSize: 10.5,
            fontWeight: 800,
            background: status.unlocked || status.signedIn
              ? 'rgba(16,185,129,0.18)'
              : hasActiveKey
                ? 'rgba(16,185,129,0.18)'
                : 'rgba(245,158,11,0.18)',
            color: status.unlocked || status.signedIn || hasActiveKey ? '#10b981' : '#f59e0b',
            whiteSpace: 'nowrap',
          }}
        >
          {status.unlocked
            ? tx(`AI Aktif ✓ (v${status.keyVersion})`, `AI Active ✓ (v${status.keyVersion})`)
            : status.signedIn
              ? tx('Bulut Aktif ✓', 'Cloud Active ✓')
              : hasActiveKey
                ? tx('AI Aktif ✓ (Manuel)', 'AI Active ✓ (Manual)')
                : tx('Giriş Yapılmadı', 'Signed Out')}
        </span>
      </div>

      {/* Signed-in Google Account Card */}
      {status.signedIn && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 10px',
            borderRadius: 8,
            background: 'rgba(15,23,42,0.06)',
            border: '1px solid rgba(148,163,184,0.22)',
          }}
        >
          {status.picture && !imgErr ? (
            <img
              src={status.picture}
              alt={displayName}
              referrerPolicy="no-referrer"
              onError={() => setImgErr(true)}
              style={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
            />
          ) : (
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'linear-gradient(135deg,#2563eb,#10b981)',
                color: '#fff',
                fontWeight: 800,
                fontSize: 14,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {avatarInitial}
            </div>
          )}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>{displayName}</span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 800,
                  padding: '2px 7px',
                  borderRadius: 999,
                  background: status.isOwner ? 'rgba(79,70,229,0.18)' : 'rgba(16,185,129,0.18)',
                  color: status.isOwner ? '#6366f1' : '#10b981',
                  whiteSpace: 'nowrap',
                }}
              >
                {roleBadgeLabel}
              </span>
            </div>
            {status.email && (
              <div style={{ fontSize: 11, opacity: 0.78, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {status.email}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Google Cloud & Drive Backup Status */}
      {status.signedIn && status.hasAccountToken && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
            padding: '8px 10px',
            borderRadius: 8,
            background: 'rgba(15,23,42,0.04)',
            border: '1px solid rgba(148,163,184,0.2)',
            fontSize: 11.5,
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontWeight: 700 }}>
              {tx('Google Bulut & Drive Yedekleme', 'Google Cloud & Drive Backup')}
            </span>
            <span style={{ fontWeight: 700, color: syncColor }}>
              {syncLabel}
              {syncState.revision > 0 ? ` · r${syncState.revision}` : ''}
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', opacity: 0.8 }}>
            <span>
              {lastSyncedStr
                ? tx(`Son eşitleme: ${lastSyncedStr}`, `Last synced: ${lastSyncedStr}`)
                : tx('Henüz buluta yedeklenmedi', 'Not backed up yet')}
            </span>
            <span>
              {syncState.driveSyncedAt
                ? tx('Drive ✓', 'Drive ✓')
                : status.driveBackupReady
                  ? tx('Drive hazır', 'Drive ready')
                  : tx('Drive bekleniyor', 'Drive pending')}
            </span>
          </div>
          {(syncState.driveError || syncState.lastError) && (
            <div style={{ color: '#f43f5e', fontSize: 11 }}>
              {syncState.driveError || syncState.lastError}
            </div>
          )}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <button
              type="button"
              disabled={Boolean(busy)}
              style={{ ...btnStyle(false), flex: '1 1 160px', minHeight: 32, fontSize: 11.5 }}
              onClick={handleBackupDrive}
            >
              {busy === 'drive'
                ? tx('Yedekleniyor…', 'Backing up…')
                : tx("Şimdi Drive'a Yedekle", 'Backup to Drive Now')}
            </button>
            <button
              type="button"
              disabled={Boolean(busy)}
              style={{ ...btnStyle(false, true), minHeight: 32, fontSize: 11.5 }}
              onClick={handleSignOut}
            >
              {tx('Çıkış Yap', 'Sign Out')}
            </button>
          </div>
        </div>
      )}

      {/* Non-owner friendly notice */}
      {status.signedIn && !status.isOwner && (
        <div
          style={{
            fontSize: 11,
            lineHeight: 1.4,
            padding: '6px 9px',
            borderRadius: 7,
            background: 'rgba(37,99,235,0.08)',
            border: '1px solid rgba(37,99,235,0.2)',
            opacity: 0.92,
          }}
        >
          {tx(
            "Verilerin Google hesabına güvenle yedeklendi. İstersen Ayarlar'dan kendi Gemini API anahtarını ekleyebilirsin.",
            'Your data is safely backed up to your Google account. You can add your own Gemini API key in Settings if desired.',
          )}
        </div>
      )}

      {/* Owner-only Drive admin status */}
      {status.isOwner && status.hasVaultToken && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            fontSize: 11,
            padding: '5px 8px',
            borderRadius: 7,
            background: 'rgba(148,163,184,0.08)',
          }}
        >
          <span style={{ opacity: 0.85 }}>
            {driveConnected
              ? tx(
                  `Merkezi Google Drive: Bağlı ✓${driveAdmin?.folderName ? ` (${driveAdmin.folderName})` : ''}`,
                  `Central Google Drive: Connected ✓${driveAdmin?.folderName ? ` (${driveAdmin.folderName})` : ''}`,
                )
              : tx('Merkezi Google Drive: Bağlı değil', 'Central Google Drive: Not connected')}
          </span>
          {!driveConnected && (
            <button
              type="button"
              disabled={Boolean(busy)}
              style={{ ...btnStyle(false), minHeight: 28, padding: '4px 9px', fontSize: 11 }}
              onClick={handleConnectDrive}
            >
              {busy === 'connectDrive' ? '…' : tx("Drive'ı Bağla", 'Connect Drive')}
            </button>
          )}
        </div>
      )}

      {status.isAndroidShared && !status.signedIn && !status.unlocked && (
        <div style={{ fontSize: 11, opacity: 0.78, lineHeight: 1.35 }}>
          {tx(
            'Tek bir Deck uygulamasında giriş yaptığında diğer tüm Deck uygulamaları aynı imzalı Android Keystore üzerinden otomatik açılır.',
            'Once you sign in on one Deck app, all other Deck apps unlock automatically via the shared signed Android Keystore.',
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button type="button" disabled={Boolean(busy)} style={{ ...btnStyle(true), flex: '1 1 160px' }} onClick={handleGoogle}>
          {busy === 'google'
            ? tx('Bekleniyor…', 'Waiting…')
            : status.signedIn
              ? tx('Google Hesabını Değiştir', 'Switch Google Account')
              : tx('Google ile Giriş Yap', 'Continue with Google')}
        </button>
        {(hasActiveKey || status.isOwner) && (
          <button type="button" disabled={Boolean(busy)} style={btnStyle(false)} onClick={handleTest}>
            {busy === 'test' ? tx('Test…', 'Testing…') : tx('Canlı Test', 'Live Test')}
          </button>
        )}
        <button type="button" disabled={Boolean(busy)} style={btnStyle(false)} onClick={handleSync}>
          {busy === 'sync' ? '…' : tx('Eşitle', 'Sync')}
        </button>
        {status.unlocked && !status.hasAccountToken && (
          <button type="button" disabled={Boolean(busy)} style={btnStyle(false, true)} onClick={handleSignOut}>
            {tx('Çıkış Yap', 'Sign Out')}
          </button>
        )}
      </div>

      {!status.unlocked && (!health || health?.methods?.passcode) && (
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            type="password"
            autoComplete="off"
            placeholder={
              health?.methods?.passcode
                ? tx('Sahip kasa şifresi (isteğe bağlı)…', 'Owner vault passcode (optional)…')
                : tx('Şifre modu henüz tanımlanmadı (isteğe bağlı)', 'Passcode mode not configured (optional)')
            }
            value={passcode}
            onChange={(e: any) => setPasscode(e.target.value)}
            onKeyDown={(e: any) => { if (e.key === 'Enter') handlePasscode(); }}
            style={{
              flex: 1,
              minWidth: 0,
              padding: '7px 10px',
              borderRadius: 8,
              border: '1px solid rgba(148,163,184,0.35)',
              background: 'rgba(15,23,42,0.08)',
              color: 'inherit',
              fontSize: 12,
            }}
          />
          <button type="button" disabled={Boolean(busy) || !passcode.trim()} style={btnStyle(false)} onClick={handlePasscode}>
            {busy === 'pass' ? '…' : tx('Aç', 'Unlock')}
          </button>
        </div>
      )}

      {msg && (
        <div
          style={{
            fontSize: 11.5,
            lineHeight: 1.35,
            padding: '6px 9px',
            borderRadius: 7,
            background: msg.ok ? 'rgba(16,185,129,0.14)' : 'rgba(244,63,94,0.14)',
            color: msg.ok ? '#10b981' : '#f43f5e',
          }}
        >
          {msg.text}
        </div>
      )}
    </div>
  );
}
