import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calibrateWritingEvaluation,
  computeOfficialSpeakingEvaluation,
} from "../shared/telcRubrics.ts";
import type { SpeakingTurn } from "../shared/types.ts";

function makeTurn(part: 1 | 2 | 3, speaker: "candidate" | "examiner" | "partner", text: string): SpeakingTurn {
  return {
    id: `t_${part}_${Math.random().toString(36).slice(2, 7)}`,
    part,
    speaker,
    text,
    timestamp: new Date().toISOString(),
  };
}

describe("Official telc Deutsch B1 speaking rubric engine", () => {
  it("guarantees part1+part2+part3 === criteria sum === totalScore (75 max)", () => {
    const turns: SpeakingTurn[] = [
      makeTurn(1, "candidate", "Hallo, ich heiße Toprak und ich wohne seit zwei Jahren in Berlin. Ich arbeite als Ingenieur und lerne gern Deutsch."),
      makeTurn(2, "candidate", "Meiner Meinung nach ist Sport im Alltag sehr wichtig, weil man gesund bleibt und weniger Stress hat. Wie findest du das?"),
      makeTurn(3, "candidate", "Ich schlage vor, dass wir die Abschiedsfeier am Samstagabend organisieren. Ich kann Getränke mitbringen. Passt dir das?"),
    ];
    const evalRes = computeOfficialSpeakingEvaluation({
      turns,
      matrix: {
        part1: { ausdrucksfaehigkeit: "A", aufgabenbewaeltigung: "A", formaleRichtigkeit: "B", ausspracheHinweis: "B" },
        part2: { ausdrucksfaehigkeit: "B", aufgabenbewaeltigung: "A", formaleRichtigkeit: "B", ausspracheHinweis: "B" },
        part3: { ausdrucksfaehigkeit: "B", aufgabenbewaeltigung: "B", formaleRichtigkeit: "C", ausspracheHinweis: "B" },
      },
      feedbackDe: {
        ausdrucksfaehigkeit: "Guter Wortschatz.",
        aufgabenbewaeltigung: "Interaktiv.",
        formaleRichtigkeit: "Solide.",
        ausspracheHinweis: "Textbasiert gut verständlich.",
      },
      corrections: [],
      suggestedPhrasesDe: ["Wie wäre es mit ...?"],
      summaryEn: "Solid pass.",
    });

    const partsSum = Math.round((evalRes.part1Score + evalRes.part2Score + evalRes.part3Score) * 10) / 10;
    const critSum =
      Math.round(
        (evalRes.criteria.ausdrucksfaehigkeit.score +
          evalRes.criteria.aufgabenbewaeltigung.score +
          evalRes.criteria.formaleRichtigkeit.score +
          evalRes.criteria.ausspracheHinweis.score) *
          10,
      ) / 10;

    assert.equal(partsSum, evalRes.totalScore);
    assert.equal(critSum, evalRes.totalScore);
    assert.equal(evalRes.passed, evalRes.totalScore >= 45);
    assert.equal(evalRes.partMatrix?.length, 3);
  });

  it("forces 0 points strictly on unattempted parts (e.g. missing Teil 3)", () => {
    const turns: SpeakingTurn[] = [
      makeTurn(1, "candidate", "Hallo, ich heiße Anna und ich komme aus München. Ich studiere Informatik."),
      makeTurn(2, "candidate", "Ich denke, dass Homeoffice praktisch ist, aber man vermisst manchmal die Kollegen im Büro."),
    ];
    const evalRes = computeOfficialSpeakingEvaluation({
      turns,
      matrix: {
        part1: { ausdrucksfaehigkeit: "A", aufgabenbewaeltigung: "A", formaleRichtigkeit: "A", ausspracheHinweis: "A" },
        part2: { ausdrucksfaehigkeit: "A", aufgabenbewaeltigung: "A", formaleRichtigkeit: "A", ausspracheHinweis: "A" },
        part3: { ausdrucksfaehigkeit: "A", aufgabenbewaeltigung: "A", formaleRichtigkeit: "A", ausspracheHinweis: "A" },
      },
      feedbackDe: {
        ausdrucksfaehigkeit: "OK",
        aufgabenbewaeltigung: "OK",
        formaleRichtigkeit: "OK",
        ausspracheHinweis: "OK",
      },
      corrections: [],
      suggestedPhrasesDe: [],
      summaryEn: "Part 3 missing.",
    });

    assert.equal(evalRes.part3Score, 0);
    assert.equal(evalRes.totalScore, 45);
    assert.equal(evalRes.passed, true);
    assert.equal(evalRes.partMatrix?.[2].aufgabenbewaeltigung, "D");
  });
});

describe("Official telc Deutsch B1 writing rubric calibration", () => {
  it("caps Aufgabenbewältigung when Leitpunkte are missing even if model returns A", () => {
    const res = calibrateWritingEvaluation({
      wordCount: 95,
      aufgabenbewaeltigung: "A",
      kommunikativeGestaltung: "A",
      formaleRichtigkeit: "A",
      leitpunkteCheck: [
        { point: "1", status: "covered", noteDe: "ok" },
        { point: "2", status: "covered", noteDe: "ok" },
        { point: "3", status: "missing", noteDe: "fehlt" },
        { point: "4", status: "missing", noteDe: "fehlt" },
      ],
      errorSpans: [],
      strengthsDe: [],
      improvementsDe: [],
      modelRewriteDe: "",
      summaryEn: "",
    });
    assert.equal(res.aufgabenbewaeltigung, "C");
    assert.equal(res.totalScore, (1 + 5 + 5) * 3);
  });

  it("enforces D-rule (0/45 total) when <= 1 Leitpunkt addressed or text < 25 words", () => {
    const res = calibrateWritingEvaluation({
      wordCount: 85,
      aufgabenbewaeltigung: "B",
      kommunikativeGestaltung: "A",
      formaleRichtigkeit: "A",
      leitpunkteCheck: [
        { point: "1", status: "covered", noteDe: "ok" },
        { point: "2", status: "missing", noteDe: "fehlt" },
        { point: "3", status: "missing", noteDe: "fehlt" },
        { point: "4", status: "missing", noteDe: "fehlt" },
      ],
      errorSpans: [],
      strengthsDe: [],
      improvementsDe: [],
      modelRewriteDe: "",
      summaryEn: "",
    });
    assert.equal(res.aufgabenbewaeltigung, "D");
    assert.equal(res.zeroByRule, true);
    assert.equal(res.totalScore, 0);
  });
});
