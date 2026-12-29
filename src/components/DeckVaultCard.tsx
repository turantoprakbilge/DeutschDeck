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

import { useI18n } from '../lib/i18n.tsx';

export default function DeckVaultCard({ appSlug, manualKey = "", onUnlocked, onLocked, compact = false }: { appSlug: string; manualKey?: string; onUnlocked?: (b: any) => void; onLocked?: () => void; compact?: boolean }) {
  const { tx } = useI18n();
  const [status, setStatus] = useState(() => getDeckVaultStatus());
  const [health, setHealth] = useState<any>(null);
  const [passcode, setPasscode] = useState('');
  const [busy, setBusy] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const refresh = useCallback(() => setStatus(getDeckVaultStatus()), []);

  useEffect(() => {
    fetchVaultHealth(false).then(setHealth).catch(() => {});

    const tryResume = () => {
      try {
        const nv = (window as unknown as { DeckSecureVault?: { syncFromPeers?: () => string } }).DeckSecureVault;
        if (nv && typeof nv.syncFromPeers === 'function') nv.syncFromPeers();
      } catch {}
      refresh();
      resumePendingGoogleAuth(appSlug).then((b) => {
        if (b?.geminiApiKey) {
          refresh();
          onUnlocked?.(b);
          setMsg({
            ok: true,
            text: tx(
              `AI Aktif ✓ (Google doğrulandı · v${b.keyVersion})`,
              `AI Active ✓ (Google verified · v${b.keyVersion})`,
            ),
          });
        }
      }).catch(() => {});
    };
    tryResume();

    const onChanged = () => refresh();
    const onVis = () => { if (!document.hidden) tryResume(); };
    window.addEventListener(VAULT_CHANGED_EVENT, onChanged);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.removeEventListener(VAULT_CHANGED_EVENT, onChanged);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [appSlug, refresh, onUnlocked]);

  const hasActiveKey = Boolean(status.unlocked || String(manualKey || '').trim());

  const handleGoogle = async () => {
    setBusy('google');
    setMsg({ ok: true, text: tx('Google girişi açılıyor…', 'Opening Google sign-in…') });
    try {
      const b = await unlockDeckAiWithGoogle(appSlug, {
        onStatus: (text: string) => setMsg({ ok: true, text }),
      });
      refresh();
      const t = await testGeminiKeyLive(b.geminiApiKey);
      onUnlocked?.(b);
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
            }
      );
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
            }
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
      const b = await syncDeckAiVaultNow(appSlug);
      refresh();
      if (b?.geminiApiKey) {
        onUnlocked?.(b);
        setMsg({
          ok: true,
          text: tx(
            `Eşitlendi (v${b.keyVersion}${b.sourceApp ? ` · ${b.sourceApp.split('.').pop()}` : ''})`,
            `Synced (v${b.keyVersion}${b.sourceApp ? ` · ${b.sourceApp.split('.').pop()}` : ''})`,
          ),
        });
      } else {
        setMsg({
          ok: false,
          text: tx(
            'Kasa henüz kilitli. Google veya şifre ile aç.',
            'Vault is still locked. Unlock with Google or passcode.',
          ),
        });
      }
    } catch (e: any) {
      setMsg({ ok: false, text: e?.message || tx('Eşitleme hatası.', 'Sync error.') });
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

  const handleLock = () => {
    clearSharedVaultBundle();
    refresh();
    onLocked?.();
    setMsg({ ok: true, text: tx('Bu uygulamada kasa kilitlendi.', 'Vault locked in this app.') });
  };

  const boxStyle = {
    display: 'flex',
    flexDirection: 'column' as const,
    gap: compact ? 7 : 9,
    padding: compact ? 10 : 12,
    borderRadius: 10,
    border: hasActiveKey ? '1px solid rgba(16,185,129,0.5)' : '1px solid rgba(255,107,61,0.4)',
    background: hasActiveKey ? 'rgba(16,185,129,0.06)' : 'rgba(255,107,61,0.05)',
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
  const badgeStyle = {
    padding: '3px 8px',
    borderRadius: 999,
    fontSize: 10.5,
    fontWeight: 800,
    background: hasActiveKey ? 'rgba(16,185,129,0.18)' : 'rgba(245,158,11,0.18)',
    color: hasActiveKey ? '#10b981' : '#f59e0b',
    whiteSpace: 'nowrap' as const,
  };

  return (
    <div style={boxStyle}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 12.5 }}>
          {tx('🔐 Deck AI Kasası (Tek Giriş · 8 Uygulama)', '🔐 Deck AI Vault (Single Sign-In · 8 Apps)')}
        </strong>
        <span style={badgeStyle}>
          {status.unlocked
            ? tx(`AI Aktif ✓ (v${status.keyVersion})`, `AI Active ✓ (v${status.keyVersion})`)
            : hasActiveKey
              ? tx('AI Aktif ✓ (Manuel)', 'AI Active ✓ (Manual)')
              : tx('Kilitli', 'Locked')}
        </span>
      </div>

      {status.unlocked && status.email && (
        <div style={{ fontSize: 11, opacity: 0.85, color: '#10b981', fontWeight: 600 }}>
          {status.email} · {tx('Tüm Deck uygulamalarıyla eşitlendi', 'Synced across all Deck apps')}
        </div>
      )}

      {status.isAndroidShared && !status.unlocked && (
        <div style={{ fontSize: 11, opacity: 0.78, lineHeight: 1.35 }}>
          {tx(
            'Tek bir Deck uygulamasında giriş yaptığında diğer tüm Deck uygulamaları aynı imzalı Android Keystore üzerinden otomatik açılır.',
            'Once you sign in on one Deck app, all other Deck apps unlock automatically via the shared signed Android Keystore.',
          )}
        </div>
      )}

      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button type="button" disabled={Boolean(busy)} style={{ ...btnStyle(true), flex: '1 1 160px' }} onClick={handleGoogle}>
          {busy === 'google' ? tx('Bekleniyor…', 'Waiting…') : tx('Google ile Giriş Yap', 'Continue with Google')}
        </button>
        <button type="button" disabled={Boolean(busy)} style={btnStyle(false)} onClick={handleTest}>
          {busy === 'test' ? tx('Test…', 'Testing…') : tx('Canlı Test', 'Live Test')}
        </button>
        <button type="button" disabled={Boolean(busy)} style={btnStyle(false)} onClick={handleSync}>
          {busy === 'sync' ? '…' : tx('Eşitle', 'Sync')}
        </button>
        {status.unlocked && (
          <button type="button" disabled={Boolean(busy)} style={btnStyle(false, true)} onClick={handleLock}>
            {tx('Kilitle', 'Lock')}
          </button>
        )}
      </div>

      {(!health || health?.methods?.passcode) && (
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            type="password"
            autoComplete="off"
            placeholder={
              health?.methods?.passcode
                ? tx('Kısa kasa şifresi…', 'Short vault passcode…')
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
