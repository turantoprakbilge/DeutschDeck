import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Download,
  Loader2,
  Monitor,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Trash2,
  Upload,
  Volume2,
  X,
  XCircle,
} from "lucide-react";
import { GERMAN_VOICES, TTS_PROVIDER_META, TTS_PROVIDER_ORDER } from "../../shared/constants.ts";
import { cancelDialogClose, closeDialogAnimated } from "../lib/dialogMotion.ts";
import type {
  EdgeVoiceTier,
  ElevenLabsTtsModel,
  FishTtsModel,
  GeminiTtsModel,
  ThemeId,
  TtsProvider,
} from "../../shared/types.ts";
import {
  IS_STATIC_MODE,
  aiStreamApi,
  api,
  speakGermanInBrowser,
  type AiStatusResponse,
  type DashboardResponse,
} from "../lib/api.ts";
import { assetUrl } from "../lib/assets.ts";
import { useThemeStyle, type ThemeStyle } from "../lib/themeStyle.tsx";
import {
  loadAmbientConfig,
  saveAmbientConfig,
  type AmbientConfig,
} from "../lib/ambientConfig.ts";

interface SettingsDialogProps {
  open: boolean;
  dashboard: DashboardResponse;
  onClose: () => void;
  onThemeChange: (theme: ThemeId) => void;
  onRefreshDashboard: () => void;
  onOpenAmbient?: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
}

const PROVIDER_ORDER = TTS_PROVIDER_ORDER;
const DEFAULT_LOCAL_MODEL = "gemini-helium-low";
const CLOUD_BACKUP_MODEL = "gemini-api:gemini-4-helium-medium";
const LOCAL_MODEL_OPTIONS: ReadonlyArray<{ id: string; label: string }> = [
  { id: "gemini-helium-low", label: "Gemini Helium (Low)" },
  { id: "gemini-helium-medium", label: "Gemini Helium (Medium)" },
  { id: "gemini-helium-xhigh", label: "Gemini Helium (XHigh)" },
  { id: CLOUD_BACKUP_MODEL, label: "Gemini Helium (Medium) · API Backup" },
];
const VALID_LOCAL_MODEL_IDS = new Set(LOCAL_MODEL_OPTIONS.map((m) => m.id));

function resolveAgyModel(value?: string | null): string {
  if (IS_STATIC_MODE) return CLOUD_BACKUP_MODEL;
  return value && VALID_LOCAL_MODEL_IDS.has(value) ? value : DEFAULT_LOCAL_MODEL;
}

