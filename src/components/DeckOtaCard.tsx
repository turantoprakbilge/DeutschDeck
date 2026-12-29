import React, { useEffect, useState } from 'react';
import {
  addOtaProgressListener,
  applyWebOtaUpdate,
  checkDeckAppUpdateStatus,
  getInstalledAppInfo,
  installApkUpdate,
  resetOtaBundle,
} from '../lib/mobileUpdater';

import { useI18n } from '../lib/i18n.tsx';

export default function DeckOtaCard({ appSlug, compact = false }: { appSlug: string; compact?: boolean }) {
  const { tx } = useI18n();
  const [info, setInfo] = useState<any>(null);
  const [decision, setDecision] = useState<any>(null);
  const [checking, setChecking] = useState(false);
  const [applying, setApplying] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    getInstalledAppInfo(appSlug).then(setInfo).catch(() => {});
  }, [appSlug]);

  const checkNow = async () => {
    setChecking(true);
    setStatusMsg(null);
    try {
      const res = await checkDeckAppUpdateStatus(appSlug, { force: true });
      setInfo(res.installed);
      setDecision(res.decision);
      if (res.decision?.action === 'up-to-date') {
        setStatusMsg({
          ok: true,
          text: tx(
            `Güncelsin (v${res.installed?.webVersion || res.installed?.versionName || '?'})`,
            `Up to date (v${res.installed?.webVersion || res.installed?.versionName || '?'})`,
          ),
        });
      } else if (res.decision?.action === 'web-ota') {
        setStatusMsg({
          ok: true,
          text: tx(
            `Hızlı Web OTA hazır: v${res.decision.version}`,
            `Web OTA ready: v${res.decision.version}`,
          ),
        });
      } else if (res.decision?.version) {
        setStatusMsg({
          ok: true,
          text: tx(
            `Yeni APK hazır: v${res.decision.version}`,
            `New APK ready: v${res.decision.version}`,
          ),
        });
      }
    } catch (e: any) {
      setStatusMsg({ ok: false, text: e?.message || tx('Güncelleme kontrol edilemedi.', 'Could not check for updates.') });
    } finally {
      setChecking(false);
    }
  };

  const applyNow = async () => {
    if (!decision) return;
    setApplying(true);
    setProgress(0);
    const listener = await addOtaProgressListener((ev: any) => {
      if (typeof ev?.percent === 'number') setProgress(ev.percent);
    });
    try {
      if (decision.action === 'web-ota') {
        await applyWebOtaUpdate(decision, true);
        setStatusMsg({ ok: true, text: tx(`v${decision.version} uygulandı!`, `v${decision.version} applied!`) });
      } else {
        const res = await installApkUpdate(decision);
        if (res?.status === 'NEEDS_PERMISSION') {
          setStatusMsg({
            ok: false,
            text: tx(
              'Bilinmeyen kaynaklardan yükleme izni verip tekrar dokun.',
              'Allow installs from unknown sources and tap again.',
            ),
          });
        } else {
          setStatusMsg({ ok: true, text: tx('Kurulum ekranı açıldı.', 'Installer opened.') });
        }
      }
    } catch (e: any) {
      setStatusMsg({ ok: false, text: e?.message || tx('Güncelleme başarısız.', 'Update failed.') });
    } finally {
      if (listener) listener.remove?.().catch?.(() => {});
      setApplying(false);
      setProgress(null);
    }
  };

  const doReset = async () => {
    try {
      await resetOtaBundle();
      setStatusMsg({ ok: true, text: tx('Yerleşik sürüme dönüldü.', 'Reverted to bundled version.') });
    } catch (e: any) {
      setStatusMsg({ ok: false, text: e?.message || tx('Sıfırlanamadı.', 'Could not reset.') });
    }
  };

  const btnStyle = (primary = false) => ({
    padding: compact ? '7px 10px' : '8px 12px',
    minHeight: 36,
    borderRadius: 8,
    border: primary ? 'none' : '1px solid rgba(148,163,184,0.35)',
    background: primary ? 'linear-gradient(135deg,#10b981,#059669)' : 'rgba(148,163,184,0.12)',
    color: primary ? '#fff' : 'inherit',
    fontWeight: 700,
    fontSize: 12,
    cursor: checking || applying ? 'wait' : 'pointer',
  });

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      gap: 8,
      padding: compact ? 10 : 12,
      borderRadius: 10,
      border: '1px solid rgba(148,163,184,0.28)',
      background: 'rgba(148,163,184,0.06)',
      fontSize: 12,
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 12.5 }}>
          {tx('🔄 Uygulama Güncellemeleri (1-Tık OTA)', '🔄 App Updates (1-Tap OTA)')}
        </strong>
        <span style={{ fontSize: 11, fontWeight: 700, opacity: 0.85 }}>
          v{info?.webVersion || info?.versionName || '—'}{info?.isOtaActive ? tx(' · OTA Aktif', ' · OTA Active') : ''}
        </span>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button type="button" disabled={checking || applying} style={btnStyle(false)} onClick={checkNow}>
          {checking ? tx('Kontrol…', 'Checking…') : tx('Kontrol Et', 'Check Now')}
        </button>
        {decision && decision.action !== 'up-to-date' && (
          <button type="button" disabled={applying} style={btnStyle(true)} onClick={applyNow}>
            {applying && progress !== null
              ? tx(`%${progress}`, `${progress}%`)
              : decision.action === 'web-ota'
                ? tx(`Hızlı Güncelle (v${decision.version})`, `Quick Update (v${decision.version})`)
                : tx(`APK İndir ve Kur (v${decision.version})`, `Download & Install APK (v${decision.version})`)}
          </button>
        )}
        {info?.isOtaActive && (
          <button type="button" disabled={applying} style={btnStyle(false)} onClick={doReset}>
            {tx('Yerleşik Sürüm', 'Bundled Version')}
          </button>
        )}
      </div>
      {statusMsg && (
        <div style={{
          fontSize: 11.5,
          padding: '6px 9px',
          borderRadius: 7,
          background: statusMsg.ok ? 'rgba(16,185,129,0.14)' : 'rgba(244,63,94,0.14)',
          color: statusMsg.ok ? '#10b981' : '#f43f5e',
        }}>
          {statusMsg.text}
        </div>
      )}
    </div>
  );
}