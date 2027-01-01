/**
 * Official telc Deutsch B1 (Zertifikat Deutsch) examiner rubrics, prompt builders,
 * and deterministic mathematical scoring engines for Schreiben (/45) & Sprechen (/75).
 *
 * Standards:
 *  - Schreiben (/45): 3 criteria × (A=5, B=3, C=1, D=0) × 3 = 45.
 *    Hard rule: Aufgabenbewältigung = D → total = 0/45 (Thema verfehlt / <=1 Leitpunkt).
 *  - Sprechen (/75): 3 parts × 4 criteria:
 *      Teil 1 (15 pts): Ausdruck /4, Aufgabe /4, Formal /4, Aussprache /3
 *      Teil 2 (30 pts): Ausdruck /8, Aufgabe /8, Formal /8, Aussprache /6
 *      Teil 3 (30 pts): Ausdruck /8, Aufgabe /8, Formal /8, Aussprache /6
 *    Total: Ausdruck /20 + Aufgabe /20 + Formal /20 + Aussprache /15 = 75 pts (pass >= 45).
 */

import { scoreWritingGrades } from "./telcScoring.ts";
import type {
  SpeakingEvaluation,
  SpeakingPartMatrixRow,
  SpeakingScenario,
  SpeakingTurn,
  WritingEvaluation,
  WritingGradeLetter,
  WritingPrompt,
} from "./types.ts";

export interface SpeakingPartGradesInput {
  part1: {
    ausdrucksfaehigkeit: WritingGradeLetter;
    aufgabenbewaeltigung: WritingGradeLetter;
    formaleRichtigkeit: WritingGradeLetter;
    ausspracheHinweis: WritingGradeLetter;
  };
  part2: {
    ausdrucksfaehigkeit: WritingGradeLetter;
    aufgabenbewaeltigung: WritingGradeLetter;
    formaleRichtigkeit: WritingGradeLetter;
    ausspracheHinweis: WritingGradeLetter;
  };
  part3: {
    ausdrucksfaehigkeit: WritingGradeLetter;
    aufgabenbewaeltigung: WritingGradeLetter;
    formaleRichtigkeit: WritingGradeLetter;
    ausspracheHinweis: WritingGradeLetter;
  };
}

