import { z } from "zod";
import { GRAMMAR_TAG_LABELS, REALMS, SUBTEST_META } from "../../shared/constants.ts";
import type {
  AudioClip,
  BaseQuestion,
  GeneratedSet,
  GermanNeuralVoice,
  GrammarTag,
  HoerenT3Block,
  LesenT2Block,
  ObjectiveSubtestId,
  Passage,
  RealmId,
  SectionBlock,
  SprachbausteineT1Block,
} from "../../shared/types.ts";
import { newId } from "../db.ts";
import { runAgyStructured, type AgyStreamCallback } from "./agy.ts";

const VALID_GRAMMAR_TAGS = Object.keys(GRAMMAR_TAG_LABELS) as [GrammarTag, ...GrammarTag[]];
const VALID_VOICES: GermanNeuralVoice[] = [
  "de-DE-FlorianMultilingualNeural",
  "de-DE-SeraphinaMultilingualNeural",
  "de-DE-ConradNeural",
  "de-DE-KatjaNeural",
  "de-DE-KillianNeural",
  "de-DE-AmalaNeural",
  "de-DE-ChristophNeural",
  "de-DE-TanjaNeural",
  "de-AT-JonasNeural",
  "de-AT-IngridNeural",
  "de-CH-JanNeural",
  "de-CH-LeniNeural",
];

const RawOptionSchema = z.object({
  key: z.string().min(1),
  text: z.string().min(1),
});

const RawItemSchema = z.object({
  prompt: z.string().min(3),
  options: z.array(RawOptionSchema).min(2).max(15),
  answer: z.string().min(1),
  grammarTags: z.array(z.string()).min(1).max(3),
  topicTags: z.array(z.string()).default([]),
  explanationDe: z.string().min(5),
  explanationEn: z.string().min(5),
  evidenceQuote: z.string().min(2),
});

const RawAudioSegmentSchema = z.object({
  speaker: z.string().min(1),
  voice: z.string().optional(),
  text: z.string().min(4),
});

const RawGeneratedSetSchema = z.object({
  titleDe: z.string().min(3),
  titleEn: z.string().min(3),
  passageTitle: z.string().optional(),
  passageBody: z.string().optional(),
  audioClips: z
    .array(
      z.object({
        title: z.string().min(2),
        contextLabel: z.string().min(2),
        segments: z.array(RawAudioSegmentSchema).min(1),
      }),
    )
    .optional(),
  items: z.array(RawItemSchema).min(4).max(10),
});

const FOLLOWUP_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["titleDe", "titleEn", "items"],
  properties: {
    titleDe: { type: "string" },
    titleEn: { type: "string" },
    passageTitle: { type: "string" },
    passageBody: { type: "string" },
    audioClips: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "contextLabel", "segments"],
        properties: {
          title: { type: "string" },
          contextLabel: { type: "string" },
          segments: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["speaker", "voice", "text"],
              properties: {
                speaker: { type: "string" },
                voice: { type: "string" },
                text: { type: "string" },
              },
            },
          },
        },
      },
    },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: [
          "prompt",
          "options",
          "answer",
          "grammarTags",
          "topicTags",
          "explanationDe",
          "explanationEn",
          "evidenceQuote",
        ],
        properties: {
          prompt: { type: "string" },
          options: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["key", "text"],
              properties: {
                key: { type: "string" },
                text: { type: "string" },
              },
            },
          },
          answer: { type: "string" },
          grammarTags: { type: "array", items: { type: "string" } },
          topicTags: { type: "array", items: { type: "string" } },
          explanationDe: { type: "string" },
          explanationEn: { type: "string" },
          evidenceQuote: { type: "string" },
        },
      },
    },
  },
};

function sanitizeGrammarTags(raw: string[], fallback: GrammarTag[]): GrammarTag[] {
  const validSet = new Set<string>(VALID_GRAMMAR_TAGS);
  const filtered = raw.filter((t): t is GrammarTag => validSet.has(t));
  return filtered.length > 0 ? filtered.slice(0, 3) : fallback.slice(0, 2);
}

