import { GERMAN_VOICES } from "../shared/constants.ts";
import type {
  AudioClip,
  BaseQuestion,
  GermanNeuralVoice,
  SectionBlock,
} from "../shared/types.ts";
import {
  ALL_AUDIO_CLIPS,
  ALL_DRILLS,
  ALL_QUESTIONS,
  ALL_SPEAKING_SCENARIOS,
  ALL_WRITING_PROMPTS,
  MOCK_EXAMS,
  getExamObjectiveItems,
} from "../data/bank/index.ts";

const VALID_VOICES = new Set<string>(GERMAN_VOICES.map((v) => v.id));

const errors: string[] = [];
const warnings: string[] = [];

function fail(scope: string, message: string): void {
  errors.push(`[${scope}] ${message}`);
}

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function wordCount(text: string): number {
  return text
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

function getTranscript(clip: AudioClip): string {
  return clip.segments.map((s) => s.text).join(" ");
}

function checkUniqueIds(kind: string, ids: string[]): void {
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (!id || !id.trim()) {
      fail("unique-id", `Empty ${kind} ID found.`);
      continue;
    }
    if (seen.has(id)) {
      duplicates.add(id);
    }
    seen.add(id);
  }
  for (const dup of duplicates) {
    fail("unique-id", `Duplicate ${kind} ID: "${dup}"`);
  }
}

function checkQuestionMetadata(q: BaseQuestion, scope: string): void {
  if (!q.explanationDe || !q.explanationDe.trim()) {
    fail(scope, `Question ${q.id} missing explanationDe.`);
  }
  if (!q.explanationEn || !q.explanationEn.trim()) {
    fail(scope, `Question ${q.id} missing explanationEn.`);
  }
  if (!Array.isArray(q.grammarTags) || q.grammarTags.length === 0) {
    fail(scope, `Question ${q.id} missing grammarTags.`);
  }
  if (!Array.isArray(q.topicTags) || q.topicTags.length === 0) {
    fail(scope, `Question ${q.id} missing topicTags.`);
  }
  if (!q.evidenceQuote || !q.evidenceQuote.trim()) {
    fail(scope, `Question ${q.id} missing evidenceQuote.`);
  }
}

function checkEvidenceInText(q: BaseQuestion, haystack: string, label: string, scope: string): void {
  if (!q.evidenceQuote || !q.evidenceQuote.trim()) return;
  const needle = normalize(q.evidenceQuote);
  const normHaystack = normalize(haystack);
  if (!normHaystack.includes(needle)) {
    fail(
      scope,
      `Question ${q.id} evidenceQuote not found verbatim in ${label}: "${q.evidenceQuote}"`
    );
  }
}

