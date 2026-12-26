import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from "react";
import {
  Clock,
  Eye,
  EyeOff,
  Flag,
  Loader2,
  Play,
  RotateCcw,
  Send,
  AlertCircle,
} from "lucide-react";
import { EXAM_DURATIONS } from "../../shared/constants.ts";
import { cancelDialogClose, closeDialogAnimated } from "../lib/dialogMotion.ts";
import type {
  BaseQuestion,
  EdgeVoiceTier,
  ExamSession,
  MockExam,
  SubtestId,
  ThemeId,
  TtsProvider,
} from "../../shared/types.ts";
import { api, countWords, formatDuration, type ContentSummary, type ExamSummaryItem } from "../lib/api.ts";
import { assetUrl } from "../lib/assets.ts";
import { AudioPlayer } from "./AudioPlayer.tsx";
import { WaxSealSvg } from "./Icons.tsx";
import { FellowshipCompanion } from "./FellowshipCompanion.tsx";
import { useThemeStyle } from "../lib/themeStyle.tsx";

const WaxSealScorecard = lazy(() =>
  import("./WaxSealScorecard.tsx").then((m) => ({ default: m.WaxSealScorecard })),
);

interface ExamTimerProps {
  sessionId: string;
  initialRemaining: number;
  initialElapsed: number;
  remainingRef: React.MutableRefObject<number>;
  elapsedRef: React.MutableRefObject<number>;
}

const ExamTimer: React.FC<ExamTimerProps> = React.memo(
  ({ sessionId, initialRemaining, initialElapsed, remainingRef, elapsedRef }) => {
    const [remaining, setRemaining] = useState(initialRemaining);

    useEffect(() => {
      setRemaining(initialRemaining);
      remainingRef.current = initialRemaining;
      elapsedRef.current = initialElapsed;
    }, [sessionId, initialRemaining, initialElapsed, remainingRef, elapsedRef]);

    useEffect(() => {
      const timer = window.setInterval(() => {
        remainingRef.current = Math.max(0, remainingRef.current - 1);
        elapsedRef.current += 1;
        setRemaining(remainingRef.current);
      }, 1000);
      return () => window.clearInterval(timer);
    }, [sessionId, remainingRef, elapsedRef]);

    return (
      <div
        className="exam-timer"
        data-urgent={remaining < 300 ? "true" : "false"}
        aria-live="off"
        aria-label={`Time remaining: ${formatDuration(remaining)}`}
      >
        <Clock size={16} aria-hidden="true" />
        <span>{formatDuration(remaining)}</span>
      </div>
    );
  },
);
ExamTimer.displayName = "ExamTimer";

interface ExamHallViewProps {
  content: ContentSummary | null;
  theme?: ThemeId;
  ttsProvider?: TtsProvider;
  edgeVoiceTier?: EdgeVoiceTier;
  onForgeFollowup: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  onRefreshDashboard: () => void;
}

type ExamLaunchMode = "full_written" | "lesen_sb" | "hoeren" | "schreiben";

const MODE_CONFIG: Record<ExamLaunchMode, { label: string; duration: number; subtests: SubtestId[]; note: string }> = {
  full_written: {
    label: "Full Written (150m)",
    duration: EXAM_DURATIONS.fullWrittenSeconds,
    subtests: [
      "lesen_t1",
      "lesen_t2",
      "lesen_t3",
      "sprachbausteine_t1",
      "sprachbausteine_t2",
      "hoeren_t1",
      "hoeren_t2",
      "hoeren_t3",
      "schreiben",
    ],
    note: "225 pts · Official written",
  },
  lesen_sb: {
    label: "Lesen + SB (90m)",
    duration: EXAM_DURATIONS.lesenSprachbausteineSeconds,
    subtests: ["lesen_t1", "lesen_t2", "lesen_t3", "sprachbausteine_t1", "sprachbausteine_t2"],
    note: "Reading & Language Elements (105 pts)",
  },
  hoeren: {
    label: "Hören (30m)",
    duration: EXAM_DURATIONS.hoerenSeconds,
    subtests: ["hoeren_t1", "hoeren_t2", "hoeren_t3"],
    note: "Strict 1× / 2× neural voice replay limits",
  },
  schreiben: {
    label: "Schreiben (30m)",
    duration: EXAM_DURATIONS.schreibenSeconds,
    subtests: ["schreiben"],
    note: "Letter or email task (45 pts)",
  },
};

const SECTION_LABELS: Record<SubtestId, string> = {
  lesen_t1: "Lesen T1",
  lesen_t2: "Lesen T2",
  lesen_t3: "Lesen T3",
  sprachbausteine_t1: "SB T1",
  sprachbausteine_t2: "SB T2",
  hoeren_t1: "Hören T1",
  hoeren_t2: "Hören T2",
  hoeren_t3: "Hören T3",
  schreiben: "Schreiben",
  sprechen: "Sprechen",
};

function getQuestionsForSubtest(exam: MockExam, subtest: SubtestId): BaseQuestion[] {
  switch (subtest) {
    case "lesen_t1": return exam.lesenT1.items;
    case "lesen_t2": return exam.lesenT2.items;
    case "lesen_t3": return exam.lesenT3.items;
    case "sprachbausteine_t1": return exam.sprachbausteineT1.items;
    case "sprachbausteine_t2": return exam.sprachbausteineT2.items;
    case "hoeren_t1": return exam.hoerenT1.items;
    case "hoeren_t2": return exam.hoerenT2.items;
    case "hoeren_t3": return exam.hoerenT3.items;
    default: return [];
  }
}

