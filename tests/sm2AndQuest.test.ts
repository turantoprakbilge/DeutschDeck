import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  addDaysIso,
  applySm2Correct,
  applySm2Wrong,
  buildDailyQuestItems,
  computeStreak,
} from "../server/services/sm2.ts";
import type { BaseQuestion, MistakeEntry, ObjectiveSubtestId } from "../shared/types.ts";

function makeQuestion(
  id: string,
  subtest: ObjectiveSubtestId,
  grammarTags: BaseQuestion["grammarTags"],
): BaseQuestion {
  return {
    id,
    number: 1,
    subtest,
    realmId: 1,
    prompt: `Question ${id}`,
    options: [
      { key: "a", text: "A" },
      { key: "b", text: "B" },
    ],
    answer: "a",
    grammarTags,
    topicTags: ["alltag"],
    explanationDe: "Erklärung",
    explanationEn: "Explanation",
    evidenceQuote: "Beleg",
  };
}

describe("SM-2 mistake progression", () => {
  it("resets consecutiveCorrect and lowers easeFactor down to 1.3 floor on wrong answers", () => {
    const today = "2026-12-21";
    let entry = applySm2Wrong(
      null,
      {
        questionId: "q1",
        subtest: "sprachbausteine_t1",
        grammarTags: ["wechselpraepositionen"],
        topicTags: ["wohnung"],
        correctAnswer: "a",
      },
      "b",
      today,
    );
    assert.equal(entry.wrongCount, 1);
    assert.equal(entry.consecutiveCorrect, 0);
    assert.equal(entry.intervalDays, 0);
    assert.equal(entry.easeFactor, 2.3);
    assert.equal(entry.nextReviewDate, today);
    assert.equal(entry.status, "active");

    for (let i = 0; i < 10; i += 1) {
      entry = applySm2Wrong(
        entry,
        {
          questionId: "q1",
          subtest: "sprachbausteine_t1",
          grammarTags: ["wechselpraepositionen"],
          topicTags: ["wohnung"],
          correctAnswer: "a",
        },
        "c",
        today,
      );
    }
    assert.equal(entry.easeFactor, 1.3);
    assert.equal(entry.wrongCount, 11);
  });

  it("progresses 1 -> 3 -> 7 -> round(prev * easeFactor), masters at 3, caps ease at 3.0", () => {
    const today = "2026-12-21";
    const initial = applySm2Wrong(
      null,
      {
        questionId: "q2",
        subtest: "lesen_t2",
        grammarTags: ["nebensaetze"],
        topicTags: ["arbeit"],
        correctAnswer: "a",
      },
      "b",
      today,
    );

    const step1 = applySm2Correct(initial, today);
    assert.equal(step1.consecutiveCorrect, 1);
    assert.equal(step1.intervalDays, 1);
    assert.equal(step1.status, "improving");
    assert.equal(step1.nextReviewDate, addDaysIso(today, 1));
    assert.equal(step1.easeFactor, 2.4);

    const step2 = applySm2Correct(step1, today);
    assert.equal(step2.consecutiveCorrect, 2);
    assert.equal(step2.intervalDays, 3);
    assert.equal(step2.status, "improving");
    assert.equal(step2.easeFactor, 2.5);

    const step3 = applySm2Correct(step2, today);
    assert.equal(step3.consecutiveCorrect, 3);
    assert.equal(step3.intervalDays, 7);
    assert.equal(step3.status, "mastered");
    assert.equal(step3.easeFactor, 2.6);

    const step4 = applySm2Correct(step3, today);
    assert.equal(step4.consecutiveCorrect, 4);
    assert.equal(step4.intervalDays, Math.round(7 * 2.6));
    assert.equal(step4.easeFactor, 2.7);

    let capped = step4;
    for (let i = 0; i < 10; i += 1) {
      capped = applySm2Correct(capped, today);
    }
    assert.equal(capped.easeFactor, 3.0);
  });
});

describe("computeStreak with 1 grace day (Rasttag)", () => {
  const today = "2026-12-21";

  it("handles normal consecutive streaks", () => {
    assert.equal(computeStreak([], today), 0);
    assert.equal(computeStreak([today], today), 1);
    assert.equal(computeStreak([today, "2026-12-20", "2026-12-19"], today), 3);
  });

  it("allows exactly 1 grace day seamlessly", () => {
    // Missed yesterday (2026-12-20)
    assert.equal(computeStreak([today, "2026-12-19", "2026-12-18"], today), 3);
    // Missed today AND yesterday -> 2026-12-19 still alive with 1 grace day
    assert.equal(computeStreak(["2026-12-19", "2026-12-18"], today), 2);
    // Two missed consecutive days breaks the streak
    assert.equal(computeStreak([today, "2026-12-18", "2026-12-17"], today), 1);
    assert.equal(computeStreak(["2026-12-18"], today), 0);
    // Second separate missed day stops further count
    assert.equal(
      computeStreak([today, "2026-12-19", "2026-12-17", "2026-12-16"], today),
      2,
    );
  });
});

describe("buildDailyQuestItems", () => {
  it("maps dailyGoalMinutes to 6 / 10 / 14 items and balances mistakes, weak tags, and listening", () => {
    const today = "2026-12-21";
    const pool: BaseQuestion[] = [
      ...Array.from({ length: 6 }, (_, i) =>
        makeQuestion(`m_${i}`, "sprachbausteine_t1", ["wechselpraepositionen"]),
      ),
      ...Array.from({ length: 8 }, (_, i) =>
        makeQuestion(`w_${i}`, "lesen_t2", ["nebensaetze"]),
      ),
      ...Array.from({ length: 6 }, (_, i) =>
        makeQuestion(`l_${i}`, "hoeren_t1", ["hoerverstehen_global"]),
      ),
      ...Array.from({ length: 8 }, (_, i) =>
        makeQuestion(`f_${i}`, "lesen_t1", ["leseverstehen_global"]),
      ),
    ];

    const mistakes: MistakeEntry[] = Array.from({ length: 6 }, (_, i) => ({
      questionId: `m_${i}`,
      subtest: "sprachbausteine_t1",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["alltag"],
      wrongCount: 2,
      consecutiveCorrect: 0,
      easeFactor: 2.3,
      intervalDays: 0,
      nextReviewDate: today,
      lastUserAnswer: "b",
      correctAnswer: "a",
      status: "active",
      source: "bank",
      customNote: "",
      updatedAt: today,
    }));

    const seen = new Set(mistakes.map((m) => m.questionId));
    const q5 = buildDailyQuestItems({
      dailyGoalMinutes: 5,
      allQuestions: pool,
      mistakes,
      seenQuestionIds: seen,
      weakGrammarTags: ["nebensaetze"],
      today,
    });
    assert.equal(q5.length, 6);

    const q10 = buildDailyQuestItems({
      dailyGoalMinutes: 10,
      allQuestions: pool,
      mistakes,
      seenQuestionIds: seen,
      weakGrammarTags: ["nebensaetze"],
      today,
    });
    assert.equal(q10.length, 10);
    assert.equal(new Set(q10.map((x) => x.questionId)).size, 10);
    assert.equal(q10.filter((x) => x.source === "mistake").length, 4);
    assert.equal(q10.filter((x) => x.source === "weak_tag").length, 3);
    assert.ok(q10.some((x) => x.questionId.startsWith("l_")));

    const q15 = buildDailyQuestItems({
      dailyGoalMinutes: 15,
      allQuestions: pool,
      mistakes,
      seenQuestionIds: seen,
      weakGrammarTags: ["nebensaetze"],
      today,
    });
    assert.equal(q15.length, 14);
  });
});