function sanitizeVoice(raw: string | undefined, idx: number): GermanNeuralVoice {
  if (raw && (VALID_VOICES as string[]).includes(raw)) {
    return raw as GermanNeuralVoice;
  }
  const rotation: GermanNeuralVoice[] = [
    "de-DE-FlorianMultilingualNeural",
    "de-DE-KatjaNeural",
    "de-AT-JonasNeural",
    "de-CH-LeniNeural",
    "de-DE-ConradNeural",
    "de-DE-AmalaNeural",
  ];
  return rotation[idx % rotation.length];
}

function pickRealmForSubtest(subtest: ObjectiveSubtestId): RealmId {
  const match = REALMS.find((r) => r.subtests.includes(subtest));
  return match ? match.id : 3;
}

function normalizeFollowupSubtest(subtest?: ObjectiveSubtestId): ObjectiveSubtestId {
  if (!subtest) return "sprachbausteine_t1";
  return subtest;
}

function buildSectionBlock(
  setId: string,
  subtest: ObjectiveSubtestId,
  realmId: RealmId,
  parsed: z.infer<typeof RawGeneratedSetSchema>,
  fallbackTags: GrammarTag[],
  topicFocus?: string,
): SectionBlock {
  const isListening =
    subtest === "hoeren_t1" || subtest === "hoeren_t2" || subtest === "hoeren_t3";

  if (isListening) {
    const rawClips = parsed.audioClips ?? [];
    const clips: AudioClip[] = parsed.items.map((item, idx) => {
      const sourceClip = rawClips[idx];
      const clipId = `${setId}_clip_${idx + 1}`;
      const segments =
        sourceClip && sourceClip.segments.length > 0
          ? sourceClip.segments.map((seg, sIdx) => ({
              speaker: seg.speaker,
              voice: sanitizeVoice(seg.voice, idx + sIdx),
              text: seg.text,
              pauseAfterMs: sIdx < sourceClip.segments.length - 1 ? 450 : 0,
            }))
          : [
              {
                speaker: "Ansage",
                voice: sanitizeVoice(undefined, idx),
                text: item.evidenceQuote || item.prompt,
                pauseAfterMs: 0,
              },
            ];

      return {
        id: clipId,
        title: sourceClip?.title || `Hörtext ${idx + 1}`,
        contextLabel: sourceClip?.contextLabel || "Durchsage / Nachricht",
        playLimitExam: subtest === "hoeren_t1" ? 1 : 2,
        prepSeconds: 15,
        region: idx % 5 === 2 ? "AT" : idx % 5 === 4 ? "CH" : "DE",
        segments,
      };
    });

    const items: BaseQuestion[] = parsed.items.map((item, idx) => ({
      id: `${setId}_q_${idx + 1}`,
      number: idx + 1,
      subtest,
      realmId,
      prompt: item.prompt,
      options: [
        { key: "richtig", text: "richtig" },
        { key: "falsch", text: "falsch" },
      ],
      answer: item.answer.trim().toLowerCase() === "falsch" ? "falsch" : "richtig",
      grammarTags: sanitizeGrammarTags(item.grammarTags, fallbackTags),
      topicTags: item.topicTags.length > 0 ? item.topicTags : topicFocus ? [topicFocus] : ["alltag"],
      explanationDe: item.explanationDe,
      explanationEn: item.explanationEn,
      evidenceQuote: item.evidenceQuote,
      audioClipId: clips[idx]?.id,
    }));

    if (subtest === "hoeren_t1") {
      return {
        subtest: "hoeren_t1",
        id: `${setId}_block`,
        title: parsed.titleDe,
        instructionsDe:
          "Lesen Sie zuerst die Aussagen. Hören Sie dann jeden Text einmal und entscheiden Sie: richtig oder falsch?",
        playLimitExam: 1,
        clips,
        items,
      };
    }

    if (subtest === "hoeren_t2") {
      const mergedClip: AudioClip = {
        id: `${setId}_clip_main`,
        title: parsed.titleDe,
        contextLabel: "Gespräch / Interview",
        playLimitExam: 2,
        prepSeconds: 30,
        region: "D-A-CH",
        segments: clips.flatMap((c) => c.segments),
      };
      return {
        subtest: "hoeren_t2",
        id: `${setId}_block`,
        title: parsed.titleDe,
        instructionsDe:
          "Hören Sie das Gespräch zweimal und entscheiden Sie bei jeder Aussage: richtig oder falsch?",
        playLimitExam: 2,
        clip: mergedClip,
        items: items.map((q) => ({ ...q, audioClipId: mergedClip.id })),
      };
    }

    const block: HoerenT3Block = {
      subtest: "hoeren_t3",
      id: `${setId}_block`,
      title: parsed.titleDe,
      instructionsDe:
        "Hören Sie die Durchsagen und Nachrichten zweimal. Entscheiden Sie: richtig oder falsch?",
      playLimitExam: 2,
      clips,
      items,
    };
    return block;
  }

  const passageId = `${setId}_passage`;
  const passage: Passage = {
    id: passageId,
    title: parsed.passageTitle || parsed.titleDe,
    body: parsed.passageBody || "Lesen Sie die folgenden Aufgaben sorgfältig.",
  };

  const items: BaseQuestion[] = parsed.items.map((item, idx) => {
    const normalizedOptions = item.options.map((opt) => ({
      key: opt.key.trim().toLowerCase(),
      text: opt.text.trim(),
    }));
    const rawAns = item.answer.trim().toLowerCase();
    const validAnswer = normalizedOptions.some((o) => o.key === rawAns)
      ? rawAns
      : normalizedOptions[0]?.key ?? "a";

    return {
      id: `${setId}_q_${idx + 1}`,
      number: idx + 1,
      subtest,
      realmId,
      prompt: item.prompt,
      options: normalizedOptions,
      answer: validAnswer,
      grammarTags: sanitizeGrammarTags(item.grammarTags, fallbackTags),
      topicTags: item.topicTags.length > 0 ? item.topicTags : topicFocus ? [topicFocus] : ["b1"],
      explanationDe: item.explanationDe,
      explanationEn: item.explanationEn,
      evidenceQuote: item.evidenceQuote,
      passageId,
    };
  });

  if (subtest === "lesen_t2") {
    const block: LesenT2Block = {
      subtest: "lesen_t2",
      id: `${setId}_block`,
      title: parsed.titleDe,
      instructionsDe:
        "Lesen Sie den Text und lösen Sie die Aufgaben, indem Sie die richtige Antwort (a, b oder c) auswählen.",
      article: passage,
      items,
    };
    return block;
  }

  if (subtest === "sprachbausteine_t1" || subtest === "sprachbausteine_t2") {
    const block: SprachbausteineT1Block = {
      subtest: "sprachbausteine_t1",
      id: `${setId}_block`,
      title: parsed.titleDe,
      instructionsDe:
        "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
      letter: passage,
      items: items.map((q) => ({ ...q, subtest: "sprachbausteine_t1" })),
    };
    return block;
  }

  // lesen_t1 / lesen_t3 fallback rendered cleanly as article/multiple choice
  const fallbackBlock: LesenT2Block = {
    subtest: "lesen_t2",
    id: `${setId}_block`,
    title: parsed.titleDe,
    instructionsDe: SUBTEST_META[subtest].descriptionDe,
    article: passage,
    items,
  };
  return fallbackBlock;
}

