import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { computeReadinessReport, readinessToMasteryBySubtest } from "../shared/readiness.ts";
import type {
  DailyActivity,
  ExamSession,
  MistakeEntry,
  SpeakingSession,
  SubtestId,
  WritingSubmission,
} from "../shared/types.ts";

const TODAY = "2026-12-29";

const BANK_TOTALS: Record<SubtestId, number> = {
  lesen_t1: 60,
  lesen_t2: 60,
  lesen_t3: 100,
  sprachbausteine_t1: 160,
  sprachbausteine_t2: 120,
  hoeren_t1: 60,
  hoeren_t2: 100,
  hoeren_t3: 60,
  schreiben: 18,
  sprechen: 18,
};

function makeEmptyActivity(): DailyActivity[] {
  return [];
}

function makeAttempt(
  questionId: string,
  subtest: SubtestId,
  isCorrect: boolean,
  overrides?: { mode?: string; timeSpentMs?: number; createdAt?: string },
) {
  return {
    questionId,
    subtest,
    mode: overrides?.mode ?? "drill",
    isCorrect,
    timeSpentMs: overrides?.timeSpentMs ?? 45_000,
    grammarTags: ["wortschatz_alltag"] as const as Array<"wortschatz_alltag">,
    createdAt: overrides?.createdAt ?? `${TODAY}T10:00:00.000Z`,
  };
}

function makeMistake(
  questionId: string,
  subtest: SubtestId,
  status: MistakeEntry["status"],
  nextReviewDate: string,
  intervalDays = 1,
): MistakeEntry {
  return {
    questionId,
    subtest,
    grammarTags: ["nebensaetze"],
    topicTags: [],
    wrongCount: 1,
    consecutiveCorrect: status === "mastered" ? 3 : status === "improving" ? 1 : 0,
    easeFactor: 2.3,
    intervalDays,
    nextReviewDate,
    lastUserAnswer: "b",
    correctAnswer: "a",
    status,
    source: "bank",
    customNote: "",
    updatedAt: `${TODAY}T10:00:00.000Z`,
  };
}

function makeGradedWriting(score: number, submittedAt = `${TODAY}T10:00:00.000Z`, id = "w1"): WritingSubmission {
  return {
    id,
    promptId: `p_${id}`,
    realmId: 4,
    register: "halbformell",
    text: "Sehr geehrte Damen und Herren ...",
    wordCount: 95,
    submittedAt,
    durationSeconds: 1200,
    evaluation: {
      aufgabenbewaeltigung: score >= 36 ? "A" : score >= 27 ? "B" : "C",
      kommunikativeGestaltung: score >= 36 ? "A" : "B",
      formaleRichtigkeit: score >= 36 ? "A" : "B",
      totalScore: score,
      maxScore: 45,
      zeroByRule: false,
      leitpunkteCheck: [],
      errorSpans: [],
      strengthsDe: [],
      improvementsDe: [],
      modelRewriteDe: "",
      summaryEn: "",
    },
  };
}

function makeGradedSpeaking(score: number, completedAt = `${TODAY}T10:00:00.000Z`, id = "s1"): SpeakingSession {
  return {
    id,
    scenarioId: `sc_${id}`,
    realmId: 7,
    mode: "full",
    selectedCard: "A",
    currentPart: 3,
    turns: [],
    status: "completed",
    startedAt: completedAt,
    completedAt,
    durationSeconds: 900,
    evaluation: {
      part1Score: Math.round(score * 0.2),
      part1Max: 15,
      part2Score: Math.round(score * 0.4),
      part2Max: 30,
      part3Score: Math.round(score * 0.4),
      part3Max: 30,
      totalScore: score,
      maxScore: 75,
      passed: score >= 45,
      criteria: {
        ausdrucksfaehigkeit: { score: 0, feedbackDe: "" },
        aufgabenbewaeltigung: { score: 0, feedbackDe: "" },
        formaleRichtigkeit: { score: 0, feedbackDe: "" },
        ausspracheHinweis: { score: 0, feedbackDe: "" },
      },
      corrections: [],
      suggestedPhrasesDe: [],
      summaryEn: "",
    },
  };
}

