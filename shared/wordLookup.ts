import type { WordLookupResult } from "./types.ts";

export const MAX_LOOKUP_CHARS = 120;
export const MAX_LOOKUP_WORDS = 12;

const EDGE_PUNCT_RE = /^[\s"'„“‚‘«»‹›`()[\]{}.,;:!?…—–•·|/\\]+|[\s"'„“‚‘«»‹›`()[\]{}.,;:!?…—–•·|/\\]+$/g;
const HAS_LETTER_RE = /\p{L}/u;
const URL_LIKE_RE = /^(?:https?:\/\/|www\.)\S+$/i;
const EMAIL_LIKE_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeLookupText(raw: string): string {
  const collapsed = String(raw ?? "")
    .replace(/\u00a0/g, " ")
    .replace(/[\r\n\t]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const stripped = collapsed.replace(EDGE_PUNCT_RE, "").trim();
  return stripped.length > 0 ? stripped : "";
}

export function isValidLookupText(raw: string): boolean {
  const clean = sanitizeLookupText(raw);
  if (!clean || clean.length > MAX_LOOKUP_CHARS) return false;
  if (!HAS_LETTER_RE.test(clean)) return false;
  if (URL_LIKE_RE.test(clean) || EMAIL_LIKE_RE.test(clean)) return false;
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > MAX_LOOKUP_WORDS) return false;
  return true;
}

export function extractSurroundingSentence(
  fullText: string,
  selStart: number,
  selEnd: number,
  maxLen = 280,
): string {
  const text = String(fullText ?? "").replace(/\u00a0/g, " ");
  if (!text.trim()) return "";

  const safeStart = Math.max(0, Math.min(text.length, selStart));
  const safeEnd = Math.max(safeStart, Math.min(text.length, selEnd));

  // Walk backward to sentence boundary or newline
  let start = safeStart;
  const minStart = Math.max(0, safeStart - 160);
  while (start > minStart) {
    const ch = text[start - 1];
    if (ch === "\n" || ch === "\r") break;
    if ((ch === "." || ch === "!" || ch === "?") && /\s/.test(text[start] ?? "")) {
      break;
    }
    start -= 1;
  }

  // Walk forward to sentence boundary or newline
  let end = safeEnd;
  const maxEnd = Math.min(text.length, safeEnd + 160);
  while (end < maxEnd) {
    const ch = text[end];
    if (ch === "\n" || ch === "\r") break;
    if (ch === "." || ch === "!" || ch === "?") {
      end += 1;
      break;
    }
    end += 1;
  }

  let snippet = text.slice(start, end).replace(/\s+/g, " ").trim();
  if (snippet.length > maxLen) {
    const wordIdx = Math.max(0, safeStart - start);
    const half = Math.floor(maxLen / 2);
    const cropStart = Math.max(0, Math.min(snippet.length - maxLen, wordIdx - half));
    snippet = snippet.slice(cropStart, cropStart + maxLen).trim();
  }
  return snippet;
}

function tinyHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

export function buildWordOnlyCacheKey(word: string): string {
  return sanitizeLookupText(word);
}

export function buildWordLookupCacheKey(word: string, context?: string): string {
  const cleanWord = sanitizeLookupText(word);
  const cleanCtx = String(context ?? "").replace(/\s+/g, " ").trim().slice(0, 260);
  if (!cleanCtx || cleanCtx.toLowerCase() === cleanWord.toLowerCase()) {
    return `${cleanWord}::`;
  }
  return `${cleanWord}::${tinyHash(cleanCtx)}`;
}

export const WORD_LOOKUP_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["lemma", "translationEn", "partOfSpeech"],
  properties: {
    lemma: {
      type: "string",
      description:
        "German dictionary base form. Include article for nouns (e.g. 'der Antrag'), 'sich' for reflexive verbs, or infinitive for verbs (e.g. 'einladen').",
    },
    translationEn: {
      type: "string",
      description: "Concise primary English translation(s), max 8 words.",
    },
    partOfSpeech: {
      type: "string",
      description:
        "Short English label such as Noun, Verb, Verb (separable), Verb (reflexive), Adjective, Adverb, Preposition, Conjunction, Pronoun, or Phrase.",
    },
    article: {
      type: "string",
      enum: ["der", "die", "das", ""],
      description: "For German nouns only: 'der', 'die', or 'das'. Otherwise empty string.",
    },
    plural: {
      type: "string",
      description: "For German nouns: plural form with article (e.g. 'die Anträge') or 'no plural'. Otherwise empty.",
    },
    verbForms: {
      type: "string",
      description:
        "For German verbs: concise principal parts (e.g. 'lädt ein · lud ein · hat eingeladen'). Otherwise empty.",
    },
    contextMeaning: {
      type: "string",
      description:
        "If context is provided and clarifies the meaning, one short English sentence explaining how it is used here.",
    },
    grammarNote: {
      type: "string",
      description:
        "One short, high-value English learner tip (e.g. case taken, fixed preposition, separable prefix, word order, comparative/superlative, or false friend).",
    },
    exampleDe: {
      type: "string",
      description: "One short, natural German B1 example sentence.",
    },
    exampleEn: {
      type: "string",
      description: "Natural English translation of exampleDe.",
    },
    cefrLevel: {
      type: "string",
      description: "Estimated CEFR level: A1, A2, B1, B2, or C1.",
    },
    synonymsDe: {
      type: "array",
      items: { type: "string" },
      description: "Up to 3 short common German synonyms.",
    },
  },
};