function checkBlock(block: SectionBlock, source: "exam" | "drill", ownerId: string): void {
  const scope = `${source}:${ownerId}:${block.id}`;

  if (block.subtest === "lesen_t1") {
    if (block.texts.length !== 5) {
      fail(scope, `Lesen T1 must have 5 texts, found ${block.texts.length}.`);
    }
    if (block.headings.length !== 10) {
      fail(scope, `Lesen T1 must have 10 headings, found ${block.headings.length}.`);
    }
    const headingKeys = block.headings.map((h) => h.key);
    const expectedHeadingKeys = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j"];
    if (new Set(headingKeys).size !== 10 || !expectedHeadingKeys.every((k) => headingKeys.includes(k))) {
      fail(scope, `Lesen T1 headings must be unique keys a-j, got: ${headingKeys.join(",")}`);
    }
    const headingTexts = block.headings.map((h) => normalize(h.text));
    if (new Set(headingTexts).size !== headingTexts.length) {
      fail(scope, `Lesen T1 headings contain duplicate text.`);
    }
    const answers = block.items.map((i) => i.answer);
    if (new Set(answers).size !== answers.length) {
      fail(scope, `Lesen T1 has duplicate heading answers: ${answers.join(",")}`);
    }
    if (block.items.length !== 5) {
      fail(scope, `Lesen T1 must have 5 items, found ${block.items.length}.`);
    }
    const textById = new Map(block.texts.map((t) => [t.id, t]));
    for (const item of block.items) {
      checkQuestionMetadata(item, scope);
      if (!headingKeys.includes(item.answer)) {
        fail(scope, `Item ${item.id} answer "${item.answer}" not in headings a-j.`);
      }
      const passage = item.passageId ? textById.get(item.passageId) : undefined;
      if (!passage) {
        fail(scope, `Item ${item.id} references missing passageId "${item.passageId}".`);
      } else {
        checkEvidenceInText(item, passage.body, `passage ${passage.id}`, scope);
      }
    }
  } else if (block.subtest === "lesen_t2") {
    const wc = wordCount(block.article.body);
    if (wc < 280) {
      fail(scope, `Lesen T2 article must be >= 280 words, found ${wc}.`);
    }
    if (block.items.length !== 5) {
      fail(scope, `Lesen T2 must have 5 items, found ${block.items.length}.`);
    }
    for (const item of block.items) {
      checkQuestionMetadata(item, scope);
      const optKeys = item.options.map((o) => o.key).sort().join(",");
      if (optKeys !== "a,b,c") {
        fail(scope, `Item ${item.id} must have options a,b,c; got ${optKeys}.`);
      }
      if (!["a", "b", "c"].includes(item.answer)) {
        fail(scope, `Item ${item.id} has invalid answer "${item.answer}".`);
      }
      checkEvidenceInText(item, block.article.body, `article ${block.article.id}`, scope);
    }
  } else if (block.subtest === "lesen_t3") {
    if (block.ads.length !== 12) {
      fail(scope, `Lesen T3 must have 12 ads, found ${block.ads.length}.`);
    }
    const adLabels = block.ads.map((a) => a.label ?? "");
    const expectedLabels = ["a", "b", "c", "d", "e", "f", "g", "h", "i", "j", "k", "l"];
    if (new Set(adLabels).size !== 12 || !expectedLabels.every((k) => adLabels.includes(k))) {
      fail(scope, `Lesen T3 ads must have unique labels a-l, got: ${adLabels.join(",")}`);
    }
    if (block.items.length !== 10) {
      fail(scope, `Lesen T3 must have 10 items, found ${block.items.length}.`);
    }
    const nonXAnswers: string[] = [];
    let xCount = 0;
    const adByLabel = new Map(block.ads.map((a) => [a.label ?? "", a]));
    const adById = new Map(block.ads.map((a) => [a.id, a]));
    for (const item of block.items) {
      checkQuestionMetadata(item, scope);
      const optKeys = item.options.map((o) => o.key);
      if (!optKeys.includes("x")) {
        fail(scope, `Item ${item.id} is missing option "x".`);
      }
      if (item.answer === "x") {
        xCount += 1;
        const promptNorm = normalize(item.prompt);
        const quoteNorm = normalize(item.evidenceQuote);
        const inPrompt = promptNorm.includes(quoteNorm);
        const inAnyAd = block.ads.some((a) =>
          normalize(`${a.title ?? ""} ${a.body}`).includes(quoteNorm)
        );
        if (!inPrompt && !inAnyAd) {
          fail(
            scope,
            `Lesen T3 "x" item ${item.id} evidenceQuote not found in prompt or ads: "${item.evidenceQuote}"`
          );
        }
      } else {
        if (!expectedLabels.includes(item.answer)) {
          fail(scope, `Item ${item.id} has invalid answer "${item.answer}".`);
        }
        nonXAnswers.push(item.answer);
        const targetAd =
          (item.passageId ? adById.get(item.passageId) : undefined) ??
          adByLabel.get(item.answer);
        if (!targetAd) {
          fail(scope, `Item ${item.id} has no matching ad for answer "${item.answer}".`);
        } else {
          checkEvidenceInText(
            item,
            `${targetAd.title ?? ""} ${targetAd.body}`,
            `ad ${targetAd.id}`,
            scope
          );
        }
      }
    }
    if (new Set(nonXAnswers).size !== nonXAnswers.length) {
      fail(scope, `Lesen T3 has duplicate non-x ad answers: ${nonXAnswers.join(",")}`);
    }
    if (source === "exam" && (xCount < 2 || xCount > 3)) {
      fail(scope, `Lesen T3 in MockExam must have 2 <= xCount <= 3, found ${xCount}.`);
    }
    if (source === "drill" && xCount < 1) {
      fail(scope, `Lesen T3 in Drill must have at least 1 "x" answer, found ${xCount}.`);
    }
  } else if (block.subtest === "sprachbausteine_t1") {
    if (block.items.length !== 10) {
      fail(scope, `SB T1 must have 10 items, found ${block.items.length}.`);
    }
    for (const item of block.items) {
      checkQuestionMetadata(item, scope);
      const marker = `___${item.number}___`;
      if (!block.letter.body.includes(marker)) {
        fail(scope, `SB T1 letter missing gap marker "${marker}".`);
      }
      const optKeys = item.options.map((o) => o.key).sort().join(",");
      if (optKeys !== "a,b,c") {
        fail(scope, `SB T1 item ${item.id} must have options a,b,c; got ${optKeys}.`);
      }
      if (!["a", "b", "c"].includes(item.answer)) {
        fail(scope, `SB T1 item ${item.id} has invalid answer "${item.answer}".`);
      }
      checkEvidenceInText(item, block.letter.body, `letter ${block.letter.id}`, scope);
    }
  } else if (block.subtest === "sprachbausteine_t2") {
    if (block.items.length !== 10) {
      fail(scope, `SB T2 must have 10 items, found ${block.items.length}.`);
    }
    if (block.wordBank.length !== 15) {
      fail(scope, `SB T2 must have 15 wordBank items, found ${block.wordBank.length}.`);
    }
    const wbKeys = block.wordBank.map((w) => w.key);
    const expectedWbKeys = "abcdefghijklmno".split("");
    if (new Set(wbKeys).size !== 15 || !expectedWbKeys.every((k) => wbKeys.includes(k))) {
      fail(scope, `SB T2 wordBank keys must be unique a-o, got: ${wbKeys.join(",")}`);
    }
    const wbTexts = block.wordBank.map((w) => normalize(w.text));
    if (new Set(wbTexts).size !== wbTexts.length) {
      fail(scope, `SB T2 wordBank contains duplicate word entries.`);
    }
    const answers = block.items.map((i) => i.answer);
    if (new Set(answers).size !== answers.length) {
      fail(scope, `SB T2 has duplicate answers within block: ${answers.join(",")}`);
    }
    for (const item of block.items) {
      checkQuestionMetadata(item, scope);
      const marker = `___${item.number}___`;
      if (!block.letter.body.includes(marker)) {
        fail(scope, `SB T2 letter missing gap marker "${marker}".`);
      }
      if (!wbKeys.includes(item.answer)) {
        fail(scope, `SB T2 item ${item.id} answer "${item.answer}" not in wordBank a-o.`);
      }
      checkEvidenceInText(item, block.letter.body, `letter ${block.letter.id}`, scope);
    }
  } else if (
    block.subtest === "hoeren_t1" ||
    block.subtest === "hoeren_t2" ||
    block.subtest === "hoeren_t3"
  ) {
    const expectedPlayLimit = block.subtest === "hoeren_t1" ? 1 : 2;
    if (block.playLimitExam !== expectedPlayLimit) {
      fail(
        scope,
        `${block.subtest} playLimitExam must be ${expectedPlayLimit}, got ${block.playLimitExam}.`
      );
    }
    const clips = block.subtest === "hoeren_t2" ? [block.clip] : block.clips;
    const clipById = new Map<string, AudioClip>();
    for (const clip of clips) {
      clipById.set(clip.id, clip);
      if (clip.playLimitExam !== expectedPlayLimit) {
        fail(
          scope,
          `Clip ${clip.id} playLimitExam must be ${expectedPlayLimit}, got ${clip.playLimitExam}.`
        );
      }
      if (!clip.segments || clip.segments.length === 0) {
        fail(scope, `Clip ${clip.id} has no segments.`);
      }
      for (const seg of clip.segments) {
        if (!VALID_VOICES.has(seg.voice as GermanNeuralVoice)) {
          fail(scope, `Clip ${clip.id} has invalid GermanNeuralVoice "${seg.voice}".`);
        }
        if (!seg.text || !seg.text.trim()) {
          fail(scope, `Clip ${clip.id} has empty segment text.`);
        }
      }
    }
    for (const item of block.items) {
      checkQuestionMetadata(item, scope);
      if (!["richtig", "falsch"].includes(item.answer)) {
        fail(scope, `Hoeren item ${item.id} must have answer richtig/falsch, got "${item.answer}".`);
      }
      const clip = item.audioClipId ? clipById.get(item.audioClipId) : undefined;
      if (!clip) {
        fail(scope, `Hoeren item ${item.id} references missing audioClipId "${item.audioClipId}".`);
      } else {
        checkEvidenceInText(item, getTranscript(clip), `clip ${clip.id}`, scope);
      }
    }
  }
}

