import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Loader2,
  Sparkles,
  XCircle,
} from "lucide-react";
import type { EdgeVoiceTier, MistakeExplanation, TtsProvider } from "../../shared/types.ts";
import {
  aiStreamApi,
  api,
  formatModelShortLabel,
  type DailyQuestAnswerResponse,
  type DailyQuestSession,
} from "../lib/api.ts";
import { AudioPlayer } from "./AudioPlayer.tsx";
import { EvidenceText } from "./EvidenceText.tsx";
import { BeaconFlame } from "./Icons.tsx";
import { FellowshipCompanion } from "./FellowshipCompanion.tsx";
import { StreamingMarkdown } from "./StreamingMarkdown.tsx";
import { StudyVisualCard } from "./StudyVisualCard.tsx";
import { getVisualForQuestion } from "../data/visualCatalog.ts";
import { consumePendingAppAction, onAppAction } from "../lib/actionBus.ts";
import { useI18n } from "../lib/i18n.tsx";
import { useThemeStyle } from "../lib/themeStyle.tsx";

interface DailyQuestViewProps {
  activeModel?: string;
  ttsProvider?: TtsProvider;
  edgeVoiceTier?: EdgeVoiceTier;
  onExit: () => void;
  onForgeFollowup: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
}

export const DailyQuestView: React.FC<DailyQuestViewProps> = ({
  activeModel,
  ttsProvider = "edge",
  edgeVoiceTier = "multilingual_hd",
  onExit,
  onForgeFollowup,
  onToast,
}) => {
  const { isStandard } = useThemeStyle();
  const { tx, fmtPct } = useI18n();
  const [session, setSession] = useState<DailyQuestSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [showComplete, setShowComplete] = useState(false);
  const [combo, setCombo] = useState(0);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [feedback, setFeedback] = useState<Record<string, DailyQuestAnswerResponse>>({});
  const [explanations, setExplanations] = useState<Record<string, MistakeExplanation>>({});
  const [coachLoading, setCoachLoading] = useState<string | null>(null);
  const [coachStreamText, setCoachStreamText] = useState("");
  const [coachStreamPhase, setCoachStreamPhase] = useState("");
  const [coachError, setCoachError] = useState<string | null>(null);

  const itemStartedAtRef = useRef<number>(Date.now());
  const modelLabel = formatModelShortLabel(activeModel);

  const loadQuest = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getDailyQuest();
      setSession(data);
      const ansMap: Record<string, string> = {};
      const fbMap: Record<string, DailyQuestAnswerResponse> = {};
      let firstUnanswered = -1;

      data.items.forEach((it, idx) => {
        if (it.answered && it.userAnswer) {
          ansMap[it.question.id] = it.userAnswer;
          fbMap[it.question.id] = {
            isCorrect: Boolean(it.isCorrect),
            correctAnswer: it.question.answer,
            explanationDe: it.question.explanationDe,
            explanationEn: it.question.explanationEn,
            evidenceQuote: it.question.evidenceQuote,
          };
        } else if (firstUnanswered === -1) {
          firstUnanswered = idx;
        }
      });

      setAnswers(ansMap);
      setFeedback(fbMap);
      if (data.isCompleted && data.items.length > 0) {
        setShowComplete(true);
        setIndex(data.items.length - 1);
      } else {
        setShowComplete(false);
        setIndex(firstUnanswered >= 0 ? firstUnanswered : 0);
      }
      itemStartedAtRef.current = Date.now();
    } catch (err) {
      setError(err instanceof Error ? err.message : tx("Bugünkü günlük pratik yüklenemedi.", "Could not load today's Tagesmarsch."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuest();
  }, []);

  useEffect(() => {
    const pending = consumePendingAppAction("daily-quest-start");
    if (pending?.refresh) void loadQuest();
    return onAppAction("daily-quest-start", (p) => {
      if (p.refresh) void loadQuest();
    });
  }, []);

  const currentItem = session?.items[index];
  const currentFb = currentItem ? feedback[currentItem.question.id] : undefined;
  const currentAns = currentItem ? answers[currentItem.question.id] ?? "" : "";

  const summary = useMemo(() => {
    const entries = Object.values(feedback);
    const correct = entries.filter((e) => e.isCorrect).length;
    const wrong = entries.filter((e) => !e.isCorrect).length;
    const total = session?.items.length ?? 0;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
    return { correct, wrong, total, accuracy, healed: entries.filter((e) => e.mistakeStatus === "mastered").length };
  }, [feedback, session]);

  const displayedOptions = useMemo(() => {
    if (!currentItem) return [];
    const base = [...currentItem.question.options];
    const hasX = base.some((o) => o.key.toLowerCase() === "x");
    if (currentItem.question.subtest === "lesen_t3" && !hasX) {
      base.push({ key: "x", text: "Keine Anzeige passt" });
    }
    return base;
  }, [currentItem]);

  const handleAnswer = async (key: string) => {
    if (!currentItem || currentFb || submitting) return;
    const q = currentItem.question;
    const timeSpentMs = Math.max(0, Date.now() - itemStartedAtRef.current);

    setAnswers((prev) => ({ ...prev, [q.id]: key }));
    setSubmitting(true);
    setCoachError(null);

    try {
      const res = await api.answerDailyQuest({
        questionId: q.id,
        userAnswer: key,
        timeSpentMs,
      });
      setFeedback((prev) => ({ ...prev, [q.id]: res }));
      setCombo((c) => (res.isCorrect ? c + 1 : 0));
      if (typeof res.streakDays === "number") {
        setSession((prev) =>
          prev
            ? {
                ...prev,
                streakDays: res.streakDays ?? prev.streakDays,
                completedCount: res.completedCount ?? prev.completedCount + 1,
                isCompleted: res.isCompleted ?? prev.isCompleted,
              }
            : prev,
        );
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : tx("Yanıt kaydedilemedi", "Could not record answer"), "error");
      const isCorrect = key.trim().toLowerCase() === q.answer.trim().toLowerCase();
      setCombo((c) => (isCorrect ? c + 1 : 0));
      setFeedback((prev) => ({
        ...prev,
        [q.id]: {
          isCorrect,
          correctAnswer: q.answer,
          explanationDe: q.explanationDe,
          explanationEn: q.explanationEn,
          evidenceQuote: q.evidenceQuote,
        },
      }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAskSprachmeister = async () => {
    if (!currentItem) return;
    const q = currentItem.question;
    setCoachLoading(q.id);
    setCoachStreamText("");
    setCoachStreamPhase(tx("Sprachmeister düşünüyor…", "Sprachmeister thinking…"));
    setCoachError(null);
    try {
      const expl = await aiStreamApi.explainMistake(
        {
          questionId: q.id,
          userAnswer: answers[q.id] ?? "",
        },
        {
          onStatus: (p) => setCoachStreamPhase(p),
          onText: (t) => setCoachStreamText(t),
        },
      );
      setExplanations((prev) => ({ ...prev, [q.id]: expl }));
    } catch (err) {
      setCoachError(
        err instanceof Error
          ? err.message
          : tx(
              "Yerel agy Sprachmeister şu anda kullanılamıyor. agy başlatıldıktan sonra tekrar dene.",
              "Local agy Sprachmeister is currently unavailable. Try again after starting agy.",
            ),
      );
    } finally {
      setCoachLoading(null);
      setCoachStreamText("");
      setCoachStreamPhase("");
    }
  };

  const handleAdvance = () => {
    if (!session) return;
    if (index + 1 >= session.items.length) {
      setShowComplete(true);
    } else {
      setIndex((i) => i + 1);
      setCoachError(null);
      itemStartedAtRef.current = Date.now();
    }
  };

  if (loading) {
    return (
      <div className="card stack" style={{ maxWidth: 820, margin: "0 auto" }}>
        <div className="skeleton" style={{ height: 22, width: "40%" }} />
        <div className="skeleton" style={{ height: 140 }} />
        <div className="skeleton" style={{ height: 48 }} />
        <div className="skeleton" style={{ height: 48 }} />
      </div>
    );
  }

  if (error || !session) {
    return (
      <div className="card stack" style={{ maxWidth: 640, margin: "0 auto" }}>
        <div className="row" style={{ color: "var(--danger)" }}>
          <AlertCircle size={20} aria-hidden="true" />
          <strong>{tx("Bugünkü günlük pratik açılamadı", "Could not open today's Tagesmarsch")}</strong>
        </div>
        <p style={{ color: "var(--ink-muted)", fontSize: "var(--text-sm)" }}>{error}</p>
        <div className="row">
          <button type="button" className="btn btn-primary" onClick={loadQuest}>
            {tx("Tekrar Dene", "Retry")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={onExit}>
            {tx("Genel Bakışa Dön", "Back to Map")}
          </button>
        </div>
      </div>
    );
  }

  if (session.items.length === 0) {
    return (
      <div className="card stack" style={{ maxWidth: 640, margin: "0 auto" }}>
        <FellowshipCompanion
          character="hobbit"
          mood="idle"
          size="md"
          nameTag="Pip"
          speech={isStandard ? tx("Bugün için bekleyen günlük soru yok.", "No daily items queued today.") : "Heute ist Ruhetag im Auenland!"}
          speechSub={
            isStandard
              ? tx("Henüz günlük pratik sorusu sırada değil. Pratik Stüdyosu'ndan bir bölüm seçebilir veya deneme sınavı başlatabilirsin.", "No daily items are queued yet. Practice any section in Practice Studio or start a mock exam.")
              : "No daily quest items are queued yet. Practice any section in Übungskammern or start a mock exam."
          }
        />
        <div>
          <button type="button" className="btn btn-primary" onClick={onExit}>
            {isStandard ? tx("Genel Bakışa Dön", "Return to Overview") : "Return to Die Karte"}
          </button>
        </div>
      </div>
    );
  }

  if (showComplete) {
    return (
      <section
        className="card card-elevated card-illuminated stack"
        style={{ maxWidth: 720, margin: "0 auto", textAlign: "center", alignItems: "center" }}
      >
        {!isStandard && (
          <div className="row" style={{ gap: "var(--space-5)", justifyContent: "center" }}>
            <FellowshipCompanion character="crest" mood="celebrate" size="lg" sparkle sparkleKey="quest-win-crest" />
            <FellowshipCompanion character="hobbit" mood="happy" size="lg" nameTag="Pip" sparkle sparkleKey="quest-win-pip" />
          </div>
        )}

        <p className="card-kicker" style={{ marginBottom: 0 }}>
          {isStandard
            ? tx(`Günlük Pratik Tamamlandı · ${session.date}`, `Daily Practice Complete · ${session.date}`)
            : `Tagesmarsch Complete · ${session.date}`}
        </p>
        <h1 className="display-title" style={{ fontSize: "var(--text-2xl)" }}>
          {isStandard ? tx("Günlük Hedef Tamamlandı!", "Daily Goal Complete!") : "Fantastisch! The Beacon Is Lit!"}
        </h1>
        <p style={{ color: "var(--ink-muted)", maxWidth: "46ch" }}>
          {tx(
            "Düzenli ve sakin çalışma kalıcı B1 akıcılığı kazandırır. Güncel serin: ",
            "Calm, steady progress builds lasting B1 fluency. Your streak now stands at ",
          )}
          <strong className="mono">{session.streakDays}</strong>{" "}
          {tx("gün!", "days!")}
        </p>

        <div className="grid-3" style={{ width: "100%", marginTop: "var(--space-2)" }}>
          <div className="card-recessed">
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--ink-subtle)" }}>{tx("Doğruluk", "Accuracy")}</span>
            <div className="mono" style={{ fontSize: "var(--text-2xl)", fontWeight: 800, color: "var(--primary)" }}>
              {fmtPct(summary.accuracy)}
            </div>
            <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
              {summary.correct} / {summary.total}
            </span>
          </div>
          <div className="card-recessed">
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--ink-subtle)" }}>{tx("Kaydedilen Hata", "Mistakes Logged")}</span>
            <div className="mono" style={{ fontSize: "var(--text-2xl)", fontWeight: 800, color: summary.wrong > 0 ? "var(--danger)" : "var(--success)" }}>
              {summary.wrong}
            </div>
            <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>{tx("Hata Defteri'nde", "In Mistake Ledger")}</span>
          </div>
          <div className="card-recessed">
            <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--ink-subtle)" }}>{tx("Pekiştirilen", "Healed")}</span>
            <div className="mono" style={{ fontSize: "var(--text-2xl)", fontWeight: 800, color: "var(--success)" }}>
              {summary.healed}
            </div>
            <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>{tx("Öğrenildi", "Mastered")}</span>
          </div>
        </div>

        <div className="row" style={{ justifyContent: "center", marginTop: "var(--space-3)" }}>
          {summary.wrong > 0 && (
            <button type="button" className="btn btn-gold btn-lg" onClick={onForgeFollowup}>
              <Sparkles size={17} aria-hidden="true" />
              {tx("AI Telafi Seti Oluştur", "Forge AI Follow-up Set")}
            </button>
          )}
          <button type="button" className="btn btn-primary btn-lg" onClick={onExit}>
            {isStandard ? tx("Genel Bakışa Dön", "Return to Overview") : "Return to Die Karte"}
          </button>
        </div>
      </section>
    );
  }

  const pipMood = currentFb ? (currentFb.isCorrect ? "happy" : "encourage") : "idle";
  const pipReaction = currentFb
    ? currentFb.isCorrect
      ? combo >= 3
        ? `Wow, ${combo}× Serie! Weiter so!`
        : "Richtig! Toll gemacht!"
      : "Nicht schlimm! Schau dir die Belegstelle an."
    : "Lies genau und wähle die beste Antwort!";

  const hasMediaPane = Boolean(currentItem?.passage || currentItem?.audioClip);

  return (
    <div className="stack">
      {/* Top Progress Bar */}
      <div className="row-between">
        <button type="button" className="btn btn-ghost" onClick={onExit}>
          <ArrowLeft size={16} aria-hidden="true" />
          {tx("Çık", "Exit March")}
        </button>

        <div className="row" style={{ gap: "0.6rem" }}>
          {combo >= 2 && (
            <span key={combo} className="combo-pill combo-pop">
              <Flame size={14} aria-hidden="true" />
              {tx(`${combo}× Seri!`, `${combo}× Serie!`)}
            </span>
          )}
          <span className="badge badge-gold mono">
            {tx(`Adım ${index + 1} / ${session.items.length}`, `Step ${index + 1} / ${session.items.length}`)}
          </span>
          <span className="streak-pill">
            <span className={session.streakDays > 0 ? "anim-beacon" : undefined} style={{ display: "inline-flex" }}>
              <BeaconFlame size={14} active={session.streakDays > 0} />
            </span>
            <span>{session.streakDays}{tx(" g", "d")}</span>
          </span>
        </div>
      </div>

      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${Math.round(((index + (currentFb ? 1 : 0)) / session.items.length) * 100)}%` }}
        />
      </div>

      {/* Main Question Workspace (Full-Width 2-Col Split when Passage/Audio Present) */}
      {currentItem && hasMediaPane ? (
        <div className="daily-workspace">
          {/* Left Pane: Companion + Passage / Audio */}
          <div className="stack">
            <FellowshipCompanion
              character="hobbit"
              mood={pipMood}
              size="sm"
              nameTag="Pip"
              sparkle={Boolean(currentFb?.isCorrect)}
              sparkleKey={currentItem.question.id}
              speech={pipReaction}
            />

            <section className="card card-elevated stack">
              <div className="row-between">
                <div className="row">
                  <span className="badge badge-primary">
                    {currentItem.question.subtest.replace("_", " ")}
                  </span>
                  <span className="badge">{currentItem.source}</span>
                </div>
                <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)", fontWeight: 700 }}>
                  #{currentItem.question.number}
                </span>
              </div>

              {currentItem.audioClip && (
                <AudioPlayer
                  clip={currentItem.audioClip}
                  examMode={false}
                  highlightQuote={currentFb?.evidenceQuote}
                  forceTranscriptOpen={Boolean(currentFb)}
                  ttsProvider={ttsProvider}
                  edgeVoiceTier={edgeVoiceTier}
                />
              )}

              {currentItem.passage && (
                <div className="card-recessed stack-sm">
                  {!currentItem.audioClip && (
                    <StudyVisualCard
                      entry={getVisualForQuestion(
                        currentItem.question,
                        currentItem.passage.id,
                      )}
                      variant="banner"
                    />
                  )}
                  {currentItem.passage.title && (
                    <h2
                      lang="de"
                      style={{
                        fontFamily: "var(--font-reading)",
                        fontSize: "1.18rem",
                        marginBottom: "0.2rem",
                      }}
                    >
                      {currentItem.passage.title}
                    </h2>
                  )}
                  <EvidenceText
                    text={currentItem.passage.body}
                    evidenceQuote={currentFb?.evidenceQuote}
                    highlight={Boolean(currentFb)}
                  />
                </div>
              )}
            </section>
          </div>

          {/* Right Pane: Question + Answer Options + Feedback + Meister Gandor */}
          <article className="card card-elevated card-illuminated stack">
            <StudyVisualCard
              entry={getVisualForQuestion(currentItem.question)}
              variant="compact-wide"
            />

            <p lang="de" style={{ fontSize: "var(--text-lg)", fontWeight: 700 }}>
              {currentItem.question.prompt}
            </p>

            <div className="options-stack">
              {displayedOptions.map((opt) => {
                const isSelected = currentAns.toLowerCase() === opt.key.toLowerCase();
                const isCorrectOpt =
                  currentFb && opt.key.toLowerCase() === currentFb.correctAnswer.toLowerCase();
                const state = currentFb
                  ? isCorrectOpt
                    ? "correct"
                    : isSelected && !currentFb.isCorrect
                      ? "incorrect"
                      : undefined
                  : undefined;

                return (
                  <button
                    key={opt.key}
                    type="button"
                    className="option-card"
                    data-selected={isSelected ? "true" : "false"}
                    data-state={state}
                    disabled={Boolean(currentFb) || submitting}
                    onClick={() => handleAnswer(opt.key)}
                  >
                    <span className="option-key">
                      {opt.key.toLowerCase() === "richtig"
                        ? "+"
                        : opt.key.toLowerCase() === "falsch"
                          ? "–"
                          : opt.key}
                    </span>
                    <span lang="de" style={{ flex: 1, fontWeight: 500 }}>
                      {opt.key.toLowerCase() === "x"
                        ? "x — Keine Anzeige passt"
                        : opt.text}
                    </span>
                    {state === "correct" && (
                      <CheckCircle2 size={20} style={{ color: "var(--success)" }} aria-label="Richtig" />
                    )}
                    {state === "incorrect" && (
                      <XCircle size={20} style={{ color: "var(--danger)" }} aria-label="Falsch" />
                    )}
                  </button>
                );
              })}
            </div>

            {currentFb && (
              <div
                className="feedback-panel"
                data-status={currentFb.isCorrect ? "correct" : "incorrect"}
                role="status"
                aria-live="polite"
              >
                <div className="feedback-status-row">
                  {currentFb.isCorrect ? (
                    <>
                      <CheckCircle2 size={19} aria-hidden="true" />
                      <span>{tx(`Doğru! Yanıt: ${currentFb.correctAnswer.toUpperCase()}`, `Richtig! Answer: ${currentFb.correctAnswer.toUpperCase()}`)}</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={19} aria-hidden="true" />
                      <span>{tx(`Tam değil — Yanlış. Doğru yanıt: ${currentFb.correctAnswer.toUpperCase()}`, `Nicht ganz — Falsch. Answer: ${currentFb.correctAnswer.toUpperCase()}`)}</span>
                    </>
                  )}
                </div>

                {currentFb.evidenceQuote && (
                  <p style={{ fontSize: "var(--text-sm)" }}>
                    <strong>Belegstelle:</strong>{" "}
                    <mark className="evidence-mark" lang="de">
                      {currentFb.evidenceQuote}
                    </mark>
                  </p>
                )}

                <p lang="de" style={{ fontSize: "var(--text-sm)" }}>
                  {currentFb.explanationDe}
                </p>
                <p lang="en" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                  {currentFb.explanationEn}
                </p>

                {!explanations[currentItem.question.id] && (
                  <div className="row">
                    <button
                      type="button"
                      className="btn btn-gold btn-sm"
                      onClick={handleAskSprachmeister}
                      disabled={coachLoading === currentItem.question.id}
                    >
                      {coachLoading === currentItem.question.id ? (
                        <Loader2 size={14} className="spin" />
                      ) : (
                        <Sparkles size={14} />
                      )}
                      {tx(`Asistana Sor (${modelLabel})`, `Sprachmeister fragen (${modelLabel})`)}
                    </button>
                  </div>
                )}

                {coachLoading === currentItem.question.id && (
                  <div className="card-recessed stack-sm" style={{ borderColor: "var(--primary)", background: "color-mix(in srgb, var(--primary-soft) 55%, var(--bg-recessed))" }}>
                    <div className="row" style={{ gap: "0.4rem", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--primary-ink, var(--primary))" }}>
                      <Loader2 size={13} className="spin" /> {tx("Asistan yanıtlıyor…", "Sprachmeister live…")}
                    </div>
                    {coachStreamText ? (
                      <StreamingMarkdown text={coachStreamText} isStreaming compact />
                    ) : (
                      <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                        {coachStreamPhase || tx("Düşünülüyor…", "Thinking…")}
                      </p>
                    )}
                  </div>
                )}

                {coachError && (
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--danger)" }}>{coachError}</p>
                )}

                {explanations[currentItem.question.id] && (
                  <div className="card-recessed stack-sm">
                    <FellowshipCompanion
                      character="wizard"
                      mood="thinking"
                      size="xs"
                      nameTag="Gandor"
                      badge={`Sprachmeister · ${explanations[currentItem.question.id].generatedBy}`}
                      speech={explanations[currentItem.question.id].ruleDe}
                      speechSub={explanations[currentItem.question.id].whyWrongEn}
                    />
                    <p lang="de" style={{ fontSize: "var(--text-sm)", fontStyle: "italic", color: "var(--primary)", fontWeight: 600 }}>
                      ★ Merktipp: {explanations[currentItem.question.id].memoryTipDe}
                    </p>
                    {explanations[currentItem.question.id].exampleSentences.length > 0 && (
                      <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                        {explanations[currentItem.question.id].exampleSentences.map((s, idx) => (
                          <li key={idx}>
                            <span lang="de">{s.de}</span>{" "}
                            <span lang="en" style={{ color: "var(--ink-subtle)" }}>
                              — {s.en}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="row-between daily-nav-footer" style={{ paddingTop: "var(--space-2)", borderTop: "1.5px solid var(--border-hairline)" }}>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                {tx("Önceki", "Previous")}
              </button>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!currentFb}
                onClick={handleAdvance}
              >
                {index + 1 >= session.items.length
                  ? isStandard
                    ? tx("Günlük Pratiği Bitir", "Finish Daily Quest")
                    : "Finish Tagesmarsch"
                  : tx("Sonraki Soru", "Next Step")}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      ) : currentItem ? (
        <div className="stack" style={{ maxWidth: 960, margin: "0 auto", width: "100%" }}>
          <FellowshipCompanion
            character="hobbit"
            mood={pipMood}
            size="sm"
            nameTag="Pip"
            sparkle={Boolean(currentFb?.isCorrect)}
            sparkleKey={currentItem.question.id}
            speech={pipReaction}
          />
          <article className="card card-elevated card-illuminated stack">
            <div className="row-between">
              <div className="row">
                <span className="badge badge-primary">
                  {currentItem.question.subtest.replace("_", " ")}
                </span>
                <span className="badge">{currentItem.source}</span>
              </div>
              <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)", fontWeight: 700 }}>
                #{currentItem.question.number}
              </span>
            </div>

            <StudyVisualCard
              entry={getVisualForQuestion(currentItem.question)}
              variant="compact-wide"
            />

            <p lang="de" style={{ fontSize: "var(--text-lg)", fontWeight: 700 }}>
              {currentItem.question.prompt}
            </p>

            <div className="options-stack">
              {displayedOptions.map((opt) => {
                const isSelected = currentAns.toLowerCase() === opt.key.toLowerCase();
                const isCorrectOpt =
                  currentFb && opt.key.toLowerCase() === currentFb.correctAnswer.toLowerCase();
                const state = currentFb
                  ? isCorrectOpt
                    ? "correct"
                    : isSelected && !currentFb.isCorrect
                      ? "incorrect"
                      : undefined
                  : undefined;

                return (
                  <button
                    key={opt.key}
                    type="button"
                    className="option-card"
                    data-selected={isSelected ? "true" : "false"}
                    data-state={state}
                    disabled={Boolean(currentFb) || submitting}
                    onClick={() => handleAnswer(opt.key)}
                  >
                    <span className="option-key">
                      {opt.key.toLowerCase() === "richtig"
                        ? "+"
                        : opt.key.toLowerCase() === "falsch"
                          ? "–"
                          : opt.key}
                    </span>
                    <span lang="de" style={{ flex: 1, fontWeight: 500 }}>
                      {opt.key.toLowerCase() === "x"
                        ? "x — Keine Anzeige passt"
                        : opt.text}
                    </span>
                    {state === "correct" && (
                      <CheckCircle2 size={20} style={{ color: "var(--success)" }} aria-label="Richtig" />
                    )}
                    {state === "incorrect" && (
                      <XCircle size={20} style={{ color: "var(--danger)" }} aria-label="Falsch" />
                    )}
                  </button>
                );
              })}
            </div>

            {currentFb && (
              <div
                className="feedback-panel"
                data-status={currentFb.isCorrect ? "correct" : "incorrect"}
                role="status"
                aria-live="polite"
              >
                <div className="feedback-status-row">
                  {currentFb.isCorrect ? (
                    <>
                      <CheckCircle2 size={19} aria-hidden="true" />
                      <span>{tx(`Doğru! Yanıt: ${currentFb.correctAnswer.toUpperCase()}`, `Richtig! Answer: ${currentFb.correctAnswer.toUpperCase()}`)}</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={19} aria-hidden="true" />
                      <span>{tx(`Tam değil — Yanlış. Doğru yanıt: ${currentFb.correctAnswer.toUpperCase()}`, `Nicht ganz — Falsch. Answer: ${currentFb.correctAnswer.toUpperCase()}`)}</span>
                    </>
                  )}
                </div>

                <p lang="de" style={{ fontSize: "var(--text-sm)" }}>
                  {currentFb.explanationDe}
                </p>
                <p lang="en" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                  {currentFb.explanationEn}
                </p>

                {!explanations[currentItem.question.id] && (
                  <div className="row">
                    <button
                      type="button"
                      className="btn btn-gold btn-sm"
                      onClick={handleAskSprachmeister}
                      disabled={coachLoading === currentItem.question.id}
                    >
                      {coachLoading === currentItem.question.id ? (
                        <Loader2 size={14} className="spin" />
                      ) : (
                        <Sparkles size={14} />
                      )}
                      {tx(`Asistana Sor (${modelLabel})`, `Sprachmeister fragen (${modelLabel})`)}
                    </button>
                  </div>
                )}

                {coachLoading === currentItem.question.id && (
                  <div className="card-recessed stack-sm" style={{ borderColor: "var(--primary)", background: "color-mix(in srgb, var(--primary-soft) 55%, var(--bg-recessed))" }}>
                    <div className="row" style={{ gap: "0.4rem", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--primary-ink, var(--primary))" }}>
                      <Loader2 size={13} className="spin" /> {tx("Asistan yanıtlıyor…", "Sprachmeister live…")}
                    </div>
                    {coachStreamText ? (
                      <StreamingMarkdown text={coachStreamText} isStreaming compact />
                    ) : (
                      <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                        {coachStreamPhase || tx("Düşünülüyor…", "Thinking…")}
                      </p>
                    )}
                  </div>
                )}

                {coachError && (
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--danger)" }}>{coachError}</p>
                )}

                {explanations[currentItem.question.id] && (
                  <div className="card-recessed stack-sm">
                    <FellowshipCompanion
                      character="wizard"
                      mood="thinking"
                      size="xs"
                      nameTag="Gandor"
                      badge={`Sprachmeister · ${explanations[currentItem.question.id].generatedBy}`}
                      speech={explanations[currentItem.question.id].ruleDe}
                      speechSub={explanations[currentItem.question.id].whyWrongEn}
                    />
                    <p lang="de" style={{ fontSize: "var(--text-sm)", fontStyle: "italic", color: "var(--primary)", fontWeight: 600 }}>
                      ★ Merktipp: {explanations[currentItem.question.id].memoryTipDe}
                    </p>
                    {explanations[currentItem.question.id].exampleSentences.length > 0 && (
                      <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                        {explanations[currentItem.question.id].exampleSentences.map((s, idx) => (
                          <li key={idx}>
                            <span lang="de">{s.de}</span>{" "}
                            <span lang="en" style={{ color: "var(--ink-subtle)" }}>
                              — {s.en}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}

            <div className="row-between daily-nav-footer" style={{ paddingTop: "var(--space-2)", borderTop: "1.5px solid var(--border-hairline)" }}>
              <button
                type="button"
                className="btn btn-ghost"
                disabled={index === 0}
                onClick={() => setIndex((i) => Math.max(0, i - 1))}
              >
                <ArrowLeft size={16} aria-hidden="true" />
                {tx("Önceki", "Previous")}
              </button>

              <button
                type="button"
                className="btn btn-primary"
                disabled={!currentFb}
                onClick={handleAdvance}
              >
                {index + 1 >= session.items.length
                  ? isStandard
                    ? tx("Günlük Pratiği Bitir", "Finish Daily Quest")
                    : "Finish Tagesmarsch"
                  : tx("Sonraki Soru", "Next Step")}
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      ) : null}
    </div>
  );
};
