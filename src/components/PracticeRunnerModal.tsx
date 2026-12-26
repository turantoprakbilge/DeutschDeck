import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import type {
  AudioClip,
  BaseQuestion,
  EdgeVoiceTier,
  MistakeExplanation,
  Passage,
  SectionBlock,
  TtsProvider,
} from "../../shared/types.ts";
import { aiStreamApi, api, formatModelShortLabel } from "../lib/api.ts";
import { cancelDialogClose, closeDialogAnimated } from "../lib/dialogMotion.ts";
import { EvidenceText } from "./EvidenceText.tsx";
import { AudioPlayer } from "./AudioPlayer.tsx";
import { FellowshipCompanion } from "./FellowshipCompanion.tsx";
import { StreamingMarkdown } from "./StreamingMarkdown.tsx";

export interface RunnerQuestionItem {
  question: BaseQuestion;
  passage?: Passage;
  audioClip?: AudioClip;
}

interface PracticeRunnerModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  items: RunnerQuestionItem[];
  block?: SectionBlock;
  mode?: "drill" | "review" | "generated";
  activeModel?: string;
  ttsProvider?: TtsProvider;
  edgeVoiceTier?: EdgeVoiceTier;
  onClose: () => void;
  onComplete?: (summary: { answered: number; correct: number }) => void;
}

export function blockToRunnerItems(block: SectionBlock): RunnerQuestionItem[] {
  switch (block.subtest) {
    case "lesen_t1": {
      const map = new Map(block.texts.map((t) => [t.id, t]));
      return block.items.map((q) => ({
        question: q,
        passage: q.passageId ? map.get(q.passageId) : undefined,
      }));
    }
    case "lesen_t2":
      return block.items.map((q) => ({ question: q, passage: block.article }));
    case "lesen_t3": {
      const map = new Map(block.ads.map((a) => [a.id, a]));
      return block.items.map((q) => ({
        question: q,
        passage: q.passageId ? map.get(q.passageId) : map.get(q.answer),
      }));
    }
    case "sprachbausteine_t1":
    case "sprachbausteine_t2":
      return block.items.map((q) => ({ question: q, passage: block.letter }));
    case "hoeren_t1":
    case "hoeren_t3": {
      const map = new Map(block.clips.map((c) => [c.id, c]));
      return block.items.map((q) => ({
        question: q,
        audioClip: q.audioClipId ? map.get(q.audioClipId) : block.clips[0],
      }));
    }
    case "hoeren_t2":
      return block.items.map((q) => ({ question: q, audioClip: block.clip }));
  }
}