describe("Science-based telc B1 readiness engine", () => {
  it("reports diagnostic_needed with all subtests untested when no data exists", () => {
    const report = computeReadinessReport({
      attempts: [],
      mistakes: [],
      examSessions: [],
      writingSubmissions: [],
      speakingSessions: [],
      recentActivity: makeEmptyActivity(),
      bankTotalsBySubtest: BANK_TOTALS,
      totalMockExams: 6,
      examDate: null,
      dailyGoalMinutes: 10,
      today: TODAY,
    });

    assert.equal(report.calibrationState, "diagnostic_needed");
    assert.equal(report.calibrationPct, 0);
    assert.equal(report.testedSubtestCount, 0);
    assert.equal(report.overallPassProb, null);
    assert.equal(report.writtenPassProb, null);
    assert.equal(report.oralPassProb, null);
    assert.equal(report.oralProjected, null);
    assert.equal(report.writtenProjected, 0);
    assert.equal(report.retention.retentionPct, null);
    assert.equal(report.studyEffort.pacingStatus, "no_exam_date");
    for (const s of Object.values(report.subtests)) {
      assert.equal(s.status, "untested");
      assert.equal(s.verifiedMasteryPct, 0);
      assert.equal(s.rawAccuracy, null);
    }
    assert.ok(report.recommendations.length >= 1);
  });

  it("applies Bayesian shrinkage to a single 1/1 hoeren_t2 attempt instead of reporting 100%", () => {
    const report = computeReadinessReport({
      attempts: [makeAttempt("h2-1", "hoeren_t2", true, { mode: "daily_quest" })],
      mistakes: [],
      examSessions: [],
      writingSubmissions: [],
      speakingSessions: [],
      recentActivity: [
        {
          date: TODAY,
          minutesPracticed: 1,
          questionsAnswered: 1,
          questionsCorrect: 1,
          xpEarned: 10,
          subtestsPracticed: ["hoeren_t2"],
          writingSubmissions: 0,
          speakingSessions: 0,
          mockExamsCompleted: 0,
        },
      ],
      bankTotalsBySubtest: BANK_TOTALS,
      totalMockExams: 6,
      examDate: null,
      dailyGoalMinutes: 10,
      today: TODAY,
    });

    const h2 = report.subtests.hoeren_t2;
    assert.equal(h2.status, "calibrating");
    assert.equal(h2.rawAccuracy, 100);
    assert.ok(h2.estimatedPct < 70, `expected shrunk estimate <70%, got ${h2.estimatedPct}`);
    assert.ok(h2.verifiedMasteryPct <= 10, `expected verifiedMasteryPct <=10%, got ${h2.verifiedMasteryPct}`);
    assert.ok(report.calibrationPct <= 5, `expected calibrationPct <=5%, got ${report.calibrationPct}`);
    assert.equal(report.calibrationState, "diagnostic_needed");
    assert.equal(report.overallPassProb, null);
  });

  it("resists farming by repeating the same easy question 50 times", () => {
    const spammed = Array.from({ length: 50 }, (_, i) =>
      makeAttempt("l1-easy", "lesen_t1", true, {
        createdAt: `2026-12-29T10:${String(i % 60).padStart(2, "0")}:00.000Z`,
      }),
    );
    const report = computeReadinessReport({
      attempts: spammed,
      mistakes: [],
      examSessions: [],
      writingSubmissions: [],
      speakingSessions: [],
      recentActivity: [],
      bankTotalsBySubtest: BANK_TOTALS,
      totalMockExams: 6,
      examDate: null,
      dailyGoalMinutes: 10,
      today: TODAY,
    });

    const l1 = report.subtests.lesen_t1;
    assert.equal(l1.uniqueAttempted, 1);
    assert.equal(l1.attempted, 50);
    assert.ok(l1.nEff <= 1.25, `nEff should be capped at 1.25 per unique item, got ${l1.nEff}`);
    assert.ok(l1.confidence < 0.3, `confidence must stay low on 1 unique item, got ${l1.confidence}`);
    assert.ok(l1.verifiedMasteryPct < 15);
  });

  it("enforces the dual-gate oral bottleneck when written is strong but speaking fails", () => {
    const attempts = [
      ...Array.from({ length: 10 }, (_, i) => makeAttempt(`l1-${i}`, "lesen_t1", true, { mode: "full_mock" })),
      ...Array.from({ length: 10 }, (_, i) => makeAttempt(`l2-${i}`, "lesen_t2", true, { mode: "full_mock" })),
      ...Array.from({ length: 12 }, (_, i) => makeAttempt(`l3-${i}`, "lesen_t3", true, { mode: "full_mock" })),
      ...Array.from({ length: 12 }, (_, i) => makeAttempt(`sb1-${i}`, "sprachbausteine_t1", true, { mode: "full_mock" })),
      ...Array.from({ length: 12 }, (_, i) => makeAttempt(`sb2-${i}`, "sprachbausteine_t2", true, { mode: "full_mock" })),
      ...Array.from({ length: 10 }, (_, i) => makeAttempt(`h1-${i}`, "hoeren_t1", true, { mode: "full_mock" })),
      ...Array.from({ length: 12 }, (_, i) => makeAttempt(`h2-${i}`, "hoeren_t2", true, { mode: "full_mock" })),
      ...Array.from({ length: 10 }, (_, i) => makeAttempt(`h3-${i}`, "hoeren_t3", true, { mode: "full_mock" })),
    ];
    const report = computeReadinessReport({
      attempts,
      mistakes: [],
      examSessions: [],
      writingSubmissions: [makeGradedWriting(42, undefined, "w1"), makeGradedWriting(42, undefined, "w2")],
      speakingSessions: [makeGradedSpeaking(25, undefined, "s1"), makeGradedSpeaking(28, undefined, "s2")],
      recentActivity: [],
      bankTotalsBySubtest: BANK_TOTALS,
      totalMockExams: 6,
      examDate: null,
      dailyGoalMinutes: 15,
      today: TODAY,
    });

    assert.ok((report.writtenPassProb ?? 0) >= 85, `written pass prob should be high, got ${report.writtenPassProb}`);
    assert.ok((report.oralPassProb ?? 100) < 20, `oral pass prob should be low, got ${report.oralPassProb}`);
    assert.ok((report.overallPassProb ?? 100) < 20, `overall pass prob must be bottlenecked by oral, got ${report.overallPassProb}`);
    assert.equal(report.recommendations[0].studioTab, "sprechen");
  });

  it("reports high confidence and pass probability >= 80% for a balanced strong learner", () => {
    const attempts = [
      ...Array.from({ length: 12 }, (_, i) => makeAttempt(`l1-${i}`, "lesen_t1", i < 11, { mode: "full_mock" })),
      ...Array.from({ length: 12 }, (_, i) => makeAttempt(`l2-${i}`, "lesen_t2", i < 11, { mode: "full_mock" })),
      ...Array.from({ length: 14 }, (_, i) => makeAttempt(`l3-${i}`, "lesen_t3", i < 13, { mode: "full_mock" })),
      ...Array.from({ length: 14 }, (_, i) => makeAttempt(`sb1-${i}`, "sprachbausteine_t1", i < 13, { mode: "full_mock" })),
      ...Array.from({ length: 14 }, (_, i) => makeAttempt(`sb2-${i}`, "sprachbausteine_t2", i < 13, { mode: "full_mock" })),
      ...Array.from({ length: 12 }, (_, i) => makeAttempt(`h1-${i}`, "hoeren_t1", i < 11, { mode: "full_mock" })),
      ...Array.from({ length: 14 }, (_, i) => makeAttempt(`h2-${i}`, "hoeren_t2", i < 13, { mode: "full_mock" })),
      ...Array.from({ length: 12 }, (_, i) => makeAttempt(`h3-${i}`, "hoeren_t3", i < 11, { mode: "full_mock" })),
    ];
    const completedMocks: ExamSession[] = [1, 2].map((n) => ({
      id: `m${n}`,
      mode: "written_mock",
      subtests: [],
      answers: {},
      startedAt: `${TODAY}T08:00:00.000Z`,
      updatedAt: `${TODAY}T10:00:00.000Z`,
      completedAt: `${TODAY}T10:00:00.000Z`,
      remainingSeconds: 0,
      elapsedSeconds: 5000,
      audioPlayCounts: {},
      flaggedQuestionIds: [],
      status: "completed",
    }));

    const report = computeReadinessReport({
      attempts,
      mistakes: [],
      examSessions: completedMocks,
      writingSubmissions: [
        makeGradedWriting(40, undefined, "w1"),
        makeGradedWriting(41, undefined, "w2"),
        makeGradedWriting(42, undefined, "w3"),
      ],
      speakingSessions: [
        makeGradedSpeaking(66, undefined, "s1"),
        makeGradedSpeaking(68, undefined, "s2"),
        makeGradedSpeaking(67, undefined, "s3"),
      ],
      recentActivity: [],
      bankTotalsBySubtest: BANK_TOTALS,
      totalMockExams: 6,
      examDate: "2027-01-29",
      dailyGoalMinutes: 20,
      today: TODAY,
    });

    assert.equal(report.calibrationState, "high");
    assert.ok((report.overallPassProb ?? 0) >= 80, `expected overallPassProb >= 80, got ${report.overallPassProb}`);
    assert.ok(report.predictedPraedikat === "gut" || report.predictedPraedikat === "sehr gut");
    assert.ok(report.studyEffort.recommendedDailyMinutes !== null);

    const mastery = readinessToMasteryBySubtest(report);
    assert.equal(mastery.lesen_t1.uniqueAttempted, 12);
    assert.ok(mastery.lesen_t1.percentage >= 70);
  });

  it("drops retention on overdue mistakes and detects slow reading pacing", () => {
    const attempts = [
      makeAttempt("l1-1", "lesen_t1", true, { timeSpentMs: 240_000 }),
      makeAttempt("l1-2", "lesen_t1", true, { timeSpentMs: 260_000 }),
      makeAttempt("l1-3", "lesen_t1", false, { timeSpentMs: 280_000 }),
      makeAttempt("l1-4", "lesen_t1", false, { timeSpentMs: 250_000 }),
      makeAttempt("l1-5", "lesen_t1", false, { timeSpentMs: 290_000 }),
    ];
    const mistakes = [
      makeMistake("l1-3", "lesen_t1", "active", "2026-12-10"),
      makeMistake("l1-4", "lesen_t1", "active", "2026-12-12"),
      makeMistake("l1-5", "lesen_t1", "active", "2026-12-15"),
    ];
    const report = computeReadinessReport({
      attempts,
      mistakes,
      examSessions: [],
      writingSubmissions: [],
      speakingSessions: [],
      recentActivity: [],
      bankTotalsBySubtest: BANK_TOTALS,
      totalMockExams: 6,
      examDate: null,
      dailyGoalMinutes: 10,
      today: TODAY,
    });

    assert.equal(report.subtests.lesen_t1.pacingStatus, "slow");
    assert.equal(report.retention.dueReviewCount, 3);
    assert.ok((report.retention.retentionPct ?? 100) < 60);
    assert.equal(report.recommendations[0].id, "roi-due-reviews");
  });

  it("does not let a partial mock exam latestResult overwrite writtenProjected", () => {
    const partialSession: ExamSession = {
      id: "partial-1",
      mode: "subtest_practice",
      subtests: ["lesen_t1"],
      answers: {},
      startedAt: `${TODAY}T08:00:00.000Z`,
      updatedAt: `${TODAY}T08:15:00.000Z`,
      completedAt: `${TODAY}T08:15:00.000Z`,
      remainingSeconds: 0,
      elapsedSeconds: 900,
      audioPlayCounts: {},
      flaggedQuestionIds: [],
      status: "completed",
      telcResult: {
        lesen: 25,
        sprachbausteine: 0,
        hoeren: 0,
        schreiben: 0,
        sprechen: null,
        writtenTotal: 25,
        writtenMax: 225,
        writtenPassed: false,
        oralTotal: null,
        oralMax: 75,
        oralPassed: null,
        grandTotal: 25,
        grandMax: 300,
        passed: false,
        writtenOnlyPassed: false,
        praedikat: "nicht bestanden",
        percentage: 11.1,
      },
    };
    const report = computeReadinessReport({
      attempts: Array.from({ length: 10 }, (_, i) =>
        makeAttempt(`h2-${i}`, "hoeren_t2", true, { mode: "drill" }),
      ),
      mistakes: [],
      examSessions: [partialSession],
      writingSubmissions: [],
      speakingSessions: [],
      recentActivity: [],
      bankTotalsBySubtest: BANK_TOTALS,
      totalMockExams: 6,
      examDate: null,
      dailyGoalMinutes: 10,
      today: TODAY,
    });

    assert.equal(report.writtenTestedPointsMax, 25);
    assert.equal(report.completedMockExams, 0);
    assert.ok(report.writtenProjected > 10 && report.writtenProjected < 25);
  });
});