export const ExamHallView: React.FC<ExamHallViewProps> = ({
  content,
  theme = "parchment",
  ttsProvider = "edge",
  edgeVoiceTier = "multilingual_hd",
  onForgeFollowup,
  onToast,
  onRefreshDashboard,
}) => {
  const { isStandard } = useThemeStyle();
  const [sessions, setSessions] = useState<ExamSession[]>([]);
  const [loadingSessions, setLoadingSessions] = useState(true);
  const [selectedModes, setSelectedModes] = useState<Record<string, ExamLaunchMode>>({});

  // Active Exam Runner State
  const [activeExam, setActiveExam] = useState<MockExam | null>(null);
  const [activeSession, setActiveSession] = useState<ExamSession | null>(null);
  const [activeTab, setActiveTab] = useState<SubtestId>("lesen_t1");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [writingText, setWritingText] = useState("");
  const [flaggedIds, setFlaggedIds] = useState<string[]>([]);
  const [audioPlayCounts, setAudioPlayCounts] = useState<Record<string, number>>({});
  const [initialRemainingSeconds, setInitialRemainingSeconds] = useState(9000);
  const [initialElapsedSeconds, setInitialElapsedSeconds] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const [selectedGapId, setSelectedGapId] = useState<string | null>(null);
  const [launching, setLaunching] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [scorecardSession, setScorecardSession] = useState<ExamSession | null>(null);

  const confirmDialogRef = useRef<HTMLDialogElement | null>(null);
  const pointerDownOutsideRef = useRef(false);
  const dirtyRef = useRef(false);
  const remainingRef = useRef(9000);
  const elapsedRef = useRef(0);
  const autosaveTimerRef = useRef<number | null>(null);
  const scrollTimerRef = useRef<number | null>(null);
  const latestStateRef = useRef({
    answers: {} as Record<string, string>,
    writingText: "",
    flaggedIds: [] as string[],
    audioPlayCounts: {} as Record<string, number>,
  });

  latestStateRef.current = { answers, writingText, flaggedIds, audioPlayCounts };

  const loadSessions = async () => {
    setLoadingSessions(true);
    try {
      const list = await api.listExamSessions();
      setSessions(Array.isArray(list) ? list : []);
    } catch {
      setSessions([]);
    } finally {
      setLoadingSessions(false);
    }
  };

  useEffect(() => {
    loadSessions();
  }, []);

  // Toggle body focus mode class
  useEffect(() => {
    document.body.dataset.focusMode = focusMode && activeExam ? "true" : "false";
    return () => {
      document.body.dataset.focusMode = "false";
    };
  }, [focusMode, activeExam]);

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
        scrollTimerRef.current = null;
      }
    };
  }, []);

  // Debounced autosave — guarded by dirtyRef & reads live timer/form refs
  useEffect(() => {
    if (!activeSession || scorecardSession || !dirtyRef.current) return;
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current);
    }
    const sessionId = activeSession.id;
    autosaveTimerRef.current = window.setTimeout(() => {
      autosaveTimerRef.current = null;
      if (!dirtyRef.current) return;
      dirtyRef.current = false;
      const latest = latestStateRef.current;
      api
        .updateExamSession(sessionId, {
          answers: latest.answers,
          writingText: latest.writingText,
          flaggedQuestionIds: latest.flaggedIds,
          audioPlayCounts: latest.audioPlayCounts,
          remainingSeconds: remainingRef.current,
          elapsedSeconds: elapsedRef.current,
        })
        .catch(() => {
          dirtyRef.current = true;
        });
    }, 1200);
    return () => {
      if (autosaveTimerRef.current !== null) {
        window.clearTimeout(autosaveTimerRef.current);
        autosaveTimerRef.current = null;
      }
    };
  }, [activeSession, scorecardSession, answers, writingText, flaggedIds, audioPlayCounts]);

  const startExam = async (examItem: ExamSummaryItem, existing?: ExamSession) => {
    setLaunching(true);
    try {
      const fullExam = await api.getExam(examItem.id);
      let sess: ExamSession;
      if (existing) {
        sess = await api.getExamSession(existing.id);
      } else {
        const mode = selectedModes[examItem.id] ?? "full_written";
        const cfg = MODE_CONFIG[mode];
        sess = await api.createExamSession({
          mode: mode === "full_written" ? "written_mock" : "subtest_practice",
          examId: examItem.id,
          subtests: cfg.subtests,
          remainingSeconds: cfg.duration,
        });
      }
      const nextRemaining = sess.remainingSeconds ?? EXAM_DURATIONS.fullWrittenSeconds;
      const nextElapsed = sess.elapsedSeconds ?? 0;
      dirtyRef.current = false;
      remainingRef.current = nextRemaining;
      elapsedRef.current = nextElapsed;
      setActiveExam(fullExam);
      setActiveSession(sess);
      setActiveTab(sess.subtests[0] ?? "lesen_t1");
      setAnswers(sess.answers ?? {});
      setWritingText(sess.writingText ?? "");
      setFlaggedIds(sess.flaggedQuestionIds ?? []);
      setAudioPlayCounts(sess.audioPlayCounts ?? {});
      setInitialRemainingSeconds(nextRemaining);
      setInitialElapsedSeconds(nextElapsed);
      setScorecardSession(null);
      setSelectedGapId(null);
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Could not launch mock exam", "error");
    } finally {
      setLaunching(false);
    }
  };

  const handleSetAnswer = (questionId: string, value: string) => {
    dirtyRef.current = true;
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const toggleFlag = (questionId: string) => {
    dirtyRef.current = true;
    setFlaggedIds((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId],
    );
  };

  const handleSubmitExam = async () => {
    if (!activeSession || !activeExam) return;
    if (autosaveTimerRef.current !== null) {
      window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = null;
    }
    dirtyRef.current = false;
    setSubmitting(true);
    try {
      const submitted = await api.submitExamSession(activeSession.id, {
        answers,
        writingText,
        elapsedSeconds: elapsedRef.current,
        remainingSeconds: remainingRef.current,
        audioPlayCounts,
      });
      closeDialogAnimated(confirmDialogRef.current);
      setScorecardSession(submitted);
      setFocusMode(false);
      onRefreshDashboard();
      loadSessions();
      onToast("Exam submitted and scored on the 300-point telc scale!", "success");
    } catch (err) {
      onToast(err instanceof Error ? err.message : "Submission failed", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const objectiveQuestions = useMemo(() => {
    if (!activeExam || !activeSession) return [];
    const list: BaseQuestion[] = [];
    for (const s of activeSession.subtests) {
      list.push(...getQuestionsForSubtest(activeExam, s));
    }
    return list;
  }, [activeExam, activeSession]);

  const answeredCount = useMemo(
    () => objectiveQuestions.filter((q) => Boolean(answers[q.id]?.trim())).length,
    [objectiveQuestions, answers],
  );

  // View 1: Official WaxSeal Scorecard after submission
  if (scorecardSession && activeExam) {
    return (
      <Suspense fallback={<div className="card skeleton" style={{ height: 320 }} />}>
        <WaxSealScorecard
          session={scorecardSession}
          exam={activeExam}
          ttsProvider={ttsProvider}
          edgeVoiceTier={edgeVoiceTier}
          onBack={() => {
            setScorecardSession(null);
            setActiveExam(null);
            setActiveSession(null);
          }}
          onForgeFollowup={onForgeFollowup}
        />
      </Suspense>
    );
  }

  // View 2: Interactive Antwortbogen Exam Workspace
  if (activeExam && activeSession) {
    const usedWordBankLetters = new Map<string, number>();
    if (activeTab === "sprachbausteine_t2") {
      for (const item of activeExam.sprachbausteineT2.items) {
        const val = answers[item.id]?.toLowerCase();
        if (val) usedWordBankLetters.set(val, item.number);
      }
    }

    const activeTabQuestions = getQuestionsForSubtest(activeExam, activeTab);
    const activeGapItem =
      activeTab === "sprachbausteine_t2"
        ? activeExam.sprachbausteineT2.items.find((it) => it.id === selectedGapId) ??
          activeExam.sprachbausteineT2.items.find((it) => !answers[it.id]) ??
          activeExam.sprachbausteineT2.items[0]
        : null;

    return (
      <div className="stack">
        {/* Sticky Exam Control Bar */}
        <div className="exam-sticky-bar">
          <div className="row">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setActiveExam(null);
                setActiveSession(null);
                setFocusMode(false);
                loadSessions();
              }}
            >
              Save & Exit
            </button>
            <div>
              <strong style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-sm)" }} lang="de">
                {activeExam.titleDe}
              </strong>
              <span className="mono" style={{ display: "block", fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
                Answered {answeredCount} / {objectiveQuestions.length}
              </span>
            </div>
          </div>

          <div className="row">
            <ExamTimer
              sessionId={activeSession.id}
              initialRemaining={initialRemainingSeconds}
              initialElapsed={initialElapsedSeconds}
              remainingRef={remainingRef}
              elapsedRef={elapsedRef}
            />

            <button
              type="button"
              className={`btn btn-sm ${focusMode ? "btn-gold" : "btn-secondary"}`}
              onClick={() => setFocusMode((f) => !f)}
              aria-pressed={focusMode}
            >
              {focusMode ? <EyeOff size={15} /> : <Eye size={15} />}
              Focus Mode
            </button>

            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                cancelDialogClose(confirmDialogRef.current);
                confirmDialogRef.current?.showModal();
              }}
            >
              <Send size={15} aria-hidden="true" />
              Submit Exam
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="tab-strip" role="tablist" aria-label="Exam sections">
          {activeSession.subtests.map((sub) => {
            const qs = getQuestionsForSubtest(activeExam, sub);
            const done = qs.filter((q) => Boolean(answers[q.id]?.trim())).length;
            return (
              <button
                key={sub}
                type="button"
                role="tab"
                aria-selected={activeTab === sub}
                className="tab-btn"
                onClick={() => setActiveTab(sub)}
              >
                <span>{SECTION_LABELS[sub]}</span>
                {qs.length > 0 && (
                  <span className="mono" style={{ fontSize: "0.72rem", opacity: 0.85 }}>
                    {done}/{qs.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Split Workspace */}
        <div className="exam-workspace">
          {/* Left Content Area */}
          <div key={activeTab} className="stack panel-enter">
            {activeTab === "lesen_t1" && (
              <div className="card stack">
                <div>
                  <p className="card-kicker">Leseverstehen Teil 1 · Globalverstehen</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {activeExam.lesenT1.instructionsDe}
                  </p>
                </div>
                <div className="card-recessed stack-sm">
                  <strong style={{ fontSize: "var(--text-xs)", textTransform: "uppercase", color: "var(--ink-subtle)" }}>
                    Überschriften (a–j)
                  </strong>
                  <div className="grid-2" style={{ gap: "var(--space-2)" }}>
                    {activeExam.lesenT1.headings.map((h) => (
                      <div key={h.key} style={{ fontSize: "var(--text-sm)" }}>
                        <strong className="mono" style={{ color: "var(--accent-gold-ink)" }}>
                          {h.key})
                        </strong>{" "}
                        <span lang="de">{h.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
                {activeExam.lesenT1.items.map((item) => {
                  const text = activeExam.lesenT1.texts.find((t) => t.id === item.passageId);
                  return (
                    <div key={item.id} id={`q-${item.id}`} className="card-recessed stack-sm">
                      <div className="row-between">
                        <span className="badge mono">Aufgabe #{item.number}</span>
                        <button
                          type="button"
                          className={`btn btn-sm ${flaggedIds.includes(item.id) ? "btn-gold" : "btn-ghost"}`}
                          onClick={() => toggleFlag(item.id)}
                        >
                          <Flag size={13} /> Flag
                        </button>
                      </div>
                      {text && <div lang="de" className="reading-text">{text.body}</div>}
                      <div className="row" style={{ gap: "0.35rem" }}>
                        {activeExam.lesenT1.headings.map((h) => (
                          <button
                            key={h.key}
                            type="button"
                            className={`btn btn-sm mono ${answers[item.id] === h.key ? "btn-primary" : "btn-secondary"}`}
                            onClick={() => handleSetAnswer(item.id, h.key)}
                            aria-pressed={answers[item.id] === h.key}
                          >
                            {h.key}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === "lesen_t2" && (
              <div className="card stack">
                <div>
                  <p className="card-kicker">Leseverstehen Teil 2 · Detailverstehen</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {activeExam.lesenT2.instructionsDe}
                  </p>
                </div>
                <div className="card-recessed stack-sm">
                  {activeExam.lesenT2.article.title && (
                    <h3 lang="de" style={{ fontFamily: "var(--font-reading)", fontSize: "1.2rem" }}>
                      {activeExam.lesenT2.article.title}
                    </h3>
                  )}
                  <div lang="de" className="reading-text" style={{ whiteSpace: "pre-line" }}>
                    {activeExam.lesenT2.article.body}
                  </div>
                </div>
                {activeExam.lesenT2.items.map((item) => (
                  <div key={item.id} id={`q-${item.id}`} className="card-recessed stack-sm">
                    <div className="row-between">
                      <strong lang="de">
                        <span className="mono">#{item.number}</span> {item.prompt}
                      </strong>
                      <button
                        type="button"
                        className={`btn btn-sm ${flaggedIds.includes(item.id) ? "btn-gold" : "btn-ghost"}`}
                        onClick={() => toggleFlag(item.id)}
                      >
                        <Flag size={13} /> Flag
                      </button>
                    </div>
                    <div className="options-stack">
                      {item.options.map((opt) => (
                        <button
                          key={opt.key}
                          type="button"
                          className="option-card"
                          data-selected={answers[item.id] === opt.key ? "true" : "false"}
                          onClick={() => handleSetAnswer(item.id, opt.key)}
                        >
                          <span className="option-key">{opt.key}</span>
                          <span lang="de">{opt.text}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "lesen_t3" && (
              <div className="card stack">
                <div>
                  <p className="card-kicker">Leseverstehen Teil 3 · Selektives Verstehen</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {activeExam.lesenT3.instructionsDe}
                  </p>
                </div>

                <div className="grid-2" style={{ gap: "var(--space-3)" }}>
                  {activeExam.lesenT3.ads.map((ad) => (
                    <div key={ad.id} className="card-recessed" style={{ padding: "var(--space-3)" }}>
                      <div className="row" style={{ marginBottom: "0.25rem" }}>
                        <span className="badge badge-gold mono">{ad.label ?? ad.id}</span>
                        {ad.title && (
                          <strong lang="de" style={{ fontSize: "var(--text-sm)" }}>
                            {ad.title}
                          </strong>
                        )}
                      </div>
                      <p lang="de" style={{ fontFamily: "var(--font-reading)", fontSize: "0.95rem", lineHeight: 1.5 }}>
                        {ad.body}
                      </p>
                    </div>
                  ))}
                </div>

                {activeExam.lesenT3.items.map((item) => (
                  <div key={item.id} id={`q-${item.id}`} className="card-recessed stack-sm">
                    <div className="row-between">
                      <strong lang="de">
                        <span className="mono">#{item.number}</span> {item.prompt}
                      </strong>
                      <button
                        type="button"
                        className={`btn btn-sm ${flaggedIds.includes(item.id) ? "btn-gold" : "btn-ghost"}`}
                        onClick={() => toggleFlag(item.id)}
                      >
                        <Flag size={13} /> Flag
                      </button>
                    </div>
                    <div className="row" style={{ gap: "0.3rem" }}>
                      {activeExam.lesenT3.ads.map((ad) => {
                        const key = (ad.label ?? ad.id).toLowerCase();
                        return (
                          <button
                            key={ad.id}
                            type="button"
                            className={`btn btn-sm mono ${answers[item.id] === key ? "btn-primary" : "btn-secondary"}`}
                            onClick={() => handleSetAnswer(item.id, key)}
                          >
                            {key}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        className={`btn btn-sm ${answers[item.id] === "x" ? "btn-danger" : "btn-secondary"}`}
                        onClick={() => handleSetAnswer(item.id, "x")}
                      >
                        x — Keine Anzeige passt
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "sprachbausteine_t1" && (
              <div className="card stack">
                <div>
                  <p className="card-kicker">Sprachbausteine Teil 1 · Lückentext</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {activeExam.sprachbausteineT1.instructionsDe}
                  </p>
                </div>
                <div className="card-recessed">
                  <div lang="de" className="reading-text" style={{ whiteSpace: "pre-line" }}>
                    {activeExam.sprachbausteineT1.letter.body}
                  </div>
                </div>
                <div className="grid-2" style={{ gap: "var(--space-3)" }}>
                  {activeExam.sprachbausteineT1.items.map((item) => (
                    <div key={item.id} id={`q-${item.id}`} className="card-recessed stack-sm">
                      <div className="row-between">
                        <span className="badge mono">Lücke #{item.number}</span>
                        <button
                          type="button"
                          className={`btn btn-sm ${flaggedIds.includes(item.id) ? "btn-gold" : "btn-ghost"}`}
                          onClick={() => toggleFlag(item.id)}
                        >
                          <Flag size={13} />
                        </button>
                      </div>
                      <div className="options-stack">
                        {item.options.map((opt) => (
                          <button
                            key={opt.key}
                            type="button"
                            className="option-card"
                            style={{ padding: "0.5rem 0.7rem" }}
                            data-selected={answers[item.id] === opt.key ? "true" : "false"}
                            onClick={() => handleSetAnswer(item.id, opt.key)}
                          >
                            <span className="option-key" style={{ minWidth: 24, height: 24 }}>{opt.key}</span>
                            <span lang="de">{opt.text}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "sprachbausteine_t2" && (
              <div className="card stack">
                <div>
                  <p className="card-kicker">Sprachbausteine Teil 2 · Wortkasten (15 Wörter)</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {activeExam.sprachbausteineT2.instructionsDe}
                  </p>
                </div>

                <div className="card-recessed">
                  <div lang="de" className="reading-text" style={{ whiteSpace: "pre-line" }}>
                    {activeExam.sprachbausteineT2.letter.body}
                  </div>
                </div>

                {/* Gap Selector Strip */}
                <div className="stack-sm">
                  <span className="field-label">Select gap, then pick a word chip below</span>
                  <div className="row" style={{ gap: "0.4rem" }}>
                    {activeExam.sprachbausteineT2.items.map((item) => {
                      const val = answers[item.id];
                      const isActive = activeGapItem?.id === item.id;
                      const wordText = val
                        ? activeExam.sprachbausteineT2.wordBank.find((w) => w.key.toLowerCase() === val.toLowerCase())?.text
                        : null;
                      return (
                        <button
                          key={item.id}
                          id={`q-${item.id}`}
                          type="button"
                          className="cloze-gap-btn"
                          data-active={isActive ? "true" : "false"}
                          data-filled={val ? "true" : "false"}
                          onClick={() => setSelectedGapId(item.id)}
                        >
                          <span>#{item.number}</span>
                          {val && (
                            <span lang="de">
                              {val}: {wordText}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Interactive Word Bank Chips */}
                <div className="card-recessed stack-sm">
                  <div className="row-between">
                    <span className="field-label">Wortkasten (a–o)</span>
                    {activeGapItem && (
                      <span className="badge badge-primary mono">
                        Assigning to gap #{activeGapItem.number}
                      </span>
                    )}
                  </div>
                  <div className="word-bank-grid">
                    {activeExam.sprachbausteineT2.wordBank.map((chip) => {
                      const key = chip.key.toLowerCase();
                      const usedByGap = usedWordBankLetters.get(key);
                      const isSelectedForActive =
                        activeGapItem && answers[activeGapItem.id]?.toLowerCase() === key;
                      return (
                        <button
                          key={chip.key}
                          type="button"
                          className="word-chip"
                          data-selected={isSelectedForActive ? "true" : "false"}
                          data-used={usedByGap && !isSelectedForActive ? "true" : "false"}
                          onClick={() => {
                            if (!activeGapItem) return;
                            handleSetAnswer(activeGapItem.id, key);
                            // Advance to next unfilled gap
                            const nextUnfilled = activeExam.sprachbausteineT2.items.find(
                              (it) => it.id !== activeGapItem.id && !answers[it.id],
                            );
                            if (nextUnfilled) setSelectedGapId(nextUnfilled.id);
                          }}
                          title={usedByGap ? `Currently used in gap #${usedByGap} (click to reassign)` : "Click to insert"}
                        >
                          <strong className="mono">{chip.key}</strong>
                          <span lang="de">{chip.text}</span>
                          {usedByGap && (
                            <span className="mono" style={{ fontSize: "0.7rem", opacity: 0.8 }}>
                              (#{usedByGap})
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {activeTab === "hoeren_t1" && (
              <div className="card stack">
                <div>
                  <p className="card-kicker">Hörverstehen Teil 1 · 1× Replay Limit</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {activeExam.hoerenT1.instructionsDe}
                  </p>
                </div>
                {activeExam.hoerenT1.clips.map((clip, idx) => {
                  const item = activeExam.hoerenT1.items[idx];
                  return (
                    <div key={clip.id} id={item ? `q-${item.id}` : undefined} className="stack-sm">
                      <AudioPlayer
                        clip={clip}
                        examMode
                        playLimit={1}
                        playsUsed={audioPlayCounts[clip.id] ?? 0}
                        onPlayUsed={(id, n) => {
                          dirtyRef.current = true;
                          setAudioPlayCounts((p) => ({ ...p, [id]: n }));
                        }}
                        ttsProvider={ttsProvider}
                        edgeVoiceTier={edgeVoiceTier}
                      />
                      {item && (
                        <div className="card-recessed row-between">
                          <span lang="de" style={{ fontWeight: 600, flex: 1 }}>
                            <span className="mono">#{item.number}</span> {item.prompt}
                          </span>
                          <div className="row" style={{ gap: "0.4rem" }}>
                            {["richtig", "falsch"].map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                className={`btn btn-sm ${answers[item.id] === opt ? "btn-primary" : "btn-secondary"}`}
                                onClick={() => handleSetAnswer(item.id, opt)}
                              >
                                {opt === "richtig" ? "Richtig" : "Falsch"}
                              </button>
                            ))}
                            <button
                              type="button"
                              className={`btn btn-sm ${flaggedIds.includes(item.id) ? "btn-gold" : "btn-ghost"}`}
                              onClick={() => toggleFlag(item.id)}
                            >
                              <Flag size={13} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === "hoeren_t2" && (
              <div className="card stack">
                <div>
                  <p className="card-kicker">Hörverstehen Teil 2 · 2× Replay Limit</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {activeExam.hoerenT2.instructionsDe}
                  </p>
                </div>
                <AudioPlayer
                  clip={activeExam.hoerenT2.clip}
                  examMode
                  playLimit={2}
                  playsUsed={audioPlayCounts[activeExam.hoerenT2.clip.id] ?? 0}
                  onPlayUsed={(id, n) => {
                          dirtyRef.current = true;
                          setAudioPlayCounts((p) => ({ ...p, [id]: n }));
                        }}
                  ttsProvider={ttsProvider}
                  edgeVoiceTier={edgeVoiceTier}
                />
                {activeExam.hoerenT2.items.map((item) => (
                  <div key={item.id} id={`q-${item.id}`} className="card-recessed row-between">
                    <span lang="de" style={{ fontWeight: 500, flex: 1 }}>
                      <span className="mono">#{item.number}</span> {item.prompt}
                    </span>
                    <div className="row" style={{ gap: "0.4rem" }}>
                      {["richtig", "falsch"].map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`btn btn-sm ${answers[item.id] === opt ? "btn-primary" : "btn-secondary"}`}
                          onClick={() => handleSetAnswer(item.id, opt)}
                        >
                          {opt === "richtig" ? "Richtig" : "Falsch"}
                        </button>
                      ))}
                      <button
                        type="button"
                        className={`btn btn-sm ${flaggedIds.includes(item.id) ? "btn-gold" : "btn-ghost"}`}
                        onClick={() => toggleFlag(item.id)}
                      >
                        <Flag size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "hoeren_t3" && (
              <div className="card stack">
                <div>
                  <p className="card-kicker">Hörverstehen Teil 3 · 2× Replay Limit</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {activeExam.hoerenT3.instructionsDe}
                  </p>
                </div>
                {activeExam.hoerenT3.clips.map((clip, idx) => {
                  const item = activeExam.hoerenT3.items[idx];
                  return (
                    <div key={clip.id} id={item ? `q-${item.id}` : undefined} className="stack-sm">
                      <AudioPlayer
                        clip={clip}
                        examMode
                        playLimit={2}
                        playsUsed={audioPlayCounts[clip.id] ?? 0}
                        onPlayUsed={(id, n) => {
                          dirtyRef.current = true;
                          setAudioPlayCounts((p) => ({ ...p, [id]: n }));
                        }}
                        ttsProvider={ttsProvider}
                        edgeVoiceTier={edgeVoiceTier}
                      />
                      {item && (
                        <div className="card-recessed row-between">
                          <span lang="de" style={{ fontWeight: 600, flex: 1 }}>
                            <span className="mono">#{item.number}</span> {item.prompt}
                          </span>
                          <div className="row" style={{ gap: "0.4rem" }}>
                            {["richtig", "falsch"].map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                className={`btn btn-sm ${answers[item.id] === opt ? "btn-primary" : "btn-secondary"}`}
                                onClick={() => handleSetAnswer(item.id, opt)}
                              >
                                {opt === "richtig" ? "Richtig" : "Falsch"}
                              </button>
                            ))}
                            <button
                              type="button"
                              className={`btn btn-sm ${flaggedIds.includes(item.id) ? "btn-gold" : "btn-ghost"}`}
                              onClick={() => toggleFlag(item.id)}
                            >
                              <Flag size={13} />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {activeTab === "schreiben" && (
              <div className="card stack">
                <div className="row-between">
                  <div>
                    <p className="card-kicker">Schreiben · {activeExam.schreiben.register}</p>
                    <h3 className="card-title" lang="de">{activeExam.schreiben.title}</h3>
                  </div>
                  <span className="badge badge-gold mono">
                    {countWords(writingText)} words ({activeExam.schreiben.minWords}–{activeExam.schreiben.maxWords})
                  </span>
                </div>
                <div className="card-recessed stack-sm">
                  <p lang="de" className="reading-text">{activeExam.schreiben.stimulusTextDe}</p>
                  <p lang="de" style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
                    {activeExam.schreiben.instructionsDe}
                  </p>
                  <ul lang="de" style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                    {activeExam.schreiben.leitpunkte.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
                <textarea
                  lang="de"
                  className="textarea"
                  rows={12}
                  value={writingText}
                  onChange={(e) => {
                    dirtyRef.current = true;
                    setWritingText(e.target.value);
                  }}
                  placeholder="Schreiben Sie hier Ihren Brief oder Ihre E-Mail…"
                  aria-label="Exam writing response"
                />
              </div>
            )}

            {activeTabQuestions.length === 0 && activeTab !== "schreiben" && (
              <div className="card">No items in this section.</div>
            )}
          </div>

          {/* Right Quick-Jump Antwortbogen Grid */}
          <aside className="card antwortbogen-panel stack-sm" aria-label="Antwortbogen quick navigation">
            <div className="row-between">
              <h3 style={{ fontFamily: "var(--font-display)", fontSize: "var(--text-sm)", letterSpacing: "0.06em" }}>
                ANTWORTBOGEN
              </h3>
              <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
                {answeredCount}/{objectiveQuestions.length}
              </span>
            </div>

            <div className="answer-grid">
              {objectiveQuestions.map((q) => {
                const ans = answers[q.id];
                const flagged = flaggedIds.includes(q.id);
                return (
                  <button
                    key={q.id}
                    type="button"
                    className="answer-grid-cell"
                    data-answered={ans ? "true" : "false"}
                    data-flagged={flagged ? "true" : "false"}
                    onClick={() => {
                      setActiveTab(q.subtest);
                      if (scrollTimerRef.current !== null) {
                        window.clearTimeout(scrollTimerRef.current);
                      }
                      scrollTimerRef.current = window.setTimeout(() => {
                        scrollTimerRef.current = null;
                        document.getElementById(`q-${q.id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
                      }, 60);
                    }}
                    title={`Question #${q.number}: ${ans || "Unanswered"}${flagged ? " (Flagged)" : ""}`}
                  >
                    <span>{q.number}</span>
                    <span style={{ fontSize: "0.6875rem", opacity: 0.85, textTransform: "uppercase" }}>
                      {ans ? (ans.length > 2 ? ans[0] : ans) : "·"}
                    </span>
                    {flagged && <span className="flag-dot" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "var(--space-2)" }}
              onClick={() => {
                cancelDialogClose(confirmDialogRef.current);
                confirmDialogRef.current?.showModal();
              }}
            >
              <Send size={15} aria-hidden="true" />
              Finish & Score Exam
            </button>
          </aside>
        </div>

        {/* Native Submit Confirmation <dialog> */}
        <dialog
          ref={confirmDialogRef}
          closedby="any"
          onCancel={(e) => {
            e.preventDefault();
            closeDialogAnimated(confirmDialogRef.current);
          }}
          onPointerDown={(e) => { pointerDownOutsideRef.current = e.target === confirmDialogRef.current; }}
          onPointerUp={(e) => {
            if (pointerDownOutsideRef.current && e.target === confirmDialogRef.current) {
              closeDialogAnimated(confirmDialogRef.current);
            }
            pointerDownOutsideRef.current = false;
          }}
          style={{ maxWidth: 460 }}
          aria-labelledby="submit-exam-title"
        >
          <div className="dialog-header">
            <h2 id="submit-exam-title" className="card-title" style={{ fontSize: "var(--text-lg)" }}>
              Submit Prüfung?
            </h2>
          </div>
          <div className="dialog-body">
            <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
              You have answered <strong className="mono">{answeredCount}</strong> of{" "}
              <strong className="mono">{objectiveQuestions.length}</strong> objective questions
              {activeSession.subtests.includes("schreiben") && (
                <> and written <strong className="mono">{countWords(writingText)}</strong> words</>
              )}
              .
            </p>
            {answeredCount < objectiveQuestions.length && (
              <p style={{ fontSize: "var(--text-sm)", color: "var(--danger)", display: "flex", gap: "0.4rem", alignItems: "center" }}>
                <AlertCircle size={16} />
                {objectiveQuestions.length - answeredCount} unanswered items will be scored as incorrect.
              </p>
            )}
          </div>
          <div className="dialog-footer">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => closeDialogAnimated(confirmDialogRef.current)}
            >
              Keep Working
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={submitting}
              onClick={handleSubmitExam}
            >
              {submitting ? <Loader2 size={15} className="spin" /> : <Send size={15} />}
              Confirm & Score
            </button>
          </div>
        </dialog>
      </div>
    );
  }

  // View 3: Exam Hall Selection Grid
  const exams = content?.exams ?? [];
  const isMordor = !isStandard && theme === "moria";

  return (
    <div className="stack">
      <section
        className="card card-elevated card-illuminated"
        style={
          isStandard
            ? undefined
            : {
                background: isMordor
                  ? "linear-gradient(135deg, var(--bg-elevated) 45%, rgba(242, 100, 25, 0.16) 130%)"
                  : "linear-gradient(135deg, var(--bg-elevated) 55%, var(--primary-soft) 130%)",
              }
        }
      >
        <div className="row-between" style={{ alignItems: "center", gap: "var(--space-5)", flexWrap: "nowrap" }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <FellowshipCompanion
              character="ranger"
              mood="idle"
              size="lg"
              nameTag="Aran"
              badge={
                isStandard
                  ? `Mock Exams · ${exams.length || 6} Full Simulations`
                  : `Prüfungshalle · ${exams.length || 6} Complete Modelltests`
              }
              speech={
                isStandard
                  ? "Complete timed telc Deutsch B1 mock exams following the official 300-point structure."
                  : isMordor
                    ? "Die Prüfung vor dem Schwarzen Tor naht! Bewahre Ruhe, Zeitgefühl und bezwinge die 60%-Hürde."
                    : "Willkommen in der Prüfungshalle! Hier zählen Ruhe, Zeitgefühl und die doppelte 60%-Hürde."
              }
              speechSub="Each simulation matches the official 300-point telc Deutsch B1 exam (135/225 written & 45/75 oral), strict replay limits, and interactive Antwortbogen."
            />
          </div>
          {isMordor && (
            <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
              <FellowshipCompanion
                character="ring-wraith"
                mood="forge"
                size="md"
                nameTag="Schattenreiter"
              />
            </div>
          )}
        </div>
      </section>

      {loadingSessions && exams.length === 0 ? (
        <div className="exam-gallery-grid">
          <div className="card skeleton" style={{ height: 220 }} />
          <div className="card skeleton" style={{ height: 220 }} />
          <div className="card skeleton" style={{ height: 220 }} />
        </div>
      ) : exams.length === 0 ? (
        <div className="card">
          <p style={{ color: "var(--ink-muted)" }}>
            Mock exams are loading from the local server. Please ensure the backend is running.
          </p>
        </div>
      ) : (
        <div className="exam-gallery-grid stagger-grid">
          {exams.map((exam) => {
            const inProgress = sessions.find((s) => s.examId === exam.id && s.status === "in_progress");
            const completed = sessions
              .filter((s) => s.examId === exam.id && s.status === "completed" && s.telcResult)
              .sort((a, b) => (b.telcResult?.grandTotal ?? 0) - (a.telcResult?.grandTotal ?? 0))[0];
            const bestResult = exam.bestResult ?? completed?.telcResult ?? null;
            const mode = selectedModes[exam.id] ?? "full_written";
            const isMordorExam = !isStandard && (exam.id === "exam-6" || exam.titleDe.toLowerCase().includes("mordor"));

            return (
              <article
                key={exam.id}
                className={`card card-illuminated stack ${isMordorExam ? "exam-card-mordor" : ""}`}
                style={{ justifyContent: "space-between" }}
              >
                <div className="row-between" style={{ alignItems: "flex-start", gap: "var(--space-3)" }}>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="row" style={{ gap: "0.4rem", marginBottom: "0.2rem" }}>
                      <p className="card-kicker" style={{ marginBottom: 0 }}>
                        {isStandard ? `Mock Exam ${exam.order}` : `Modelltest ${exam.order} · ${exam.realmName}`}
                      </p>
                      {isMordorExam && (
                        <span className="badge badge-danger" style={{ fontSize: "0.6875rem", padding: "0.12rem 0.46rem" }}>
                          Boss Exam
                        </span>
                      )}
                    </div>
                    <h2 className="card-title" lang="de" style={{ marginTop: "0.15rem" }}>
                      {exam.titleDe}
                    </h2>
                    <p className="card-subtitle">{exam.subtitleEn}</p>
                  </div>

                  <div className="row" style={{ gap: "0.5rem", flexWrap: "nowrap", flexShrink: 0 }}>
                    {isMordorExam && (
                      <span className="mordor-emblem-badge" title="Barad-dûr · Das Schwarze Tor von Mordor">
                        <img
                          src={assetUrl("art/mordor-tower.webp")}
                          alt="Barad-dûr"
                          width={58}
                          height={58}
                          loading="lazy"
                          decoding="async"
                        />
                      </span>
                    )}
                    {bestResult && (
                      <WaxSealSvg
                        size={68}
                        passed={bestResult.writtenPassed && (bestResult.oralPassed ?? true)}
                        label={`${bestResult.grandTotal}`}
                        sublabel={bestResult.praedikat === "nicht bestanden" ? "retry" : "best"}
                      />
                    )}
                  </div>
                </div>

                <div className="field">
                  <label className="field-label" htmlFor={`mode-${exam.id}`}>
                    Exam Mode
                  </label>
                  <select
                    id={`mode-${exam.id}`}
                    className="select"
                    value={mode}
                    onChange={(e) =>
                      setSelectedModes((prev) => ({
                        ...prev,
                        [exam.id]: e.target.value as ExamLaunchMode,
                      }))
                    }
                  >
                    {(Object.keys(MODE_CONFIG) as ExamLaunchMode[]).map((k) => (
                      <option key={k} value={k}>
                        {MODE_CONFIG[k].label}
                      </option>
                    ))}
                  </select>
                  <span style={{ fontSize: "0.74rem", color: "var(--ink-subtle)" }}>
                    {MODE_CONFIG[mode].note}
                  </span>
                </div>

                <div className="row">
                  {inProgress && (
                    <button
                      type="button"
                      className="btn btn-gold"
                      disabled={launching}
                      onClick={() => startExam(exam, inProgress)}
                    >
                      <RotateCcw size={15} aria-hidden="true" />
                      Resume Session
                    </button>
                  )}

                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={launching}
                    onClick={() => startExam(exam)}
                  >
                    {launching ? <Loader2 size={15} className="spin" /> : <Play size={15} />}
                    {inProgress ? "Start Fresh" : "Begin Exam"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