export async function generateFollowupSet(options: {
  focusTags: GrammarTag[];
  subtest?: ObjectiveSubtestId;
  count?: number;
  topic?: string;
  model?: string;
  sourceMistakeHints?: string[];
  onEvent?: AgyStreamCallback;
  signal?: AbortSignal;
}): Promise<GeneratedSet> {
  const subtest = normalizeFollowupSubtest(options.subtest);
  const count = Math.max(4, Math.min(10, options.count ?? 6));
  const focusTags: GrammarTag[] =
    options.focusTags.length > 0
      ? options.focusTags.slice(0, 4)
      : ["wechselpraepositionen", "nebensaetze", "konnektoren"];
  const topic = options.topic?.trim() || "Alltag, Arbeit und Leben im D-A-CH-Raum";
  const realmId = pickRealmForSubtest(subtest);

  const tagDescriptions = focusTags
    .map((t) => `${t} (${GRAMMAR_TAG_LABELS[t].de})`)
    .join(", ");
  const isListening =
    subtest === "hoeren_t1" || subtest === "hoeren_t2" || subtest === "hoeren_t3";
  const isSprachbausteine =
    subtest === "sprachbausteine_t1" || subtest === "sprachbausteine_t2";

  const formatInstructions = isListening
    ? `Create ${count} short authentic German listening announcements/messages (audioClips array of length ${count}, matching items 1:1). Each item uses options [{"key":"richtig","text":"richtig"},{"key":"falsch","text":"falsch"}] and answer "richtig" or "falsch". Mix DE/AT/CH realistic contexts. For voice use values from: ${VALID_VOICES.join(", ")}.`
    : isSprachbausteine
      ? `Create a cohesive German B1 email/letter in passageBody containing numbered gaps [1], [2], ..., [${count}]. Provide ${count} items where each prompt is "Lücke [N]" (or the surrounding phrase with ___), options are exactly 3 plausible choices with keys "a", "b", "c", and answer is "a", "b", or "c". The distractors must test the exact focus grammar tags.`
      : `Create an authentic German B1 magazine article or informational text (180-260 words) in passageBody. Provide ${count} comprehension questions with exactly 3 options keyed "a", "b", "c" and one unambiguous correct answer. Every item's evidenceQuote MUST appear verbatim inside passageBody.`;

  const mistakeHintSection =
    options.sourceMistakeHints && options.sourceMistakeHints.length > 0
      ? `\nLearner's recent weak items for inspiration (do NOT copy verbatim, write fresh parallel items):\n- ${options.sourceMistakeHints.slice(0, 6).join("\n- ")}`
      : "";

  const prompt = `You are a certified telc Deutsch B1 item writer.
Generate a completely fresh, realistic B1 practice set targeting these grammar/skill tags: ${tagDescriptions}.
Subtest style: ${subtest} (${SUBTEST_META[subtest].labelDe}).
Topic: ${topic}.
Number of items: EXACTLY ${count}.
Allowed grammarTags values: ${VALID_GRAMMAR_TAGS.join(", ")}.
${formatInstructions}${mistakeHintSection}

Rules:
- Authentic modern standard German (telc B1 level, CEFR B1).
- Clear, unambiguous single correct answer per item.
- Write explanationDe in concise encouraging German and explanationEn in clear English.
- Include exact verbatim evidenceQuote from the passage or audio transcript.`;

  const { data } = await runAgyStructured<unknown>({
    prompt,
    schema: FOLLOWUP_JSON_SCHEMA,
    model: options.model,
    timeoutMs: 120_000,
    onEvent: options.onEvent,
    signal: options.signal,
    previewFields: ["titleDe", "passageBody"],
  });

  const parsed = RawGeneratedSetSchema.parse(data);
  const setId = newId("gen");
  const block = buildSectionBlock(setId, subtest, realmId, parsed, focusTags, options.topic);

  return {
    id: setId,
    titleDe: parsed.titleDe,
    titleEn: parsed.titleEn,
    subtest: block.subtest as ObjectiveSubtestId,
    realmId,
    grammarFocus: focusTags,
    topicFocus: options.topic?.trim() || undefined,
    difficulty: "b1_exam",
    source: "agy",
    block,
    createdAt: new Date().toISOString(),
    usedAt: null,
  };
}