// 1. Check total counts
if (MOCK_EXAMS.length !== 6) {
  fail("counts", `Expected 6 mock exams, found ${MOCK_EXAMS.length}.`);
}

let examObjectiveTotal = 0;
for (const exam of MOCK_EXAMS) {
  const items = getExamObjectiveItems(exam);
  examObjectiveTotal += items.length;
  if (items.length !== 60) {
    fail("counts", `MockExam ${exam.id} must have 60 objective items, found ${items.length}.`);
  }
}

const drillObjectiveTotal = ALL_DRILLS.reduce((sum, d) => sum + d.block.items.length, 0);
if (drillObjectiveTotal < 360) {
  fail("counts", `Expected >= 360 drill items, found ${drillObjectiveTotal}.`);
}
if (ALL_QUESTIONS.length < 720) {
  fail("counts", `Expected >= 720 total objective items, found ${ALL_QUESTIONS.length}.`);
}
if (ALL_WRITING_PROMPTS.length < 16) {
  fail("counts", `Expected >= 16 writing prompts, found ${ALL_WRITING_PROMPTS.length}.`);
}
if (ALL_SPEAKING_SCENARIOS.length < 16) {
  fail("counts", `Expected >= 16 speaking scenarios, found ${ALL_SPEAKING_SCENARIOS.length}.`);
}

