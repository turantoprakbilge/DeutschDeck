import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computePraedikat,
  computeTelcExamResult,
  getPointWeight,
  scoreObjectiveSubtest,
  scoreWritingGrades,
} from "../shared/telcScoring.ts";
import type { BaseQuestion, ObjectiveSubtestId } from "../shared/types.ts";

function makeItems(subtest: ObjectiveSubtestId, count: number, answer = "a"): BaseQuestion[] {
  return Array.from({ length: count }, (_, idx) => ({
    id: `${subtest}_${idx + 1}`,
    number: idx + 1,
    subtest,
    realmId: 1,
    prompt: `Prompt ${idx + 1}`,
    options: [
      { key: "a", text: "A" },
      { key: "b", text: "B" },
      { key: "richtig", text: "richtig" },
      { key: "falsch", text: "falsch" },
    ],
    answer,
    grammarTags: ["wortschatz_alltag"],
    topicTags: ["test"],
    explanationDe: "Erklärung",
    explanationEn: "Explanation",
    evidenceQuote: "Quote",
  }));
}

describe("telcScoring objective weights", () => {
  it("uses official telc Deutsch B1 weights for every objective subtest", () => {
    assert.equal(getPointWeight("lesen_t1"), 5);
    assert.equal(getPointWeight("lesen_t2"), 5);
    assert.equal(getPointWeight("lesen_t3"), 2.5);
    assert.equal(getPointWeight("sprachbausteine_t1"), 1.5);
    assert.equal(getPointWeight("sprachbausteine_t2"), 1.5);
    assert.equal(getPointWeight("hoeren_t1"), 5);
    assert.equal(getPointWeight("hoeren_t2"), 2.5);
    assert.equal(getPointWeight("hoeren_t3"), 5);
  });

  it("scores objective subtests accurately including case/whitespace normalization", () => {
    const lesenT1 = makeItems("lesen_t1", 5, "a");
    const res1 = scoreObjectiveSubtest(
      "lesen_t1",
      {
        lesen_t1_1: " A ",
        lesen_t1_2: "a",
        lesen_t1_3: "b",
        lesen_t1_4: "a",
        lesen_t1_5: "",
      },
      lesenT1,
    );
    assert.equal(res1.correctCount, 3);
    assert.equal(res1.score, 15);
    assert.equal(res1.maxScore, 25);
    assert.equal(res1.wrongItems.length, 2);

    const lesenT3 = makeItems("lesen_t3", 10, "x");
    const ans3: Record<string, string> = {};
    for (let i = 1; i <= 7; i += 1) ans3[`lesen_t3_${i}`] = "X";
    const res3 = scoreObjectiveSubtest("lesen_t3", ans3, lesenT3);
    assert.equal(res3.score, 17.5);
    assert.equal(res3.maxScore, 25);

    const sbT1 = makeItems("sprachbausteine_t1", 10, "b");
    const ansSb: Record<string, string> = {};
    for (let i = 1; i <= 10; i += 1) ansSb[`sprachbausteine_t1_${i}`] = "b";
    const resSb = scoreObjectiveSubtest("sprachbausteine_t1", ansSb, sbT1);
    assert.equal(resSb.score, 15);
    assert.equal(resSb.maxScore, 15);
  });
});

describe("telcScoring writing D-rule", () => {
  it("computes standard weighted writing scores (raw * 3)", () => {
    const aaa = scoreWritingGrades({
      aufgabenbewaeltigung: "A",
      kommunikativeGestaltung: "A",
      formaleRichtigkeit: "A",
    });
    assert.equal(aaa.rawTotal, 15);
    assert.equal(aaa.totalScore, 45);
    assert.equal(aaa.zeroByRule, false);
    assert.equal(aaa.passed, true);

    const bbb = scoreWritingGrades({
      aufgabenbewaeltigung: "B",
      kommunikativeGestaltung: "B",
      formaleRichtigkeit: "B",
    });
    assert.equal(bbb.totalScore, 27);
    assert.equal(bbb.passed, true);

    const bbc = scoreWritingGrades({
      aufgabenbewaeltigung: "B",
      kommunikativeGestaltung: "B",
      formaleRichtigkeit: "C",
    });
    assert.equal(bbc.totalScore, 21);
    assert.equal(bbc.passed, false);
  });

  it("forces totalScore = 0 when aufgabenbewaeltigung is D", () => {
    const daa = scoreWritingGrades({
      aufgabenbewaeltigung: "D",
      kommunikativeGestaltung: "A",
      formaleRichtigkeit: "A",
    });
    assert.equal(daa.rawTotal, 10);
    assert.equal(daa.totalScore, 0);
    assert.equal(daa.zeroByRule, true);
    assert.equal(daa.passed, false);
  });
});

describe("telcScoring dual 60% pass gate and Prädikat boundaries", () => {
  it("enforces both written >= 135/225 and oral >= 45/75", () => {
    const exactPass = computeTelcExamResult({
      lesen: 45,
      sprachbausteine: 18,
      hoeren: 45,
      schreiben: 27,
      sprechen: 45,
    });
    assert.equal(exactPass.writtenTotal, 135);
    assert.equal(exactPass.writtenPassed, true);
    assert.equal(exactPass.oralTotal, 45);
    assert.equal(exactPass.oralPassed, true);
    assert.equal(exactPass.grandTotal, 180);
    assert.equal(exactPass.passed, true);
    assert.equal(exactPass.praedikat, "ausreichend");

    const writtenFailHighOral = computeTelcExamResult({
      lesen: 44.5,
      sprachbausteine: 18,
      hoeren: 45,
      schreiben: 27,
      sprechen: 75,
    });
    assert.equal(writtenFailHighOral.writtenTotal, 134.5);
    assert.equal(writtenFailHighOral.writtenPassed, false);
    assert.equal(writtenFailHighOral.grandTotal, 209.5);
    assert.equal(writtenFailHighOral.passed, false);
    assert.equal(writtenFailHighOral.praedikat, "nicht bestanden");

    const highWrittenOralFail = computeTelcExamResult({
      lesen: 75,
      sprachbausteine: 30,
      hoeren: 75,
      schreiben: 45,
      sprechen: 44.5,
    });
    assert.equal(highWrittenOralFail.writtenTotal, 225);
    assert.equal(highWrittenOralFail.writtenPassed, true);
    assert.equal(highWrittenOralFail.oralPassed, false);
    assert.equal(highWrittenOralFail.passed, false);
    assert.equal(highWrittenOralFail.praedikat, "nicht bestanden");
  });

  it("matches all 5 Prädikat boundaries exactly", () => {
    assert.equal(computePraedikat(179.5, true, true), "nicht bestanden");
    assert.equal(computePraedikat(180, true, true), "ausreichend");
    assert.equal(computePraedikat(209.5, true, true), "ausreichend");
    assert.equal(computePraedikat(210, true, true), "befriedigend");
    assert.equal(computePraedikat(239.5, true, true), "befriedigend");
    assert.equal(computePraedikat(240, true, true), "gut");
    assert.equal(computePraedikat(269.5, true, true), "gut");
    assert.equal(computePraedikat(270, true, true), "sehr gut");
    assert.equal(computePraedikat(300, true, true), "sehr gut");
  });
});