export const SettingsDialog: React.FC<SettingsDialogProps> = ({
  open,
  dashboard,
  onClose,
  onThemeChange,
  onRefreshDashboard,
  onOpenAmbient,
  onToast,
}) => {
  const { themeStyle, isStandard, setThemeStyle } = useThemeStyle();
  const [ambientCfg, setAmbientCfg] = useState<AmbientConfig>(loadAmbientConfig);
  const updateAmbient = (patch: Partial<AmbientConfig>) => {
    setAmbientCfg((prev) => {
      const next = { ...prev, ...patch };
      saveAmbientConfig(next);
      return next;
    });
  };
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pointerDownOutsideRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current.src = "";
        previewAudioRef.current = null;
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
        previewUrlRef.current = null;
      }
    };
  }, []);

  const [displayName, setDisplayName] = useState(dashboard.profile.displayName);
  const [examDate, setExamDate] = useState(dashboard.profile.examDate ?? "");
  const [dailyGoal, setDailyGoal] = useState(dashboard.profile.dailyGoalMinutes);
  const [theme, setTheme] = useState<ThemeId>(dashboard.profile.theme);
  const [ttsProvider, setTtsProvider] = useState<TtsProvider>(dashboard.profile.ttsProvider);
  const [edgeVoiceTier, setEdgeVoiceTier] = useState<EdgeVoiceTier>(
    dashboard.settings?.edgeVoiceTier ?? "natural_distinct",
  );
  const [defaultVoice, setDefaultVoice] = useState(dashboard.profile.defaultVoice);
  const [agyModel, setAgyModel] = useState(() =>
    resolveAgyModel(dashboard.settings?.agyModel),
  );
  const [aiProxyUrl, setAiProxyUrl] = useState(dashboard.settings?.aiProxyUrl ?? "");
  const [aiProxyToken, setAiProxyToken] = useState("");

  const [geminiKey, setGeminiKey] = useState("");
  const [geminiTtsModel, setGeminiTtsModel] = useState<GeminiTtsModel>(
    dashboard.settings?.geminiTtsModel ?? "gemini-3.8-flash-tts",
  );
  const [fishKey, setFishKey] = useState("");
  const [fishTtsModel, setFishTtsModel] = useState<FishTtsModel>(
    dashboard.settings?.fishTtsModel ?? "s3-pro-free",
  );
  const [fishMaleVoiceId, setFishMaleVoiceId] = useState(
    dashboard.settings?.fishMaleVoiceId ?? "",
  );
  const [fishFemaleVoiceId, setFishFemaleVoiceId] = useState(
    dashboard.settings?.fishFemaleVoiceId ?? "",
  );
  const [elevenlabsKey, setElevenlabsKey] = useState("");
  const [elevenlabsTtsModel, setElevenlabsTtsModel] = useState<ElevenLabsTtsModel>(
    dashboard.settings?.elevenlabsTtsModel ?? "eleven_v4",
  );
  const [openaiKey, setOpenaiKey] = useState("");
  const [customTtsUrl, setCustomTtsUrl] = useState(dashboard.settings?.customTtsUrl ?? "");
  const [customTtsModel, setCustomTtsModel] = useState(
    dashboard.settings?.customTtsModel ?? "kokoro",
  );
  const [customTtsVoice, setCustomTtsVoice] = useState(
    dashboard.settings?.customTtsVoice ?? "dm_bernd",
  );
  const [customTtsVoiceFemale, setCustomTtsVoiceFemale] = useState(
    dashboard.settings?.customTtsVoiceFemale ?? "df_eva",
  );

  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [testingAi, setTestingAi] = useState(false);
  const [aiTestStreamText, setAiTestStreamText] = useState("");
  const [previewingVoice, setPreviewingVoice] = useState(false);
  const [clearingCache, setClearingCache] = useState(false);
  const [prefetching, setPrefetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setDisplayName(dashboard.profile.displayName);
      setExamDate(dashboard.profile.examDate ?? "");
      setDailyGoal(dashboard.profile.dailyGoalMinutes);
      setTheme(dashboard.profile.theme);
      setTtsProvider(dashboard.profile.ttsProvider);
      setEdgeVoiceTier(dashboard.settings?.edgeVoiceTier ?? "natural_distinct");
      setGeminiTtsModel(dashboard.settings?.geminiTtsModel ?? "gemini-3.8-flash-tts");
      setFishTtsModel(dashboard.settings?.fishTtsModel ?? "s3-pro-free");
      setFishMaleVoiceId(dashboard.settings?.fishMaleVoiceId ?? "");
      setFishFemaleVoiceId(dashboard.settings?.fishFemaleVoiceId ?? "");
      setElevenlabsTtsModel(dashboard.settings?.elevenlabsTtsModel ?? "eleven_v4");
      setDefaultVoice(dashboard.profile.defaultVoice);
      setAgyModel(resolveAgyModel(dashboard.settings?.agyModel));
      setAiProxyUrl(dashboard.settings?.aiProxyUrl ?? "");
      setAiProxyToken("");
      setCustomTtsUrl(dashboard.settings?.customTtsUrl ?? "");
      setCustomTtsModel(dashboard.settings?.customTtsModel ?? "kokoro");
      setCustomTtsVoice(dashboard.settings?.customTtsVoice ?? "dm_bernd");
      setCustomTtsVoiceFemale(dashboard.settings?.customTtsVoiceFemale ?? "df_eva");
      setConfirmReset(false);
      cancelDialogClose(dialog);
      if (!dialog.open) dialog.showModal();

      api
        .getAiStatus()
        .then((st) => {
          setAiStatus(st);
          if (
            st.selectedModel &&
            (IS_STATIC_MODE
              ? st.selectedModel === CLOUD_BACKUP_MODEL
              : VALID_LOCAL_MODEL_IDS.has(st.selectedModel))
          ) {
            setAgyModel(st.selectedModel);
          } else if (!IS_STATIC_MODE) {
            setAgyModel(DEFAULT_LOCAL_MODEL);
          }
        })
        .catch(() => setAiStatus(null));
    } else if (dialog.open) {
      closeDialogAnimated(dialog);
    }
  }, [open, dashboard]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.patchProfile({
        displayName: displayName.trim() || "Wanderer",
        examDate: examDate || null,
        dailyGoalMinutes: dailyGoal,
        theme,
        ttsProvider,
        edgeVoiceTier,
        geminiTtsModel,
        fishTtsModel,
        fishMaleVoiceId: fishMaleVoiceId.trim(),
        fishFemaleVoiceId: fishFemaleVoiceId.trim(),
        elevenlabsTtsModel,
        defaultVoice,
        agyModel: resolveAgyModel(agyModel),
        ...(IS_STATIC_MODE ? { aiProxyUrl: aiProxyUrl.trim() } : {}),
        ...(aiProxyToken.trim() ? { aiProxyToken: aiProxyToken.trim() } : {}),
        ...(geminiKey.trim() ? { geminiApiKey: geminiKey.trim() } : {}),
        ...(fishKey.trim() ? { fishApiKey: fishKey.trim() } : {}),
        ...(elevenlabsKey.trim() ? { elevenlabsApiKey: elevenlabsKey.trim() } : {}),
        ...(openaiKey.trim() ? { openaiApiKey: openaiKey.trim() } : {}),
        customTtsUrl: customTtsUrl.trim(),
        customTtsModel: customTtsModel.trim(),
        customTtsVoice: customTtsVoice.trim(),
        customTtsVoiceFemale: customTtsVoiceFemale.trim(),
      });
      onThemeChange(theme);
      setGeminiKey("");
      setFishKey("");
      setElevenlabsKey("");
      setOpenaiKey("");
      onRefreshDashboard();
      onToast(isStandard ? "Settings saved!" : "Settings & Voice Forge saved!", "success");
      onClose();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Could not save settings", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleTestAi = async () => {
    setTestingAi(true);
    setAiTestStreamText("");
    try {
      if (IS_STATIC_MODE) {
        await api.patchProfile({
          agyModel: "gemini-api:gemini-4-helium-medium",
          aiProxyUrl: aiProxyUrl.trim(),
          ...(aiProxyToken.trim() ? { aiProxyToken: aiProxyToken.trim() } : {}),
          ...(geminiKey.trim() ? { geminiApiKey: geminiKey.trim() } : {}),
        });
      }
      const res = await aiStreamApi.testAi({
        onStatus: (p) => setAiTestStreamText((prev) => prev || p),
        onText: (t) => setAiTestStreamText(t),
      });
      onToast(
        res.ok
          ? `${IS_STATIC_MODE ? "Cloud AI" : "Local agy"} ready (${res.model} · ${res.latencyMs} ms${res.firstTokenMs ? ` · 1st ${res.firstTokenMs} ms` : ""})`
          : res.message,
        res.ok ? "success" : "error",
      );
      const st = await api.getAiStatus();
      setAiStatus(st);
      if (IS_STATIC_MODE) {
        onRefreshDashboard();
      }
    } catch (err) {
      onToast(
        err instanceof Error
          ? err.message
          : IS_STATIC_MODE
            ? "Cloud AI test failed"
            : "Local agy test failed",
        "error",
      );
    } finally {
      setTestingAi(false);
      setAiTestStreamText("");
    }
  };

  const handlePreviewVoice = async () => {
    setPreviewingVoice(true);
    const sampleText =
      "Hallo! Willkommen bei DeutschDeck. Heute üben wir gemeinsam für deine telc-Deutsch-B1-Prüfung!";
    try {
      if (IS_STATIC_MODE) {
        const started = speakGermanInBrowser(sampleText, {
          onEnd: () => setPreviewingVoice(false),
        });
        if (!started) {
          setPreviewingVoice(false);
          onToast("Browser speech synthesis is unavailable in this browser.", "info");
        }
        return;
      }
      const blob = await api.speakText({
        text: sampleText,
        voice: defaultVoice,
      });
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current.src = "";
      }
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      previewAudioRef.current = audio;
      previewUrlRef.current = url;
      const clearPreview = () => {
        if (previewUrlRef.current === url) {
          URL.revokeObjectURL(url);
          previewUrlRef.current = null;
        }
        if (previewAudioRef.current === audio) {
          previewAudioRef.current = null;
        }
      };
      audio.onended = clearPreview;
      audio.onerror = clearPreview;
      await audio.play();
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Voice preview failed", "error");
    } finally {
      if (!IS_STATIC_MODE) setPreviewingVoice(false);
    }
  };

  const handleClearCache = async () => {
    setClearingCache(true);
    try {
      const res = await api.clearAudioCache();
      onToast(`Cleared ${res.deletedFiles} cached audio files`, "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Could not clear cache", "error");
    } finally {
      setClearingCache(false);
    }
  };

  const handlePrefetch = async () => {
    setPrefetching(true);
    try {
      const res = await api.prefetchAudio(20);
      const summary =
        res.message ??
        `Generated ${res.synthesized ?? 0} HD clips (${res.alreadyCached ?? 0} cached / ${res.total ?? 0} total)`;
      onToast(summary, (res.failed ?? 0) > 0 ? "info" : "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Pre-generation failed", "error");
    } finally {
      setPrefetching(false);
    }
  };

  const handleExport = async () => {
    try {
      const data = await api.exportBackup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `deutschdeck-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      onToast("Backup JSON exported", "success");
    } catch {
      onToast("Export failed", "error");
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await api.importBackup(JSON.parse(text));
      onRefreshDashboard();
      onToast("Backup imported successfully!", "success");
    } catch {
      onToast("Invalid backup JSON file", "error");
    } finally {
      e.target.value = "";
    }
  };

  const handleReset = async () => {
    try {
      await api.resetProgress();
      setConfirmReset(false);
      onRefreshDashboard();
      onToast("Progress has been reset", "info");
      onClose();
    } catch {
      onToast("Reset failed", "error");
    }
  };

  const activeProviderMeta = TTS_PROVIDER_META[ttsProvider];

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: "any" } as Record<string, string>)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        if (dialogRef.current) pointerDownOutsideRef.current = isOutside(e, dialogRef.current);
      }}
      onPointerUp={(e) => {
        if (pointerDownOutsideRef.current && dialogRef.current && isOutside(e, dialogRef.current)) {
          onClose();
        }
        pointerDownOutsideRef.current = false;
      }}
      aria-labelledby="settings-title"
    >
      <div className="dialog-header">
        <div className="row" style={{ gap: "0.75rem", flexWrap: "nowrap" }}>
          {isStandard ? (
            <div className="audio-host-standard" style={{ width: 42, height: 42 }} aria-hidden="true">
              <Sliders size={18} />
            </div>
          ) : (
            <div className="companion-medallion" data-size="sm" style={{ width: 50, height: 50 }}>
              <img
                src={assetUrl("art/wizard-mentor.webp")}
                alt="Meister Gandor"
                width={50}
                height={50}
                loading="lazy"
                decoding="async"
                style={{ transform: "scale(1.22)" }}
              />
            </div>
          )}
          <div>
            <p className="card-kicker" style={{ marginBottom: 0 }}>
              {isStandard ? "Studio Preferences" : "Meister Gandors Einstellungen"}
            </p>
            <h1 id="settings-title" className="card-title" style={{ fontSize: "var(--text-lg)" }}>
              {isStandard
                ? IS_STATIC_MODE
                  ? "Settings, Cloud AI & Voice Studio"
                  : "Settings, Local agy & Voice Studio"
                : IS_STATIC_MODE
                  ? "Settings, Cloud AI & Voice Forge"
                  : "Settings, Local agy & Voice Forge"}
            </h1>
          </div>
        </div>
        <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close settings">
          <X size={20} />
        </button>
      </div>

      <div className="dialog-body">
        {/* AI Engine */}
        <section className="card-recessed stack-sm" style={{ borderColor: "var(--accent-gold)" }}>
          <div className="row-between">
            <div>
              <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 800 }}>
                {IS_STATIC_MODE
                  ? "Cloud AI Engine (Server Proxy or Gemini API)"
                  : "Local agy AI Engine"}
              </h2>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                {isStandard
                  ? "Powers AI Tutor, Schreiben /45 grading, Sprechen partner & targeted review sets."
                  : "Powers Meister Gandor, Schreiben /45 grading, Sprechen partner & Fehlerschmiede."}
              </p>
            </div>
            <span className={`badge ${aiStatus?.available ? "badge-success" : "badge-danger"}`}>
              {aiStatus?.available ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
              {aiStatus?.available ? "Connected" : IS_STATIC_MODE ? "Setup AI" : "Offline"}
            </span>
          </div>

          {IS_STATIC_MODE ? (
            <div className="stack-sm">
              <div className="field">
                <label className="field-label" htmlFor="set-ai-proxy-url">
                  Server AI Proxy URL
                </label>
                <input
                  id="set-ai-proxy-url"
                  type="url"
                  className="input"
                  value={aiProxyUrl}
                  onChange={(e) => setAiProxyUrl(e.target.value)}
                  placeholder="https://toprak.tail4c4803.ts.net:8443/v1"
                />
                <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                  Connect your private Tailscale Toprak AI Server (ending in /v1) or a Cloudflare Worker proxy.
                </span>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="set-ai-proxy-token">
                  Proxy Bearer Token (AI_SERVER_API_KEY)
                </label>
                <input
                  id="set-ai-proxy-token"
                  type="password"
                  className="input"
                  value={aiProxyToken}
                  onChange={(e) => setAiProxyToken(e.target.value)}
                  placeholder={dashboard.settings?.hasProxyToken ? "•••••••• (Token saved securely)" : "tk_..."}
                />
                <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                  Encrypted via Android Keystore (excluded from backups) on mobile. Your real GEMINI_API_KEY stays on Windows.
                </span>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="set-cloud-gemini-key">
                  Or Personal Gemini API Key (BYOK)
                </label>
                <input
                  id="set-cloud-gemini-key"
                  type="password"
                  className="input"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  placeholder={dashboard.settings?.hasGeminiKey ? "•••••••• (Key saved locally)" : "AIza..."}
                />
                <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                  Stored only in this browser&apos;s localStorage and sent directly to Google&apos;s Gemini API.
                </span>
              </div>

              <div className="row" style={{ alignItems: "flex-end" }}>
                <div className="field" style={{ flex: 1 }}>
                  <label className="field-label" htmlFor="set-agy-model">Cloud Model</label>
                  <select
                    id="set-agy-model"
                    className="select"
                    value="gemini-api:gemini-4-helium-medium"
                    onChange={(e) => setAgyModel(e.target.value)}
                  >
                    <option value="gemini-api:gemini-4-helium-medium">Gemini Helium (Medium) · API</option>
                  </select>
                </div>
                <button type="button" className="btn btn-gold" disabled={testingAi} onClick={handleTestAi}>
                  {testingAi ? <Loader2 size={15} className="spin" /> : <RefreshCw size={15} />}
                  Test Cloud AI
                </button>
              </div>
            </div>
          ) : (
            <div className="row" style={{ alignItems: "flex-end" }}>
              <div className="field" style={{ flex: 1 }}>
                <label className="field-label" htmlFor="set-agy-model">Active Local Model</label>
                <select
                  id="set-agy-model"
                  className="select"
                  value={resolveAgyModel(agyModel)}
                  onChange={(e) => setAgyModel(e.target.value)}
                >
                  {LOCAL_MODEL_OPTIONS.map((m) => (
                    <option key={m.id} value={m.id}>{m.label}</option>
                  ))}
                </select>
              </div>
              <button type="button" className="btn btn-gold" disabled={testingAi} onClick={handleTestAi}>
                {testingAi ? <Loader2 size={15} className="spin" /> : <RefreshCw size={15} />}
                Test Local agy
              </button>
            </div>
          )}
          {testingAi && aiTestStreamText && (
            <p className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--primary)", whiteSpace: "pre-wrap", margin: 0 }}>
              {aiTestStreamText}▍
            </p>
          )}
          {aiStatus?.error && (
            <p style={{ fontSize: "var(--text-xs)", color: "var(--danger)" }}>{aiStatus.error}</p>
          )}
        </section>

        {/* Upgraded Voice Forge (6 Engines) */}
        <section className="card-recessed stack-sm">
          <div className="row-between">
            <div>
              <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 800 }}>
                Voice Forge · German Natural Speech Engine
              </h2>
              <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                Choose from 6 engines for Hören listening clips &amp; live Sprechen playback.
              </p>
            </div>
            <span className="badge badge-sky">
              {aiStatus?.activeTtsProvider && aiStatus.activeTtsProvider !== ttsProvider
                ? `Fallback: ${TTS_PROVIDER_META[aiStatus.activeTtsProvider]?.shortLabel ?? aiStatus.activeTtsProvider}`
                : activeProviderMeta?.qualityLabel}
            </span>
          </div>

          {/* 6 Engine Selector Cards */}
          <div className="grid-2" style={{ gap: "0.55rem" }} role="radiogroup" aria-label="TTS Voice Engine">
            {PROVIDER_ORDER.map((id) => {
              const meta = TTS_PROVIDER_META[id];
              const selected = ttsProvider === id;
              return (
                <button
                  key={id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  className="provider-card"
                  data-selected={selected ? "true" : "false"}
                  onClick={() => setTtsProvider(id)}
                >
                  <div className="row-between" style={{ width: "100%", gap: "0.35rem 0.5rem", flexWrap: "wrap", alignItems: "center" }}>
                    <strong style={{ fontSize: "var(--text-sm)" }}>{meta.label}</strong>
                    <span className="badge badge-gold" style={{ fontSize: "0.6875rem", padding: "0.12rem 0.46rem" }}>
                      {meta.badge}
                    </span>
                  </div>
                  <span style={{ fontSize: "0.72rem", color: "var(--ink-muted)", lineHeight: 1.35 }}>
                    {meta.qualityLabel}
                  </span>
                </button>
              );
            })}
          </div>

          <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
            {activeProviderMeta?.description}
          </p>

          {/* Engine-Specific Configuration */}
          {ttsProvider === "edge" && (
            <div className="grid-2" style={{ gap: "var(--space-3)" }}>
              <div className="field">
                <label className="field-label" htmlFor="set-edge-tier">Edge Voice Tier</label>
                <select
                  id="set-edge-tier"
                  className="select"
                  value={edgeVoiceTier}
                  onChange={(e) => setEdgeVoiceTier(e.target.value as EdgeVoiceTier)}
                >
                  <option value="natural_distinct">Distinct Native Voices</option>
                  <option value="multilingual_hd">Multilingual V2 (DE)</option>
                  <option value="dach_regional">D-A-CH Regional (DE/AT/CH)</option>
                </select>
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-voice">Default Voice</label>
                <select
                  id="set-voice"
                  className="select"
                  value={defaultVoice}
                  onChange={(e) => setDefaultVoice(e.target.value as typeof defaultVoice)}
                >
                  {GERMAN_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>{v.label}</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {ttsProvider === "gemini" && (
            <div className="stack-sm">
              <div className="grid-2" style={{ gap: "var(--space-3)" }}>
                <div className="field">
                  <label className="field-label" htmlFor="set-gemini-key">
                    Gemini API Key (Google AI Studio Free Tier)
                  </label>
                  <input
                    id="set-gemini-key"
                    type="password"
                    className="input"
                    value={geminiKey}
                    onChange={(e) => setGeminiKey(e.target.value)}
                    placeholder={dashboard.settings?.hasGeminiKey ? "•••••••• (Key saved)" : "AIza..."}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="set-gemini-tts-model">Gemini TTS Model</label>
                  <select
                    id="set-gemini-tts-model"
                    className="select"
                    value={geminiTtsModel}
                    onChange={(e) => setGeminiTtsModel(e.target.value as GeminiTtsModel)}
                  >
                    <option value="gemini-3.8-flash-tts">Gemini 3.8 Flash TTS</option>
                    <option value="gemini-3.8-flash-lite-tts">Gemini 3.8 Flash-Lite TTS</option>
                  </select>
                </div>
              </div>
              {!dashboard.settings?.hasGeminiKey && (
                <p style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                  Free tier key from Google AI Studio unlocks native 2-speaker German dialogues and natural pacing. Until a key is added, DeutschDeck automatically falls back to Fish / Local / Edge HD (distinct voices, no pitch warp).
                </p>
              )}
            </div>
          )}

          {ttsProvider === "fish" && (
            <div className="stack-sm">
              <div className="grid-2" style={{ gap: "var(--space-3)" }}>
                <div className="field">
                  <label className="field-label" htmlFor="set-fish-key">
                    Fish Audio API Key
                  </label>
                  <input
                    id="set-fish-key"
                    type="password"
                    className="input"
                    value={fishKey}
                    onChange={(e) => setFishKey(e.target.value)}
                    placeholder={dashboard.settings?.hasFishKey ? "•••••••• (Key saved)" : "fish_..."}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="set-fish-model">Fish Audio Model</label>
                  <select
                    id="set-fish-model"
                    className="select"
                    value={fishTtsModel}
                    onChange={(e) => setFishTtsModel(e.target.value as FishTtsModel)}
                  >
                    <option value="s3-pro-free">s3-pro-free (Free Dev)</option>
                    <option value="s3-pro">s3-pro (Production)</option>
                    <option value="drama-3">drama-3 (Expressive)</option>
                  </select>
                </div>
              </div>
              <div className="grid-2" style={{ gap: "var(--space-3)" }}>
                <div className="field">
                  <label className="field-label" htmlFor="set-fish-male">Male Reference ID (optional)</label>
                  <input
                    id="set-fish-male"
                    type="text"
                    className="input"
                    value={fishMaleVoiceId}
                    onChange={(e) => setFishMaleVoiceId(e.target.value)}
                    placeholder="Default Fish voice"
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="set-fish-female">Female Reference ID (optional)</label>
                  <input
                    id="set-fish-female"
                    type="text"
                    className="input"
                    value={fishFemaleVoiceId}
                    onChange={(e) => setFishFemaleVoiceId(e.target.value)}
                    placeholder="Default Fish voice"
                  />
                </div>
              </div>
            </div>
          )}

          {ttsProvider === "elevenlabs" && (
            <div className="grid-2" style={{ gap: "var(--space-3)" }}>
              <div className="field">
                <label className="field-label" htmlFor="set-eleven-key">
                  ElevenLabs API Key
                </label>
                <input
                  id="set-eleven-key"
                  type="password"
                  className="input"
                  value={elevenlabsKey}
                  onChange={(e) => setElevenlabsKey(e.target.value)}
                  placeholder={dashboard.settings?.hasElevenlabsKey ? "•••••••• (Key saved)" : "sk_..."}
                />
              </div>
              <div className="field">
                <label className="field-label" htmlFor="set-eleven-model">ElevenLabs Model</label>
                <select
                  id="set-eleven-model"
                  className="select"
                  value={elevenlabsTtsModel}
                  onChange={(e) => setElevenlabsTtsModel(e.target.value as ElevenLabsTtsModel)}
                >
                  <option value="eleven_v4">Eleven v4 (Best Quality)</option>
                  <option value="eleven_v4_turbo">Eleven v4 Turbo (Fast)</option>
                  <option value="eleven_multilingual_v2">Multilingual v2 (Legacy)</option>
                </select>
              </div>
            </div>
          )}

          {ttsProvider === "openai" && (
            <div className="field">
              <label className="field-label" htmlFor="set-openai-key">
                OpenAI API Key (gpt-4o-mini-tts)
              </label>
              <input
                id="set-openai-key"
                type="password"
                className="input"
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder={dashboard.settings?.hasOpenaiKey ? "•••••••• (Key saved)" : "sk-..."}
              />
            </div>
          )}

          {ttsProvider === "custom" && (
            <div className="stack-sm">
              <div className="grid-2" style={{ gap: "var(--space-3)" }}>
                <div className="field">
                  <label className="field-label" htmlFor="set-custom-url">
                    Local TTS Server URL (OpenAI-compatible)
                  </label>
                  <input
                    id="set-custom-url"
                    type="url"
                    className="input"
                    value={customTtsUrl}
                    onChange={(e) => setCustomTtsUrl(e.target.value)}
                    placeholder="http://127.0.0.1:8880/v1/audio/speech"
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="set-custom-model">Model Name</label>
                  <input
                    id="set-custom-model"
                    type="text"
                    className="input"
                    value={customTtsModel}
                    onChange={(e) => setCustomTtsModel(e.target.value)}
                    placeholder="kokoro / qwen3-tts"
                  />
                </div>
              </div>
              <div className="grid-2" style={{ gap: "var(--space-3)" }}>
                <div className="field">
                  <label className="field-label" htmlFor="set-custom-voice">Male Voice ID</label>
                  <input
                    id="set-custom-voice"
                    type="text"
                    className="input"
                    value={customTtsVoice}
                    onChange={(e) => setCustomTtsVoice(e.target.value)}
                    placeholder="dm_bernd"
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="set-custom-voice-female">Female Voice ID</label>
                  <input
                    id="set-custom-voice-female"
                    type="text"
                    className="input"
                    value={customTtsVoiceFemale}
                    onChange={(e) => setCustomTtsVoiceFemale(e.target.value)}
                    placeholder="df_eva"
                  />
                </div>
              </div>
              <p style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                Recommended offline German servers: Kokoro-German v1.1 (r1di/kokoro-fastapi-german, fast on CPU with dm_bernd &amp; df_eva) or Qwen3-TTS (Apache 2.0, GPU recommended).
              </p>
            </div>
          )}

          {IS_STATIC_MODE && (
            <div
              className="row"
              style={{
                padding: "0.5rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                background: "var(--success-soft, rgba(46, 125, 50, 0.12))",
                border: "1px solid var(--success)",
                fontSize: "var(--text-xs)",
                fontWeight: 700,
                color: "var(--success)",
              }}
            >
              <CheckCircle2 size={14} aria-hidden="true" />
              <span>130 pre-generated 96 kbps HD German MP3 tracks active</span>
            </div>
          )}

          <div className="row" style={{ marginTop: "0.2rem" }}>
            <button type="button" className="btn btn-secondary btn-sm" disabled={previewingVoice} onClick={handlePreviewVoice}>
              {previewingVoice ? <Loader2 size={14} className="spin" /> : <Volume2 size={14} />}
              Preview Voice
            </button>
            {!IS_STATIC_MODE && (
              <>
                <button type="button" className="btn btn-secondary btn-sm" disabled={clearingCache} onClick={handleClearCache}>
                  {clearingCache ? <Loader2 size={14} className="spin" /> : <Trash2 size={14} />}
                  Clear Audio Cache
                </button>
                <button type="button" className="btn btn-gold btn-sm" disabled={prefetching} onClick={handlePrefetch}>
                  {prefetching ? <Loader2 size={14} className="spin" /> : <Download size={14} />}
                  Pre-generate All Audio
                </button>
              </>
            )}
          </div>
        </section>

        {/* Theme & Learner Profile */}
        <section className="stack-sm">
          <h2 style={{ fontSize: "var(--text-sm)", textTransform: "uppercase", color: "var(--ink-subtle)" }}>
            Appearance &amp; Learner Profile
          </h2>

          <label
            className="card-recessed row-between"
            style={{ cursor: "pointer", padding: "0.75rem 0.9rem", gap: "0.75rem", flexWrap: "nowrap", alignItems: "center" }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: "var(--text-sm)", color: "var(--ink)" }}>
                Disable LOTR Theme (Broadsheet &amp; Carbon)
              </div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                Matches your SignalDeck &amp; SchnappDeck design language: warm newsprint paper / carbon dark mode, crisp rules, International Orange accent, and zero fantasy artwork.
              </div>
            </div>
            <input
              type="checkbox"
              checked={isStandard}
              onChange={(e) => setThemeStyle(e.target.checked ? "standard" : "lotr")}
              style={{ width: 18, height: 18, accentColor: "var(--primary)", flexShrink: 0 }}
            />
          </label>

          <div className="grid-2" style={{ gap: "var(--space-3)" }}>
            <div className="field">
              <label className="field-label" htmlFor="set-style">Design Language</label>
              <select
                id="set-style"
                className="select"
                value={themeStyle}
                onChange={(e) => setThemeStyle(e.target.value as ThemeStyle)}
              >
                <option value="standard">Broadsheet &amp; Carbon</option>
                <option value="lotr">LOTR Storybook</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="set-theme">Color Mode</label>
              <select
                id="set-theme"
                className="select"
                value={theme}
                onChange={(e) => {
                  const next = e.target.value as ThemeId;
                  setTheme(next);
                  onThemeChange(next);
                }}
              >
                {isStandard ? (
                  <>
                    <option value="parchment">Paper (Light · Newsprint)</option>
                    <option value="moria">Carbon (Dark · Night Ops)</option>
                  </>
                ) : (
                  <>
                    <option value="parchment">Rivendell · Elfen (Light)</option>
                    <option value="moria">Mordor · Schatten &amp; Feuer (Dark)</option>
                  </>
                )}
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="set-name">Display Name</label>
              <input
                id="set-name"
                type="text"
                className="input"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="set-exam-date">Target Exam Date</label>
              <input
                id="set-exam-date"
                type="date"
                className="input"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
              />
            </div>

            <div className="field">
              <label className="field-label" htmlFor="set-daily-goal">Daily Goal</label>
              <select
                id="set-daily-goal"
                className="select"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
              >
                <option value={5}>5 min (Calm)</option>
                <option value={10}>10 min (Steady)</option>
                <option value={15}>15 min (Focused)</option>
              </select>
            </div>
          </div>
        </section>

        {/* Ambient · Ekran Koruyucu & OLED Koruması */}
        <section className="stack-sm">
          <div className="row-between">
            <h2 style={{ fontSize: "var(--text-sm)", textTransform: "uppercase", color: "var(--ink-subtle)" }}>
              <ShieldCheck size={14} style={{ display: "inline", verticalAlign: "-2px", marginRight: 6 }} />
              Ambient Screen-Deck &amp; OLED Koruması
            </h2>
            {onOpenAmbient && (
              <button type="button" className="btn btn-gold btn-sm" onClick={onOpenAmbient}>
                <Monitor size={13} /> Şimdi Başlat
              </button>
            )}
          </div>

          <label className="card-recessed row-between" style={{ cursor: "pointer", padding: "0.65rem 0.85rem", gap: "0.75rem", flexWrap: "nowrap", alignItems: "center" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: "var(--text-sm)" }}>Otomatik Ekran Koruyucu (Boşta Kalınca)</div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                DeutschDeck açıkken belirli süre işlem yapılmazsa 400+ dev B1 Learning Nugget slaytı otomatik açılır.
              </div>
            </div>
            <input
              type="checkbox"
              checked={ambientCfg.idleEnabled}
              onChange={(e) => updateAmbient({ idleEnabled: e.target.checked })}
              style={{ width: 18, height: 18, accentColor: "var(--primary)", flexShrink: 0 }}
            />
          </label>

          <label className="card-recessed row-between" style={{ cursor: "pointer", padding: "0.65rem 0.85rem", gap: "0.75rem", flexWrap: "nowrap", alignItems: "center" }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontWeight: 700, fontSize: "var(--text-sm)" }}>OLED Yanma Koruması (#000000 + Pixel Shift)</div>
              <div style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                Saf siyah arka plan, 67 sn orbital piksel kaydırma, köşe değiştiren saat, düşük parlaklık ve kademeli karartma.
              </div>
            </div>
            <input
              type="checkbox"
              checked={ambientCfg.oledProtection}
              onChange={(e) => updateAmbient({ oledProtection: e.target.checked })}
              style={{ width: 18, height: 18, accentColor: "var(--primary)", flexShrink: 0 }}
            />
          </label>

          <div className="grid-2" style={{ gap: "var(--space-3)" }}>
            <div className="field">
              <label className="field-label" htmlFor="set-idle-min">Boşta Açılış Süresi</label>
              <select
                id="set-idle-min"
                className="select"
                value={ambientCfg.idleMinutes}
                onChange={(e) => updateAmbient({ idleMinutes: Number(e.target.value) })}
              >
                <option value={1}>1 dakika</option>
                <option value={2}>2 dakika (Önerilen)</option>
                <option value={3}>3 dakika</option>
                <option value={5}>5 dakika</option>
                <option value={10}>10 dakika</option>
              </select>
            </div>

            <div className="field">
              <label className="field-label" htmlFor="set-curtain-min">OLED Uyku Perdesi</label>
              <select
                id="set-curtain-min"
                className="select"
                value={ambientCfg.sleepCurtainMinutes}
                onChange={(e) => updateAmbient({ sleepCurtainMinutes: Number(e.target.value) })}
              >
                <option value={0}>Kapalı</option>
                <option value={15}>15 dk sonra</option>
                <option value={30}>30 dk sonra (Önerilen)</option>
                <option value={60}>60 dk sonra</option>
              </select>
            </div>
          </div>

          <div className="row" style={{ gap: "1rem", fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={ambientCfg.preventSleep}
                onChange={(e) => updateAmbient({ preventSleep: e.target.checked })}
              />
              Aktifken ekranı uyanık tut (WakeLock)
            </label>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={ambientCfg.skipDuringExam}
                onChange={(e) => updateAmbient({ skipDuringExam: e.target.checked })}
              />
              Deneme sınavı sırasında açma
            </label>
          </div>
        </section>

        {/* Backup & Danger Zone */}
        <section className="stack-sm">
          <h2 style={{ fontSize: "var(--text-sm)", textTransform: "uppercase", color: "var(--ink-subtle)" }}>
            Data Backup &amp; Reset
          </h2>
          <div className="row">
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleExport}>
              <Download size={14} /> Export JSON Backup
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => fileInputRef.current?.click()}>
              <Upload size={14} /> Import Backup
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              className="visually-hidden"
              onChange={handleImportFile}
            />
          </div>

          {!confirmReset ? (
            <div>
              <button type="button" className="btn btn-danger btn-sm" onClick={() => setConfirmReset(true)}>
                Reset All Progress
              </button>
            </div>
          ) : (
            <div className="feedback-panel" data-status="incorrect">
              <p style={{ fontSize: "var(--text-sm)" }}>
                Are you sure? This clears all exam sessions, attempts, streaks, and mistakes permanently.
              </p>
              <div className="row">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmReset(false)}>
                  Cancel
                </button>
                <button type="button" className="btn btn-danger btn-sm" onClick={handleReset}>
                  Yes, Reset Everything
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      <div className="dialog-footer">
        <button type="button" className="btn btn-ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="button" className="btn btn-primary" disabled={saving} onClick={handleSave}>
          {saving ? <Loader2 size={15} className="spin" /> : null}
          Save Settings
        </button>
      </div>
    </dialog>
  );
};
