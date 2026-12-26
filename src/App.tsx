import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  BookMarked,
  BookOpen,
  CheckCircle2,
  Compass,
  Flame,
  Map,
  Monitor,
  Moon,
  ScrollText,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
} from "lucide-react";
import type { GeneratedSet, SectionBlock, ThemeId } from "../shared/types.ts";
import {
  IS_STATIC_MODE,
  api,
  formatModelShortLabel,
  type AiStatusResponse,
  type ContentSummary,
  type DashboardResponse,
} from "./lib/api.ts";
import { assetUrl } from "./lib/assets.ts";
import { useThemeStyle } from "./lib/themeStyle.tsx";
import {
  AMBIENT_CHANGE_EVENT,
  loadAmbientConfig,
  type AmbientConfig,
} from "./lib/ambientConfig.ts";
import { computeDaysUntil } from "./lib/cheatSheetProgress.ts";
import { BeaconFlame } from "./components/Icons.tsx";
import { ThemeAtmosphere } from "./components/ThemeAtmosphere.tsx";
import { FloatingMentorDock } from "./components/FloatingMentorDock.tsx";
import { JourneyView } from "./components/JourneyView.tsx";
import type { StudioTab } from "./components/SkillStudioView.tsx";
import type { RunnerQuestionItem } from "./components/PracticeRunnerModal.tsx";

const DailyQuestView = lazy(() =>
  import("./components/DailyQuestView.tsx").then((m) => ({ default: m.DailyQuestView })),
);
const ExamHallView = lazy(() =>
  import("./components/ExamHallView.tsx").then((m) => ({ default: m.ExamHallView })),
);
const SkillStudioView = lazy(() =>
  import("./components/SkillStudioView.tsx").then((m) => ({ default: m.SkillStudioView })),
);
const MistakeLedgerView = lazy(() =>
  import("./components/MistakeLedgerView.tsx").then((m) => ({ default: m.MistakeLedgerView })),
);
const CheatSheetView = lazy(() =>
  import("./components/cheatSheet/CheatSheetView.tsx").then((m) => ({ default: m.CheatSheetView })),
);
const ScreenDeckOverlay = lazy(() =>
  import("./components/cheatSheet/ScreenDeckOverlay.tsx").then((m) => ({ default: m.ScreenDeckOverlay })),
);
const SettingsDialog = lazy(() =>
  import("./components/SettingsDialog.tsx").then((m) => ({ default: m.SettingsDialog })),
);
const PracticeRunnerModal = lazy(() =>
  import("./components/PracticeRunnerModal.tsx").then((m) => ({ default: m.PracticeRunnerModal })),
);

const ViewLoadingFallback: React.FC = () => (
  <div className="stack">
    <div className="card skeleton" style={{ height: 180 }} />
    <div className="card skeleton" style={{ height: 240 }} />
  </div>
);

type ViewId = "map" | "daily" | "exams" | "studio" | "cheatsheet" | "mistakes";

interface ToastItem {
  id: number;
  message: string;
  tone: "info" | "success" | "error";
  leaving?: boolean;
}

function getInitialView(): ViewId {
  const hash = window.location.hash.replace("#", "").trim().toLowerCase();
  if (hash === "daily" || hash === "exams" || hash === "studio" || hash === "cheatsheet" || hash === "mistakes") {
    return hash;
  }
  return "map";
}

