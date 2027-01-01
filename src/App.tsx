import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Compass,
  Moon,
  ScrollText,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
} from "lucide-react";
import type { TelcB1TopicId } from "../shared/topicPlanner.ts";
import type {
  GeneratedSet,
  GrammarTag,
  ObjectiveSubtestId,
  SectionBlock,
  ThemeId,
} from "../shared/types.ts";
import {
  IS_STATIC_MODE,
  api,
  type AiStatusResponse,
  type ContentSummary,
  type DashboardResponse,
  type QuotaConfigPatch,
  type QuotaSnapshot,
} from "./lib/api.ts";
import { assetUrl } from "./lib/assets.ts";
import { LanguageTogglePill, useI18n } from "./lib/i18n.tsx";
import { onAppAction } from "./lib/actionBus.ts";
import type { AppAgentContext } from "./lib/appAgent.ts";
import { useThemeStyle } from "./lib/themeStyle.tsx";
import { computeDaysUntil } from "./lib/cheatSheetProgress.ts";
import { VAULT_CHANGED_EVENT, bootstrapDeckAiVault } from "./lib/deckAiVault.ts";
import {
  initAccountAutoSync,
  isSensitiveSyncKey,
  scheduleCloudSync,
} from "./lib/deckAccountSync.ts";
import { QUOTA_CHANGED_EVENT } from "./lib/quotaTracker.ts";
import { loadAmbientConfig, AMBIENT_CHANGE_EVENT, type AmbientConfig } from "./lib/ambientConfig.ts";
import { BeaconFlame } from "./components/Icons.tsx";
import { FloatingMentorDock } from "./components/FloatingMentorDock.tsx";
import { TodayView } from "./components/TodayView.tsx";
import { WordLookupPopover } from "./components/WordLookupPopover.tsx";
import type { PracticeTab } from "./components/PracticeView.tsx";
import type { ReviewTab } from "./components/ReviewView.tsx";
import type { RunnerQuestionItem } from "./components/PracticeRunnerModal.tsx";

const PracticeView = lazy(() =>
  import("./components/PracticeView.tsx").then((m) => ({ default: m.PracticeView })),
);
const ExamHallView = lazy(() =>
  import("./components/ExamHallView.tsx").then((m) => ({ default: m.ExamHallView })),
);
const ReviewView = lazy(() =>
  import("./components/ReviewView.tsx").then((m) => ({ default: m.ReviewView })),
);
const SettingsDialog = lazy(() =>
  import("./components/SettingsDialog.tsx").then((m) => ({ default: m.SettingsDialog })),
);
const PracticeRunnerModal = lazy(() =>
  import("./components/PracticeRunnerModal.tsx").then((m) => ({ default: m.PracticeRunnerModal })),
);
const ScreenDeckOverlay = lazy(() =>
  import("./components/cheatSheet/ScreenDeckOverlay.tsx").then((m) => ({ default: m.ScreenDeckOverlay })),
);
const QuotaModal = lazy(() =>
  import("./components/QuotaPanel.tsx").then((m) => ({ default: m.QuotaModal })),
);

const ViewLoadingFallback: React.FC = () => (
  <div className="dd-stack">
    <div className="dd-card skeleton" style={{ height: 150 }} />
    <div className="dd-card skeleton" style={{ height: 220 }} />
  </div>
);

type ViewId = "today" | "practice" | "exams" | "review";

interface ToastItem {
  id: number;
  message: string;
  tone: "info" | "success" | "error";
  leaving?: boolean;
}

const AUTO_PREPARE_STORAGE_KEY = "deutschdeck-auto-prepare-ai";

const DEUTSCHDECK_SYNC_KEYS: readonly string[] = [
  "deutschdeck-static-state-v1",
  "deutschdeck-cheatsheet-v1",
  "deutschdeck_lang",
  "deutschdeck-design",
  "deutschdeck-theme",
  "deutschdeck-theme-style",
  "deutschdeck-visuals-enabled",
  "deutschdeck-auto-prepare-ai",
  "deutschdeck-ambient-v1",
  "deutschdeck_avatar_engine",
  "deutschdeck_avatar_persona",
  "deutschdeck_simli_face_id",
  "deutschdeck_anam_avatar_id",
  "deutschdeck_liveavatar_avatar_id",
  "deutschdeck_liveavatar_sandbox",
  "deutschdeck_cloud_model",
  "deutschdeck_mentor_model",
];

const STATIC_LOCAL_SECRET_FIELDS = [
  "aiProxyToken",
  "geminiApiKey",
  "fishApiKey",
  "elevenlabsApiKey",
  "openaiApiKey",
  "simliApiKey",
  "anamApiKey",
  "liveavatarApiKey",
] as const;