export function buildWordLookupPrompt(word: string, context?: string): string {
  const cleanWord = sanitizeLookupText(word);
  const cleanCtx = String(context ?? "").replace(/\s+/g, " ").trim().slice(0, 320);

  const lines = [
    "You are a fast, accurate German-to-English dictionary assistant inside a telc Deutsch B1 study app.",
    `Explain the highlighted German word or phrase in ENGLISH: "${cleanWord}"`,
  ];
  if (cleanCtx && cleanCtx.toLowerCase() !== cleanWord.toLowerCase()) {
    lines.push(`Surrounding sentence context: "${cleanCtx}"`);
  }
  lines.push(
    "Rules:",
    "- Write ALL explanations and translations in clear, natural English (even if the word appears in a bilingual snippet).",
    "- Keep every field concise and scannable for a small popup card.",
    "- If the highlighted word is already English or non-German, still give a clear brief English meaning / note that it is English (or loanword used in German) and relevant German equivalent if helpful.",
    "- For nouns, ALWAYS fill `article` ('der' | 'die' | 'das'), include the article in `lemma`, and fill `plural`.",
    "- For verbs, ALWAYS give the infinitive in `lemma`, note separable/reflexive in `partOfSpeech`, and fill `verbForms` with 3rd person present · Präteritum · Perfekt (e.g. 'fährt ab · fuhr ab · ist abgefahren').",
    "- For prepositions or verbs with prepositions, state the required case (Akk./Dat./Gen.) in `grammarNote`.",
    "- For conjunctions/connectors, state the word order rule (Position 0, Position 1 inversion, or verb at the end) in `grammarNote`.",
    "- Keep `exampleDe` short (6–12 words) and natural B1 level.",
    "- Return ONLY JSON matching the schema.",
  );
  return lines.join("\n");
}

function cleanOptionalString(value: unknown, maxLen = 220): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.replace(/\s+/g, " ").trim();
  if (!trimmed) return undefined;
  return trimmed.slice(0, maxLen);
}

function normalizeArticle(value: unknown): "der" | "die" | "das" | undefined {
  if (typeof value !== "string") return undefined;
  const low = value.trim().toLowerCase();
  if (low === "der" || low === "die" || low === "das") return low;
  return undefined;
}

