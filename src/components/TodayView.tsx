import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Compass,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Target,
} from "lucide-react";
import { SUBTEST_META } from "../../shared/constants.ts";
import type { TelcB1TopicId } from "../../shared/topicPlanner.ts";
import type {
  EdgeVoiceTier,
  GeneratedSet,
  GrammarTag,
  ObjectiveSubtestId,
  TtsProvider,
} from "../../shared/types.ts";
import {
  IS_STATIC_MODE,
  aiStreamApi,
  api,
  formatModelShortLabel,
  type DashboardResponse,
} from "../lib/api.ts";
import { useI18n } from "../lib/i18n.tsx";

const DailyQuestView = lazy(() =>
  import("./DailyQuestView.tsx").then((m) => ({ default: m.DailyQuestView })),
);

const AUTO_PREPARED_CACHE_KEY = "deutschdeck-ai-auto-prepared-v1";

interface AutoPreparedRecord {
  date: string;
  signature: string;
  setId: string;
}

function readAutoPreparedRecord(): AutoPreparedRecord | null {
  try {
    const raw = window.localStorage.getItem(AUTO_PREPARED_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AutoPreparedRecord;
    if (parsed && typeof parsed.date === "string" && typeof parsed.setId === "string") {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeAutoPreparedRecord(record: AutoPreparedRecord): void {
  try {
    window.localStorage.setItem(AUTO_PREPARED_CACHE_KEY, JSON.stringify(record));
  } catch {
    // ignore quota errors
  }
}

function localTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export interface TodayViewProps {
  dashboard: DashboardResponse;
  aiOnline: boolean | null;
  activeModel?: string;
  ttsProvider?: TtsProvider;
  edgeVoiceTier?: EdgeVoiceTier;
  autoPrepareAi: boolean;
  onToggleAutoPrepareAi: (next: boolean) => void;
  sessionOpen: boolean;
  onSessionOpenChange: (open: boolean) => void;
  onNavigate: (
    view: "today" | "practice" | "exams" | "review",
    opts?: {
      practiceTab?: "lesen" | "sprachbausteine" | "hoeren" | "schreiben" | "sprechen" | "topics";
      reviewTab?: "mistakes" | "guide";
    },
  ) => void;
  onLaunchWeakSpotBank: (opts?: {
    tags?: GrammarTag[];
    topicId?: TelcB1TopicId;
    subtest?: ObjectiveSubtestId;
    label?: string;
  }) => void;
  onStartGeneratedSet: (set: GeneratedSet) => void;
  onReviewDueMistakes: () => void;
  onOpenSettings: () => void;
  onRefreshDashboard: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
}

export const TodayView: React.FC<TodayViewProps> = ({
  dashboard,
  aiOnline,
  activeModel,
  ttsProvider = "gemini",
  edgeVoiceTier = "natural_distinct",
  autoPrepareAi,
  onToggleAutoPrepareAi,
  sessionOpen,
  onSessionOpenChange,
  onNavigate,
  onLaunchWeakSpotBank,
  onStartGeneratedSet,
  onReviewDueMistakes,
  onOpenSettings,
  onRefreshDashboard,
  onToast,
}) => {
  const { tx, fmtPct } = useI18n();
  const [recentSets, setRecentSets] = useState<GeneratedSet[]>([]);
  const [setsLoaded, setSetsLoaded] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [genStatus, setGenStatus] = useState("");
  const [genError, setGenError] = useState<string | null>(null);
  const attemptedAutoKeyRef = useRef<string>("");

  const today = localTodayIso();
  const coverage = dashboard.topicCoverage;
  const plan = coverage?.weakSpotPlan;
  const dailyQuest = dashboard.dailyQuests[0];
  const dailyDone = dailyQuest?.progressCurrent ?? 0;
  const dailyTotal = Math.max(dailyQuest?.progressTarget ?? dashboard.profile.dailyGoalMinutes, 1);
  const dailyCompleted = Boolean(dailyQuest?.completed);
  const dailyPct = Math.min(100, Math.round((dailyDone / dailyTotal) * 100));

  const readiness = dashboard.readiness;
  const modelLabel = formatModelShortLabel(activeModel);

  const loadGeneratedSets = useCallback(async () => {
    try {
      const list = await api.listGeneratedSets();
      setRecentSets(Array.isArray(list) ? list : []);
    } catch {
      setRecentSets([]);
    } finally {
      setSetsLoaded(true);
    }
  }, []);

  useEffect(() => {
    void loadGeneratedSets();
  }, [loadGeneratedSets]);

  const todaysPreparedSet = useMemo(() => {
    if (recentSets.length === 0) return null;
    const cached = readAutoPreparedRecord();
    if (cached && cached.date === today) {
      const found = recentSets.find((s) => s.id === cached.setId);
      if (found) return found;
    }
    return recentSets.find((s) => (s.createdAt || "").slice(0, 10) === today) ?? recentSets[0] ?? null;
  }, [recentSets, today]);

  const handleGenerateWeakSpotSet = useCallback(
    async (opts?: { silent?: boolean; forceRefresh?: boolean }) => {
      if (!plan || generating) return;
      const silent = Boolean(opts?.silent);
      setGenerating(true);
      setGenError(null);
      setGenStatus(
        tx(
          `${plan.topicTr} için 6 yeni B1 sorusu hazırlanıyor…`,
          `Preparing 6 fresh B1 questions for ${plan.topicEn}…`,
        ),
      );
      try {
        const generated = await aiStreamApi.generateFollowup(
          {
            focusTags: plan.focusTags,
            subtest: plan.subtest,
            count: plan.suggestedCount,
            topic: plan.topicDe,
          },
          {
            onStatus: (p) => setGenStatus(p),
          },
        );
        writeAutoPreparedRecord({
          date: today,
          signature: plan.signature,
          setId: generated.id,
        });
        setRecentSets((prev) => [generated, ...prev.filter((s) => s.id !== generated.id)]);
        if (!silent) {
          onToast(
            tx("Zayıf konu için yeni AI seti hazır!", "New AI weak-point set ready!"),
            "success",
          );
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : tx("AI soru seti oluşturulamadı.", "Could not generate AI practice set.");
        setGenError(msg);
        if (!silent) {
          onToast(msg, "error");
        }
      } finally {
        setGenerating(false);
        setGenStatus("");
      }
    },
    [plan, generating, today, tx, onToast],
  );

  // Automatic daily weak-point preparation (runs once per day/plan when AI is connected)
  useEffect(() => {
    if (sessionOpen || !setsLoaded || !plan || !autoPrepareAi || aiOnline !== true || generating) {
      return;
    }
    const autoKey = `${today}:${plan.signature}`;
    if (attemptedAutoKeyRef.current === autoKey) return;

    const cached = readAutoPreparedRecord();
    if (cached && cached.date === today && recentSets.some((s) => s.id === cached.setId)) {
      attemptedAutoKeyRef.current = autoKey;
      return;
    }

    const alreadyCreatedToday = recentSets.some(
      (s) => (s.createdAt || "").slice(0, 10) === today,
    );
    if (alreadyCreatedToday) {
      attemptedAutoKeyRef.current = autoKey;
      return;
    }

    attemptedAutoKeyRef.current = autoKey;
    void handleGenerateWeakSpotSet({ silent: true });
  }, [sessionOpen, setsLoaded, plan, autoPrepareAi, aiOnline, generating, today, recentSets, handleGenerateWeakSpotSet]);

  const weakChips = useMemo(() => {
    if (!coverage) return [];
    const grammarPicks = coverage.grammar
      .filter((g) => g.status === "weak" || g.status === "unseen")
      .slice(0, 2)
      .map((g) => ({
        key: `g:${g.tag}`,
        label: g.labelDe,
        status: g.status,
        tag: g.tag,
        topicId: undefined as TelcB1TopicId | undefined,
      }));
    const topicPicks = coverage.topics
      .filter((t) => t.status === "weak" || t.status === "unseen")
      .slice(0, 2)
      .map((t) => ({
        key: `t:${t.id}`,
        label: tx(t.labelTr, t.labelEn),
        status: t.status,
        tag: undefined as GrammarTag | undefined,
        topicId: t.id,
      }));
    return [...grammarPicks, ...topicPicks];
  }, [coverage, tx]);

  // Inline focused Daily Practice runner
  if (sessionOpen) {
    return (
      <div className="dd-stack">
        <DailyQuestView
          activeModel={activeModel}
          ttsProvider={ttsProvider}
          edgeVoiceTier={edgeVoiceTier}
          onExit={() => {
            onSessionOpenChange(false);
            onRefreshDashboard();
          }}
          onForgeFollowup={() => {
            onSessionOpenChange(false);
            onRefreshDashboard();
            void loadGeneratedSets();
          }}
          onToast={onToast}
        />
      </div>
    );
  }

  const greetingName =
    dashboard.profile.displayName && dashboard.profile.displayName !== "Wanderer"
      ? `, ${dashboard.profile.displayName}`
      : "";

  const readinessHeadline =
    readiness && readiness.overallProjected !== null
      ? `${Math.round(readiness.overallProjected)}/300`
      : readiness && readiness.writtenProjected > 0
        ? `${Math.round(readiness.writtenProjected)}/225`
        : "—";

  const readinessHint =
    readiness && readiness.overallPassProb !== null
      ? tx(`Geçme ~${fmtPct(readiness.overallPassProb)}`, `~${readiness.overallPassProb}% pass`)
      : readiness && readiness.writtenPassProb !== null
        ? tx(`Yazılı ~${fmtPct(readiness.writtenPassProb)}`, `Written ~${readiness.writtenPassProb}%`)
        : tx("Soru çözdükçe artar", "Builds as you practice");

  const coverageHeadline = coverage
    ? `${coverage.coveredGrammarCount}/${coverage.totalGrammarCount}`
    : "—";

  const coverageHint = coverage
    ? tx(
        `${coverage.coveredTopicCount}/${coverage.totalTopicCount} B1 konusu`,
        `${coverage.coveredTopicCount}/${coverage.totalTopicCount} B1 topics`,
      )
    : tx("Tüm B1 konuları", "All B1 topics");

  const goalMinutes = dashboard.profile.dailyGoalMinutes || 10;

  return (
    <div className="dd-stack">
      {/* Minimal Greeting */}
      <section className="dd-today-head">
        <div>
          <h1 className="dd-today-title">
            {tx(`Bugünkü Çalışma${greetingName}`, `Today's Study${greetingName}`)}
          </h1>
          <p className="dd-today-sub">
            {dashboard.daysUntilExam !== null
              ? tx(
                  `telc Deutsch B1 sınavına ${dashboard.daysUntilExam} gün kaldı.`,
                  `${dashboard.daysUntilExam} days until your telc Deutsch B1 exam.`,
                )
              : tx(
                  "Her gün kısa ve odaklı B1 pratiğiyle tüm konuları tamamla.",
                  "Short daily telc B1 practice covering your weak spots and every topic.",
                )}
          </p>
        </div>
        <span className="dd-chip dd-chip-primary">
          {Math.round(dashboard.today.minutesPracticed)} / {goalMinutes} {tx("dk bugün", "min today")}
        </span>
      </section>

      {/* Compact 3-Metric Strip */}
      <section className="dd-stat-row" aria-label={tx("Özet istatistikler", "Study summary")}>
        <div className="dd-stat-tile">
          <span className="dd-stat-label">{tx("Hazırlık", "Readiness")}</span>
          <span className="dd-stat-value">{readinessHeadline}</span>
          <span className="dd-stat-hint">{readinessHint}</span>
        </div>
        <div className="dd-stat-tile">
          <span className="dd-stat-label">{tx("Gramer", "Grammar")}</span>
          <span className="dd-stat-value">{coverageHeadline}</span>
          <span className="dd-stat-hint">{coverageHint}</span>
        </div>
        <div className="dd-stat-tile">
          <span className="dd-stat-label">{tx("Hatalar", "Due Review")}</span>
          <span className="dd-stat-value">{dashboard.dueReviewCount}</span>
          <span className="dd-stat-hint">
            {dashboard.completedMockExams} {tx("deneme tamam", "mocks done")}
          </span>
        </div>
      </section>

      {/* 1. Primary Hero Action: Daily Session */}
      <section className="dd-card-hero dd-stack-sm" style={{ gap: 14 }}>
        <div className="dd-row-between">
          <div className="dd-row" style={{ gap: 8 }}>
            <Compass size={19} style={{ color: "var(--primary)" }} aria-hidden="true" />
            <h2 style={{ fontSize: "1.08rem", fontWeight: 800, margin: 0 }}>
              {tx("Günlük B1 Oturumu", "Daily B1 Session")}
            </h2>
          </div>
          <span className={`dd-chip ${dailyCompleted ? "dd-chip-success" : ""}`}>
            {dailyCompleted ? (
              <>
                <CheckCircle2 size={13} aria-hidden="true" />
                {tx("Tamamlandı", "Done")}
              </>
            ) : (
              `${dailyDone} / ${dailyTotal}`
            )}
          </span>
        </div>

        <p className="dd-muted" style={{ fontSize: "0.9rem", margin: 0 }}>
          {dailyCompleted
            ? tx(
                "Harika! Bugünkü günlük oturum bitti. İstersen aşağıdan AI zayıf nokta setini çözebilirsin.",
                "Nice work! Today's session is complete. Try your AI weak-point set below.",
              )
            : tx(
                "Bekleyen hataların, zayıf gramer konuların, dinleme ve henüz görmediğin B1 konularından otomatik seçilmiş karışık set.",
                "A balanced mix of due mistakes, weak grammar, listening, and uncovered telc B1 topics.",
              )}
        </p>

        <div className="dd-progress-track" aria-label={tx("Günlük ilerleme", "Daily progress")}>
          <div
            className="dd-progress-fill"
            data-tone={dailyCompleted ? "success" : undefined}
            style={{ width: `${dailyPct}%` }}
          />
        </div>

        <div className="dd-row" style={{ marginTop: 2 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => onSessionOpenChange(true)}
            style={{ minHeight: 44, paddingInline: 20 }}
          >
            <Play size={16} aria-hidden="true" />
            {dailyCompleted
              ? tx("Günlük Seti İncele", "Review Today's Set")
              : dailyDone > 0
                ? tx(`Devam Et (${dailyTotal - dailyDone} kaldı)`, `Continue (${dailyTotal - dailyDone} left)`)
                : tx(`Günlük Pratiği Başlat (${dailyTotal} soru)`, `Start Daily Practice (${dailyTotal} items)`)}
          </button>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => onNavigate("exams")}
            style={{ minHeight: 44 }}
          >
            {tx("Deneme Sınavı", "Mock Exam")}
          </button>
        </div>
      </section>

      {/* 2. Automatic AI Weak-Point Practice Card */}
      {plan && (
        <section className="dd-card dd-card-accent dd-stack-sm" style={{ gap: 12 }}>
          <div className="dd-row-between">
            <div className="dd-row" style={{ gap: 8 }}>
              <Sparkles size={18} style={{ color: "var(--primary)" }} aria-hidden="true" />
              <h2 style={{ fontSize: "1rem", fontWeight: 800, margin: 0 }}>
                {tx("AI Zayıf Nokta Pratiği", "AI Weak-Point Practice")}
              </h2>
              <span className="dd-chip dd-chip-warn">{SUBTEST_META[plan.subtest].shortLabelDe}</span>
            </div>
            <label className="dd-toggle-label">
              <input
                type="checkbox"
                checked={autoPrepareAi}
                onChange={(e) => onToggleAutoPrepareAi(e.target.checked)}
              />
              {tx("Otomatik hazırla", "Auto-prepare")}
            </label>
          </div>

          <p className="dd-muted" style={{ fontSize: "0.88rem", margin: 0 }}>
            {tx(plan.reasonTr, plan.reasonEn)}
          </p>

          <div className="dd-row" style={{ gap: 6 }}>
            <span className="dd-chip">{tx(plan.topicTr, plan.topicEn)}</span>
            {plan.focusTags.slice(0, 3).map((tag) => (
              <span key={tag} className="dd-chip dd-chip-primary">
                {tag.replace(/_/g, " ")}
              </span>
            ))}
          </div>

          {generating ? (
            <div className="dd-row" style={{ padding: "8px 0", color: "var(--primary-ink)" }}>
              <Loader2 size={16} className="spin" aria-hidden="true" />
              <span style={{ fontSize: "0.88rem", fontWeight: 600 }}>
                {genStatus || tx("AI soruları hazırlıyor…", "AI is preparing your questions…")}
              </span>
            </div>
          ) : (
            <div className="dd-stack-sm" style={{ gap: 10 }}>
              {todaysPreparedSet && (
                <div className="dd-recent-ai-row">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: "0.9rem", fontWeight: 700, color: "var(--ink)" }} lang="de">
                      {todaysPreparedSet.titleDe}
                    </div>
                    <div className="dd-subtle" style={{ fontSize: "0.76rem" }}>
                      {SUBTEST_META[todaysPreparedSet.subtest].shortLabelDe} ·{" "}
                      {todaysPreparedSet.block.items.length} {tx("soru", "items")} · AI ({modelLabel})
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => onStartGeneratedSet(todaysPreparedSet)}
                    style={{ flexShrink: 0 }}
                  >
                    <Play size={14} aria-hidden="true" />
                    {tx("Çöz", "Start")}
                  </button>
                </div>
              )}

              {genError && (
                <div className="dd-row" style={{ color: "var(--danger)", fontSize: "0.82rem" }}>
                  <AlertCircle size={15} aria-hidden="true" />
                  <span>{genError}</span>
                </div>
              )}

              <div className="dd-row">
                {aiOnline === false ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-primary"
                      onClick={() =>
                        onLaunchWeakSpotBank({
                          tags: plan.focusTags,
                          topicId: plan.topicId,
                          subtest: plan.subtest,
                          label: tx(plan.topicTr, plan.topicEn),
                        })
                      }
                    >
                      <Target size={15} aria-hidden="true" />
                      {tx("Zayıf Konu Testi (Banka)", "Practice Weak Spot (Bank)")}
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenSettings}>
                      {IS_STATIC_MODE ? tx("AI Bağla", "Connect AI") : tx("AI Ayarları", "AI Settings")}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => void handleGenerateWeakSpotSet({ forceRefresh: true })}
                    >
                      <RefreshCw size={15} aria-hidden="true" />
                      {todaysPreparedSet
                        ? tx("Yeni AI Seti Üret", "Generate New Set")
                        : tx("AI ile 6 Soru Hazırla", "Prepare 6 AI Questions")}
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      onClick={() =>
                        onLaunchWeakSpotBank({
                          tags: plan.focusTags,
                          topicId: plan.topicId,
                          subtest: plan.subtest,
                          label: tx(plan.topicTr, plan.topicEn),
                        })
                      }
                    >
                      {tx("Hızlı banka seti", "Quick bank drill")}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {recentSets.length > 1 && (
            <details style={{ marginTop: 2 }}>
              <summary className="dd-subtle" style={{ fontSize: "0.78rem", fontWeight: 600, cursor: "pointer" }}>
                {tx(`Önceki AI setleri (${recentSets.length - 1})`, `Previous AI sets (${recentSets.length - 1})`)}
              </summary>
              <div className="dd-stack-sm" style={{ gap: 6, marginTop: 8 }}>
                {recentSets
                  .filter((s) => s.id !== todaysPreparedSet?.id)
                  .slice(0, 3)
                  .map((s) => (
                    <div key={s.id} className="dd-recent-ai-row">
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: "0.84rem", fontWeight: 600 }} lang="de">
                          {s.titleDe}
                        </div>
                        <div className="dd-subtle" style={{ fontSize: "0.74rem" }}>
                          {SUBTEST_META[s.subtest].shortLabelDe} · {s.block.items.length}{" "}
                          {tx("soru", "items")}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onStartGeneratedSet(s)}
                      >
                        {tx("Aç", "Open")}
                      </button>
                    </div>
                  ))}
              </div>
            </details>
          )}
        </section>
      )}

      {/* 3. Due Mistakes Shortcut */}
      {dashboard.dueReviewCount > 0 && (
        <section className="dd-card dd-row-between">
          <div className="dd-row" style={{ gap: 10 }}>
            <RotateCcw size={18} style={{ color: "var(--accent-gold)" }} aria-hidden="true" />
            <div>
              <div style={{ fontSize: "0.94rem", fontWeight: 700 }}>
                {tx(
                  `${dashboard.dueReviewCount} hata tekrarı bekliyor`,
                  `${dashboard.dueReviewCount} mistakes due for review`,
                )}
              </div>
              <div className="dd-subtle" style={{ fontSize: "0.78rem" }}>
                {tx("Kısa aralıklı tekrar ile kalıcı öğren.", "Quick spaced repetition to lock them in.")}
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onReviewDueMistakes}>
            {tx("Şimdi Tekrar Et", "Review Now")}
          </button>
        </section>
      )}

      {/* 4. Compact B1 Topics Coverage Strip */}
      {coverage && (
        <section className="dd-card dd-stack-sm" style={{ gap: 12 }}>
          <div className="dd-row-between">
            <div>
              <h2 style={{ fontSize: "0.98rem", fontWeight: 800, margin: 0 }}>
                {tx("telc B1 Konu Kapsamı", "telc B1 Topic Coverage")}
              </h2>
              <p className="dd-subtle" style={{ fontSize: "0.78rem", margin: "2px 0 0" }}>
                {tx(
                  `Gramer ${coverage.coveredGrammarCount}/${coverage.totalGrammarCount} · Konular ${coverage.coveredTopicCount}/${coverage.totalTopicCount} (${coverage.coveragePct}%)`,
                  `Grammar ${coverage.coveredGrammarCount}/${coverage.totalGrammarCount} · Topics ${coverage.coveredTopicCount}/${coverage.totalTopicCount} (${coverage.coveragePct}%)`,
                )}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => onNavigate("practice", { practiceTab: "topics" })}
            >
              {tx("Tümü", "All topics")}
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>

          <div className="dd-progress-track">
            <div className="dd-progress-fill" style={{ width: `${coverage.coveragePct}%` }} />
          </div>

          <div className="dd-row" style={{ gap: 8 }}>
            {weakChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                className={`dd-chip dd-chip-btn ${
                  chip.status === "weak" ? "dd-chip-warn" : ""
                }`}
                onClick={() =>
                  onLaunchWeakSpotBank({
                    tags: chip.tag ? [chip.tag] : undefined,
                    topicId: chip.topicId,
                    label: chip.label,
                  })
                }
              >
                {chip.label}
                <ArrowRight size={12} aria-hidden="true" />
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