function mergeStaticStatePreservingSecrets(incomingRaw: string): string {
  try {
    const incoming = JSON.parse(incomingRaw) as Record<string, any>;
    if (!incoming || typeof incoming !== "object") return incomingRaw;
    const localRaw = window.localStorage.getItem("deutschdeck-static-state-v1");
    if (!localRaw) return incomingRaw;
    const local = JSON.parse(localRaw) as Record<string, any>;
    if (!local?.settings || typeof local.settings !== "object") return incomingRaw;
    const mergedSettings: Record<string, any> = {
      ...(incoming.settings && typeof incoming.settings === "object" ? incoming.settings : {}),
    };
    for (const field of STATIC_LOCAL_SECRET_FIELDS) {
      if (local.settings[field]) {
        mergedSettings[field] = local.settings[field];
      }
    }
    incoming.settings = mergedSettings;
    return JSON.stringify(incoming);
  } catch {
    return incomingRaw;
  }
}

function parseLocationHash(): {
  view: ViewId;
  practiceTab?: PracticeTab;
  reviewTab?: ReviewTab;
  openDailySession?: boolean;
} {
  const hash = window.location.hash.replace("#", "").trim().toLowerCase();
  if (hash === "daily") return { view: "today", openDailySession: true };
  if (hash === "exams") return { view: "exams" };
  if (hash === "studio" || hash === "practice") return { view: "practice" };
  if (hash === "topics") return { view: "practice", practiceTab: "topics" };
  if (hash === "cheatsheet" || hash === "guide") return { view: "review", reviewTab: "guide" };
  if (hash === "mistakes" || hash === "review") return { view: "review", reviewTab: "mistakes" };
  return { view: "today" };
}

function mapLegacyViewToSimple(v: string): {
  view: ViewId;
  reviewTab?: ReviewTab;
  openDailySession?: boolean;
} {
  if (v === "daily") return { view: "today", openDailySession: true };
  if (v === "exams") return { view: "exams" };
  if (v === "studio" || v === "practice") return { view: "practice" };
  if (v === "cheatsheet") return { view: "review", reviewTab: "guide" };
  if (v === "mistakes" || v === "review") return { view: "review", reviewTab: "mistakes" };
  return { view: "today" };
}

function readAutoPreparePref(): boolean {
  try {
    const raw = window.localStorage.getItem(AUTO_PREPARE_STORAGE_KEY);
    if (raw === "false" || raw === "0") return false;
    return true;
  } catch {
    return true;
  }
}

