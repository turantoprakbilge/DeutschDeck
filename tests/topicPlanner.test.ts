import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { ALL_QUESTIONS } from "../data/bank/index.ts";
import {
  ALL_GRAMMAR_TAGS,
  TELC_B1_TOPICS,
  computeTopicCoverageReport,
  mapQuestionToTopicIds,
  pickTargetedBankQuestions,
} from "../shared/topicPlanner.ts";
import type { MistakeEntry } from "../shared/types.ts";

describe("topicPlanner coverage and weak-spot AI planning", () => {
  it("tracks all 20 official grammar tags and all 12 telc B1 topics with real bank counts", () => {
    const report = computeTopicCoverageReport({
      allQuestions: ALL_QUESTIONS,
      attempts: [],
      mistakes: [],
    });

    assert.equal(report.totalGrammarCount, 20);
    assert.equal(report.totalGrammarCount, ALL_GRAMMAR_TAGS.length);
    assert.equal(report.totalTopicCount, 12);
    assert.equal(report.totalTopicCount, TELC_B1_TOPICS.length);
    assert.equal(report.coveredGrammarCount, 0);
    assert.equal(report.coveredTopicCount, 0);
    assert.equal(report.coveragePct, 0);

    for (const g of report.grammar) {
      assert.ok(g.bankTotal > 0, `Grammar tag ${g.tag} should have bank questions`);
    }
    for (const t of report.topics) {
      assert.ok(t.bankTotal > 0, `Topic ${t.id} should have bank questions`);
    }
    assert.ok(report.weakSpotPlan.focusTags.length >= 2);
  });

  it("prioritizes active mistakes and low-accuracy domains while rotating uncovered topics", () => {
    const targetQ = ALL_QUESTIONS.find((q) => q.grammarTags.includes("passiv"));
    assert.ok(targetQ);
    const matchedTopics = mapQuestionToTopicIds(targetQ);

    const mistakes: MistakeEntry[] = [
      {
        questionId: targetQ.id,
        subtest: targetQ.subtest,
        grammarTags: ["passiv"],
        topicTags: targetQ.topicTags,
        wrongCount: 3,
        consecutiveCorrect: 0,
        easeFactor: 2.1,
        intervalDays: 0,
        nextReviewDate: "2027-01-01",
        lastUserAnswer: "b",
        correctAnswer: targetQ.answer,
        status: "active",
        source: "bank",
        customNote: "",
        updatedAt: "2027-01-01T10:00:00.000Z",
      },
    ];

    const report = computeTopicCoverageReport({
      allQuestions: ALL_QUESTIONS,
      attempts: [
        {
          questionId: targetQ.id,
          subtest: targetQ.subtest,
          isCorrect: false,
          grammarTags: ["passiv"],
        },
      ],
      mistakes,
    });

    assert.equal(report.weakSpotPlan.focusTags[0], "passiv");
    assert.ok(report.weakGrammarTagsRanked.includes("passiv"));
    assert.ok(report.coveredGrammarCount >= 1);
    assert.ok(report.uncoveredGrammarTags.length < 20);
    if (matchedTopics.length > 0) {
      assert.ok(report.coveredTopicCount >= 1);
    }
  });

  it("picks targeted unseen bank questions matching weak focus tags and topic", () => {
    const picked = pickTargetedBankQuestions({
      allQuestions: ALL_QUESTIONS,
      focusTags: ["wechselpraepositionen"],
      topicId: "wohnen_nachbarschaft",
      subtest: "sprachbausteine_t1",
      count: 6,
    });
    assert.equal(picked.length, 6);
    assert.equal(new Set(picked.map((q) => q.id)).size, 6);
    assert.ok(picked.some((q) => q.grammarTags.includes("wechselpraepositionen")));
  });
});
