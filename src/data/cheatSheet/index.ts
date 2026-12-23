import {
  CURATED_FLASHCARDS,
  DOPPEL_PAIRS,
  ERROR_SPOT_QUESTIONS,
  GRID_DRILLS,
  IRREGULAR_VERBS,
  MATCH_DECKS,
  WECHSEL_VERB_PAIRS,
  WORD_ORDER_CHALLENGES,
} from "./exercises.ts";
import { MC_QUESTIONS_PART_1 } from "./questionsPart1.ts";
import { MC_QUESTIONS_PART_2 } from "./questionsPart2.ts";
import { CHEAT_TOPICS_PART_1 } from "./topicsPart1.ts";
import { CHEAT_TOPICS_PART_2 } from "./topicsPart2.ts";
import type {
  CheatTopic,
  CheatTopicId,
  FlashCard,
  McQuestion,
  RuleCard,
} from "./types.ts";

export * from "./types.ts";
export {
  DOPPEL_PAIRS,
  ERROR_SPOT_QUESTIONS,
  GRID_DRILLS,
  IRREGULAR_VERBS,
  MATCH_DECKS,
  WECHSEL_VERB_PAIRS,
  WORD_ORDER_CHALLENGES,
};

export const CHEAT_TOPICS: CheatTopic[] = [
  ...CHEAT_TOPICS_PART_1,
  ...CHEAT_TOPICS_PART_2,
].sort((a, b) => a.order - b.order);

export const ALL_MC_QUESTIONS: McQuestion[] = [
  ...MC_QUESTIONS_PART_1,
  ...MC_QUESTIONS_PART_2,
];

/** Combine curated flashcards + auto-derived cards from every high-priority rule card. */
function cleanDerivedExampleDe(ruleId: string, rawDe: string): string {
  if (ruleId === "red-checklist") {
    return "Ich habe alle vier Leitpunkte im Brief beantwortet.";
  }
  return rawDe
    .replace(/\s*\(NOT:[^)]*\)/gi, "")
    .replace(/\s*\(ICH\s*=\s*ICH\)/gi, "")
    .replace(/\s*\(ER\s*≠\s*SCHÜLER\)/gi, "")
    .replace(/\s*\(Dat\.Pl\s*\+n\)/gi, "")
    .trim();
}

export const ALL_FLASHCARDS: FlashCard[] = (() => {
  const derived: FlashCard[] = [];
  for (const topic of CHEAT_TOPICS) {
    for (const rule of topic.rules) {
      const ex = rule.examples[0];
      if (!ex) continue;
      derived.push({
        id: `auto-${rule.id}`,
        topicId: topic.id,
        frontBadge: rule.badge,
        frontDe: rule.title,
        frontPrompt: rule.summary.tr,
        backAnswer: rule.tip,
        exampleDe: cleanDerivedExampleDe(rule.id, ex.de),
        tip: `${topic.shortLabel} · ${rule.badge}`,
        explainTr: ex.tr,
        explainEn: ex.en,
      });
    }
  }
  return [...CURATED_FLASHCARDS, ...derived];
})();

export function getTopicById(id: CheatTopicId): CheatTopic {
  return CHEAT_TOPICS.find((t) => t.id === id) ?? CHEAT_TOPICS[0];
}

export function getCheatSheetStats() {
  const ruleCount = CHEAT_TOPICS.reduce((sum, t) => sum + t.rules.length, 0);
  const tableCount = CHEAT_TOPICS.reduce((sum, t) => sum + t.tables.length, 0);
  const matchPairCount = MATCH_DECKS.reduce((sum, d) => sum + d.pairs.length, 0);
  return {
    topics: CHEAT_TOPICS.length,
    rules: ruleCount,
    tables: tableCount,
    mcQuestions: ALL_MC_QUESTIONS.length,
    wordOrder: WORD_ORDER_CHALLENGES.length,
    errorSpot: ERROR_SPOT_QUESTIONS.length,
    matchDecks: MATCH_DECKS.length,
    matchPairs: matchPairCount,
    gridDrills: GRID_DRILLS.length,
    irregularVerbs: IRREGULAR_VERBS.length,
    flashcards: ALL_FLASHCARDS.length,
    totalInteractiveItems:
      ALL_MC_QUESTIONS.length +
      WORD_ORDER_CHALLENGES.length +
      ERROR_SPOT_QUESTIONS.length +
      matchPairCount +
      GRID_DRILLS.length +
      ALL_FLASHCARDS.length,
  };
}

export interface SearchHit {
  kind: "topic" | "rule" | "verb";
  topicId: CheatTopicId;
  ruleId?: string;
  title: string;
  subtitle: string;
  badge: string;
}

export function searchCheatSheet(query: string): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const hits: SearchHit[] = [];

  for (const topic of CHEAT_TOPICS) {
    const tHay = `${topic.titleDe} ${topic.titleTr} ${topic.titleEn} ${topic.overview.tr} ${topic.overview.en}`.toLowerCase();
    if (tHay.includes(q)) {
      hits.push({
        kind: "topic",
        topicId: topic.id,
        title: topic.titleDe,
        subtitle: topic.titleTr,
        badge: "Konu",
      });
    }
    for (const rule of topic.rules) {
      const quickText = rule.quickList?.map((x) => `${x.key} ${x.value}`).join(" ") ?? "";
      const exText = rule.examples.map((e) => `${e.de} ${e.tr} ${e.en}`).join(" ");
      const rHay = `${rule.title} ${rule.badge} ${rule.summary.tr} ${rule.summary.en} ${rule.summary.de} ${rule.tip} ${quickText} ${exText}`.toLowerCase();
      if (rHay.includes(q)) {
        hits.push({
          kind: "rule",
          topicId: topic.id,
          ruleId: rule.id,
          title: rule.title,
          subtitle: rule.tip,
          badge: topic.shortLabel,
        });
      }
    }
  }

  for (const v of IRREGULAR_VERBS) {
    const vHay = `${v.infinitiv} ${v.praesens} ${v.praeteritum} ${v.partizipII} ${v.tr} ${v.en}`.toLowerCase();
    if (vHay.includes(q)) {
      hits.push({
        kind: "verb",
        topicId: "tempus",
        title: `${v.infinitiv} → ${v.praeteritum} → ${v.partizipII}`,
        subtitle: `${v.tr} / ${v.en} (${v.aux})`,
        badge: "Düzensiz Fiil",
      });
    }
  }

  return hits.slice(0, 24);
}

export function getRulesByIds(ids: string[]): Array<{ topic: CheatTopic; rule: RuleCard }> {
  const set = new Set(ids);
  const out: Array<{ topic: CheatTopic; rule: RuleCard }> = [];
  for (const topic of CHEAT_TOPICS) {
    for (const rule of topic.rules) {
      if (set.has(rule.id)) out.push({ topic, rule });
    }
  }
  return out;
}
