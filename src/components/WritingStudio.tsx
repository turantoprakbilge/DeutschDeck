import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Loader2,
  Sparkles,
  XCircle,
  AlertCircle,
  PenTool,
} from "lucide-react";
import type {
  WritingEvaluation,
  WritingPrompt,
  WritingSubmission,
} from "../../shared/types.ts";
import { aiStreamApi, api, countWords, formatModelShortLabel } from "../lib/api.ts";
import { useThemeStyle } from "../lib/themeStyle.tsx";
import { useI18n } from "../lib/i18n.tsx";
import { FellowshipCompanion } from "./FellowshipCompanion.tsx";
import { StreamingMarkdown } from "./StreamingMarkdown.tsx";
import { StudyVisualCard } from "./StudyVisualCard.tsx";
import { getVisualForWriting } from "../data/visualCatalog.ts";

interface WritingStudioProps {
  prompts: WritingPrompt[];
  activeModel?: string;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  onRefreshDashboard: () => void;
}

const GRADE_STYLE: Record<string, string> = {
  A: "badge-success",
  B: "badge-primary",
  C: "badge-gold",
  D: "badge-danger",
};

export const WritingStudio: React.FC<WritingStudioProps> = ({
  prompts,
  activeModel,
  onToast,
  onRefreshDashboard,
}) => {
  const { isStandard } = useThemeStyle();
  const { tx } = useI18n();
  const modelLabel = formatModelShortLabel(activeModel);
  const [selectedId, setSelectedId] = useState(prompts[0]?.id ?? "");
  const [text, setText] = useState("");
  const [checkedPoints, setCheckedPoints] = useState<boolean[]>([false, false, false, false]);
  const [grading, setGrading] = useState(false);
  const [gradeStreamText, setGradeStreamText] = useState("");
  const [gradeStreamPhase, setGradeStreamPhase] = useState("");
  const [evaluation, setEvaluation] = useState<WritingEvaluation | null>(null);
  const [submissions, setSubmissions] = useState<WritingSubmission[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const prompt = prompts.find((p) => p.id === selectedId) ?? prompts[0];
  const words = countWords(text);

  useEffect(() => {
    if (!selectedId && prompts[0]) setSelectedId(prompts[0].id);
  }, [prompts, selectedId]);

  useEffect(() => {
    api
      .listWritingSubmissions()
      .then((list) => setSubmissions(Array.isArray(list) ? list : []))
      .catch(() => setSubmissions([]));
  }, []);

  const handleSwitchPrompt = (id: string) => {
    setSelectedId(id);
    setEvaluation(null);
    setErrorMsg(null);
    setCheckedPoints([false, false, false, false]);
  };

  const handleGrade = async () => {
    if (!prompt || words < 15) {
      setErrorMsg(
        tx(
          "Resmi değerlendirme istemeden önce lütfen en az 15 Almanca kelime yaz.",
          "Please write at least 15 German words before requesting official grading.",
        ),
      );
      return;
    }
    setGrading(true);
    setGradeStreamText("");
    setGradeStreamPhase(tx("telc B1 ölçütlerine göre değerlendiriliyor…", "Evaluating against telc B1 rubric…"));
    setErrorMsg(null);
    try {
      const res = await aiStreamApi.gradeWriting(
        {
          promptId: prompt.id,
          text,
        },
        {
          onStatus: (p) => setGradeStreamPhase(p),
          onText: (t) => setGradeStreamText(t),
        },
      );
      setEvaluation(res.evaluation);
      setSubmissions((prev) => [res.submission, ...prev]);
      onRefreshDashboard();
      onToast(tx(`Puanlandı! Skor: ${res.evaluation.totalScore}/45`, `Graded! Score: ${res.evaluation.totalScore}/45`), "success");
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : tx(
              "Yerel agy değerlendiricisi şu anda çevrimdışı. Ayarlar'dan durumunu kontrol et.",
              "Local agy grader is currently offline. Check Settings > Local agy Status.",
            ),
      );
    } finally {
      setGrading(false);
      setGradeStreamText("");
      setGradeStreamPhase("");
    }
  };

  if (!prompt) {
    return <div className="card">No writing prompts loaded yet.</div>;
  }

  const wordStatus =
    words >= prompt.minWords && words <= prompt.maxWords
      ? "badge-success"
      : words > prompt.maxWords
        ? "badge-gold"
        : "badge";

  return (
    <div className="stack">
      {/* Writing Host Banner */}
      <section className="card" style={isStandard ? undefined : { background: "linear-gradient(120deg, var(--accent-gold-soft), var(--bg-surface) 70%)" }}>
        <FellowshipCompanion
          character="eagle"
          mood={grading ? "wing" : evaluation && evaluation.totalScore >= 27 ? "celebrate" : "idle"}
          size="md"
          nameTag="Gwahir"
          sparkle={Boolean(evaluation && evaluation.totalScore >= 27)}
          sparkleKey={evaluation?.totalScore}
          badge={
            isStandard
              ? grading
                ? `Grading with ${modelLabel}…`
                : `Schreiben Studio · ${modelLabel}`
              : grading
                ? `Gwahir fliegt zu ${modelLabel}…`
                : `Schreiben Studio · ${modelLabel}`
          }
          speech={
            grading
              ? isStandard
                ? "Submitting your letter for rubric evaluation…"
                : "Ich überbringe deinen Brief dem Sprachmeister zur Prüfung!"
              : isStandard
                ? "Cover all 4 bullet points, match the register (formal/informal), and submit for /45 scoring."
                : "Alle 4 Leitpunkte abhaken, höflich bleiben und abschicken — ich bewerte nach dem offiziellen telc-Schema (/45)."
          }
          speechSub="Official telc Schreiben rubric grading."
        />
      </section>

      {/* Prompt Selector */}
      <div className="card row-between">
        <div className="field" style={{ flex: 1, minWidth: 260 }}>
          <label className="field-label" htmlFor="writing-prompt-select">
            {tx(`Schreiben Konusu Seç (${prompts.length} adet)`, `Select Schreiben Prompt (${prompts.length} available)`)}
          </label>
          <select
            id="writing-prompt-select"
            className="select"
            value={prompt.id}
            onChange={(e) => handleSwitchPrompt(e.target.value)}
          >
            {prompts.map((p) => (
              <option key={p.id} value={p.id}>
                [{p.register}] {p.title}
              </option>
            ))}
          </select>
        </div>
        <span className="badge badge-gold" style={{ textTransform: "capitalize" }}>
          Register: {prompt.register}
        </span>
      </div>

      {/* Main Split Editor */}
      <div className="grid-2" style={{ alignItems: "start" }}>
        {/* Left: Task Brief & Collapsibles */}
        <section className="card stack-sm">
          <StudyVisualCard
            entry={getVisualForWriting(prompt.id)}
            variant="banner"
            badge={`Schreiben · ${prompt.register}`}
          />
          <div>
            <p className="card-kicker" style={{ marginBottom: 0 }}>
              Aufgabe · {prompt.register}
            </p>
            <h2 className="card-title" lang="de">{prompt.title}</h2>
          </div>

          <p lang="de" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
            {prompt.contextDe}
          </p>

          <div className="card-recessed">
            <p lang="de" className="reading-text" style={{ whiteSpace: "pre-line" }}>
              {prompt.stimulusTextDe}
            </p>
          </div>

          <p lang="de" style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
            {prompt.instructionsDe}
          </p>

          {/* Interactive 4-Leitpunkte Checklist */}
          <div className="stack-sm">
            <span className="field-label">4 Leitpunkte Checklist</span>
            {prompt.leitpunkte.map((pt, idx) => (
              <label
                key={idx}
                className="card-recessed row"
                style={{ cursor: "pointer", padding: "0.6rem 0.8rem", gap: "0.6rem" }}
              >
                <input
                  type="checkbox"
                  checked={checkedPoints[idx]}
                  onChange={(e) =>
                    setCheckedPoints((prev) =>
                      prev.map((v, i) => (i === idx ? e.target.checked : v)),
                    )
                  }
                />
                <span lang="de" style={{ fontSize: "var(--text-sm)", flex: 1 }}>
                  {pt}
                </span>
              </label>
            ))}
          </div>

          <details className="scriptorium-details">
            <summary>
              <span>Redemittel (Useful B1 Phrases)</span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="details-body">
              <ul lang="de" style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                {prompt.redemittel.map((phrase, idx) => (
                  <li key={idx} style={{ marginBottom: "0.3rem" }}>
                    {phrase}
                  </li>
                ))}
              </ul>
            </div>
          </details>

          <details className="scriptorium-details">
            <summary>
              <span>Musterlösung (Model Letter)</span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="details-body">
              <div lang="de" className="reading-text" style={{ whiteSpace: "pre-line" }}>
                {prompt.musterloesungDe}
              </div>
            </div>
          </details>
        </section>

        {/* Right: Editor & Grading */}
        <section className="card card-elevated stack-sm">
          <div className="row-between">
            <div className="row" style={{ gap: "0.45rem" }}>
              <PenTool size={16} style={{ color: "var(--primary)" }} aria-hidden="true" />
              <h3 style={{ fontSize: "var(--text-base)" }}>{tx("Yanıtın", "Your Response")}</h3>
            </div>
            <span className={`badge ${wordStatus} mono`}>
              {tx(`${words} kelime (hedef ${prompt.minWords}–${prompt.maxWords})`, `${words} words (target ${prompt.minWords}–${prompt.maxWords})`)}
            </span>
          </div>

          <textarea
            lang="de"
            className="textarea"
            rows={14}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={
              prompt.register === "informell"
                ? "Liebe/r ...,\n\nvielen Dank für deine Nachricht..."
                : prompt.register === "halbformell"
                  ? "Hallo / Liebe/r ...,\n\n..."
                  : "Sehr geehrte Damen und Herren,\n\n..."
            }
            aria-label="German letter response"
          />

          {errorMsg && (
            <div
              role="alert"
              style={{
                fontSize: "var(--text-xs)",
                color: "var(--danger)",
                background: "var(--danger-soft)",
                padding: "0.6rem 0.8rem",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                gap: "0.4rem",
                alignItems: "center",
              }}
            >
              <AlertCircle size={15} aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="row-between">
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                setText("");
                setEvaluation(null);
              }}
            >
              {tx("Taslağı Temizle", "Clear Draft")}
            </button>

            <button
              type="button"
              className="btn btn-primary"
              disabled={grading}
              onClick={handleGrade}
            >
              {grading ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
              {grading ? tx(`${modelLabel} ile puanlanıyor…`, `Grading with ${modelLabel}…`) : tx(`${modelLabel} ile Puanla`, `Grade with ${modelLabel}`)}
            </button>
          </div>
        </section>
      </div>

      {/* Live Streaming Grading Output */}
      {grading && (
        <section className="card card-elevated stack-sm" style={{ borderColor: "var(--primary)", background: "color-mix(in srgb, var(--primary-soft) 45%, var(--bg-elevated))" }} aria-live="polite">
          <div className="row" style={{ gap: "0.45rem", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--primary-ink, var(--primary))" }}>
            <Loader2 size={14} className="spin" /> Live Grading Feedback ({modelLabel})
          </div>
          <div style={{ maxHeight: 280, overflowY: "auto" }}>
            {gradeStreamText ? (
              <StreamingMarkdown text={gradeStreamText} isStreaming />
            ) : (
              <span style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                {gradeStreamPhase || "Grading…"}
              </span>
            )}
          </div>
        </section>
      )}

      {/* Official /45 telc Evaluation Result */}
      {evaluation && (
        <section className="card card-elevated card-illuminated stack" aria-live="polite">
          <div className="row-between">
            <div>
              <p className="card-kicker" style={{ marginBottom: 0 }}>
                Official telc Schreiben Rubric Evaluation
              </p>
              <h2 className="card-title">
                Score: <span className="mono">{evaluation.totalScore} / {evaluation.maxScore}</span>
              </h2>
            </div>
            <span
              className={`badge ${evaluation.totalScore >= 27 ? "badge-success" : "badge-danger"}`}
              style={{ fontSize: "var(--text-sm)", padding: "0.35rem 0.8rem" }}
            >
              {evaluation.totalScore >= 27 ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
              {evaluation.totalScore >= 27 ? "Bestanden (≥27)" : "Unter der Grenze (<27)"}
            </span>
          </div>

          {evaluation.zeroByRule && (
            <div className="feedback-panel" data-status="incorrect">
              <strong>Note:</strong> Criterion I (Aufgabenbewältigung) received grade D, which triggers the official telc 0-point rule.
            </div>
          )}

          <div className="grid-3">
            {[
              { label: "I. Aufgabenbewältigung", grade: evaluation.aufgabenbewaeltigung },
              { label: "II. Kommunikative Gestaltung", grade: evaluation.kommunikativeGestaltung },
              { label: "III. Formale Richtigkeit", grade: evaluation.formaleRichtigkeit },
            ].map((crit) => (
              <div key={crit.label} className="card-recessed row-between">
                <span style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>{crit.label}</span>
                <span className={`badge ${GRADE_STYLE[crit.grade] ?? ""} mono`} style={{ fontSize: "var(--text-base)" }}>
                  {crit.grade}
                </span>
              </div>
            ))}
          </div>

          <p lang="en" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
            {evaluation.summaryEn}
          </p>

          {/* Leitpunkte Check */}
          {evaluation.leitpunkteCheck?.length > 0 && (
            <div className="stack-sm">
              <h3 style={{ fontSize: "var(--text-sm)", textTransform: "uppercase", color: "var(--ink-subtle)" }}>
                Leitpunkte Assessment
              </h3>
              <div className="grid-2" style={{ gap: "var(--space-2)" }}>
                {evaluation.leitpunkteCheck.map((lp, i) => (
                  <div key={i} className="card-recessed stack-sm" style={{ padding: "var(--space-3)", gap: "0.25rem" }}>
                    <div className="row-between">
                      <span lang="de" style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
                        {lp.point}
                      </span>
                      <span
                        className={`badge ${
                          lp.status === "covered"
                            ? "badge-success"
                            : lp.status === "partial"
                              ? "badge-gold"
                              : "badge-danger"
                        }`}
                      >
                        {lp.status}
                      </span>
                    </div>
                    <p lang="de" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                      {lp.noteDe}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Error Spans */}
          {evaluation.errorSpans?.length > 0 && (
            <div className="stack-sm">
              <h3 style={{ fontSize: "var(--text-sm)", textTransform: "uppercase", color: "var(--ink-subtle)" }}>
                Inline Corrections ({evaluation.errorSpans.length})
              </h3>
              {evaluation.errorSpans.map((err, i) => (
                <div key={i} className="card-recessed stack-sm" style={{ padding: "var(--space-3)", gap: "0.3rem" }}>
                  <div className="row">
                    <span lang="de" style={{ textDecoration: "line-through", color: "var(--danger)" }}>
                      {err.original}
                    </span>
                    <span aria-hidden="true">→</span>
                    <strong lang="de" style={{ color: "var(--success)" }}>
                      {err.corrected}
                    </strong>
                    <span className="badge badge-gold">{err.grammarTag.replace(/_/g, " ")}</span>
                  </div>
                  <p lang="en" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                    {err.explanationEn}
                  </p>
                </div>
              ))}
            </div>
          )}

          {evaluation.modelRewriteDe && (
            <details className="scriptorium-details" open>
              <summary>
                <span>B1+ Model Rewrite (Verbesserte Version)</span>
                <ChevronDown size={16} />
              </summary>
              <div className="details-body">
                <div lang="de" className="reading-text" style={{ whiteSpace: "pre-line" }}>
                  {evaluation.modelRewriteDe}
                </div>
              </div>
            </details>
          )}
        </section>
      )}

      {/* Past Submissions */}
      {submissions.length > 0 && (
        <section className="card stack-sm">
          <h3 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
            Past Submissions ({submissions.length})
          </h3>
          <div className="stack-sm">
            {submissions.slice(0, 8).map((sub) => (
              <div key={sub.id} className="card-recessed row-between">
                <div>
                  <strong style={{ fontSize: "var(--text-sm)" }}>
                    {prompts.find((p) => p.id === sub.promptId)?.title ?? sub.promptId}
                  </strong>
                  <span style={{ display: "block", fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
                    {new Date(sub.submittedAt).toLocaleString()} · {sub.wordCount} words
                  </span>
                </div>
                <div className="row">
                  {sub.evaluation && (
                    <span className={`badge ${sub.evaluation.totalScore >= 27 ? "badge-success" : "badge-danger"} mono`}>
                      {sub.evaluation.totalScore}/45
                    </span>
                  )}
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setSelectedId(sub.promptId);
                      setText(sub.text);
                      setEvaluation(sub.evaluation ?? null);
                    }}
                  >
                    Load
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