export const App: React.FC = () => {
  const { isStandard, toggleThemeStyle } = useThemeStyle();
  const [view, setView] = useState<ViewId>(getInitialView);
  const [studioTab, setStudioTab] = useState<StudioTab>("lesen");
  const [theme, setTheme] = useState<ThemeId>(() => {
    const stored =
      window.localStorage.getItem("deutschdeck-theme") ??
      window.localStorage.getItem("mellon-theme");
    return stored === "moria" ? "moria" : "parchment";
  });

  const [dashboard, setDashboard] = useState<DashboardResponse | null>(null);
  const [content, setContent] = useState<ContentSummary | null>(null);
  const [aiStatus, setAiStatus] = useState<AiStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsEverOpened, setSettingsEverOpened] = useState(false);
  const [runnerEverOpened, setRunnerEverOpened] = useState(false);
  const [ambientConfig, setAmbientConfig] = useState<AmbientConfig>(loadAmbientConfig);
  const [ambientOpen, setAmbientOpen] = useState(() =>
    typeof window !== "undefined" && window.location.hash.replace("#", "").trim().toLowerCase() === "ambient",
  );
  const [ambientAuto, setAmbientAuto] = useState(false);
  const [ambientEverOpened, setAmbientEverOpened] = useState(ambientOpen);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Set<number>>(new Set());
  const idleTimerRef = useRef<number | null>(null);
  const navRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const active = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!active || typeof active.scrollIntoView !== "function") return;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    active.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }, [view]);

  // Shared Practice Runner Modal State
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

  const openSettings = useCallback(() => {
    setSettingsEverOpened(true);
    setSettingsOpen(true);
  }, []);

  const openAmbient = useCallback((isAuto = false) => {
    setAmbientEverOpened(true);
    setAmbientAuto(isAuto);
    setAmbientOpen(true);
  }, []);

  // Sync Ambient / OLED config changes from SettingsDialog
  useEffect(() => {
    const onCfg = (e: Event) => {
      const ce = e as CustomEvent<AmbientConfig>;
      if (ce.detail) setAmbientConfig(ce.detail);
      else setAmbientConfig(loadAmbientConfig());
    };
    window.addEventListener(AMBIENT_CHANGE_EVENT, onCfg);
    return () => window.removeEventListener(AMBIENT_CHANGE_EVENT, onCfg);
  }, []);

  // Global idle detector -> automatically launches OLED-safe B1 Screen-Deck inside DeutschDeck
  useEffect(() => {
    if (!ambientConfig.idleEnabled || ambientOpen) return;
    if (ambientConfig.skipDuringExam && view === "exams") return;

    const ms = Math.max(1, ambientConfig.idleMinutes) * 60_000;
    const arm = () => {
      if (idleTimerRef.current !== null) window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = window.setTimeout(() => {
        if (!document.hidden) openAmbient(true);
      }, ms);
    };

    arm();
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "scroll"];
    for (const ev of events) window.addEventListener(ev, arm, { passive: true });
    return () => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
        idleTimerRef.current = null;
      }
      for (const ev of events) window.removeEventListener(ev, arm);
    };
  }, [ambientConfig, ambientOpen, view, openAmbient]);

  // Ctrl+Shift+A shortcut & #ambient hash trigger
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        openAmbient(false);
      }
    };
    const onHashAmbient = () => {
      if (window.location.hash.replace("#", "").trim().toLowerCase() === "ambient") {
        openAmbient(false);
      }
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHashAmbient);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHashAmbient);
    };
  }, [openAmbient]);

  const addToast = useCallback((message: string, tone: "info" | "success" | "error" = "info") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-3), { id, message, tone }]);
    const leaveTimer = window.setTimeout(() => {
      toastTimersRef.current.delete(leaveTimer);
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
      const removeTimer = window.setTimeout(() => {
        toastTimersRef.current.delete(removeTimer);
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 200);
      toastTimersRef.current.add(removeTimer);
    }, 4000);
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
          : "Cannot reach the DeutschDeck local server (expected at http://127.0.0.1:3847).",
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
    fetchAll();
  }, [fetchAll]);

  useEffect(() => {
    const onHash = () => setView(getInitialView());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const navigate = useCallback((next: ViewId, opts?: { studioTab?: string }) => {
    setView(next);
    window.location.hash = next;
    if (opts?.studioTab) {
      setStudioTab(opts.studioTab as StudioTab);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const toggleTheme = async () => {
    const next: ThemeId = theme === "parchment" ? "moria" : "parchment";
    applyTheme(next);
    try {
      await api.patchProfile({ theme: next });
    } catch {
      // Theme still persisted locally
    }
  };

  const handleLaunchDrill = async (drillId: string) => {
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
      addToast(err instanceof Error ? err.message : "Could not load drill", "error");
    }
  };

  const handleStartGeneratedSet = async (set: GeneratedSet) => {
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
      addToast(err instanceof Error ? err.message : "Could not open generated set", "error");
    }
  };

  const handleStartReviewItems = (title: string, items: RunnerQuestionItem[]) => {
    setRunnerEverOpened(true);
    setRunnerState({
      open: true,
      title,
      subtitle: `${items.length} spaced-repetition items`,
      items,
      mode: "review",
    });
  };

  const navItems: Array<{ id: ViewId; label: string; icon: React.ReactNode }> = isStandard
    ? [
        { id: "map", label: "Overview", icon: <Map size={15} aria-hidden="true" /> },
        { id: "daily", label: "Daily", icon: <Compass size={15} aria-hidden="true" /> },
        { id: "exams", label: "Mock Exams", icon: <ScrollText size={15} aria-hidden="true" /> },
        { id: "studio", label: "Practice", icon: <BookOpen size={15} aria-hidden="true" /> },
        { id: "cheatsheet", label: "Cheat Sheet", icon: <BookMarked size={15} aria-hidden="true" /> },
        { id: "mistakes", label: "Mistakes", icon: <ShieldAlert size={15} aria-hidden="true" /> },
      ]
    : [
        { id: "map", label: "Die Karte", icon: <Map size={16} aria-hidden="true" /> },
        { id: "daily", label: "Tagesmarsch", icon: <Compass size={16} aria-hidden="true" /> },
        { id: "exams", label: "Prüfungshalle", icon: <ScrollText size={16} aria-hidden="true" /> },
        { id: "studio", label: "Übungskammern", icon: <BookOpen size={16} aria-hidden="true" /> },
        { id: "cheatsheet", label: "Grammatik-Kodex", icon: <BookMarked size={16} aria-hidden="true" /> },
        { id: "mistakes", label: "Fehlerbuch", icon: <ShieldAlert size={16} aria-hidden="true" /> },
      ];

  const activeModel =
    aiStatus?.selectedModel ||
    dashboard?.settings?.agyModel ||
    (IS_STATIC_MODE ? "gemini-api:gemini-4-helium-medium" : "gemini-helium-low");
  const modelShort = formatModelShortLabel(activeModel);
  const aiPillLabel = IS_STATIC_MODE && aiStatus && !aiStatus.available ? "Setup AI" : modelShort;
  const activeTtsProvider = dashboard?.profile.ttsProvider ?? "gemini";
  const activeEdgeTier = dashboard?.settings?.edgeVoiceTier ?? "natural_distinct";

  return (
    <div className="app-shell">
      <ThemeAtmosphere theme={theme} />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      {/* Compact Sticky Storybook Header */}
      <header className="app-header">
        <div className="app-header-inner">
          <button
            type="button"
            className="brand-button"
            onClick={() => navigate("map")}
            aria-label="DeutschDeck Home"
          >
            <img
              src={assetUrl("logo.svg")}
              alt=""
              aria-hidden="true"
              className="brand-logo-badge"
              width={38}
              height={38}
              decoding="async"
            />
            <span className="brand-wordmark">
              <span className="brand-title">DeutschDeck</span>
              <span className="brand-sub">{isStandard ? "telc Deutsch B1" : "Storybook Mode"}</span>
            </span>
          </button>

          <nav ref={navRef} className="primary-nav" aria-label="Primary navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className="nav-tab"
                aria-current={view === item.id ? "page" : undefined}
                onClick={() => navigate(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              className="ai-status-pill"
              onClick={openSettings}
              title={
                IS_STATIC_MODE
                  ? `Cloud AI Engine: ${activeModel} (${aiStatus?.available ? "Connected" : "Setup AI in Settings"}). Click to configure.`
                  : `Local agy AI Engine: ${activeModel} (${aiStatus?.available ? "Connected" : "Checking / Offline"}). Click to configure.`
              }
            >
              <span
                className="ai-dot"
                data-online={aiStatus ? (aiStatus.available ? "true" : "false") : undefined}
                aria-hidden="true"
              />
              <span className="ai-status-pill-label">{aiPillLabel}</span>
            </button>

            {dashboard && (
              <span className="streak-pill" title={isStandard ? "Daily Streak" : "Daily Beacon Streak"}>
                <span className={!isStandard && dashboard.streakDays > 0 ? "anim-beacon" : undefined} style={{ display: "inline-flex" }}>
                  <BeaconFlame size={15} active={dashboard.streakDays > 0} />
                </span>
                <span>{dashboard.streakDays}</span>
              </span>
            )}

            <button
              type="button"
              className="style-toggle-pill"
              onClick={toggleThemeStyle}
              aria-pressed={isStandard}
              title={
                isStandard
                  ? "LOTR theme disabled (Broadsheet & Carbon active). Click to re-enable LOTR storybook theme."
                  : "Click to disable LOTR theme and use the Broadsheet & Carbon design language (SignalDeck / SchnappDeck)."
              }
            >
              {isStandard ? "STUDIO" : "LOTR"}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={toggleTheme}
              aria-label={
                isStandard
                  ? theme === "parchment"
                    ? "Switch to Carbon (Dark)"
                    : "Switch to Paper (Light)"
                  : theme === "parchment"
                    ? "Switch to Mordor (Dark)"
                    : "Switch to Rivendell · Elfen (Light)"
              }
              title={
                isStandard
                  ? theme === "parchment"
                    ? "Switch to Carbon (Dark)"
                    : "Switch to Paper (Light)"
                  : theme === "parchment"
                    ? "Switch to Mordor (Dark)"
                    : "Switch to Rivendell · Elfen (Light)"
              }
              style={{
                color: isStandard
                  ? "var(--ink)"
                  : theme === "parchment"
                    ? "#C53E39"
                    : "#FFCA64",
              }}
            >
              {isStandard
                ? theme === "parchment"
                  ? <Moon size={17} />
                  : <Sun size={17} />
                : theme === "parchment"
                  ? <Flame size={18} />
                  : <Sparkles size={18} />}
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-icon dd-ambient-btn"
              onClick={() => openAmbient(false)}
              aria-label="Open OLED Ambient Screen-Deck"
              title={`Ambient / OLED Ekran Koruyucu (Oto: ${ambientConfig.idleEnabled ? `${ambientConfig.idleMinutes} dk` : "Kapalı"} · Ctrl+Shift+A)`}
            >
              <Monitor size={17} />
            </button>

            <button
              type="button"
              className="btn btn-ghost btn-icon"
              onClick={openSettings}
              aria-label="Open Settings"
              title={isStandard ? "Settings & Voice Studio" : "Settings & Voice Forge"}
            >
              <Settings size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="main-content" className="app-main">
        {loading ? (
          <div className="stack">
            <div className="hero-grid">
              <div className="card skeleton" style={{ height: 270 }} />
              <div className="card skeleton" style={{ height: 270 }} />
            </div>
            <div className="card skeleton" style={{ height: 300 }} />
          </div>
        ) : loadError || !dashboard ? (
          <section className="card stack" style={{ maxWidth: 640, margin: "var(--space-10) auto" }}>
            <div className="row" style={{ color: "var(--danger)" }}>
              <AlertCircle size={22} aria-hidden="true" />
              <h1 className="card-title">DeutschDeck Server Unreachable</h1>
            </div>
            <p style={{ color: "var(--ink-muted)" }}>{loadError}</p>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-subtle)" }}>
              Make sure the local Express server is running on port 3847 (<code>npm run dev</code>).
            </p>
            <div>
              <button type="button" className="btn btn-primary" onClick={fetchAll}>
                Retry Connection
              </button>
            </div>
          </section>
        ) : (
          <div key={view} className="view-enter">
            {view === "map" && (
              <JourneyView
                dashboard={dashboard}
                content={content}
                theme={theme}
                onNavigate={navigate}
                onLaunchDrill={handleLaunchDrill}
              />
            )}

            {view === "daily" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <DailyQuestView
                  activeModel={activeModel}
                  ttsProvider={activeTtsProvider}
                  edgeVoiceTier={activeEdgeTier}
                  onExit={() => {
                    refreshDashboard();
                    navigate("map");
                  }}
                  onForgeFollowup={() => {
                    refreshDashboard();
                    navigate("mistakes");
                  }}
                  onToast={addToast}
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
                  onForgeFollowup={() => navigate("mistakes")}
                  onToast={addToast}
                  onRefreshDashboard={refreshDashboard}
                />
              </Suspense>
            )}

            {view === "studio" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <SkillStudioView
                  content={content}
                  initialTab={studioTab}
                  activeModel={activeModel}
                  ttsProvider={activeTtsProvider}
                  edgeVoiceTier={activeEdgeTier}
                  onLaunchDrill={handleLaunchDrill}
                  onOpenCheatSheet={() => navigate("cheatsheet")}
                  onToast={addToast}
                  onRefreshDashboard={refreshDashboard}
                />
              </Suspense>
            )}

            {view === "cheatsheet" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <CheatSheetView
                  examDate={dashboard.profile.examDate}
                  weakGrammarTags={dashboard.weakestGrammarTags.map((w) => w.tag)}
                  onOpenStudioGrammar={() => navigate("studio", { studioTab: "sprachbausteine" })}
                  onToast={addToast}
                />
              </Suspense>
            )}

            {view === "mistakes" && (
              <Suspense fallback={<ViewLoadingFallback />}>
                <MistakeLedgerView
                  dashboard={dashboard}
                  activeModel={activeModel}
                  onStartGeneratedSet={handleStartGeneratedSet}
                  onStartReviewItems={handleStartReviewItems}
                  onToast={addToast}
                  onRefreshDashboard={refreshDashboard}
                />
              </Suspense>
            )}
          </div>
        )}
      </main>

      <footer className="app-footer">
        {isStandard
          ? IS_STATIC_MODE
            ? `DeutschDeck · Broadsheet & Carbon Edition · telc Deutsch B1 Studio · Cloud AI (${aiStatus?.available ? modelShort : "Setup AI"})`
            : `DeutschDeck · Broadsheet & Carbon Edition · Local telc Deutsch B1 Studio powered by agy (${modelShort})`
          : IS_STATIC_MODE
            ? `DeutschDeck · Rivendell · Elfen & Mordor · Schatten & Feuer · Static telc Deutsch B1 Studio · Cloud AI (${aiStatus?.available ? modelShort : "Setup AI"})`
            : `DeutschDeck · Rivendell · Elfen & Mordor · Schatten & Feuer · Local-first telc Deutsch B1 Studio powered by agy (${modelShort})`}
      </footer>

      {/* Floating Meister Gandor AI Mentor Dock */}
      {dashboard && (
        <FloatingMentorDock
          activeModel={activeModel}
          aiOnline={aiStatus?.available ?? null}
          contextHint={`Current view: ${view}${view === "studio" ? ` (${studioTab})` : ""}`}
          onOpenSettings={openSettings}
        />
      )}

      {/* Settings Native <dialog> (lazy-mounted on first open) */}
      {dashboard && (settingsOpen || settingsEverOpened) && (
        <Suspense fallback={null}>
          <SettingsDialog
            open={settingsOpen}
            dashboard={dashboard}
            onClose={() => setSettingsOpen(false)}
            onThemeChange={applyTheme}
            onRefreshDashboard={refreshDashboard}
            onOpenAmbient={() => {
              setSettingsOpen(false);
              openAmbient(false);
            }}
            onToast={addToast}
          />
        </Suspense>
      )}

      {/* Shared Practice / Review / Generated Set Runner (lazy-mounted on first open) */}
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

      {/* Integrated OLED-Safe Ambient Screen-Deck / Screensaver */}
      {(ambientOpen || ambientEverOpened) && (
        <Suspense fallback={null}>
          <ScreenDeckOverlay
            open={ambientOpen}
            daysLeft={computeDaysUntil(dashboard?.profile.examDate, 30)}
            ambientConfig={ambientConfig}
            autoTriggered={ambientAuto}
            onClose={() => {
              setAmbientOpen(false);
              setAmbientAuto(false);
              if (window.location.hash.replace("#", "").trim().toLowerCase() === "ambient") {
                window.location.hash = view;
              }
            }}
          />
        </Suspense>
      )}

      {/* Accessible Live-Region Toasts */}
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
