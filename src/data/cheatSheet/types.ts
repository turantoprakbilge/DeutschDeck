import type { GrammarTag } from "../../../shared/types.ts";

export type ExplainLang = "tr" | "en" | "de";

export type CheatTopicId =
  | "konnektoren"
  | "doppelkonnektoren"
  | "nebensaetze"
  | "infinitivsaetze"
  | "indirekte_fragen"
  | "relativsaetze"
  | "deklination"
  | "adjektivdeklination"
  | "praepositionen"
  | "verben_praep"
  | "verben_konjugation"
  | "tempus"
  | "konjunktiv_ii"
  | "passiv"
  | "wortbildung"
  | "redemittel";

export type LocalizedText = {
  tr: string;
  en: string;
  de: string;
};

export type FormulaRole =
  | "pos0"
  | "pos1"
  | "verb"
  | "subj"
  | "tekamolo"
  | "obj"
  | "ende"
  | "conj"
  | "prep"
  | "nom"
  | "akk"
  | "dat"
  | "gen"
  | "adj"
  | "neg"
  | "modal"
  | "partizip"
  | "plain";

export interface FormulaToken {
  text: string;
  role: FormulaRole;
  note?: LocalizedText;
}

export interface RuleExample {
  de: string;
  breakdown?: string;
  tr: string;
  en: string;
  highlight?: string;
}

export interface RuleCard {
  id: string;
  title: string;
  badge: string;
  priority: "critical" | "high" | "bonus";
  summary: LocalizedText;
  formula?: FormulaToken[];
  examples: RuleExample[];
  pitfall?: LocalizedText;
  tip: string;
  quickList?: Array<{ key: string; value: string; note?: string }>;
}

export interface CheatTable {
  id: string;
  title: string;
  subtitle?: LocalizedText;
  headers: string[];
  rows: string[][];
  footnote?: LocalizedText;
  highlightCol?: number;
}

export type InteractiveLabId =
  | "cases"
  | "doppel"
  | "wechsel"
  | "adj"
  | "verbs"
  | "passiv";

export interface CheatTopic {
  id: CheatTopicId;
  order: number;
  icon: string;
  shortLabel: string;
  titleDe: string;
  titleTr: string;
  titleEn: string;
  examWeight: "Çok Yüksek" | "Yüksek" | "Orta";
  examWeightEn: "Very High" | "High" | "Medium";
  relatedGrammarTags: GrammarTag[];
  accent: "orange" | "amber" | "cobalt" | "emerald" | "crimson" | "violet";
  overview: LocalizedText;
  rules: RuleCard[];
  tables: CheatTable[];
  labId?: InteractiveLabId;
  wallpaperLines: Array<{ label: string; value: string; tag?: FormulaRole }>;
}

export interface McQuestion {
  id: string;
  topicId: CheatTopicId;
  subtag: string;
  difficulty: 1 | 2 | 3;
  sentence?: string;
  prompt: string;
  options: Array<{ key: "a" | "b" | "c" | "d"; text: string }>;
  answer: "a" | "b" | "c" | "d";
  explain: LocalizedText;
  tip: string;
}

export interface WordOrderChallenge {
  id: string;
  topicId: CheatTopicId;
  label: string;
  hint: LocalizedText;
  tokens: string[];
  answer: string[];
  slotLabels?: string[];
  explain: LocalizedText;
  tip: string;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
  note?: string;
}

export interface MatchDeck {
  id: string;
  topicId: CheatTopicId;
  title: string;
  leftHeader: string;
  rightHeader: string;
  description: LocalizedText;
  pairs: MatchPair[];
}

export interface ErrorSpotQuestion {
  id: string;
  topicId: CheatTopicId;
  words: string[];
  wrongIndex: number;
  correctedWord: string;
  correctedSentence?: string;
  options: string[];
  explain: LocalizedText;
  tip: string;
}

export interface GridDrillCell {
  answer: string;
  alt?: string[];
  hint?: string;
  prefilled?: boolean;
}

export interface GridDrill {
  id: string;
  topicId: CheatTopicId;
  title: string;
  description: LocalizedText;
  headers: string[];
  rows: Array<{
    label: string;
    cells: GridDrillCell[];
  }>;
}

export interface FlashCard {
  id: string;
  topicId: CheatTopicId;
  frontBadge: string;
  frontDe: string;
  frontPrompt: string;
  backAnswer: string;
  exampleDe: string;
  tip: string;
  explainTr: string;
  explainEn: string;
}

export interface IrregularVerbRow {
  infinitiv: string;
  praesens: string;
  praeteritum: string;
  partizipII: string;
  aux: "haben" | "sein" | "h/s";
  group: "ei-ie-ie" | "ei-i-i" | "i-a-u" | "e-a-o" | "e-a-e" | "a-ie-a" | "a-u-a" | "mixed";
  tr: string;
  en: string;
  example: string;
}

export interface DoppelPairDetail {
  id: string;
  first: string;
  second: string;
  tr: string;
  en: string;
  category: "Toplama" | "Seçenek" | "Olumsuz" | "Zıtlık" | "Orantı";
  example: string;
  verbRule: LocalizedText;
  trap: LocalizedText;
}

export interface WechselVerbPair {
  id: string;
  woVerb: string;
  wohinVerb: string;
  woType: string;
  wohinType: string;
  woEx: string;
  wohinEx: string;
  tr: string;
  en: string;
}