export function normalizeWordLookupResult(
  word: string,
  raw: Record<string, unknown>,
  source: WordLookupResult["source"],
): WordLookupResult {
  const cleanWord = sanitizeLookupText(word) || String(word ?? "").trim();
  const article = normalizeArticle(raw.article);
  const rawLemma = cleanOptionalString(raw.lemma, 120) ?? cleanWord;
  const translationEn =
    cleanOptionalString(raw.translationEn, 240) ?? "No English translation found.";
  const partOfSpeech = cleanOptionalString(raw.partOfSpeech, 48) ?? "Term";
  const cefrRaw = cleanOptionalString(raw.cefrLevel, 10)?.toUpperCase();
  const cefrLevel =
    cefrRaw && /^(A1|A2|B1|B2|C1|C2)$/.test(cefrRaw) ? cefrRaw : undefined;

  const synonymsDe = Array.isArray(raw.synonymsDe)
    ? raw.synonymsDe
        .filter((s): s is string => typeof s === "string")
        .map((s) => s.trim())
        .filter((s) => s.length > 0 && s.toLowerCase() !== cleanWord.toLowerCase())
        .slice(0, 3)
    : undefined;

  return {
    word: cleanWord,
    lemma: rawLemma,
    translationEn,
    partOfSpeech,
    ...(article ? { article } : {}),
    ...(cleanOptionalString(raw.plural, 90)
      ? { plural: cleanOptionalString(raw.plural, 90) }
      : {}),
    ...(cleanOptionalString(raw.verbForms, 140)
      ? { verbForms: cleanOptionalString(raw.verbForms, 140) }
      : {}),
    ...(cleanOptionalString(raw.contextMeaning, 220)
      ? { contextMeaning: cleanOptionalString(raw.contextMeaning, 220) }
      : {}),
    ...(cleanOptionalString(raw.grammarNote, 240)
      ? { grammarNote: cleanOptionalString(raw.grammarNote, 240) }
      : {}),
    ...(cleanOptionalString(raw.exampleDe, 180)
      ? { exampleDe: cleanOptionalString(raw.exampleDe, 180) }
      : {}),
    ...(cleanOptionalString(raw.exampleEn, 200)
      ? { exampleEn: cleanOptionalString(raw.exampleEn, 200) }
      : {}),
    ...(cefrLevel ? { cefrLevel } : {}),
    ...(synonymsDe && synonymsDe.length > 0 ? { synonymsDe } : {}),
    source,
  };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ");
}

function stripHtmlTags(input: string): string {
  return decodeHtmlEntities(input.replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .replace(/\(\s+/g, "(")
    .replace(/\s+\)/g, ")")
    .trim();
}

interface WiktionaryEntry {
  partOfSpeech?: string;
  language?: string;
  definitions?: Array<{
    definition?: string;
    examples?: string[];
  }>;
}

/**
 * Parses Wikimedia Wiktionary REST API `/api/rest_v1/page/definition/{word}` payload
 * into a concise WordLookupResult (preferring German entries; falls back to English).
 */
export function parseWiktionaryDefinitions(
  word: string,
  payload: unknown,
): WordLookupResult | null {
  if (!payload || typeof payload !== "object") return null;
  const map = payload as Record<string, WiktionaryEntry[] | undefined>;
  const deEntries = Array.isArray(map.de) ? map.de : [];
  const entries = deEntries.length > 0 ? deEntries : Array.isArray(map.en) ? map.en : [];
  if (entries.length === 0) return null;

  const first = entries[0];
  const defs = (first.definitions ?? [])
    .map((d) => ({
      text: stripHtmlTags(d.definition ?? ""),
      example: d.examples?.[0] ? stripHtmlTags(d.examples[0]) : undefined,
    }))
    .filter((d) => d.text.length > 0)
    .slice(0, 3);

  if (defs.length === 0) return null;

  const pos = cleanOptionalString(first.partOfSpeech, 40) ?? "Term";
  const primaryText = defs[0].text;
  const extraMeaning =
    defs.length > 1 ? `Also: ${defs.slice(1).map((d) => d.text).join("; ")}` : undefined;

  let article: "der" | "die" | "das" | undefined;
  if (deEntries.length > 0 && /noun/i.test(pos)) {
    const joined = defs.map((d) => d.text).join(" ");
    if (/\bmasculine\b/i.test(joined)) article = "der";
    else if (/\bfeminine\b/i.test(joined)) article = "die";
    else if (/\bneuter\b/i.test(joined)) article = "das";
  }

  const cleanWord = sanitizeLookupText(word) || word.trim();
  const lemma = article && !/^(der|die|das)\s+/i.test(cleanWord) ? `${article} ${cleanWord}` : cleanWord;

  return normalizeWordLookupResult(
    cleanWord,
    {
      lemma,
      translationEn: primaryText.slice(0, 180),
      partOfSpeech: deEntries.length > 0 ? pos : `${pos} (EN)`,
      article: article ?? "",
      grammarNote: extraMeaning?.slice(0, 220),
      exampleDe: defs[0].example?.slice(0, 180),
    },
    "wiktionary",
  );
}
