import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ALL_FLASHCARDS,
  ALL_MC_QUESTIONS,
  CHEAT_TOPICS,
  DOPPEL_PAIRS,
  ERROR_SPOT_QUESTIONS,
  GRID_DRILLS,
  IRREGULAR_VERBS,
  MATCH_DECKS,
  WORD_ORDER_CHALLENGES,
  searchCheatSheet,
} from "../src/data/cheatSheet/index.ts";

describe("B1 Cheat Sheet Data Integrity", () => {
  it("contains all 16 grammar pillars including Doppelkonnektoren and Redemittel", () => {
    assert.equal(CHEAT_TOPICS.length, 16);
    const ids = new Set(CHEAT_TOPICS.map((t) => t.id));
    assert.equal(ids.size, 16);
    assert.ok(ids.has("konnektoren"));
    assert.ok(ids.has("doppelkonnektoren"));
    assert.ok(ids.has("adjektivdeklination"));
    assert.ok(ids.has("deklination"));
    assert.ok(ids.has("passiv"));
    assert.ok(ids.has("konjunktiv_ii"));
    assert.ok(ids.has("redemittel"));
    assert.ok(DOPPEL_PAIRS.length >= 10);
    assert.ok(IRREGULAR_VERBS.length >= 50);
  });

  it("has 192 unique MC questions (12 per topic) with valid answer keys", () => {
    assert.equal(ALL_MC_QUESTIONS.length, 192);
    const seen = new Set<string>();
    for (const q of ALL_MC_QUESTIONS) {
      assert.ok(!seen.has(q.id), `Duplicate MC id: ${q.id}`);
      seen.add(q.id);
      const keys = q.options.map((o) => o.key);
      assert.ok(keys.includes(q.answer), `Invalid answer "${q.answer}" on ${q.id}`);
      assert.ok(q.explain.tr.length > 5 && q.explain.en.length > 5 && q.explain.de.length > 5);
    }
    for (const topic of CHEAT_TOPICS) {
      const count = ALL_MC_QUESTIONS.filter((q) => q.topicId === topic.id).length;
      assert.equal(count, 12, `Expected 12 MC questions for ${topic.id}, got ${count}`);
    }
  });

  it("has valid word-order challenges where tokens match answer multiset", () => {
    assert.ok(WORD_ORDER_CHALLENGES.length >= 40);
    const seen = new Set<string>();
    for (const w of WORD_ORDER_CHALLENGES) {
      assert.ok(!seen.has(w.id), `Duplicate word-order id: ${w.id}`);
      seen.add(w.id);
      const a = [...w.tokens].sort().join("||");
      const b = [...w.answer].sort().join("||");
      assert.equal(a, b, `Token mismatch on ${w.id}: [${w.tokens}] vs [${w.answer}]`);
    }
  });

  it("has valid error-spot questions, matching decks, grid drills, and flashcards", () => {
    assert.ok(ERROR_SPOT_QUESTIONS.length >= 36);
    for (const e of ERROR_SPOT_QUESTIONS) {
      assert.ok(e.wrongIndex >= 0 && e.wrongIndex < e.words.length, `Bad wrongIndex on ${e.id}`);
      assert.ok(e.options.includes(e.correctedWord), `Missing correctedWord in options on ${e.id}`);
    }
    assert.ok(MATCH_DECKS.length >= 6);
    assert.ok(GRID_DRILLS.length >= 10);
    assert.ok(ALL_FLASHCARDS.length >= 70);
  });

  it("supports searching across rules and irregular verbs", () => {
    assert.ok(searchCheatSheet("obwohl").length > 0);
    assert.ok(searchCheatSheet("desto").length > 0);
    assert.ok(searchCheatSheet("nehmen").length > 0);
  });
});
