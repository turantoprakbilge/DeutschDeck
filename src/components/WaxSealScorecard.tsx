import React, { useMemo, useState } from "react";
import { CheckCircle2, XCircle, ArrowLeft, BookOpen, Sparkles } from "lucide-react";
import { SECTION_MAX_POINTS, TELC_PASS_THRESHOLDS } from "../../shared/constants.ts";
import type {
  AudioClip,
  BaseQuestion,
  EdgeVoiceTier,
  ExamSession,
  MockExam,
  Passage,
  TtsProvider,
} from "../../shared/types.ts";
import { EvidenceText } from "./EvidenceText.tsx";
import { AudioPlayer } from "./AudioPlayer.tsx";
import { WaxSealSvg } from "./Icons.tsx";
import { FellowshipCompanion } from "./FellowshipCompanion.tsx";
import { useThemeStyle } from "../lib/themeStyle.tsx";
import { useI18n } from "../lib/i18n.tsx";
import { StudyVisualCard } from "./StudyVisualCard.tsx";
import { getVisualForQuestion } from "../data/visualCatalog.ts";

interface WaxSealScorecardProps {
  session: ExamSession;
  exam: MockExam;
  ttsProvider?: TtsProvider;
  edgeVoiceTier?: EdgeVoiceTier;
  onBack: () => void;
  onForgeFollowup?: () => void;
}

interface ReviewItem {
  question: BaseQuestion;
  userAnswer: string;
  passage?: Passage;
  audioClip?: AudioClip;
}

function collectExamReviewItems(exam: MockExam, answers: Record<string, string>): ReviewItem[] {
  const out: ReviewItem[] = [];

  const lesenT1Map = new Map(exam.lesenT1.texts.map((p) => [p.id, p]));
  for (const q of exam.lesenT1.items) {
    out.push({ question: q, userAnswer: answers[q.id] ?? "", passage: q.passageId ? lesenT1Map.get(q.passageId) : undefined });
  }
  for (const q of exam.lesenT2.items) {
    out.push({ question: q, userAnswer: answers[q.id] ?? "", passage: exam.lesenT2.article });
  }
  const adMap = new Map(exam.lesenT3.ads.map((p) => [p.id, p]));
  for (const q of exam.lesenT3.items) {
    const matchedAd = adMap.get(q.answer) ?? (q.passageId ? adMap.get(q.passageId) : undefined);
    out.push({ question: q, userAnswer: answers[q.id] ?? "", passage: matchedAd });
  }
  for (const q of exam.sprachbausteineT1.items) {
    out.push({ question: q, userAnswer: answers[q.id] ?? "", passage: exam.sprachbausteineT1.letter });
  }
  for (const q of exam.sprachbausteineT2.items) {
    out.push({ question: q, userAnswer: answers[q.id] ?? "", passage: exam.sprachbausteineT2.letter });
  }
  const h1Map = new Map(exam.hoerenT1.clips.map((c) => [c.id, c]));
  for (const q of exam.hoerenT1.items) {
    out.push({ question: q, userAnswer: answers[q.id] ?? "", audioClip: q.audioClipId ? h1Map.get(q.audioClipId) : undefined });
  }
  for (const q of exam.hoerenT2.items) {
    out.push({ question: q, userAnswer: answers[q.id] ?? "", audioClip: exam.hoerenT2.clip });
  }
  const h3Map = new Map(exam.hoerenT3.clips.map((c) => [c.id, c]));
  for (const q of exam.hoerenT3.items) {
    out.push({ question: q, userAnswer: answers[q.id] ?? "", audioClip: q.audioClipId ? h3Map.get(q.audioClipId) : undefined });
  }

  return out;
}