/** Official telc B1 oral criterion scale ratios: A=100%, B=75%, C=40%, D=0%. */
export function gradeToOfficialOralPoints(grade: WritingGradeLetter, maxPoints: number): number {
  switch (grade) {
    case "A":
      return maxPoints;
    case "B":
      return Math.round(maxPoints * 0.75 * 10) / 10;
    case "C":
      return Math.round(maxPoints * 0.375 * 10) / 10;
    case "D":
    default:
      return 0;
  }
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function countCandidateWords(turns: SpeakingTurn[], part: 1 | 2 | 3): { turns: number; words: number } {
  const matched = turns.filter((t) => t.part === part && t.speaker === "candidate" && t.text.trim().length > 0);
  const words = matched.reduce(
    (sum, t) => sum + t.text.trim().split(/\s+/).filter(Boolean).length,
    0,
  );
  return { turns: matched.length, words };
}

/**
 * Computes mathematically exact telc Deutsch B1 oral scores from the official
 * 3-part × 4-criterion A/B/C/D examiner sheet. Forces 0 points on unattempted parts.
 */
export function computeOfficialSpeakingEvaluation(opts: {
  turns: SpeakingTurn[];
  matrix: SpeakingPartGradesInput;
  feedbackDe: {
    ausdrucksfaehigkeit: string;
    aufgabenbewaeltigung: string;
    formaleRichtigkeit: string;
    ausspracheHinweis: string;
  };
  corrections: SpeakingEvaluation["corrections"];
  suggestedPhrasesDe: string[];
  summaryEn: string;
}): SpeakingEvaluation {
  const pStats: Record<1 | 2 | 3, { turns: number; words: number }> = {
    1: countCandidateWords(opts.turns, 1),
    2: countCandidateWords(opts.turns, 2),
    3: countCandidateWords(opts.turns, 3),
  };

  const partsSpec: Array<{
    part: 1 | 2 | 3;
    max: [number, number, number, number];
    grades: SpeakingPartGradesInput["part1"];
  }> = [
    { part: 1, max: [4, 4, 4, 3], grades: opts.matrix.part1 },
    { part: 2, max: [8, 8, 8, 6], grades: opts.matrix.part2 },
    { part: 3, max: [8, 8, 8, 6], grades: opts.matrix.part3 },
  ];

  const rows: SpeakingPartMatrixRow[] = [];
  let sumAus = 0;
  let sumAuf = 0;
  let sumFor = 0;
  let sumPrn = 0;
  const partTotals: Record<1 | 2 | 3, number> = { 1: 0, 2: 0, 3: 0 };

  for (const spec of partsSpec) {
    const attempted = pStats[spec.part].turns > 0 && pStats[spec.part].words > 0;
    const gAus: WritingGradeLetter = attempted ? spec.grades.ausdrucksfaehigkeit : "D";
    const gAuf: WritingGradeLetter = attempted ? spec.grades.aufgabenbewaeltigung : "D";
    const gFor: WritingGradeLetter = attempted ? spec.grades.formaleRichtigkeit : "D";
    const gPrn: WritingGradeLetter = attempted ? spec.grades.ausspracheHinweis : "D";

    // Cap tiny single-word attempts fairly (cannot earn A/B with < 6 words in Teil 2/3)
    const sparseCap =
      spec.part >= 2 && pStats[spec.part].words > 0 && pStats[spec.part].words < 8;
    const cap = (g: WritingGradeLetter): WritingGradeLetter =>
      sparseCap && (g === "A" || g === "B") ? "C" : g;

    const cAus = cap(gAus);
    const cAuf = cap(gAuf);
    const cFor = cap(gFor);
    const cPrn = cap(gPrn);

    const sAus = gradeToOfficialOralPoints(cAus, spec.max[0]);
    const sAuf = gradeToOfficialOralPoints(cAuf, spec.max[1]);
    const sFor = gradeToOfficialOralPoints(cFor, spec.max[2]);
    const sPrn = gradeToOfficialOralPoints(cPrn, spec.max[3]);
    const pTotal = round1(sAus + sAuf + sFor + sPrn);

    sumAus += sAus;
    sumAuf += sAuf;
    sumFor += sFor;
    sumPrn += sPrn;
    partTotals[spec.part] = pTotal;

    rows.push({
      part: spec.part,
      candidateTurns: pStats[spec.part].turns,
      candidateWords: pStats[spec.part].words,
      ausdrucksfaehigkeit: cAus,
      aufgabenbewaeltigung: cAuf,
      formaleRichtigkeit: cFor,
      ausspracheHinweis: cPrn,
      score: pTotal,
      maxScore: spec.max[0] + spec.max[1] + spec.max[2] + spec.max[3],
    });
  }

  const part1Score = round1(partTotals[1]);
  const part2Score = round1(partTotals[2]);
  const part3Score = round1(partTotals[3]);
  const totalScore = round1(part1Score + part2Score + part3Score);

  return {
    part1Score,
    part1Max: 15,
    part2Score,
    part2Max: 30,
    part3Score,
    part3Max: 30,
    totalScore,
    maxScore: 75,
    passed: totalScore >= 45,
    criteria: {
      ausdrucksfaehigkeit: {
        score: round1(sumAus),
        feedbackDe: opts.feedbackDe.ausdrucksfaehigkeit,
      },
      aufgabenbewaeltigung: {
        score: round1(sumAuf),
        feedbackDe: opts.feedbackDe.aufgabenbewaeltigung,
      },
      formaleRichtigkeit: {
        score: round1(sumFor),
        feedbackDe: opts.feedbackDe.formaleRichtigkeit,
      },
      ausspracheHinweis: {
        score: round1(sumPrn),
        feedbackDe: opts.feedbackDe.ausspracheHinweis,
      },
    },
    partMatrix: rows,
    corrections: opts.corrections.slice(0, 6),
    suggestedPhrasesDe: opts.suggestedPhrasesDe.slice(0, 6),
    summaryEn: opts.summaryEn,
  };
}

/**
 * Enforces official telc Deutsch B1 Writing consistency rules:
 *  - Counts exact covered/partial/missing Leitpunkte from `leitpunkteCheck`
 *  - Caps `aufgabenbewaeltigung` so AI can never inflate missing points
 *  - Caps `kommunikativeGestaltung` when text is severely under minimum length (< 45 words)
 *  - Applies official ×3 multiplier & hard D-rule (0/45) via `scoreWritingGrades`
 */
export function calibrateWritingEvaluation(opts: {
  wordCount: number;
  aufgabenbewaeltigung: WritingGradeLetter;
  kommunikativeGestaltung: WritingGradeLetter;
  formaleRichtigkeit: WritingGradeLetter;
  leitpunkteCheck: WritingEvaluation["leitpunkteCheck"];
  errorSpans: WritingEvaluation["errorSpans"];
  strengthsDe: string[];
  improvementsDe: string[];
  modelRewriteDe: string;
  summaryEn: string;
}): WritingEvaluation {
  const gradeRank: Record<WritingGradeLetter, number> = { A: 3, B: 2, C: 1, D: 0 };
  const capGrade = (g: WritingGradeLetter, maxG: WritingGradeLetter): WritingGradeLetter =>
    gradeRank[g] > gradeRank[maxG] ? maxG : g;

  let auf = opts.aufgabenbewaeltigung;
  let kom = opts.kommunikativeGestaltung;
  let frm = opts.formaleRichtigkeit;

  // Enforce Leitpunkt count consistency against official telc B1 rule
  if (opts.leitpunkteCheck.length === 4) {
    const covered = opts.leitpunkteCheck.filter((p) => p.status === "covered").length;
    const partial = opts.leitpunkteCheck.filter((p) => p.status === "partial").length;
    const addressed = covered + partial;
    if (addressed <= 1) {
      auf = "D";
    } else if (covered === 0 && partial === 2) {
      auf = capGrade(auf, "C");
    } else if (addressed === 2) {
      auf = capGrade(auf, "C");
    } else if (addressed === 3 || covered < 4) {
      auf = capGrade(auf, "B");
    }
  }

  // Short texts (< 45 words) lack B1 elaboration/structure; cannot earn A
  if (opts.wordCount < 25) {
    auf = "D";
    kom = "D";
    frm = capGrade(frm, "C");
  } else if (opts.wordCount < 45) {
    kom = capGrade(kom, "C");
    auf = capGrade(auf, "B");
  } else if (opts.wordCount < 70) {
    kom = capGrade(kom, "B");
  }

  const scoreResult = scoreWritingGrades({
    aufgabenbewaeltigung: auf,
    kommunikativeGestaltung: kom,
    formaleRichtigkeit: frm,
  });

  return {
    aufgabenbewaeltigung: auf,
    kommunikativeGestaltung: kom,
    formaleRichtigkeit: frm,
    totalScore: scoreResult.totalScore,
    maxScore: 45,
    zeroByRule: scoreResult.zeroByRule,
    leitpunkteCheck: opts.leitpunkteCheck,
    errorSpans: opts.errorSpans,
    strengthsDe: opts.strengthsDe,
    improvementsDe: opts.improvementsDe,
    modelRewriteDe: opts.modelRewriteDe,
    summaryEn: opts.summaryEn,
  };
}

export function buildWritingExaminerPrompt(opts: {
  promptDef: WritingPrompt;
  text: string;
  wordCount: number;
  allowedGrammarTags: readonly string[];
}): string {
  const { promptDef, text, wordCount, allowedGrammarTags } = opts;
  const registerGuide =
    promptDef.register === "formell"
      ? "Sie-Form (formal: Sehr geehrte Damen und Herren / Sehr geehrte(r) ... / Mit freundlichen Grüßen)"
      : promptDef.register === "halbformell"
        ? "halbformell (polite Sie-Form or courteous tone matching the relationship, e.g. Lieber Herr / Liebe Frau ... / Herzliche Grüße or Freundliche Grüße)"
        : "du-Form (informal: Liebe(r) ... / Hallo ... / Viele Grüße / Bis bald)";

  return `You are a STRICT, CERTIFIED telc Deutsch B1 (Zertifikat Deutsch) examiner grading "Schreiben" (max 45 points, pass >= 27/45).
Do NOT inflate grades. Grade like a real telc Deutschland examiner marking an exam paper.

OFFICIAL TELC DEUTSCH B1 GRADING DESCRIPTORS (A=5, B=3, C=1, D=0; total = (I+II+III) × 3):

I. aufgabenbewaeltigung (Content & 4 Leitpunkte — HARD RULE: if D, totalScore = 0/45!):
- A (5): ALL 4 Leitpunkte are clearly, plausibly, and appropriately addressed for B1 (not just 3-word telegrams; brief context/reason matches stimulus).
- B (3): 3 Leitpunkte are adequately addressed (OR 1 point missing/weak/barely touched).
- C (1): 2 Leitpunkte are adequately addressed (half missing or very thin).
- D (0): Only 1 or 0 Leitpunkte addressed, OR completely off-topic ("Thema verfehlt").

II. kommunikativeGestaltung (Text Type, Coherence, Register & Vocabulary):
- A (5): Natural B1 flow, appropriate letter/email structure (Anrede, Einleitung, Absätze, Schlussformel), varied connectors (weil, obwohl, deshalb, außerdem, damit), consistent ${registerGuide}, good B1 vocabulary range (~80–120+ words).
- B (3): Generally appropriate structure and register; occasional awkward transitions or simple connectors (und, aber, dann); minor register slip.
- C (1): Weak structure / missing greeting or sign-off / A2-level simplicity / repeated register mistakes (mixing du/Sie).
- D (0): A1 level or below; barely readable or ignores letter/email text type completely.

III. formaleRichtigkeit (Grammar, Word Order, Spelling & Punctuation):
- A (5): Very few isolated mistakes; NEVER interferes with comprehension. Verb-second/verb-end order, Perfekt/Präteritum, cases, adjective endings, and punctuation are solid B1.
- B (3): Several mistakes (cases, endings, commas, prepositions), but meaning stays clear throughout (typical pass B1).
- C (1): Frequent grammar/syntax errors requiring reader effort (A2 tendency).
- D (0): Severe error density preventing comprehension.

TASK:
- Title: ${promptDef.title}
- Required register: ${promptDef.register} (${registerGuide})
- Context: ${promptDef.contextDe}
- Stimulus: ${promptDef.stimulusTextDe}
- Mandatory 4 Leitpunkte:
  1. ${promptDef.leitpunkte[0]}
  2. ${promptDef.leitpunkte[1]}
  3. ${promptDef.leitpunkte[2]}
  4. ${promptDef.leitpunkte[3]}

CANDIDATE SUBMISSION (${wordCount} words):
"""
${text}
"""

OUTPUT REQUIREMENTS:
- leitpunkteCheck: MUST contain exactly 4 entries matching Leitpunkte 1–4 in order. Quote evidence from the candidate text in noteDe.
- errorSpans: List concrete, real errors copied verbatim from the candidate text (up to 8 high-impact errors), with exact corrected German, accurate grammarTag from [${allowedGrammarTags.join(", ")}], and crisp German + English explanations.
- strengthsDe: 2–3 specific strengths in German.
- improvementsDe: 2–4 actionable B1 exam tips in German (mention missing Leitpunkte, register slips, connectors, or word count if < 80 words).
- modelRewriteDe: A clean, natural B1-level rewrite preserving the candidate's own ideas (ready to score 45/45).
- summaryEn: Honest examiner verdict in English (pass/fail estimate, exact reason for each A/B/C/D grade, biggest single fix to reach the next grade).`;
}

export function buildSpeakingExaminerPrompt(opts: {
  scenario?: SpeakingScenario;
  selectedCard: "A" | "B";
  turns: SpeakingTurn[];
}): string {
  const { scenario, selectedCard, turns } = opts;
  const p1 = countCandidateWords(turns, 1);
  const p2 = countCandidateWords(turns, 2);
  const p3 = countCandidateWords(turns, 3);

  const transcript = turns
    .map((t) => `[Teil ${t.part}] ${t.speaker.toUpperCase()}: ${t.text}`)
    .join("\n");

  const cardInfo = scenario
    ? selectedCard === "A"
      ? `Candidate Card A: ${JSON.stringify(scenario.part2.candidateACard)} | Partner Card B: ${JSON.stringify(scenario.part2.candidateBCard)}`
      : `Candidate Card B: ${JSON.stringify(scenario.part2.candidateBCard)} | Partner Card A: ${JSON.stringify(scenario.part2.candidateACard)}`
    : "N/A";

  const part3Info = scenario
    ? `${scenario.part3.taskDe} — ${scenario.part3.situationDe} | Checklist: ${scenario.part3.checklistDe.join(" ; ")}`
    : "N/A";

  const part1Topics = scenario ? scenario.part1Topics.join(" ; ") : "Name, Herkunft, Wohnort, Beruf/Studium, Hobbys, Deutsch lernen";

  return `You are a STRICT, CERTIFIED telc Deutsch B1 (Zertifikat Deutsch) oral examiner grading a real oral exam transcript ("Sprechen", max 75 points, pass >= 45/75).
Do NOT inflate grades. Grade strictly like two licensed telc examiners in a German exam room.

OFFICIAL TELC DEUTSCH B1 ORAL RUBRIC — assign A, B, C, or D for EACH criterion in EACH part:
- A = voll erfüllt (100% of part-criterion points, solid/strong B1)
- B = im Großen und Ganzen erfüllt (75%, clear B1 with minor gaps)
- C = teilweise erfüllt (37.5%, A2 tendency or passive/minimal participation)
- D = kaum/nicht erfüllt (0%, missing, silent, or incomprehensible)

Official weights (computed deterministically by code from your matrix):
- Teil 1 — Kontaktaufnahme (max 15): Ausdruck /4, Aufgabe /4, Formal /4, Aussprache /3
- Teil 2 — Gespräch über ein Thema (max 30): Ausdruck /8, Aufgabe /8, Formal /8, Aussprache /6
- Teil 3 — Gemeinsam etwas planen (max 30): Ausdruck /8, Aufgabe /8, Formal /8, Aussprache /6

THE 4 CRITERIA:
1. ausdrucksfaehigkeit: Appropriate B1 vocabulary, idioms/Redemittel (e.g. "Meiner Meinung nach…", "Ich schlage vor…", "Wie wäre es mit…"), precise phrasing without excessive repetition.
2. aufgabenbewaeltigung: Task fulfillment, real interaction & turn-taking (reacting to partner, asking follow-up questions, agreeing/disagreeing politely, proposing concrete solutions in Teil 3, NOT monologue).
3. formaleRichtigkeit: Grammar & syntax (verb position in main/subordinate clauses, Perfekt/Präteritum, Kasus, prepositions, conjugation, plural/gender).
4. ausspracheHinweis: Text-transcript fluency/intelligibility assessment ONLY (clearly state in feedbackDe that pronunciation/prosody cannot be acoustically verified from text alone, and assess sentence completeness, punctuation/ASR clarity, hesitation markers, and rhythm cues conservatively — do NOT blindly award A!).

STRICT PARTICIPATION STATS (verify zero-turn parts MUST get D/D/D/D!):
- Teil 1: ${p1.turns} candidate turns, ${p1.words} words
- Teil 2: ${p2.turns} candidate turns, ${p2.words} words
- Teil 3: ${p3.turns} candidate turns, ${p3.words} words

SCENARIO: ${scenario?.title ?? "telc Deutsch B1"}
- Teil 1 topics: ${part1Topics}
- Teil 2 cards: ${cardInfo}
- Teil 3 task: ${part3Info}

FULL TRANSCRIPT:
${transcript}

OUTPUT REQUIREMENTS:
- matrix: Exact A/B/C/D for every criterion in part1, part2, and part3.
- feedbackDe: Constructive, specific German examiner notes for all 4 criteria referencing concrete evidence from the transcript.
- corrections: Up to 6 concrete corrections quoted verbatim from the CANDIDATE's own turns (original -> improved natural B1 German -> concise English explanation). Never fabricate quotes!
- suggestedPhrasesDe: 4–6 high-value telc B1 Redemittel the candidate could use next time.
- summaryEn: Honest English examiner verdict (estimated pass/fail out of 75, weakest part/criterion, top 2 priorities before the real exam).`;
}
