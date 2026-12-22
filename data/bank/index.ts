import type {
  AudioClip,
  BaseQuestion,
  DrillSet,
  MockExam,
  Passage,
  SectionBlock,
  SpeakingScenario,
  WritingPrompt,
} from "../../shared/types.ts";
import { exam1 } from "./exam1.ts";
import { exam2 } from "./exam2.ts";
import { exam3 } from "./exam3.ts";
import { exam4 } from "./exam4.ts";
import { exam5 } from "./exam5.ts";
import { exam6 } from "./exam6.ts";
import { sprachbausteineDrills } from "./drillsSprachbausteine.ts";
import { sprachbausteineDrills2 } from "./drillsSprachbausteine2.ts";
import { lesenDrills } from "./drillsLesen.ts";
import { lesenDrills2 } from "./drillsLesen2.ts";
import { hoerenDrills } from "./drillsHoeren.ts";
import { hoerenDrills2 } from "./drillsHoeren2.ts";
import { extraSpeakingScenarios, extraWritingPrompts } from "./extraWritingSpeaking.ts";
import { extraSpeakingScenarios2, extraWritingPrompts2 } from "./extraWritingSpeaking2.ts";

export function getBlockItems(block: SectionBlock): BaseQuestion[] {
  return block.items;
}

export function getBlockAudioClips(block: SectionBlock): AudioClip[] {
  switch (block.subtest) {
    case "hoeren_t1":
    case "hoeren_t3":
      return block.clips;
    case "hoeren_t2":
      return [block.clip];
    default:
      return [];
  }
}

function getExamBlocks(exam: MockExam): SectionBlock[] {
  return [
    exam.lesenT1,
    exam.lesenT2,
    exam.lesenT3,
    exam.sprachbausteineT1,
    exam.sprachbausteineT2,
    exam.hoerenT1,
    exam.hoerenT2,
    exam.hoerenT3,
  ];
}

function getBlockPassages(block: SectionBlock): Passage[] {
  switch (block.subtest) {
    case "lesen_t1":
      return block.texts;
    case "lesen_t2":
      return [block.article];
    case "lesen_t3":
      return block.ads;
    case "sprachbausteine_t1":
    case "sprachbausteine_t2":
      return [block.letter];
    default:
      return [];
  }
}

export function getExamObjectiveItems(exam: MockExam): BaseQuestion[] {
  return getExamBlocks(exam).flatMap((block) => getBlockItems(block));
}

export const MOCK_EXAMS: MockExam[] = [exam1, exam2, exam3, exam4, exam5, exam6];

export const ALL_DRILLS: DrillSet[] = [
  ...sprachbausteineDrills,
  ...sprachbausteineDrills2,
  ...lesenDrills,
  ...lesenDrills2,
  ...hoerenDrills,
  ...hoerenDrills2,
];

export const ALL_WRITING_PROMPTS: WritingPrompt[] = [
  ...MOCK_EXAMS.map((exam) => exam.schreiben),
  ...extraWritingPrompts,
  ...extraWritingPrompts2,
];

export const ALL_SPEAKING_SCENARIOS: SpeakingScenario[] = [
  ...MOCK_EXAMS.map((exam) => exam.sprechen),
  ...extraSpeakingScenarios,
  ...extraSpeakingScenarios2,
];

const ALL_BLOCKS: SectionBlock[] = [
  ...MOCK_EXAMS.flatMap((exam) => getExamBlocks(exam)),
  ...ALL_DRILLS.map((drill) => drill.block),
];

export const ALL_QUESTIONS: BaseQuestion[] = ALL_BLOCKS.flatMap((block) =>
  getBlockItems(block)
);

export const ALL_AUDIO_CLIPS: AudioClip[] = ALL_BLOCKS.flatMap((block) =>
  getBlockAudioClips(block)
);

export const QUESTION_BY_ID: Map<string, BaseQuestion> = new Map(
  ALL_QUESTIONS.map((q) => [q.id, q])
);

export const PASSAGE_BY_ID: Map<string, Passage> = new Map(
  ALL_BLOCKS.flatMap((block) => getBlockPassages(block)).map((p) => [p.id, p])
);

export const AUDIO_CLIP_BY_ID: Map<string, AudioClip> = new Map(
  ALL_AUDIO_CLIPS.map((c) => [c.id, c])
);

export const MOCK_EXAM_BY_ID: Map<string, MockExam> = new Map(
  MOCK_EXAMS.map((e) => [e.id, e])
);

export const DRILL_BY_ID: Map<string, DrillSet> = new Map(
  ALL_DRILLS.map((d) => [d.id, d])
);

export const WRITING_BY_ID: Map<string, WritingPrompt> = new Map(
  ALL_WRITING_PROMPTS.map((w) => [w.id, w])
);

export const SPEAKING_BY_ID: Map<string, SpeakingScenario> = new Map(
  ALL_SPEAKING_SCENARIOS.map((s) => [s.id, s])
);

const BLOCK_BY_QUESTION_ID: Map<string, SectionBlock> = new Map();
for (const block of ALL_BLOCKS) {
  for (const item of block.items) {
    BLOCK_BY_QUESTION_ID.set(item.id, block);
  }
}

export function getQuestionContext(questionId: string): {
  question: BaseQuestion;
  passage?: Passage;
  audioClip?: AudioClip;
  block?: SectionBlock;
} {
  const question = QUESTION_BY_ID.get(questionId);
  if (!question) {
    throw new Error(`Question not found: ${questionId}`);
  }
  const passage = question.passageId ? PASSAGE_BY_ID.get(question.passageId) : undefined;
  const audioClip = question.audioClipId
    ? AUDIO_CLIP_BY_ID.get(question.audioClipId)
    : undefined;
  const block = BLOCK_BY_QUESTION_ID.get(questionId);
  return { question, passage, audioClip, block };
}