export const PracticeRunnerModal: React.FC<PracticeRunnerModalProps> = ({
  open,
  title,
  subtitle,
  items,
  block,
  mode = "drill",
  activeModel,
  ttsProvider = "edge",
  edgeVoiceTier = "multilingual_hd",
  onClose,
  onComplete,
}) => {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pointerDownOutsideRef = useRef(false);

  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<
    Record<
      string,
      { isCorrect: boolean; correctAnswer: string; explanationDe: string; explanationEn: string; evidenceQuote: string }
    >
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [aiExplanations, setAiExplanations] = useState<Record<string, MistakeExplanation>>({});
  const [aiLoadingId, setAiLoadingId] = useState<string | null>(null);
  const [aiStreamText, setAiStreamText] = useState("");
  const [aiStreamPhase, setAiStreamPhase] = useState("");
  const [aiError, setAiError] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const modelLabel = formatModelShortLabel(activeModel);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setIndex(0);
      setAnswers({});
      setChecked({});
      setAiExplanations({});
      setAiError(null);
      setFinished(false);
      cancelDialogClose(dialog);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      closeDialogAnimated(dialog);
    }
  }, [open, title]);

  const current = items[index];
  const currentResult = current ? checked[current.question.id] : undefined;
  const selectedVal = current ? answers[current.question.id] ?? "" : "";

  const stats = useMemo(() => {
    const entries = Object.values(checked);
    return {
      answered: entries.length,
      correct: entries.filter((e) => e.isCorrect).length,
    };
  }, [checked]);

  const handleSelectOption = async (key: string) => {
    if (!current || currentResult || submitting) return;
    const q = current.question;
    setAnswers((prev) => ({ ...prev, [q.id]: key }));
    setSubmitting(true);
    setAiError(null);

    try {
      const res = await api.submitAttempt({
        questionId: q.id,
        userAnswer: key,
        mode,
      });
      setChecked((prev) => ({
        ...prev,
        [q.id]: {
          isCorrect: res.isCorrect,
          correctAnswer: res.correctAnswer ?? q.answer,
          explanationDe: res.explanationDe ?? q.explanationDe,
          explanationEn: res.explanationEn ?? q.explanationEn,
          evidenceQuote: res.evidenceQuote ?? q.evidenceQuote,
        },
      }));
    } catch {
      const isCorrect = key.trim().toLowerCase() === q.answer.trim().toLowerCase();
      setChecked((prev) => ({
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

  const handleAskCoach = async () => {
    if (!current) return;
    const q = current.question;
    setAiLoadingId(q.id);
    setAiStreamText("");
    setAiStreamPhase("Sprachmeister thinking…");
    setAiError(null);
    try {
      const expl = await aiStreamApi.explainMistake(
        {
          questionId: q.id,
          userAnswer: answers[q.id] ?? "",
        },
        {
          onStatus: (p) => setAiStreamPhase(p),
          onText: (t) => setAiStreamText(t),
        },
      );
      setAiExplanations((prev) => ({ ...prev, [q.id]: expl }));
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Local agy Sprachmeister is currently offline.",
      );
    } finally {
      setAiLoadingId(null);
      setAiStreamText("");
      setAiStreamPhase("");
    }
  };

  const handleNext = () => {
    if (index + 1 >= items.length) {
      setFinished(true);
      onComplete?.(stats);
    } else {
      setIndex((i) => i + 1);
      setAiError(null);
    }
  };

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>, dialog: HTMLDialogElement) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const hasXOption = current?.question.options.some((o) => o.key.toLowerCase() === "x");
  const isLesenT3 = current?.question.subtest === "lesen_t3";
  const displayedOptions = useMemo(() => {
    if (!current) return [];
    const base = [...current.question.options];
    if (isLesenT3 && !hasXOption) {
      base.push({ key: "x", text: "Keine Anzeige passt" });
    }
    return base;
  }, [current, hasXOption, isLesenT3]);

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
      style={{ maxWidth: "min(920px, calc(100vw - 2rem))" }}
      aria-labelledby="runner-modal-title"
    >
      <div className="dialog-header">
        <div>
          <p className="card-kicker" style={{ marginBottom: 0 }}>
            {finished
              ? "Session Complete"
              : `Question ${Math.min(index + 1, items.length)} of ${items.length}`}
          </p>
          <h2 id="runner-modal-title" className="card-title" style={{ fontSize: "var(--text-lg)" }}>
            {title}
          </h2>
          {subtitle && <p className="card-subtitle">{subtitle}</p>}
        </div>
        <button type="button" className="btn btn-ghost btn-icon" onClick={onClose} aria-label="Close practice modal">
          <X size={20} />
        </button>
      </div>

      {items.length > 0 && (
        <div className="progress-track" style={{ borderRadius: 0, height: 6, border: 0 }}>
          <div
            className="progress-fill"
            style={{ width: `${Math.round(((finished ? items.length : index + 1) / items.length) * 100)}%` }}
          />
        </div>
      )}

      <div className="dialog-body">
        {items.length === 0 ? (
          <p style={{ color: "var(--ink-muted)" }}>No questions available in this set.</p>
        ) : finished ? (
          <div className="stack" style={{ textAlign: "center", alignItems: "center", padding: "var(--space-6) 0" }}>
            <FellowshipCompanion character="crest" mood="celebrate" size="lg" sparkle sparkleKey="runner-win" />
            <h3 className="display-title" style={{ fontSize: "var(--text-2xl)" }}>
              Well Done, Traveller!
            </h3>
            <p style={{ color: "var(--ink-muted)", maxWidth: "42ch" }}>
              You answered <strong className="mono">{stats.correct} / {items.length}</strong> correctly (
              <strong className="mono">{Math.round((stats.correct / Math.max(1, items.length)) * 100)}%</strong> accuracy).
              Your progress and Fehlerbuch have been updated.
            </p>
            <button type="button" className="btn btn-primary btn-lg" onClick={onClose}>
              Return to Studio
            </button>
          </div>
        ) : current ? (
          <div className="stack-sm">
            {current.audioClip && (
              <AudioPlayer
                clip={current.audioClip}
                examMode={false}
                highlightQuote={currentResult?.evidenceQuote}
                forceTranscriptOpen={Boolean(currentResult)}
                compact
                ttsProvider={ttsProvider}
                edgeVoiceTier={edgeVoiceTier}
              />
            )}

            {current.passage && (
              <div className="card-recessed">
                {current.passage.title && (
                  <h3
                    lang="de"
                    style={{
                      fontFamily: "var(--font-reading)",
                      fontSize: "1.05rem",
                      marginBottom: "0.4rem",
                    }}
                  >
                    {current.passage.title}
                  </h3>
                )}
                <EvidenceText
                  text={current.passage.body}
                  evidenceQuote={currentResult?.evidenceQuote}
                  highlight={Boolean(currentResult)}
                />
              </div>
            )}

            {block?.subtest === "lesen_t3" && (
              <details className="scriptorium-details">
                <summary>View all classified ads (a–l)</summary>
                <div className="details-body grid-2">
                  {block.ads.map((ad) => (
                    <div key={ad.id} className="card-recessed" style={{ padding: "var(--space-3)" }}>
                      <strong className="mono" style={{ color: "var(--accent-gold-ink)" }}>
                        {ad.label ?? ad.id}:
                      </strong>{" "}
                      <span lang="de" style={{ fontFamily: "var(--font-reading)", fontSize: "var(--text-sm)" }}>
                        {ad.body}
                      </span>
                    </div>
                  ))}
                </div>
              </details>
            )}

            <div className="row" style={{ gap: "0.5rem" }}>
              <span className="badge mono">#{current.question.number}</span>
              <span className="badge badge-gold">{current.question.subtest.replace("_", " ")}</span>
            </div>

            <p lang="de" style={{ fontWeight: 700, fontSize: "var(--text-lg)" }}>
              {current.question.prompt}
            </p>

            <div className="options-stack">
              {displayedOptions.map((opt) => {
                const isSel = selectedVal.toLowerCase() === opt.key.toLowerCase();
                const isRightOpt =
                  currentResult &&
                  opt.key.toLowerCase() === currentResult.correctAnswer.toLowerCase();
                const state = currentResult
                  ? isRightOpt
                    ? "correct"
                    : isSel && !currentResult.isCorrect
                      ? "incorrect"
                      : undefined
                  : undefined;

                return (
                  <button
                    key={opt.key}
                    type="button"
                    className="option-card"
                    data-selected={isSel ? "true" : "false"}
                    data-state={state}
                    disabled={Boolean(currentResult) || submitting}
                    onClick={() => handleSelectOption(opt.key)}
                  >
                    <span className="option-key">
                      {opt.key.toLowerCase() === "richtig"
                        ? "+"
                        : opt.key.toLowerCase() === "falsch"
                          ? "–"
                          : opt.key}
                    </span>
                    <span lang="de" style={{ flex: 1 }}>
                      {opt.key.toLowerCase() === "x"
                        ? "x — Keine Anzeige passt"
                        : opt.text}
                    </span>
                    {state === "correct" && (
                      <CheckCircle2 size={19} style={{ color: "var(--success)" }} aria-label="Richtig" />
                    )}
                    {state === "incorrect" && (
                      <XCircle size={19} style={{ color: "var(--danger)" }} aria-label="Falsch" />
                    )}
                  </button>
                );
              })}
            </div>

            {currentResult && (
              <div
                className="feedback-panel"
                data-status={currentResult.isCorrect ? "correct" : "incorrect"}
                role="status"
                aria-live="polite"
              >
                <div className="feedback-status-row">
                  {currentResult.isCorrect ? (
                    <>
                      <CheckCircle2 size={18} aria-hidden="true" />
                      <span>Richtig! Correct answer: {currentResult.correctAnswer.toUpperCase()}</span>
                    </>
                  ) : (
                    <>
                      <XCircle size={18} aria-hidden="true" />
                      <span>
                        Falsch — Nicht ganz. Correct answer: {currentResult.correctAnswer.toUpperCase()}
                      </span>
                    </>
                  )}
                </div>

                {currentResult.evidenceQuote && (
                  <p style={{ fontSize: "var(--text-sm)" }}>
                    <strong>Belegstelle:</strong>{" "}
                    <mark className="evidence-mark" lang="de">
                      {currentResult.evidenceQuote}
                    </mark>
                  </p>
                )}

                <p lang="de" style={{ fontSize: "var(--text-sm)" }}>
                  {currentResult.explanationDe}
                </p>
                <p lang="en" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                  {currentResult.explanationEn}
                </p>

                {!aiExplanations[current.question.id] && (
                  <div>
                    <button
                      type="button"
                      className="btn btn-gold btn-sm"
                      onClick={handleAskCoach}
                      disabled={aiLoadingId === current.question.id}
                    >
                      {aiLoadingId === current.question.id ? (
                        <Loader2 size={14} className="spin" />
                      ) : (
                        <Sparkles size={14} />
                      )}
                      Sprachmeister fragen ({modelLabel})
                    </button>
                  </div>
                )}

                {aiLoadingId === current.question.id && (
                  <div className="card-recessed stack-sm" style={{ borderColor: "var(--primary)", background: "color-mix(in srgb, var(--primary-soft) 55%, var(--bg-recessed))" }}>
                    <div className="row" style={{ gap: "0.4rem", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--primary-ink, var(--primary))" }}>
                      <Loader2 size={13} className="spin" /> Sprachmeister live…
                    </div>
                    {aiStreamText ? (
                      <StreamingMarkdown text={aiStreamText} isStreaming compact />
                    ) : (
                      <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                        {aiStreamPhase || "Thinking…"}
                      </p>
                    )}
                  </div>
                )}

                {aiError && (
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--danger)" }}>{aiError}</p>
                )}

                {aiExplanations[current.question.id] && (
                  <div className="card-recessed stack-sm">
                    <FellowshipCompanion
                      character="wizard"
                      mood="thinking"
                      size="xs"
                      nameTag="Gandor"
                      badge={`Sprachmeister · ${aiExplanations[current.question.id].generatedBy}`}
                      speech={aiExplanations[current.question.id].ruleDe}
                      speechSub={aiExplanations[current.question.id].whyWrongEn}
                    />
                    <p lang="de" style={{ fontSize: "var(--text-sm)", fontStyle: "italic", color: "var(--primary)", fontWeight: 600 }}>
                      ★ Merktipp: {aiExplanations[current.question.id].memoryTipDe}
                    </p>
                    {aiExplanations[current.question.id].exampleSentences.length > 0 && (
                      <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                        {aiExplanations[current.question.id].exampleSentences.map((ex, idx) => (
                          <li key={idx}>
                            <span lang="de">{ex.de}</span>{" "}
                            <span lang="en" style={{ color: "var(--ink-subtle)" }}>
                              — {ex.en}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : null}
      </div>

      {!finished && items.length > 0 && (
        <div className="dialog-footer" style={{ justifyContent: "space-between" }}>
          <button
            type="button"
            className="btn btn-ghost"
            disabled={index === 0}
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Previous
          </button>

          <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)", fontWeight: 700 }}>
            Score: {stats.correct} / {stats.answered}
          </span>

          <button
            type="button"
            className="btn btn-primary"
            onClick={handleNext}
            disabled={!currentResult}
          >
            {index + 1 >= items.length ? "Finish Set" : "Next Question"}
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
    </dialog>
  );
};