export const App: React.FC = () => {
  const { lang, setLang, tx } = useI18n();
  const { themeStyle, setThemeStyle } = useThemeStyle();

  const initialRoute = useMemo(() => parseLocationHash(), []);
  const [view, setView] = useState<ViewId>(initialRoute.view);
  const [practiceTab, setPracticeTab] = useState<PracticeTab>(initialRoute.practiceTab ?? "lesen");
  const [reviewTab, setReviewTab] = useState<ReviewTab>(initialRoute.reviewTab ?? "mistakes");
  const [dailySessionOpen, setDailySessionOpen] = useState(Boolean(initialRoute.openDailySession));

  const [theme, setTheme] = useState<ThemeId>(() => {
    const stored =
      window.localStorage.getItem("deutschdeck-theme") ??
      window.localStorage.getItem("mellon-theme");
    return stored === "moria" ? "moria" : "parchment";
  });

  const [autoPrepareAi, setAutoPrepareAi] = useState<boolean>(readAutoPreparePref);
  const [mentorOpen, setMentorOpen] = useState(false);

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [content, setContent] = useState<ContentSummary | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [quota, setQuota] = useState<QuotaSnapshot | null>(null);
  const [quotaLoading, setQuotaLoading] = useState(false);
  const [quotaOpen, setQuotaOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsEverOpened, setSettingsEverOpened] = useState(false);
  const [runnerEverOpened, setRunnerEverOpened] = useState(false);
  const [ambientConfig, setAmbientConfig] = useState<AmbientConfig>(loadAmbientConfig);
  const [ambientOpen, setAmbientOpen] = useState(false);
  const [ambientEverOpened, setAmbientEverOpened] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Set<number>>(new Set());

  const [runnerState, setRunnerState] = useState<{
    open: boolean;
    title: string;
    subtitle?: string;
    items: RunnerQuestionItem[];
    block?: SectionBlock;
    mode: "drill" | "review" | "generated";
  }>({
    open: false,
    title: "",
    items: [],
    mode: "drill",
  });

  const handleToggleAutoPrepareAi = useCallback((next: boolean) => {
    setAutoPrepareAi(next);
    try {
      window.localStorage.setItem(AUTO_PREPARE_STORAGE_KEY, next ? "true" : "false");
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshQuota = useCallback(async (force = false) => {
    setQuotaLoading(true);
    try {
      const snap = await api.getQuota({ refresh: force });
      setQuota(snap);
    } catch {
      // keep previous snapshot
    } finally {
      setQuotaLoading(false);
    }
  }, []);

  const handleUpdateQuotaConfig = useCallback(async (patch: QuotaConfigPatch) => {
    const snap = await api.updateQuotaConfig(patch);
    setQuota(snap);
  }, []);

  const handleResetQuota = useCallback(async (opts: { includeManualOffset?: boolean }) => {
    const snap = await api.resetQuota(opts);
    setQuota(snap);
  }, []);

  useEffect(() => {
    bootstrapDeckAiVault("deutschdeck").catch(() => {});
    void refreshQuota(false);

    const onVaultChanged = () => void refreshQuota(true);
    const onQuotaChanged = (ev: Event) => {
      const detail = (ev as CustomEvent<{ snapshot?: QuotaSnapshot; source?: string }>)?.detail;
      if (detail?.snapshot) setQuota(detail.snapshot);
      else if (detail?.source !== "cloud") void refreshQuota(false);
    };
    window.addEventListener(VAULT_CHANGED_EVENT, onVaultChanged);
    window.addEventListener(QUOTA_CHANGED_EVENT, onQuotaChanged);
    return () => {
      window.removeEventListener(VAULT_CHANGED_EVENT, onVaultChanged);
      window.removeEventListener(QUOTA_CHANGED_EVENT, onQuotaChanged);
    };
  }, [refreshQuota]);

  useEffect(() => {
    const onCfg = (e: Event) => {
      const ce = e as CustomEvent<AmbientConfig>;
      if (ce.detail) setAmbientConfig(ce.detail);
      else setAmbientConfig(loadAmbientConfig());
    };
    window.addEventListener(AMBIENT_CHANGE_EVENT, onCfg);
    return () => window.removeEventListener(AMBIENT_CHANGE_EVENT, onCfg);
  }, []);

  const openSettings = useCallback(() => {
    setSettingsEverOpened(true);
    setSettingsOpen(true);
  }, []);

  const openAmbient = useCallback(() => {
    setAmbientEverOpened(true);
    setAmbientOpen(true);
  }, []);

  const addToast = useCallback((message: string, tone: "info" | "success" | "error" = "info") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    const leaveTimer = window.setTimeout(() => {
      toastTimersRef.current.delete(leaveTimer);
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
      const removeTimer = window.setTimeout(() => {
        toastTimersRef.current.delete(removeTimer);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 200);
      toastTimersRef.current.add(removeTimer);
    }, 3500);
    toastTimersRef.current.add(leaveTimer);
  }, []);

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      for (const timer of timers) window.clearTimeout(timer);
      timers.clear();
    };
  }, []);

  const applyTheme = useCallback((next: ThemeId) => {
    setTheme(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("deutschdeck-theme", next);
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) {
      tc.setAttribute("content", next === "moria" ? "#0f1419" : "#f6f7f9");
    }
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const refreshAiStatus = useCallback(() => {
    api
      .getAiStatus()
      .then((st) => setAiStatus(st))
      .catch(() => setAiStatus(null));
  }, []);

  const fetchAll = useCallback(async () => {
    setLoadError(null);
    try {
      const [dash, sum] = await Promise.all([
        api.getDashboard(),
        api.getContentSummary(),
      ]);
      setDashboard(dash);
      setContent(sum);
      if (dash.profile.theme === "parchment" || dash.profile.theme === "moria") {
        applyTheme(dash.profile.theme);
      }
      refreshAiStatus();
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Cannot reach the DeutschDeck local server.",
      );
    } finally {
      setLoading(false);
    }
  }, [applyTheme, refreshAiStatus]);

  const refreshDashboard = useCallback(() => {
    api
      .getDashboard()
      .then((d) => setDashboard(d))
      .catch(() => {});
    refreshAiStatus();
  }, [refreshAiStatus]);

  useEffect(() => {
    if (loading) return;
    const allowed = new Set(DEUTSCHDECK_SYNC_KEYS);
    const cleanup = initAccountAutoSync({
      appSlug: "deutschdeck",
      collect: () => {
        const storage: Record<string, string> = {};
        for (const key of DEUTSCHDECK_SYNC_KEYS) {
          if (isSensitiveSyncKey(key)) continue;
          try {
            const val = window.localStorage.getItem(key);
            if (val !== null) storage[key] = val;
          } catch {}
        }
        return { storage, version: 1 };
      },
      apply: async (data) => {
        if (!data || typeof data !== "object") return;
        const container = data as { storage?: Record<string, unknown> };
        const entries =
          container.storage && typeof container.storage === "object"
            ? container.storage
            : (data as Record<string, unknown>);
        let staticTouched = false;
        for (const [key, rawVal] of Object.entries(entries)) {
          if (!allowed.has(key) || isSensitiveSyncKey(key)) continue;
          if (rawVal === null || rawVal === undefined) continue;
          const strVal = typeof rawVal === "string" ? rawVal : JSON.stringify(rawVal);
          try {
            if (key === "deutschdeck-static-state-v1") {
              window.localStorage.setItem(key, mergeStaticStatePreservingSecrets(strVal));
              staticTouched = true;
            } else {
              window.localStorage.setItem(key, strVal);
            }
          } catch {}
        }
        if (staticTouched && IS_STATIC_MODE) {
          try {
            const mod = await import("./lib/staticAdapter.ts");
            mod.reloadStaticStateFromStorage();
          } catch {}
        }
        const nextTheme =
          window.localStorage.getItem("deutschdeck-theme") ??
          window.localStorage.getItem("mellon-theme");
        if (nextTheme === "moria" || nextTheme === "parchment") applyTheme(nextTheme);
        const nextLang = window.localStorage.getItem("deutschdeck_lang");
        if (nextLang === "tr" || nextLang === "en") setLang(nextLang);
        setAutoPrepareAi(readAutoPreparePref());
        refreshDashboard();
      },
    });
    return cleanup;
  }, [loading, applyTheme, setLang, refreshDashboard]);

  const prefsReadyRef = useRef(false);
  useEffect(() => {
    if (loading) return;
    if (!prefsReadyRef.current) {
      prefsReadyRef.current = true;
      return;
    }
    scheduleCloudSync("deutschdeck");
  }, [loading, theme, themeStyle, lang, autoPrepareAi]);

  useEffect(() => {
    void fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    const onHash = () => {
      const parsed = parseLocationHash();
      setView(parsed.view);
      if (parsed.practiceTab) setPracticeTab(parsed.practiceTab);
      if (parsed.reviewTab) setReviewTab(parsed.reviewTab);
      if (parsed.openDailySession) setDailySessionOpen(true);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = useCallback(
    (
      next: ViewId,
      opts?: { practiceTab?: PracticeTab; reviewTab?: ReviewTab; openDailySession?: boolean },
    ) => {
      setView(next);
      setDailySessionOpen(Boolean(opts?.openDailySession));
      if (opts?.practiceTab) setPracticeTab(opts.practiceTab);
      if (opts?.reviewTab) setReviewTab(opts.reviewTab);
      const hashTarget =
        next === "today"
          ? opts?.openDailySession
            ? "daily"
            : "today"
          : next === "review"
            ? opts?.reviewTab === "guide"
              ? "cheatsheet"
              : "mistakes"
            : next;
      window.location.hash = hashTarget;
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [],
  );

  const toggleTheme = async () => {
    const next: ThemeId = theme === "parchment" ? "moria" : "parchment";
    applyTheme(next);
    try {
      await api.patchProfile({ theme: next });
    } catch {
      // persisted locally
    }
  };

  const handleLaunchDrill = useCallback(
    async (drillId: string) => {
      try {
        const [{ blockToRunnerItems }, drill] = await Promise.all([
          import("./components/PracticeRunnerModal.tsx"),
          api.getDrill(drillId),
        ]);
        setRunnerEverOpened(true);
        setRunnerState({
          open: true,
          title: drill.title,
          subtitle: drill.subtest.replace("_", " "),
          items: blockToRunnerItems(drill.block),
          block: drill.block,
          mode: "drill",
        });
      } catch (err) {
        addToast(
          err instanceof Error
            ? err.message
            : tx("Alıştırma yüklenemedi", "Could not load drill"),
          "error",
        );
      }
    },
    [addToast, tx],
  );

  const handleStartGeneratedSet = useCallback(
    async (set: GeneratedSet) => {
      try {
        const { blockToRunnerItems } = await import("./components/PracticeRunnerModal.tsx");
        setRunnerEverOpened(true);
        setRunnerState({
          open: true,
          title: set.titleDe,
          subtitle: set.titleEn,
          items: blockToRunnerItems(set.block),
          block: set.block,
          mode: "generated",
        });
      } catch (err) {
        addToast(
          err instanceof Error
            ? err.message
            : tx("Oluşturulan set açılamadı", "Could not open generated set"),
          "error",
        );
      }
    },
    [addToast, tx],
  );

  const handleLaunchWeakSpotBank = useCallback(
    async (opts?: {
      tags?: GrammarTag[];
      topicId?: TelcB1TopicId;
      subtest?: ObjectiveSubtestId;
      label?: string;
    }) => {
      try {
        const res = await api.getWeakSpotDrill({
          tags: opts?.tags,
          topicId: opts?.topicId,
          subtest: opts?.subtest,
          count: 6,
        });
        if (!res.items.length) {
          addToast(tx("Uygun soru bulunamadı.", "No matching questions found."), "info");
          return;
        }
        setRunnerEverOpened(true);
        setRunnerState({
          open: true,
          title: opts?.label || res.titleDe,
          subtitle: tx(
            `${res.items.length} hedefli telc B1 sorusu`,
            `${res.items.length} targeted telc B1 questions`,
          ),
          items: res.items,
          mode: "drill",
        });
      } catch (err) {
        addToast(
          err instanceof Error
            ? err.message
            : tx("Zayıf nokta testi açılamadı.", "Could not load weak-spot drill."),
          "error",
        );
      }
    },
    [addToast, tx],
  );

  const handleReviewDueMistakes = useCallback(async () => {
    try {
      const list = await api.listMistakes({ status: "" });
      const candidates = list.filter((m) => m.status !== "mastered").slice(0, 8);
      if (candidates.length === 0) {
        addToast(tx("Bekleyen hata yok!", "No due mistakes to review!"), "info");
        return;
      }
      const items: RunnerQuestionItem[] = [];
      for (const m of candidates) {
        try {
          const res = await api.getQuestion(m.questionId);
          items.push({
            question: res.question,
            passage: res.passage,
            audioClip: res.audioClip,
          });
        } catch {
          // skip missing
        }
      }
      if (items.length === 0) {
        addToast(tx("Tekrar soruları yüklenemedi.", "Could not resolve review questions."), "error");
        return;
      }
      setRunnerEverOpened(true);
      setRunnerState({
        open: true,
        title: tx("Hata Tekrarı", "Mistake Review"),
        subtitle: tx(
          `${items.length} aralıklı tekrar sorusu`,
          `${items.length} spaced-repetition items`,
        ),
        items,
        mode: "review",
      });
    } catch (err) {
      addToast(
        err instanceof Error
          ? err.message
          : tx("Tekrar oturumu açılamadı.", "Could not start review session."),
        "error",
      );
    }
  }, [addToast, tx]);

  const handleStartReviewItems = useCallback(
    (title: string, items: RunnerQuestionItem[]) => {
      setRunnerEverOpened(true);
      setRunnerState({
        open: true,
        title,
        subtitle: tx(
          `${items.length} aralıklı tekrar sorusu`,
          `${items.length} spaced-repetition items`,
        ),
        items,
        mode: "review",
      });
    },
    [tx],
  );

  useEffect(() => {
    const offs = [
      onAppAction("navigate", (p) => {
        const mapped = mapLegacyViewToSimple(p.view);
        navigate(mapped.view, {
          practiceTab: p.studioTab as PracticeTab | undefined,
          reviewTab: mapped.reviewTab,
          openDailySession: mapped.openDailySession,
        });
      }),
      onAppAction("settings-open", () => openSettings()),
      onAppAction("ambient-toggle", (p) => {
        if (p.open) openAmbient();
        else setAmbientOpen(false);
      }),
      onAppAction("refresh-dashboard", () => refreshDashboard()),
      onAppAction("launch-drill", (p) => void handleLaunchDrill(p.drillId)),
      onAppAction("mentor-ask", () => setMentorOpen(true)),
    ];
    return () => {
      for (const off of offs) off();
    };
  }, [navigate, openSettings, openAmbient, refreshDashboard, handleLaunchDrill]);

  const agentContext = useMemo<AppAgentContext>(
    () => ({
      lang,
      view:
        view === "today"
          ? dailySessionOpen
            ? "daily"
            : "map"
          : view === "practice"
            ? "studio"
            : view === "review"
              ? reviewTab === "guide"
                ? "cheatsheet"
                : "mistakes"
              : "exams",
      studioTab: practiceTab === "topics" ? "lesen" : practiceTab,
      theme,
      themeStyle,
      dashboard,
      content,
      setLang,
      applyTheme,
      setThemeStyle,
      applyDesignPreset: (preset) => {
        if (preset === "lotr") {
          setThemeStyle("lotr");
          document.documentElement.dataset.design = "classic";
        } else {
          setThemeStyle("standard");
          document.documentElement.dataset.design = preset;
        }
      },
      refreshDashboard,
      onStartGeneratedSet: handleStartGeneratedSet,
      onLaunchDrill: handleLaunchDrill,
    }),
    [
      lang,
      view,
      dailySessionOpen,
      reviewTab,
      practiceTab,
      theme,
      themeStyle,
      dashboard,
      content,
      setLang,
      applyTheme,
      setThemeStyle,
      refreshDashboard,
      handleStartGeneratedSet,
      handleLaunchDrill,
    ],
  );

  const navItems: Array<{ id: ViewId; label: string; icon: React.ReactNode }> = [
    { id: "today", label: tx("Bugün", "Today"), icon: <Compass size={18} aria-hidden="true" /> },
    { id: "practice", label: tx("Pratik", "Practice"), icon: <BookOpen size={18} aria-hidden="true" /> },
    { id: "exams", label: tx("Sınav", "Exams"), icon: <ScrollText size={18} aria-hidden="true" /> },
    { id: "review", label: tx("Tekrar", "Review"), icon: <ShieldAlert size={18} aria-hidden="true" /> },
  ];

  const activeModel =
    aiStatus?.selectedModel ||
    dashboard?.settings?.agyModel ||
    (IS_STATIC_MODE ? "gemini-api:gemini-4-helium-medium" : "gemini-helium-low");
  const activeTtsProvider = dashboard?.profile.ttsProvider ?? "gemini";
  const activeEdgeTier = dashboard?.settings?.edgeVoiceTier ?? "natural_distinct";
  const activeAvatarEngine = dashboard?.settings?.avatarEngine ?? "gsplat";
  const activeAvatarPersona = dashboard?.settings?.avatarPersona ?? "anna";
  const hasSimliKey = Boolean(
    dashboard?.settings?.hasSimliKey ||
      (IS_STATIC_MODE && typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_simli_key")),
  );
  const hasAnamKey = Boolean(
    dashboard?.settings?.hasAnamKey ||
      (IS_STATIC_MODE && typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_anam_key")),
  );
  const hasLiveavatarKey = Boolean(
    dashboard?.settings?.hasLiveavatarKey ||
      (IS_STATIC_MODE && typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_liveavatar_key")),
  );
  const liveavatarSandbox = Boolean(
    dashboard?.settings?.liveavatarSandbox ||
      (IS_STATIC_MODE && typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_liveavatar_sandbox") === "true"),
  );
  const hasGeminiKey = Boolean(
    dashboard?.settings?.hasGeminiKey ||
      (IS_STATIC_MODE && typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_gemini_key")),
  );

  const handleSaveAvatarPrefs = useCallback(
    (patch: {
      avatarEngine?: "gsplat" | "simli" | "anam" | "liveavatar" | "portrait" | "talkinghead3d";
      avatarPersona?: "anna" | "lukas" | "sara" | "mateo";
    }) => {
      void api
        .patchProfile(patch)
        .then(() => refreshDashboard())
        .catch(() => {});
    },
    [refreshDashboard],
  );

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        {tx("Ana içeriğe geç", "Skip to main content")}
      </a>

      {/* Clean Minimal Top Bar */}
      <header className="dd-simple-topbar">
        <div className="dd-simple-topbar-inner">
          <button
            type="button"
            className="dd-brand"
            onClick={() => navigate("today")}
            aria-label="DeutschDeck Home"
          >
            <img src={assetUrl("logo.svg")} alt="" aria-hidden="true" width={30} height={30} />
            <span>
              <span className="dd-brand-name">DeutschDeck</span>
              <span className="dd-brand-sub">telc Deutsch B1</span>
            </span>
          </button>

          <nav className="dd-desktop-nav" aria-label={tx("Ana gezinme", "Primary navigation")}>
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="dd-nav-btn"
                aria-current={view === item.id ? "page" : undefined}
                onClick={() => navigate(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="dd-topbar-actions">
            {dashboard && (
              <span
                className="dd-streak-chip"
                title={tx("Günlük seri", "Daily streak")}
              >
                <BeaconFlame size={14} active={dashboard.streakDays > 0} />
                <span>{dashboard.streakDays}</span>
              </span>
            )}

            <LanguageTogglePill compact />

            <button
              type="button"
              className="dd-icon-btn"
              data-active={mentorOpen ? "true" : undefined}
              onClick={() => setMentorOpen((v) => !v)}
              aria-label={tx("AI Tutor'u aç", "Open AI Tutor")}
              title={tx("AI Tutor", "AI Tutor")}
            >
              <Sparkles size={17} />
            </button>

            <button
              type="button"
              className="dd-icon-btn"
              onClick={toggleTheme}
              aria-label={
                theme === "parchment"
                  ? tx("Koyu tema", "Dark mode")
                  : tx("Açık tema", "Light mode")
              }
              title={
                theme === "parchment"
                  ? tx("Koyu tema", "Dark mode")
                  : tx("Açık tema", "Light mode")
              }
            >
              {theme === "parchment" ? <Moon size={17} /> : <Sun size={17} />}
            </button>

            <button
              type="button"
              className="dd-icon-btn"
              onClick={openSettings}
              aria-label={tx("Ayarlar", "Settings")}
              title={tx("Ayarlar", "Settings")}
            >
              <Settings size={17} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="dd-simple-main">
        {loading ? (
          <div className="dd-stack">
            <div className="dd-card skeleton" style={{ height: 140 }} />
            <div className="dd-card skeleton" style={{ height: 180 }} />
            <div className="dd-card skeleton" style={{ height: 120 }} />
          </div>
        ) : loadError || !dashboard ? (
          <section className="dd-card dd-stack-sm" style={{ maxWidth: 520, margin: "40px auto" }}>
            <div className="dd-row" style={{ color: "var(--danger)" }}>
              <AlertCircle size={20} aria-hidden="true" />
              <strong style={{ fontSize: "1rem" }}>
                {tx("DeutschDeck Sunucusuna Ulaşılamıyor", "DeutschDeck Unreachable")}
              </strong>
            </div>
            <p className="dd-muted" style={{ fontSize: "0.9rem", margin: 0 }}>{loadError}</p>
            <div>
              <button type="button" className="btn btn-primary" onClick={() => void fetchAll()}>
                {tx("Tekrar Dene", "Retry")}
              </button>
            </div>
          </section>
        ) : (
          <div key={view} className="view-enter">
            {view === "today" && (
              <TodayView
                dashboard={dashboard}
                aiOnline={aiStatus?.available ?? null}
                activeModel={activeModel}
                ttsProvider={activeTtsProvider}
                edgeVoiceTier={activeEdgeTier}
                autoPrepareAi={autoPrepareAi}
                onToggleAutoPrepareAi={handleToggleAutoPrepareAi}
                sessionOpen={dailySessionOpen}
                onSessionOpenChange={setDailySessionOpen}
                onNavigate={navigate}
                onLaunchWeakSpotBank={handleLaunchWeakSpotBank}
                onStartGeneratedSet={handleStartGeneratedSet}
                onReviewDueMistakes={() => void handleReviewDueMistakes()}
                onOpenSettings={openSettings}
                onRefreshDashboard={refreshDashboard}
                onToast={addToast}
              />
            )}

            {view === "practice" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <PracticeView
                  dashboard={dashboard}
                  content={content}
                  initialTab={practiceTab}
                  activeModel={activeModel}
                  aiOnline={aiStatus?.available ?? null}
                  ttsProvider={activeTtsProvider}
                  edgeVoiceTier={activeEdgeTier}
                  avatarEngine={activeAvatarEngine}
                  avatarPersona={activeAvatarPersona}
                  hasSimliKey={hasSimliKey}
                  simliFaceId={dashboard?.settings?.simliFaceId}
                  hasAnamKey={hasAnamKey}
                  anamAvatarId={dashboard?.settings?.anamAvatarId}
                  hasLiveavatarKey={hasLiveavatarKey}
                  liveavatarAvatarId={dashboard?.settings?.liveavatarAvatarId}
                  liveavatarSandbox={liveavatarSandbox}
                  hasGeminiKey={hasGeminiKey}
                  onOpenSettings={openSettings}
                  onSaveAvatarPrefs={handleSaveAvatarPrefs}
                  onLaunchDrill={handleLaunchDrill}
                  onLaunchWeakSpotBank={handleLaunchWeakSpotBank}
                  onStartGeneratedSet={handleStartGeneratedSet}
                  onToast={addToast}
                  onRefreshDashboard={refreshDashboard}
                />
              </Suspense>
            )}

            {view === "exams" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <ExamHallView
                  content={content}
                  theme={theme}
                  ttsProvider={activeTtsProvider}
                  edgeVoiceTier={activeEdgeTier}
                  activeModel={activeModel}
                  avatarEngine={activeAvatarEngine}
                  avatarPersona={activeAvatarPersona}
                  hasSimliKey={hasSimliKey}
                  simliFaceId={dashboard?.settings?.simliFaceId}
                  hasAnamKey={hasAnamKey}
                  anamAvatarId={dashboard?.settings?.anamAvatarId}
                  hasLiveavatarKey={hasLiveavatarKey}
                  liveavatarAvatarId={dashboard?.settings?.liveavatarAvatarId}
                  liveavatarSandbox={liveavatarSandbox}
                  hasGeminiKey={hasGeminiKey}
                  onOpenSettings={openSettings}
                  onSaveAvatarPrefs={handleSaveAvatarPrefs}
                  onForgeFollowup={() => navigate("review", { reviewTab: "mistakes" })}
                  onToast={addToast}
                  onRefreshDashboard={refreshDashboard}
                />
              </Suspense>
            )}

            {view === "review" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <ReviewView
                  dashboard={dashboard}
                  activeModel={activeModel}
                  initialTab={reviewTab}
                  onStartGeneratedSet={handleStartGeneratedSet}
                  onStartReviewItems={handleStartReviewItems}
                  onOpenGrammarPractice={() =>
                    navigate("practice", { practiceTab: "sprachbausteine" })
                  }
                  onToast={addToast}
                  onRefreshDashboard={refreshDashboard}
                />
              </Suspense>
            )}
          </div>
        )}
      </main>

      {/* Mobile / Android Fixed Bottom Tab Bar */}
      <nav className="dd-bottom-nav" aria-label={tx("Alt gezinme", "Mobile navigation")}>
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className="dd-bottom-tab"
            aria-current={view === item.id ? "page" : undefined}
            onClick={() => navigate(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {/* On-Demand AI Tutor Drawer (no distracting floating bubble!) */}
      {dashboard && (
        <FloatingMentorDock
          activeModel={activeModel}
          aiOnline={aiStatus?.available ?? null}
          contextHint={`Current view: ${view}${view === "practice" ? ` (${practiceTab})` : ""}`}
          agentContext={agentContext}
          onOpenSettings={openSettings}
          hideFab
          externalOpen={mentorOpen}
          onExternalOpenChange={setMentorOpen}
        />
      )}

      {/* Global Highlight-to-Translate Word Info Popover (Desktop & Android) */}
      <WordLookupPopover />

      {/* Simplified Settings Dialog */}
      {dashboard && (settingsOpen || settingsEverOpened) && (
        <Suspense fallback={null}>
          <SettingsDialog
            open={settingsOpen}
            dashboard={dashboard}
            quota={quota}
            quotaLoading={quotaLoading}
            onRefreshQuota={() => void refreshQuota(true)}
            onOpenQuota={() => {
              setSettingsOpen(false);
              setQuotaOpen(true);
              void refreshQuota(true);
            }}
            onClose={() => setSettingsOpen(false)}
            onThemeChange={applyTheme}
            onRefreshDashboard={refreshDashboard}
            onOpenAmbient={() => {
              setSettingsOpen(false);
              openAmbient();
            }}
            onToast={addToast}
            autoPrepareAi={autoPrepareAi}
            onToggleAutoPrepareAi={handleToggleAutoPrepareAi}
          />
        </Suspense>
      )}

      {quotaOpen && (
        <Suspense fallback={null}>
          <QuotaModal
            open={quotaOpen}
            quota={quota}
            loading={quotaLoading}
            onClose={() => setQuotaOpen(false)}
            onRefresh={() => refreshQuota(true)}
            onUpdateConfig={handleUpdateQuotaConfig}
            onReset={handleResetQuota}
          />
        </Suspense>
      )}

      {/* Shared Practice / Review / Generated Set Runner */}
      {(runnerState.open || runnerEverOpened) && (
        <Suspense fallback={null}>
          <PracticeRunnerModal
            open={runnerState.open}
            title={runnerState.title}
            subtitle={runnerState.subtitle}
            items={runnerState.items}
            block={runnerState.block}
            mode={runnerState.mode}
            activeModel={activeModel}
            ttsProvider={activeTtsProvider}
            edgeVoiceTier={activeEdgeTier}
            onClose={() => {
              setRunnerState((prev) => ({ ...prev, open: false }));
              refreshDashboard();
            }}
          />
        </Suspense>
      )}

      {/* Optional Ambient Screen-Deck (manual trigger from Settings -> Advanced only) */}
      {(ambientOpen || ambientEverOpened) && (
        <Suspense fallback={null}>
          <ScreenDeckOverlay
            open={ambientOpen}
            lang={lang}
            daysLeft={computeDaysUntil(dashboard?.profile.examDate, 30)}
            ambientConfig={ambientConfig}
            autoTriggered={false}
            onClose={() => setAmbientOpen(false)}
          />
        </Suspense>
      )}

      {/* Live-Region Toasts */}
      <div className="toast-container" role="status" aria-live="polite" aria-atomic="true">
        {toasts.map((t) => (
          <div key={t.id} className="toast" data-tone={t.tone} data-leaving={t.leaving ? "true" : undefined}>
            {t.tone === "success" && <CheckCircle2 size={16} aria-hidden="true" />}
            {t.tone === "error" && <AlertCircle size={16} aria-hidden="true" />}
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