export const WaxSealScorecard: React.FC<WaxSealScorecardProps> = ({
  session,
  exam,
  ttsProvider = "edge",
  edgeVoiceTier = "multilingual_hd",
  onBack,
  onForgeFollowup,
}) => {
  const { isStandard } = useThemeStyle();
  const { tx, fmtPct } = useI18n();
  const [showReview, setShowReview] = useState(false);

  const result = session.telcResult;
  const allItems = useMemo(
    () => collectExamReviewItems(exam, session.answers),
    [exam, session.answers],
  );

  const mistakes = useMemo(
    () =>
      allItems.filter(
        (it) =>
          session.subtests.includes(it.question.subtest) &&
          it.userAnswer.trim().toLowerCase() !== it.question.answer.trim().toLowerCase(),
      ),
    [allItems, session.subtests],
  );

  if (!result) {
    return (
      <div className="card">
        <p>{tx("Bu oturum için puanlama kaydı bulunamadı.", "No scoring record available for this session.")}</p>
        <button className="btn btn-secondary" onClick={onBack} style={{ marginTop: "var(--space-4)" }}>
          {tx("Deneme Sınavlarına Dön", "Back to Exam Hall")}
        </button>
      </div>
    );
  }

  const sectionRows = [
    { label: "Leseverstehen", score: result.lesen, max: SECTION_MAX_POINTS.lesen },
    { label: "Sprachbausteine", score: result.sprachbausteine, max: SECTION_MAX_POINTS.sprachbausteine },
    { label: "Hörverstehen", score: result.hoeren, max: SECTION_MAX_POINTS.hoeren },
    { label: "Schreiben", score: result.schreiben, max: SECTION_MAX_POINTS.schreiben },
  ];

  const writtenPct = Math.min(100, Math.round((result.writtenTotal / result.writtenMax) * 100));
  const oralPct =
    result.oralTotal !== null
      ? Math.min(100, Math.round((result.oralTotal / result.oralMax) * 100))
      : null;

  return (
    <div className="stack">
      <div className="row-between">
        <button type="button" className="btn btn-ghost" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          {isStandard ? tx("Deneme Sınavlarına Dön", "Back to Mock Exams") : "Back to Prüfungshalle"}
        </button>
        {!isStandard && <span className="badge badge-gold">{exam.realmName}</span>}
      </div>

      {/* Scorecard Hero */}
      <section className="card card-elevated card-illuminated">
        {result.writtenPassed && (result.oralPassed ?? true) && (
          <div style={{ marginBottom: "var(--space-5)" }}>
            <FellowshipCompanion
              character="ranger"
              mood="celebrate"
              size="md"
              nameTag="Aran"
              sparkle
              sparkleKey="exam-pass-aran"
              badge={isStandard ? "Exam Passed" : "Prüfung bestanden!"}
              speech={
                isStandard
                  ? "Congratulations! You passed the telc Deutsch B1 threshold."
                  : "Glückwunsch! Du hast das Siegel von Minas Tirith verdient!"
              }
              speechSub="You cleared the official telc Deutsch B1 passing threshold."
            />
          </div>
        )}
        <div className="row-between" style={{ alignItems: "center", gap: "var(--space-6)" }}>
          <div className="stack-sm" style={{ flex: 1, minWidth: 260 }}>
            <p className="card-kicker">{tx("Resmi telc Deutsch B1 Sonuç Belgesi", "Official telc Deutsch B1 Scorecard")}</p>
            <h1 className="card-title" style={{ fontSize: "var(--text-2xl)" }} lang="de">
              {exam.titleDe}
            </h1>

            <div className="row" style={{ gap: "0.6rem" }}>
              <span
                className={`badge ${result.writtenPassed ? "badge-success" : "badge-danger"}`}
                style={{ fontSize: "var(--text-sm)", padding: "0.35rem 0.75rem" }}
              >
                {result.writtenPassed ? (
                  <CheckCircle2 size={15} aria-hidden="true" />
                ) : (
                  <XCircle size={15} aria-hidden="true" />
                )}
                {tx("Yazılı:", "Written:")} {result.writtenTotal}/{result.writtenMax} (
                {result.writtenPassed ? tx("Geçti", "Bestanden") : tx("Kaldı", "Nicht bestanden")})
              </span>

              {result.oralTotal !== null && (
                <span
                  className={`badge ${result.oralPassed ? "badge-success" : "badge-danger"}`}
                  style={{ fontSize: "var(--text-sm)", padding: "0.35rem 0.75rem" }}
                >
                  {result.oralPassed ? (
                    <CheckCircle2 size={15} aria-hidden="true" />
                  ) : (
                    <XCircle size={15} aria-hidden="true" />
                  )}
                  {tx("Sözlü:", "Oral:")} {result.oralTotal}/{result.oralMax}
                </span>
              )}
            </div>

            <p style={{ color: "var(--ink-muted)", fontSize: "var(--text-sm)" }}>
              {tx(
                `Çift %60 kuralı: sertifikayı geçmek için yazılıdan en az ${TELC_PASS_THRESHOLDS.written}/225 VE sözlüden en az ${TELC_PASS_THRESHOLDS.oral}/75 puan alman gerekir.`,
                `Dual 60% gate rule: you need at least ${TELC_PASS_THRESHOLDS.written}/225 written AND ${TELC_PASS_THRESHOLDS.oral}/75 oral to pass the full certificate.`,
              )}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "var(--space-2)" }}>
            <WaxSealSvg
              size={132}
              passed={result.writtenPassed && (result.oralPassed ?? true)}
              label={`${result.grandTotal}`}
              sublabel={result.praedikat}
            />
            <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
              {result.oralTotal !== null
                ? tx(`${result.grandTotal} / 300 puan`, `${result.grandTotal} / 300 pts`)
                : tx(`${result.writtenTotal} / 225 yazılı`, `${result.writtenTotal} / 225 written`)}
            </span>
          </div>
        </div>

        {/* Dual Gate Bars */}
        <div className="grid-2" style={{ marginTop: "var(--space-6)" }}>
          <div className="card-recessed stack-sm">
            <div className="row-between">
              <span style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
                {tx("Yazılı Barajı (Schriftliche Prüfung)", "Written Gate (Schriftliche Prüfung)")}
              </span>
              <span className="mono" style={{ fontWeight: 700 }}>
                {result.writtenTotal} / 225 ({fmtPct(writtenPct)})
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${result.writtenPassed ? "progress-fill-success" : "progress-fill-danger"}`}
                style={{ width: `${writtenPct}%` }}
              />
              <span className="progress-marker" style={{ left: "60%" }} title={tx("%60 Geçme Eşiği (135/225)", "60% Pass Line (135/225)")} />
            </div>
            <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
              {tx("Geçme sınırı: 135 / 225 (%60)", "Pass line: 135 / 225 (60%)")}
            </span>
          </div>

          <div className="card-recessed stack-sm">
            <div className="row-between">
              <span style={{ fontWeight: 600, fontSize: "var(--text-sm)" }}>
                {tx("Sözlü Barajı (Mündliche Prüfung)", "Oral Gate (Mündliche Prüfung)")}
              </span>
              <span className="mono" style={{ fontWeight: 700 }}>
                {result.oralTotal !== null ? `${result.oralTotal} / 75 (${fmtPct(oralPct ?? 0)})` : tx("Henüz girilmedi", "Not taken yet")}
              </span>
            </div>
            <div className="progress-track">
              <div
                className={`progress-fill ${
                  result.oralPassed === true
                    ? "progress-fill-success"
                    : result.oralPassed === false
                      ? "progress-fill-danger"
                      : "progress-fill-gold"
                }`}
                style={{ width: `${oralPct ?? 0}%` }}
              />
              <span className="progress-marker" style={{ left: "60%" }} title={tx("%60 Geçme Eşiği (45/75)", "60% Pass Line (45/75)")} />
            </div>
            <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
              {tx("Geçme sınırı: 45 / 75 (%60) · Sprechen Stüdyosu'nda çalış", "Pass line: 45 / 75 (60%) · Practice in Sprechen Studio")}
            </span>
          </div>
        </div>

        {/* Subtest Breakdown */}
        <div className="stack-sm" style={{ marginTop: "var(--space-6)" }}>
          <h2 style={{ fontSize: "var(--text-lg)", fontFamily: "var(--font-display)" }}>
            Section Breakdown
          </h2>
          {sectionRows.map((row) => {
            const pct = Math.min(100, Math.round((row.score / row.max) * 100));
            return (
              <div key={row.label} className="stack-sm" style={{ gap: "0.25rem" }}>
                <div className="row-between" style={{ fontSize: "var(--text-sm)" }}>
                  <span style={{ fontWeight: 500 }}>{row.label}</span>
                  <span className="mono">
                    {row.score} / {row.max} ({pct}%)
                  </span>
                </div>
                <div className="progress-track" style={{ height: 8 }}>
                  <div
                    className={`progress-fill ${pct >= 60 ? "progress-fill-success" : "progress-fill-gold"}`}
                    style={{ width: `${pct}%` }}
                  />
                  <span className="progress-marker" style={{ left: "60%" }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="row" style={{ marginTop: "var(--space-6)" }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowReview((v) => !v)}
          >
            <BookOpen size={16} aria-hidden="true" />
            {showReview ? "Hide Mistake Review" : `Review All Mistakes (${mistakes.length})`}
          </button>

          {mistakes.length > 0 && onForgeFollowup && (
            <button type="button" className="btn btn-gold" onClick={onForgeFollowup}>
              <Sparkles size={16} aria-hidden="true" />
              Forge AI Follow-up Set
            </button>
          )}
        </div>
      </section>

      {/* Review List */}
      {showReview && (
        <section className="stack">
          <h2 className="card-title">Detailed Mistake Review ({mistakes.length})</h2>
          {mistakes.length === 0 ? (
            <div className="card">
              <div className="row" style={{ color: "var(--success)" }}>
                <CheckCircle2 size={20} aria-hidden="true" />
                <strong>Perfekt! No mistakes in the completed objective sections.</strong>
              </div>
            </div>
          ) : (
            mistakes.map((item) => (
              <article key={item.question.id} className="card stack-sm offscreen-card">
                <div className="row-between">
                  <div className="row">
                    <span className="badge mono">#{item.question.number}</span>
                    <span className="badge badge-gold">{item.question.subtest.replace("_", " ")}</span>
                  </div>
                  <div className="row">
                    <span className="badge badge-danger">
                      <XCircle size={13} aria-hidden="true" />
                      Your answer: {item.userAnswer || "—"}
                    </span>
                    <span className="badge badge-success">
                      <CheckCircle2 size={13} aria-hidden="true" />
                      Correct: {item.question.answer}
                    </span>
                  </div>
                </div>

                <p lang="de" style={{ fontWeight: 600 }}>
                  {item.question.prompt}
                </p>

                {item.passage && (
                  <div className="card-recessed stack-sm">
                    <StudyVisualCard
                      entry={getVisualForQuestion(item.question, item.passage.id)}
                      variant="compact-wide"
                    />
                    {item.passage.title && (
                      <h4 lang="de" style={{ marginBottom: "0.15rem", fontFamily: "var(--font-reading)" }}>
                        {item.passage.title}
                      </h4>
                    )}
                    <EvidenceText
                      text={item.passage.body}
                      evidenceQuote={item.question.evidenceQuote}
                      highlight
                    />
                  </div>
                )}

                {item.audioClip && (
                  <AudioPlayer
                    clip={item.audioClip}
                    examMode={false}
                    highlightQuote={item.question.evidenceQuote}
                    forceTranscriptOpen
                    compact
                    ttsProvider={ttsProvider}
                    edgeVoiceTier={edgeVoiceTier}
                  />
                )}

                <div className="feedback-panel" data-status="incorrect">
                  <p lang="de" style={{ fontSize: "var(--text-sm)" }}>
                    <strong>Erklärung:</strong> {item.question.explanationDe}
                  </p>
                  <p lang="en" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                    {item.question.explanationEn}
                  </p>
                </div>
              </article>
            ))
          )}
        </section>
      )}
    </div>
  );
};