// 2. Collect all passage / ad IDs for uniqueness checks
const passageIds: string[] = [];
const adIds: string[] = [];
const allBlocks: SectionBlock[] = [];
for (const exam of MOCK_EXAMS) {
  const examBlocks: SectionBlock[] = [
    exam.lesenT1,
    exam.lesenT2,
    exam.lesenT3,
    exam.sprachbausteineT1,
    exam.sprachbausteineT2,
    exam.hoerenT1,
    exam.hoerenT2,
    exam.hoerenT3,
  ];
  for (const b of examBlocks) {
    allBlocks.push(b);
    checkBlock(b, "exam", exam.id);
  }
}
for (const drill of ALL_DRILLS) {
  allBlocks.push(drill.block);
  checkBlock(drill.block, "drill", drill.id);
}

for (const b of allBlocks) {
  if (b.subtest === "lesen_t1") {
    passageIds.push(...b.texts.map((t) => t.id));
  } else if (b.subtest === "lesen_t2") {
    passageIds.push(b.article.id);
  } else if (b.subtest === "lesen_t3") {
    adIds.push(...b.ads.map((a) => a.id));
  } else if (b.subtest === "sprachbausteine_t1" || b.subtest === "sprachbausteine_t2") {
    passageIds.push(b.letter.id);
  }
}

checkUniqueIds("exam", MOCK_EXAMS.map((e) => e.id));
checkUniqueIds("drill", ALL_DRILLS.map((d) => d.id));
checkUniqueIds("question", ALL_QUESTIONS.map((q) => q.id));
checkUniqueIds("passage", passageIds);
checkUniqueIds("ad", adIds);
checkUniqueIds("audioClip", ALL_AUDIO_CLIPS.map((c) => c.id));
checkUniqueIds("writing", ALL_WRITING_PROMPTS.map((w) => w.id));
checkUniqueIds("speaking", ALL_SPEAKING_SCENARIOS.map((s) => s.id));

// Print summary table
console.log("\n=== DeutschDeck Content Bank Verification ===");
console.table([
  { Metric: "Mock Exams", Count: MOCK_EXAMS.length, Target: "6" },
  { Metric: "Exam Objective Items", Count: examObjectiveTotal, Target: "360 (60 each)" },
  { Metric: "Drill Sets", Count: ALL_DRILLS.length, Target: ">= 48" },
  { Metric: "Drill Objective Items", Count: drillObjectiveTotal, Target: ">= 360" },
  { Metric: "Total Objective Items", Count: ALL_QUESTIONS.length, Target: ">= 720" },
  { Metric: "Audio Clips", Count: ALL_AUDIO_CLIPS.length, Target: "-" },
  { Metric: "Writing Prompts", Count: ALL_WRITING_PROMPTS.length, Target: ">= 16" },
  { Metric: "Speaking Scenarios", Count: ALL_SPEAKING_SCENARIOS.length, Target: ">= 16" },
  { Metric: "Passages", Count: passageIds.length, Target: "-" },
  { Metric: "Ads (Lesen T3)", Count: adIds.length, Target: "-" },
]);

if (warnings.length > 0) {
  console.warn(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) {
    console.warn("  !", w);
  }
}

if (errors.length > 0) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error("  ✗", err);
  }
  process.exit(1);
}

console.log("\nPASS: All bank integrity checks succeeded.\n");
process.exit(0);
