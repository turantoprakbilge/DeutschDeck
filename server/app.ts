import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import express, { type NextFunction, type Request, type Response } from "express";
import { generateSimliSessionToken } from "simli-client";
import { z } from "zod";
import {
  requestAnamSessionToken,
  requestLiveAvatarSessionToken,
} from "../shared/avatarProviders.ts";
import { wav2ArkitService } from "./wav2arkit.ts";
import {
  ALL_AUDIO_CLIPS,
  ALL_DRILLS,
  ALL_QUESTIONS,
  ALL_SPEAKING_SCENARIOS,
  ALL_WRITING_PROMPTS,
  AUDIO_CLIP_BY_ID,
  DRILL_BY_ID,
  MOCK_EXAMS,
  MOCK_EXAM_BY_ID,
  PASSAGE_BY_ID,
  QUESTION_BY_ID,
  SPEAKING_BY_ID,
  WRITING_BY_ID,
  getBlockAudioClips,
  getBlockItems,
  getExamObjectiveItems,
  getQuestionContext,
} from "../data/bank/index.ts";
import {
  buildAppActionCatalogPrompt,
  buildAppSnapshotPrompt,
  scrubAgentSecrets,
  type AppStateSnapshot,
} from "../shared/agent-tools.ts";
import {
  AVATAR_PERSONAS,
  EXAM_DURATIONS,
  GRAMMAR_TAG_LABELS,
  OBJECTIVE_SUBTESTS,
  REALMS,
  SUBTEST_META,
} from "../shared/constants.ts";
import {
  computeTelcExamResult,
  scoreObjectiveSubtest,
  scoreWritingGrades,
} from "../shared/telcScoring.ts";
import {
  buildSpeakingExaminerPrompt,
  buildWritingExaminerPrompt,
  calibrateWritingEvaluation,
  computeOfficialSpeakingEvaluation,
  type SpeakingPartGradesInput,
} from "../shared/telcRubrics.ts";
import {
  computeReadinessReport,
  readinessToMasteryBySubtest,
} from "../shared/readiness.ts";
import { computeTopicCoverageReport, pickTargetedBankQuestions, type TelcB1TopicId } from "../shared/topicPlanner.ts";
import type {
  AudioClip,
  AvatarEngine,
  AvatarPersonaId,
  BaseQuestion,
  DailyQuestItem,
  DashboardSummary,
  ExamSession,
  ExamSessionMode,
  EdgeVoiceTier,
  GermanNeuralVoice,
  GrammarTag,
  MentorReply,
  MistakeEntry,
  MistakeExplanation,
  MistakeStatus,
  ObjectiveSubtestId,
  ObjectiveSubtestScoreResult,
  ObjectiveWrongItem,
  Passage,
  Praedikat,
  RealmId,
  SectionBlock,
  SpeakingEvaluation,
  SpeakingSession,
  SpeakingTurn,
  SubtestId,
  SubtestMasteryStat,
  WeakGrammarStat,
  WordLookupResult,
  WritingEvaluation,
  WritingGradeLetter,
  WritingSubmission,
} from "../shared/types.ts";
import {
  type BackupPayload,
  type StoredDailyQuestItem,
  type StoredDailyQuestState,
  createExamSession,
  createSpeakingSession,
  deleteMistakeEntry,
  exportBackup,
  getActiveDates,
  getAppSettings,
  getAttemptStatsBySubtest,
  getDailyActivity,
  getDailyQuestState,
  getExamSession,
  getGeneratedSet,
  getMasteredQuestionIds,
  getMistakeEntry,
  getSeenQuestionIds,
  getSpeakingSession,
  getUserProfile,
  importBackup,
  insertGeneratedSet,
  insertQuestionAttempt,
  insertWritingSubmission,
  listAttemptsForReadiness,
  listExamSessions,
  listGeneratedSets,
  listMistakes,
  listRecentActivity,
  listSpeakingSessions,
  listWritingSubmissions,
  newId,
  openDatabase,
  recordDailyActivity,
  resetProgress,
  saveDailyQuestState,
  toPublicSpeakingSession,
  todayIsoDate,
  updateAppSettings,
  updateExamSession,
  updateSpeakingSession,
  updateUserProfile,
  upsertMistakeEntry,
  withTransaction,
} from "./db.ts";
import {
  buildWordLookupCacheKey,
  buildWordLookupPrompt,
  isValidLookupText,
  normalizeWordLookupResult,
  sanitizeLookupText,
  WORD_LOOKUP_SCHEMA,
} from "../shared/wordLookup.ts";
import {
  AGY_MODELS,
  API_MODEL_ID,
  DEFAULT_AGY_MODEL,
  EXT_TO_MIME,
  cancelActiveChat,
  checkAgyHealth,
  ensureChatMediaDir,
  getSafeMediaPath,
  hasGeminiApiKey,
  resolveCloudGeminiModel,
  runAgyChat,
  runAgyStructured,
  saveChatAttachment,
  warmChatWorker,
} from "./services/agy.ts";
import { generateFollowupSet } from "./services/followup.ts";
import {
  type QuotaConfigPatch,
  getQuotaSnapshotLive,
  resetQuotaUsageLive,
  updateQuotaConfigLive,
} from "./services/quota.ts";
import {
  applySm2Correct,
  applySm2Wrong,
  buildDailyQuestItems,
  computeStreak,
  diffDaysIso,
} from "./services/sm2.ts";
import {
  buildClipCacheKey,
  clearAudioCache,
  getAudioCacheVersion,
  getCachedAudioPath,
  readCachedAudioMeta,
  resolveEffectiveProvider,
  resolveTtsOptionsFromSettings,
  streamAudioWithRange,
  synthesizeAdHocText,
  synthesizeClip,
} from "./services/tts.ts";

const ALL_SUBTESTS: readonly SubtestId[] = [
  ...OBJECTIVE_SUBTESTS,
  "schreiben",
  "sprechen",
];

const BANK_TOTALS_BY_SUBTEST: Record<SubtestId, number> = (() => {
  const totals: Record<SubtestId, number> = {
    lesen_t1: 0,
    lesen_t2: 0,
    lesen_t3: 0,
    sprachbausteine_t1: 0,
    sprachbausteine_t2: 0,
    hoeren_t1: 0,
    hoeren_t2: 0,
    hoeren_t3: 0,
    schreiben: ALL_WRITING_PROMPTS.length,
    sprechen: ALL_SPEAKING_SCENARIOS.length,
  };
  for (const q of ALL_QUESTIONS) {
    totals[q.subtest] += 1;
  }
  return totals;
})();

const VALID_GRAMMAR_TAGS = new Set<string>(Object.keys(GRAMMAR_TAG_LABELS));

function paramStr(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

function queryStr(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() !== "" ? value.trim() : undefined;
}

function sanitizeGrammarTags(raw: string[], fallback: GrammarTag[] = ["wortschatz_alltag"]): GrammarTag[] {
  const valid = raw.filter((t): t is GrammarTag => VALID_GRAMMAR_TAGS.has(t));
  return valid.length > 0 ? valid : fallback;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

type ResolvedQuestion = {
  question: BaseQuestion;
  passage?: Passage;
  audioClip?: AudioClip;
  block?: SectionBlock;
};

function buildGeneratedQuestionMap(
  db: ReturnType<typeof openDatabase>,
): Map<string, ResolvedQuestion> {
  const map = new Map<string, ResolvedQuestion>();
  for (const genSet of listGeneratedSets(db)) {
    const items = getBlockItems(genSet.block);
    const clips = getBlockAudioClips(genSet.block);
    let passage: Passage | undefined;
    if (genSet.block.subtest === "lesen_t2") {
      passage = genSet.block.article;
    } else if (
      genSet.block.subtest === "sprachbausteine_t1" ||
      genSet.block.subtest === "sprachbausteine_t2"
    ) {
      passage = genSet.block.letter;
    }
    for (const q of items) {
      if (map.has(q.id)) continue;
      const audioClip = q.audioClipId ? clips.find((c) => c.id === q.audioClipId) : undefined;
      map.set(q.id, { question: q, passage, audioClip, block: genSet.block });
    }
  }
  return map;
}

function resolveQuestion(
  db: ReturnType<typeof openDatabase>,
  questionId: string,
  generatedMap?: Map<string, ResolvedQuestion>,
): ResolvedQuestion | null {
  const fromBank = QUESTION_BY_ID.get(questionId);
  if (fromBank) {
    const ctx = getQuestionContext(questionId);
    return {
      question: fromBank,
      passage: fromBank.passageId ? PASSAGE_BY_ID.get(fromBank.passageId) : ctx?.passage,
      audioClip: fromBank.audioClipId ? AUDIO_CLIP_BY_ID.get(fromBank.audioClipId) : ctx?.audioClip,
      block: ctx?.block,
    };
  }

  if (generatedMap) {
    return generatedMap.get(questionId) ?? null;
  }

  // Fallback: check generated sets
  for (const genSet of listGeneratedSets(db)) {
    const items = getBlockItems(genSet.block);
    const match = items.find((q) => q.id === questionId);
    if (!match) continue;
    const clips = getBlockAudioClips(genSet.block);
    const audioClip = match.audioClipId ? clips.find((c) => c.id === match.audioClipId) : undefined;
    let passage: Passage | undefined;
    if (genSet.block.subtest === "lesen_t2") {
      passage = genSet.block.article;
    } else if (
      genSet.block.subtest === "sprachbausteine_t1" ||
      genSet.block.subtest === "sprachbausteine_t2"
    ) {
      passage = genSet.block.letter;
    }
    return { question: match, passage, audioClip, block: genSet.block };
  }

  return null;
}

function resolveAudioClip(
  db: ReturnType<typeof openDatabase>,
  clipId: string,
): AudioClip | null {
  const fromBank = AUDIO_CLIP_BY_ID.get(clipId);
  if (fromBank) return fromBank;

  for (const genSet of listGeneratedSets(db)) {
    const clips = getBlockAudioClips(genSet.block);
    const match = clips.find((c) => c.id === clipId);
    if (match) return match;
  }
  return null;
}

function computeWeakGrammarTags(mistakes: MistakeEntry[]): WeakGrammarStat[] {
  const map = new Map<GrammarTag, { wrongCount: number; activeMistakes: number }>();
  for (const m of mistakes) {
    for (const tag of m.grammarTags) {
      const current = map.get(tag) ?? { wrongCount: 0, activeMistakes: 0 };
      current.wrongCount += m.wrongCount;
      if (m.status !== "mastered") {
        current.activeMistakes += 1;
      }
      map.set(tag, current);
    }
  }
  return Array.from(map.entries())
    .map(([tag, counts]) => ({
      tag,
      wrongCount: counts.wrongCount,
      activeMistakes: counts.activeMistakes,
    }))
    .sort((a, b) => {
      if (b.activeMistakes !== a.activeMistakes) return b.activeMistakes - a.activeMistakes;
      return b.wrongCount - a.wrongCount;
    });
}

function buildMasteryBySubtest(
  db: ReturnType<typeof openDatabase>,
): Record<SubtestId, SubtestMasteryStat> {
  const attemptStats = getAttemptStatsBySubtest(db);
  const writingSubs = listWritingSubmissions(db);
  const speakingSessions = listSpeakingSessions(db);

  const out = {} as Record<SubtestId, SubtestMasteryStat>;
  for (const subtest of ALL_SUBTESTS) {
    if (subtest === "schreiben") {
      const graded = writingSubs.filter((s) => s.evaluation);
      const avg =
        graded.length > 0
          ? Math.round(
              (graded.reduce((sum, s) => sum + (s.evaluation?.totalScore ?? 0), 0) /
                graded.length) *
                10,
            ) / 10
          : 0;
      const pct = graded.length > 0 ? Math.round((avg / 45) * 100) : 0;
      const passedCount = graded.filter((s) => (s.evaluation?.totalScore ?? 0) >= 27).length;
      out[subtest] = {
        attempted: writingSubs.length,
        correct: passedCount,
        percentage: pct,
        averageScore: avg,
      };
      continue;
    }

    if (subtest === "sprechen") {
      const graded = speakingSessions.filter((s) => s.evaluation);
      const avg =
        graded.length > 0
          ? Math.round(
              (graded.reduce((sum, s) => sum + (s.evaluation?.totalScore ?? 0), 0) /
                graded.length) *
                10,
            ) / 10
          : 0;
      const pct = graded.length > 0 ? Math.round((avg / 75) * 100) : 0;
      const passedCount = graded.filter((s) => s.evaluation?.passed).length;
      out[subtest] = {
        attempted: speakingSessions.length,
        correct: passedCount,
        percentage: pct,
        averageScore: avg,
      };
      continue;
    }

    const row = attemptStats[subtest] ?? { attempted: 0, correct: 0 };
    const pct = row.attempted > 0 ? Math.round((row.correct / row.attempted) * 100) : 0;
    const avgScore =
      row.attempted > 0
        ? Math.round(((row.correct / row.attempted) * SUBTEST_META[subtest].maxPoints) * 10) / 10
        : 0;
    out[subtest] = {
      attempted: row.attempted,
      correct: row.correct,
      percentage: pct,
      averageScore: avgScore,
    };
  }
  return out;
}

function getOrCreateDailyQuestState(
  db: ReturnType<typeof openDatabase>,
  date: string,
): StoredDailyQuestState {
  const existing = getDailyQuestState(db, date);
  if (existing && existing.items.length > 0) {
    return existing;
  }

  const profile = getUserProfile(db);
  const mistakes = listMistakes(db);
  const allAttempts = listAttemptsForReadiness(db);
  const coverage = computeTopicCoverageReport({
    allQuestions: ALL_QUESTIONS,
    attempts: allAttempts,
    mistakes,
  });
  const weakTags = Array.from(
    new Set([
      ...coverage.weakGrammarTagsRanked,
      ...computeWeakGrammarTags(mistakes).map((w) => w.tag),
    ]),
  );
  const seenIds = getSeenQuestionIds(db);
  const mastery = buildMasteryBySubtest(db);
  const weakSubtests = OBJECTIVE_SUBTESTS.filter(
    (st) => mastery[st].attempted > 0 && mastery[st].percentage < 70,
  );

  const seedItems = buildDailyQuestItems({
    dailyGoalMinutes: profile.dailyGoalMinutes,
    allQuestions: ALL_QUESTIONS,
    mistakes,
    seenQuestionIds: seenIds,
    weakGrammarTags: weakTags,
    weakSubtests,
    uncoveredGrammarTags: coverage.uncoveredGrammarTags,
    priorityTopicKeywords: coverage.priorityTopicKeywords,
    today: date,
  });

  const items: StoredDailyQuestItem[] = seedItems.map((s) => ({
    questionId: s.questionId,
    source: s.source,
    answered: false,
  }));

  const state: StoredDailyQuestState = {
    date,
    items,
    completedCount: 0,
    totalCount: items.length,
    isCompleted: false,
    updatedAt: new Date().toISOString(),
  };
  return saveDailyQuestState(db, state);
}

function buildDailyQuestCardItems(
  state: StoredDailyQuestState,
  dueReviewCount: number,
  profile: ReturnType<typeof getUserProfile>,
): DailyQuestItem[] {
  const progressPct =
    state.totalCount > 0 ? Math.round((state.completedCount / state.totalCount) * 100) : 0;
  return [
    {
      id: `tagesmarsch_${state.date}`,
      titleDe: "Tagesmarsch",
      titleEn: "Daily Adaptive Quest",
      subtest: "lesen_t1",
      realmId: profile.currentRealmId,
      grammarFocus: ["wortschatz_alltag", "nebensaetze"],
      itemCount: state.totalCount,
      estimatedMinutes: profile.dailyGoalMinutes,
      xpReward: 50,
      kind: "review",
      date: state.date,
      completed: state.isCompleted,
      completedAt: state.isCompleted ? state.updatedAt : null,
      progressCurrent: state.completedCount,
      progressTarget: state.totalCount,
      scorePercentage: state.completedCount > 0 ? progressPct : undefined,
    },
    ...(dueReviewCount > 0
      ? [
          {
            id: `review_${state.date}`,
            titleDe: "Fehler-Buch Wiederholung",
            titleEn: "Due Mistake Review",
            subtest: "sprachbausteine_t1" as SubtestId,
            realmId: 3 as RealmId,
            grammarFocus: ["verben_mit_praepositionen" as GrammarTag],
            itemCount: dueReviewCount,
            estimatedMinutes: Math.max(3, Math.min(15, dueReviewCount * 2)),
            xpReward: 30,
            kind: "review" as const,
            date: state.date,
            completed: false,
            completedAt: null,
            progressCurrent: 0,
            progressTarget: dueReviewCount,
          },
        ]
      : []),
  ];
}

function computeStreakAndSyncProfile(db: ReturnType<typeof openDatabase>, today: string): number {
  const activeDates = getActiveDates(db);
  const streak = computeStreak(activeDates, today);
  const profile = getUserProfile(db);
  if (profile.streakDays !== streak || (activeDates[0] && activeDates[0] !== profile.lastActiveDate)) {
    updateUserProfile(db, {
      streakDays: streak,
      lastActiveDate: activeDates[0] ?? profile.lastActiveDate,
    });
  }
  return streak;
}

function handleError(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  const message = err instanceof Error ? err.message : "Internal server error";
  let status = 500;
  if (err instanceof z.ZodError) {
    status = 400;
  } else if (err && typeof err === "object") {
    const rawStatus =
      (err as { status?: unknown; statusCode?: unknown }).status ??
      (err as { statusCode?: unknown }).statusCode;
    if (typeof rawStatus === "number" && rawStatus >= 400 && rawStatus < 600) {
      status = rawStatus;
    }
  }
  res.status(status).json({ error: message });
}

// ---------------------------------------------------------------------------
// Zod Request Schemas
// ---------------------------------------------------------------------------

const ProfilePatchSchema = z.object({
  displayName: z.string().min(1).max(60).optional(),
  examDate: z.string().nullable().optional(),
  dailyGoalMinutes: z.number().int().min(3).max(120).optional(),
  theme: z.enum(["parchment", "moria"]).optional(),
  ttsProvider: z.enum(["gemini", "mistral", "qwen", "fish", "custom", "edge", "elevenlabs", "openai"]).optional(),
  preferredRegion: z.enum(["DE", "AT", "CH", "D-A-CH"]).optional(),
  defaultVoice: z
    .enum([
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
    ])
    .optional(),
  audioPlaybackRate: z.number().min(0.5).max(1.8).optional(),
  agyModel: z.string().min(2).max(100).optional(),
  geminiApiKey: z.string().max(300).optional(),
  geminiTtsModel: z.enum(["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]).optional(),
  mistralApiKey: z.string().max(300).optional(),
  mistralTtsModel: z.enum(["voxtral-mini-tts-3-1"]).optional(),
  mistralRegion: z.enum(["eu", "global"]).optional(),
  mistralMaleVoiceId: z.string().max(160).optional(),
  mistralFemaleVoiceId: z.string().max(160).optional(),
  qwenApiKey: z.string().max(300).optional(),
  qwenTtsModel: z.enum(["qwen-audio-3.1-tts-plus"]).optional(),
  qwenRegion: z.enum(["intl", "cn"]).optional(),
  qwenMaleVoice: z.string().max(120).optional(),
  qwenFemaleVoice: z.string().max(120).optional(),
  fishApiKey: z.string().max(300).optional(),
  fishTtsModel: z.enum(["s3-pro-free", "s3-pro", "drama-3"]).optional(),
  fishMaleVoiceId: z.string().max(160).optional(),
  fishFemaleVoiceId: z.string().max(160).optional(),
  speechRate: z.string().max(16).optional(),
  edgeVoiceTier: z.enum(["natural_distinct", "multilingual_hd", "dach_regional"]).optional(),
  elevenlabsApiKey: z.string().max(300).optional(),
  elevenlabsTtsModel: z
    .enum(["eleven_v4", "eleven_v4_turbo", "eleven_multilingual_v2"])
    .optional(),
  openaiApiKey: z.string().max(300).optional(),
  customTtsUrl: z.string().max(500).optional(),
  customTtsModel: z.string().max(120).optional(),
  customTtsVoice: z.string().max(120).optional(),
  customTtsVoiceFemale: z.string().max(120).optional(),
  simliApiKey: z.string().max(300).optional(),
  simliFaceId: z.string().max(120).optional(),
  anamApiKey: z.string().max(300).optional(),
  anamAvatarId: z.string().max(120).optional(),
  liveavatarApiKey: z.string().max(300).optional(),
  liveavatarAvatarId: z.string().max(120).optional(),
  liveavatarSandbox: z.boolean().optional(),
  avatarEngine: z.enum(["gsplat", "simli", "anam", "liveavatar", "portrait", "talkinghead3d"]).optional(),
  avatarPersona: z.enum(["anna", "lukas", "sara", "mateo"]).optional(),
});

const AskMentorSchema = z.object({
  question: z.string().max(4000).default(""),
  conversationId: z.string().max(120).optional(),
  context: z.string().max(3000).optional(),
  model: z.string().max(80).optional(),
  webEnabled: z.boolean().optional(),
  lang: z.enum(["tr", "en"]).optional(),
  appSnapshot: z.record(z.string(), z.unknown()).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(6000),
      }),
    )
    .max(24)
    .optional(),
  geminiContents: z.array(z.record(z.string(), z.unknown())).max(32).optional(),
  toolResults: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        ok: z.boolean(),
        summary: z.string(),
        data: z.unknown().optional(),
        error: z.string().optional(),
      }),
    )
    .max(20)
    .optional(),
  attachments: z
    .array(
      z.object({
        id: z.string().optional(),
        name: z.string().optional(),
        filename: z.string(),
        mimeType: z.string().optional(),
        size: z.number().optional(),
        isImage: z.boolean().optional(),
        url: z.string().optional(),
      }),
    )
    .max(6)
    .optional(),
});

const AnswerSchema = z.object({
  questionId: z.string().min(1),
  userAnswer: z.string(),
  timeSpentMs: z.number().min(0).optional(),
});

const AttemptSchema = AnswerSchema.extend({
  mode: z.string().min(1).default("drill"),
  sessionId: z.string().optional(),
});

const CreateExamSessionSchema = z.object({
  examId: z.string().min(1),
  mode: z.enum(["full_mock", "written_mock", "subtest_practice"]).default("full_mock"),
  subtests: z.array(z.string()).optional(),
});

const PatchExamSessionSchema = z.object({
  answers: z.record(z.string(), z.string()).optional(),
  audioPlayCounts: z.record(z.string(), z.number()).optional(),
  flaggedQuestionIds: z.array(z.string()).optional(),
  remainingSeconds: z.number().min(0).optional(),
  elapsedSeconds: z.number().min(0).optional(),
  writingText: z.string().optional(),
});

const SubmitExamSessionSchema = z.object({
  answers: z.record(z.string(), z.string()).default({}),
  writingText: z.string().optional(),
  speakingScore: z.number().min(0).max(75).nullable().optional(),
  elapsedSeconds: z.number().min(0).optional(),
});

const GenerateFollowupSchema = z.object({
  focusTags: z.array(z.string()).optional(),
  count: z.number().int().min(4).max(10).optional(),
  subtest: z.enum(OBJECTIVE_SUBTESTS as [ObjectiveSubtestId, ...ObjectiveSubtestId[]]).optional(),
  topic: z.string().min(2).max(200).optional(),
});

const GeneratePracticeSchema = z.object({
  topic: z.string().min(2).max(200),
  subtest: z.enum(OBJECTIVE_SUBTESTS as [ObjectiveSubtestId, ...ObjectiveSubtestId[]]),
  grammarTags: z.array(z.string()).optional(),
});

const AudioSpeakSchema = z.object({
  text: z.string().min(1).max(2000),
  voice: z
    .enum([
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
    ])
    .optional(),
  rate: z.string().max(16).optional(),
});

const ExplainMistakeSchema = z.object({
  questionId: z.string().min(1),
  userAnswer: z.string().default(""),
});

const GradeWritingSchema = z.object({
  promptId: z.string().min(1),
  text: z.string().min(5),
  durationSeconds: z.number().min(0).optional(),
});

const CreateSpeakingSessionSchema = z.object({
  scenarioId: z.string().min(1),
  mode: z.enum(["full", "part1", "part2", "part3"]).default("full"),
  selectedCard: z.enum(["A", "B"]).default("A"),
});

const SpeakingTurnSchema = z.object({
  sessionId: z.string().min(1),
  part: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  candidateText: z.string().min(1),
});

const SpeakingEvaluateSchema = z.object({
  sessionId: z.string().min(1),
});

const SimliTokenSchema = z.object({
  faceId: z.string().max(120).optional(),
  personaId: z.enum(["anna", "lukas", "sara", "mateo"]).optional(),
});

const LiveSpeakingSessionSchema = z.object({
  sessionId: z.string().min(1),
  part: z.union([z.literal(1), z.literal(2), z.literal(3)]).default(1),
  personaId: z.enum(["anna", "lukas", "sara", "mateo"]).default("anna"),
});

const SyncSpeakingTranscriptSchema = z.object({
  turns: z
    .array(
      z.object({
        id: z.string().min(1).max(80).optional(),
        part: z.union([z.literal(1), z.literal(2), z.literal(3)]),
        speaker: z.enum(["examiner", "partner", "candidate"]),
        text: z.string().min(1).max(4000),
        voice: z.string().max(80).optional(),
        timestamp: z.string().max(64).optional(),
      }),
    )
    .max(200),
  currentPart: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
});

const GeminiStructuredSchema = z.object({
  prompt: z.string().min(1).max(24000),
  schema: z.record(z.string(), z.unknown()),
  model: z.string().max(100).optional(),
});

const WordLookupRequestSchema = z.object({
  word: z.string().min(1).max(160),
  context: z.string().max(500).optional(),
});

// ---------------------------------------------------------------------------
// App Factory
// ---------------------------------------------------------------------------

export function createApp(options?: { dbPath?: string }): {
  app: express.Express;
  db: ReturnType<typeof openDatabase>;
} {
  const db = openDatabase(options?.dbPath);
  const app = express();

  const allowedOrigins = process.env.ALLOWED_ORIGIN
    ? process.env.ALLOWED_ORIGIN.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : null;

  const defaultLocalOrigins = new Set<string>([
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:3847",
    "http://127.0.0.1:3847",
    "http://localhost:3857",
    "http://127.0.0.1:3857",
    "https://localhost",
    "capacitor://localhost",
  ]);

  const isOriginAllowed = (origin: string | undefined, hostHeader: string | undefined): boolean => {
    if (!origin) return true;
    if (allowedOrigins && allowedOrigins.length > 0) {
      return allowedOrigins.includes(origin);
    }
    if (defaultLocalOrigins.has(origin)) return true;
    if (hostHeader) {
      try {
        const parsed = new URL(origin);
        if (parsed.host.toLowerCase() === hostHeader.toLowerCase()) {
          return true;
        }
      } catch {
        return false;
      }
    }
    return false;
  };

  app.use((req, res, next) => {
    if (!req.path.startsWith("/api/")) {
      next();
      return;
    }
    const origin = typeof req.headers.origin === "string" ? req.headers.origin : undefined;
    if (origin && !isOriginAllowed(origin, req.headers.host)) {
      res.status(403).json({ error: "Cross-origin request denied." });
      return;
    }
    if (origin) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, PUT, DELETE, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Content-Type, Range, X-Deck-Vault-Token");
    }
    if (req.method === "OPTIONS") {
      res.status(204).end();
      return;
    }
    next();
  });
function isCompressibleContentType(headerVal: unknown): boolean {
  if (typeof headerVal !== "string") return false;
  const ct = headerVal.toLowerCase();
  if (
    ct.includes("text/event-stream") ||
    ct.startsWith("audio/") ||
    ct.startsWith("video/") ||
    ct.startsWith("image/webp") ||
    ct.startsWith("image/jpeg") ||
    ct.startsWith("image/png")
  ) {
    return false;
  }
  return (
    ct.includes("application/json") ||
    ct.includes("text/") ||
    ct.includes("javascript") ||
    ct.includes("image/svg+xml") ||
    ct.includes("application/xml")
  );
}

function createCompressionMiddleware(): express.RequestHandler {
  return (req, res, next) => {
    if (req.method === "HEAD") {
      next();
      return;
    }
    const accept = req.headers["accept-encoding"];
    const acceptStr = typeof accept === "string" ? accept.toLowerCase() : "";
    const encoding: "gzip" | "deflate" | null = acceptStr.includes("gzip")
      ? "gzip"
      : acceptStr.includes("deflate")
        ? "deflate"
        : null;

    if (!encoding) {
      next();
      return;
    }

    res.vary("Accept-Encoding");
    const origWrite = res.write.bind(res);
    const origEnd = res.end.bind(res);
    let compressor: zlib.Gzip | zlib.Deflate | null = null;
    let decided = false;
    let closed = false;
    let compressorEnded = false;
    let socketBackpressured = false;
    let compNeedDrain = false;
    let emittingCompDrain = false;

    const cleanup = () => {
      if (closed) return;
      closed = true;
      res.off("drain", onResDrain);
      res.off("close", onResClose);
      res.off("finish", onResFinish);
      if (compressor) {
        const c = compressor;
        compressor = null;
        c.removeAllListeners();
        if (!c.destroyed) {
          c.destroy();
        }
      }
    };

    const emitForwardedDrain = () => {
      compNeedDrain = false;
      emittingCompDrain = true;
      try {
        res.emit("drain");
      } finally {
        emittingCompDrain = false;
      }
    };

    const onResDrain = () => {
      if (emittingCompDrain || closed) return;
      socketBackpressured = false;
      if (compressor) {
        compressor.resume();
        if (compNeedDrain && !compressor.writableNeedDrain) {
          emitForwardedDrain();
        }
      }
    };

    const onResClose = () => {
      if (!res.writableFinished) {
        cleanup();
      }
    };

    const onResFinish = () => {
      cleanup();
    };

    res.on("drain", onResDrain);
    res.once("close", onResClose);
    res.once("finish", onResFinish);

    const canCompress = (): boolean => {
      if (res.headersSent) return false;
      if (res.statusCode === 204 || res.statusCode === 206 || res.statusCode === 304) return false;
      if (res.getHeader("content-encoding") || res.getHeader("content-range")) return false;
      if (req.path.startsWith("/api/audio/") && !req.path.endsWith("/meta")) return false;
      return isCompressibleContentType(res.getHeader("content-type"));
    };

    const initStreamCompressor = () => {
      const c =
        encoding === "gzip"
          ? zlib.createGzip({ level: 6 })
          : zlib.createDeflate({ level: 6 });
      compressor = c;
      res.removeHeader("content-length");
      res.removeHeader("accept-ranges");
      res.setHeader("Content-Encoding", encoding);
      c.on("data", (chunk: Buffer) => {
        if (closed || res.writableEnded) return;
        if (!origWrite(chunk)) {
          socketBackpressured = true;
          c.pause();
        }
      });
      c.on("drain", () => {
        if (closed || !compNeedDrain || socketBackpressured) return;
        emitForwardedDrain();
      });
      c.on("end", () => {
        if (!closed && !res.writableEnded) {
          origEnd();
        }
        cleanup();
      });
      c.on("error", () => {
        const canFinish = !res.writableEnded;
        cleanup();
        if (canFinish) {
          if (!res.headersSent) {
            res.removeHeader("content-encoding");
          }
          origEnd();
        }
      });
    };

    res.write = ((chunk: unknown, encOrCb?: unknown, maybeCb?: unknown): boolean => {
      if (!decided) {
        decided = true;
        if (canCompress()) {
          initStreamCompressor();
        }
      }
      if (compressor) {
        const cb =
          typeof encOrCb === "function"
            ? encOrCb
            : typeof maybeCb === "function"
              ? maybeCb
              : undefined;
        const enc: BufferEncoding =
          typeof encOrCb === "string" ? (encOrCb as BufferEncoding) : "utf8";
        const ok =
          typeof chunk === "string"
            ? compressor.write(chunk, enc, cb as ((err?: Error | null) => void) | undefined)
            : compressor.write(
                chunk as Uint8Array,
                cb as ((err?: Error | null) => void) | undefined,
              );
        if (!ok) {
          compNeedDrain = true;
          return false;
        }
        return !socketBackpressured;
      }
      return origWrite(
        chunk as Parameters<typeof origWrite>[0],
        encOrCb as Parameters<typeof origWrite>[1],
        maybeCb as Parameters<typeof origWrite>[2],
      );
    }) as typeof res.write;

    res.end = ((chunk?: unknown, encOrCb?: unknown, maybeCb?: unknown): Response => {
      if (compressor) {
        if (compressorEnded) return res;
        compressorEnded = true;
        const cb =
          typeof encOrCb === "function"
            ? encOrCb
            : typeof maybeCb === "function"
              ? maybeCb
              : undefined;
        const enc: BufferEncoding =
          typeof encOrCb === "string" ? (encOrCb as BufferEncoding) : "utf8";
        if (chunk !== undefined && chunk !== null && typeof chunk !== "function") {
          if (typeof chunk === "string") {
            compressor.end(chunk, enc, cb as (() => void) | undefined);
          } else {
            compressor.end(chunk as Uint8Array, cb as (() => void) | undefined);
          }
        } else {
          compressor.end(cb as (() => void) | undefined);
        }
        return res;
      }

      if (!decided) {
        decided = true;
        if (chunk !== undefined && chunk !== null && typeof chunk !== "function" && canCompress()) {
          const buf = Buffer.isBuffer(chunk)
            ? chunk
            : typeof chunk === "string"
              ? Buffer.from(chunk, typeof encOrCb === "string" ? (encOrCb as BufferEncoding) : "utf8")
              : chunk instanceof Uint8Array
                ? Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength)
                : null;
          if (buf && buf.length >= 1024) {
            const compressed =
              encoding === "gzip"
                ? zlib.gzipSync(buf, { level: 6 })
                : zlib.deflateSync(buf, { level: 6 });
            res.removeHeader("accept-ranges");
            res.setHeader("Content-Encoding", encoding);
            res.setHeader("Content-Length", compressed.length);
            const cb =
              typeof encOrCb === "function"
                ? encOrCb
                : typeof maybeCb === "function"
                  ? maybeCb
                  : undefined;
            return origEnd(compressed, cb as (() => void) | undefined);
          }
        }
      }

      return origEnd(
        chunk as Parameters<typeof origEnd>[0],
        encOrCb as Parameters<typeof origEnd>[1],
        maybeCb as Parameters<typeof origEnd>[2],
      );
    }) as typeof res.end;

    next();
  };
}

  app.use(createCompressionMiddleware());
  const defaultJson = express.json({ limit: "5mb" });
  const uploadJson = express.json({ limit: "24mb" });
  app.use((req, res, next) => {
    if (req.path === "/api/ai/upload" || req.path === "/api/ai/ask-mentor") {
      uploadJson(req, res, next);
      return;
    }
    defaultJson(req, res, next);
  });

  const structuredRateLimit = new Map<string, { count: number; resetAt: number }>();
  const STRUCTURED_RATE_LIMIT_MAX = 30;
  const STRUCTURED_RATE_LIMIT_WINDOW_MS = 60_000;

  const wordLookupRateLimit = new Map<string, { count: number; resetAt: number }>();
  const WORD_LOOKUP_RATE_LIMIT_MAX = 90;
  const wordLookupCache = new Map<string, WordLookupResult>();
  const WORD_LOOKUP_CACHE_MAX = 400;

  function checkWordLookupRateLimit(ip: string): boolean {
    const now = Date.now();
    if (wordLookupRateLimit.size > 1000) {
      for (const [key, entry] of wordLookupRateLimit) {
        if (entry.resetAt <= now) wordLookupRateLimit.delete(key);
      }
    }
    const existing = wordLookupRateLimit.get(ip);
    if (!existing || existing.resetAt <= now) {
      wordLookupRateLimit.set(ip, { count: 1, resetAt: now + STRUCTURED_RATE_LIMIT_WINDOW_MS });
      return true;
    }
    if (existing.count >= WORD_LOOKUP_RATE_LIMIT_MAX) return false;
    existing.count += 1;
    return true;
  }

  function rememberWordLookup(key: string, value: WordLookupResult): void {
    if (wordLookupCache.has(key)) wordLookupCache.delete(key);
    wordLookupCache.set(key, value);
    if (wordLookupCache.size > WORD_LOOKUP_CACHE_MAX) {
      const oldestKey = wordLookupCache.keys().next().value;
      if (oldestKey !== undefined) wordLookupCache.delete(oldestKey);
    }
  }

  function checkStructuredRateLimit(ip: string): boolean {
    const now = Date.now();
    if (structuredRateLimit.size > 1000) {
      for (const [key, entry] of structuredRateLimit) {
        if (entry.resetAt <= now) structuredRateLimit.delete(key);
      }
    }
    const existing = structuredRateLimit.get(ip);
    if (!existing || existing.resetAt <= now) {
      structuredRateLimit.set(ip, { count: 1, resetAt: now + STRUCTURED_RATE_LIMIT_WINDOW_MS });
      return true;
    }
    if (existing.count >= STRUCTURED_RATE_LIMIT_MAX) {
      return false;
    }
    existing.count += 1;
    return true;
  }

  // -------------------------------------------------------------------------
  // Health & AI Status
  // -------------------------------------------------------------------------

  app.get("/api/health", (_req, res) => {
    res.json({
      ok: true,
      bankStats: {
        exams: MOCK_EXAMS.length,
        questions: ALL_QUESTIONS.length,
        drills: ALL_DRILLS.length,
        writing: ALL_WRITING_PROMPTS.length,
        speaking: ALL_SPEAKING_SCENARIOS.length,
        audioClips: ALL_AUDIO_CLIPS.length,
      },
    });
  });

  app.get("/api/ai/status", async (_req, res, next) => {
    try {
      const settings = getAppSettings(db);
      const profile = getUserProfile(db);
      const selectedModel = settings.agyModel || DEFAULT_AGY_MODEL;
      const hasGeminiKey = Boolean(settings.geminiApiKey || process.env.GEMINI_API_KEY?.trim());
      const hasMistralKey = Boolean(settings.mistralApiKey || process.env.MISTRAL_API_KEY?.trim());
      const hasQwenKey = Boolean(
        settings.qwenApiKey ||
          process.env.DASHSCOPE_API_KEY?.trim() ||
          process.env.QWEN_API_KEY?.trim(),
      );
      const hasFishKey = Boolean(settings.fishApiKey || process.env.FISH_API_KEY?.trim());
      const hasElevenlabsKey = Boolean(
        settings.elevenlabsApiKey || process.env.ELEVENLABS_API_KEY?.trim(),
      );
      const hasOpenaiKey = Boolean(settings.openaiApiKey || process.env.OPENAI_API_KEY?.trim());
      const hasCustomTtsUrl = Boolean(
        settings.customTtsUrl.trim() || process.env.CUSTOM_TTS_URL?.trim(),
      );
      const hasSimliKey = Boolean(
        settings.simliApiKey.trim() || process.env.SIMLI_API_KEY?.trim(),
      );
      const hasAnamKey = Boolean(
        settings.anamApiKey.trim() || process.env.ANAM_API_KEY?.trim(),
      );
      const hasLiveavatarKey = Boolean(
        settings.liveavatarApiKey.trim() || process.env.LIVEAVATAR_API_KEY?.trim(),
      );
      const activeTtsProvider = resolveEffectiveProvider(
        resolveTtsOptionsFromSettings(settings, profile.ttsProvider),
      );
      const health = await checkAgyHealth(false, {
        model: selectedModel,
        hasGeminiKey,
        hasMistralKey,
        hasQwenKey,
        hasFishKey,
        hasElevenlabsKey,
        hasOpenaiKey,
        hasCustomTtsUrl,
      });
      res.json({
        ...health,
        model: health.model ?? selectedModel,
        selectedModel: health.selectedModel ?? selectedModel,
        edgeTtsAvailable: true,
        geminiTtsAvailable: hasGeminiKey,
        mistralTtsAvailable: hasMistralKey,
        qwenTtsAvailable: hasQwenKey,
        fishTtsAvailable: hasFishKey,
        elevenlabsTtsAvailable: hasElevenlabsKey,
        openaiTtsAvailable: hasOpenaiKey,
        customTtsAvailable: hasCustomTtsUrl,
        activeTtsProvider,
        simliAvailable: hasSimliKey,
        anamAvailable: hasAnamKey,
        liveavatarAvailable: hasLiveavatarKey,
        geminiLiveAvailable: hasGeminiKey,
        avatarEngine: settings.avatarEngine,
        avatarPersona: settings.avatarPersona,
        models: health.models ?? AGY_MODELS,
      });
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // Live 8-App Cloud-Synced Gemini API Quota & Credits
  // -------------------------------------------------------------------------

  const extractVaultTokenHeader = (req: Request): string => {
    const raw = req.headers["x-deck-vault-token"];
    if (typeof raw === "string") return raw.trim();
    if (Array.isArray(raw) && typeof raw[0] === "string") return raw[0].trim();
    return "";
  };

  const QuotaConfigSchema = z
    .object({
      tier: z.string().max(32).optional(),
      tierSetting: z.string().max(32).optional(),
      creditPlan: z.string().max(40).optional(),
      creditBudgetUsd: z.union([z.number(), z.string()]).optional(),
      manualSpentOffsetUsd: z.union([z.number(), z.string()]).optional(),
      observedRemainingUsd: z.union([z.number(), z.string(), z.null()]).optional(),
      rpmLimit: z.union([z.number(), z.string()]).optional(),
      tpmLimit: z.union([z.number(), z.string()]).optional(),
      rpdLimit: z.union([z.number(), z.string()]).optional(),
      groundingRpdLimit: z.union([z.number(), z.string()]).optional(),
      customLimits: z
        .object({
          rpm: z.number().positive().optional(),
          tpm: z.number().positive().optional(),
          rpd: z.number().positive().optional(),
          groundingRpd: z.number().positive().optional(),
        })
        .partial()
        .optional(),
      limits: z
        .object({
          rpm: z.number().positive().optional(),
          tpm: z.number().positive().optional(),
          rpd: z.number().positive().optional(),
          groundingRpd: z.number().positive().optional(),
        })
        .partial()
        .optional(),
    })
    .passthrough();

  const QuotaResetSchema = z
    .object({
      includeConfig: z.boolean().optional(),
      includeManualOffset: z.boolean().optional(),
    })
    .optional();

  app.get("/api/quota", async (req, res, next) => {
    try {
      const vaultToken = extractVaultTokenHeader(req);
      const refreshRaw = queryStr(req.query.refresh);
      const refresh = refreshRaw === "1" || refreshRaw === "true";
      const snapshot = await getQuotaSnapshotLive({ vaultToken, refresh });
      res.json(snapshot);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/quota/config", async (req, res, next) => {
    try {
      const vaultToken = extractVaultTokenHeader(req);
      const patch = QuotaConfigSchema.parse(req.body ?? {}) as QuotaConfigPatch;
      const snapshot = await updateQuotaConfigLive(patch, { vaultToken });
      res.json(snapshot);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/quota/reset", async (req, res, next) => {
    try {
      const vaultToken = extractVaultTokenHeader(req);
      const body = QuotaResetSchema.parse(req.body ?? {}) ?? {};
      const snapshot = await resetQuotaUsageLive(body, { vaultToken });
      res.json(snapshot);
    } catch (err) {
      next(err);
    }
  });

  const initSse = (res: Response) => {
    res.socket?.setNoDelay?.(true);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();
    const ac = new AbortController();
    const emit = (evt: string, payload: unknown) => {
      if (res.writableEnded || res.destroyed) return;
      try {
        res.write(`event: ${evt}\ndata: ${JSON.stringify(payload)}\n\n`);
      } catch {
        /* ignore */
      }
    };
    res.on("close", () => {
      if (!res.writableEnded) ac.abort();
    });
    return { emit, signal: ac.signal };
  };

  app.post("/api/ai/test-stream", async (_req, res) => {
    const { emit, signal } = initSse(res);
    const settings = getAppSettings(db);
    const started = Date.now();
    try {
      emit("status", { phase: "Testing local agy…" });
      const { data, durationMs, firstTokenMs } = await runAgyStructured<{ ok: boolean; replyDe: string }>({
        prompt:
          'Reply with JSON confirming you are ready to tutor telc Deutsch B1. Set ok=true and replyDe="Bereit für telc Deutsch B1."',
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["ok", "replyDe"],
          properties: {
            ok: { type: "boolean" },
            replyDe: { type: "string" },
          },
        },
        model: settings.agyModel,
        timeoutMs: 30_000,
        signal,
        previewFields: ["replyDe"],
        onEvent: ({ event, ...rest }) => emit(event, rest),
      });
      emit("done", {
        ok: Boolean(data.ok),
        message: data.replyDe || "Bereit für telc Deutsch B1.",
        latencyMs: durationMs || Date.now() - started,
        firstTokenMs,
        model: settings.agyModel,
      });
    } catch (err) {
      emit("error", {
        ok: false,
        message: err instanceof Error ? err.message : "Failed to reach local agy CLI.",
        latencyMs: Date.now() - started,
        model: settings.agyModel,
      });
    }
    res.end();
  });

  app.post("/api/ai/test", async (_req, res) => {
    const settings = getAppSettings(db);
    const started = Date.now();
    try {
      const { data, durationMs } = await runAgyStructured<{ ok: boolean; replyDe: string }>({
        prompt:
          'Reply with JSON confirming you are ready to tutor telc Deutsch B1. Set ok=true and replyDe="Bereit für telc Deutsch B1."',
        schema: {
          type: "object",
          additionalProperties: false,
          required: ["ok", "replyDe"],
          properties: {
            ok: { type: "boolean" },
            replyDe: { type: "string" },
          },
        },
        model: settings.agyModel,
        timeoutMs: 30_000,
      });
      res.json({
        ok: Boolean(data.ok),
        message: data.replyDe || "Bereit für telc Deutsch B1.",
        latencyMs: durationMs || Date.now() - started,
        model: settings.agyModel,
      });
    } catch (err) {
      res.status(200).json({
        ok: false,
        message: err instanceof Error ? err.message : "Failed to reach local agy CLI.",
        latencyMs: Date.now() - started,
        model: settings.agyModel,
      });
    }
  });

  app.post("/api/gemini/structured", async (req, res, next) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      if (!checkStructuredRateLimit(ip)) {
        res.status(429).json({ error: "Rate limit exceeded. Maximum 30 requests per minute." });
        return;
      }

      const body = GeminiStructuredSchema.parse(req.body);
      const settings = getAppSettings(db);
      const requestedModel = body.model?.trim() || settings.agyModel || DEFAULT_AGY_MODEL;
      const usedModel =
        process.env.AI_PROVIDER === "gemini" && process.env.GEMINI_API_KEY?.trim()
          ? resolveCloudGeminiModel(requestedModel)
          : requestedModel;

      const { data, durationMs } = await runAgyStructured({
        prompt: body.prompt,
        schema: body.schema,
        model: requestedModel,
        timeoutMs: 120_000,
      });

      res.json({
        data,
        model: usedModel,
        durationMs,
      });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/ai/lookup-word", async (req, res, next) => {
    try {
      const ip = req.ip || req.socket.remoteAddress || "unknown";
      if (!checkWordLookupRateLimit(ip)) {
        res.status(429).json({ error: "Rate limit exceeded. Try again in a moment." });
        return;
      }

      const body = WordLookupRequestSchema.parse(req.body);
      const cleanWord = sanitizeLookupText(body.word);
      if (!isValidLookupText(cleanWord)) {
        res.status(400).json({ error: "Highlight a valid word or short phrase (1–12 words)." });
        return;
      }

      const context = body.context?.trim();
      const cacheKey = buildWordLookupCacheKey(cleanWord, context);
      const cached = wordLookupCache.get(cacheKey);
      if (cached) {
        wordLookupCache.delete(cacheKey);
        wordLookupCache.set(cacheKey, cached);
        res.json({ ...cached, source: "cache" as const });
        return;
      }

      const prompt = buildWordLookupPrompt(cleanWord, context);
      const preferredModel = hasGeminiApiKey()
        ? "gemini-api:gemini-3.5-flash-lite"
        : DEFAULT_AGY_MODEL;
      const ac = new AbortController();
      res.on("close", () => {
        if (!res.writableEnded) ac.abort();
      });

      const { data } = await runAgyStructured<Record<string, unknown>>({
        prompt,
        schema: WORD_LOOKUP_SCHEMA,
        model: preferredModel,
        disableThinking: true,
        webEnabled: false,
        timeoutMs: 8_000,
        signal: ac.signal,
      });

      const result = normalizeWordLookupResult(cleanWord, data, "ai");
      rememberWordLookup(cacheKey, result);
      res.json(result);
    } catch (err) {
      if (res.writableEnded || res.destroyed) return;
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // Content Bank
  // -------------------------------------------------------------------------

  let summaryAudioMetaVersion = -1;
  let summaryAudioMetaCache = new Map<string, { cached: boolean; durationSeconds?: number }>();

  function getSummaryAudioMetaMap(): Map<string, { cached: boolean; durationSeconds?: number }> {
    const version = getAudioCacheVersion();
    if (summaryAudioMetaVersion !== version) {
      const next = new Map<string, { cached: boolean; durationSeconds?: number }>();
      for (const clip of ALL_AUDIO_CLIPS) {
        const cachedMeta = readCachedAudioMeta(clip.id);
        next.set(clip.id, {
          cached: Boolean(cachedMeta),
          durationSeconds: cachedMeta?.durationSeconds,
        });
      }
      summaryAudioMetaCache = next;
      summaryAudioMetaVersion = version;
    }
    return summaryAudioMetaCache;
  }

  app.get("/api/content/weak-spot-drill", (req, res) => {
    const today = todayIsoDate();
    const mistakes = listMistakes(db);
    const allAttempts = listAttemptsForReadiness(db);
    const coverage = computeTopicCoverageReport({
      allQuestions: ALL_QUESTIONS,
      attempts: allAttempts,
      mistakes,
    });
    const rawTags = queryStr(req.query.tags);
    const focusTags = rawTags
      ? sanitizeGrammarTags(rawTags.split(",").map((s) => s.trim()).filter(Boolean))
      : coverage.weakSpotPlan.focusTags;
    const rawTopic = queryStr(req.query.topicId) as TelcB1TopicId | undefined;
    const rawSubtest = queryStr(req.query.subtest) as ObjectiveSubtestId | undefined;
    const subtest =
      rawSubtest && (OBJECTIVE_SUBTESTS as readonly string[]).includes(rawSubtest)
        ? rawSubtest
        : undefined;
    const rawCount = Number(req.query.count ?? 6);
    const count = Number.isFinite(rawCount) ? Math.max(4, Math.min(12, Math.round(rawCount))) : 6;
    const seenIds = getSeenQuestionIds(db);

    const picked = pickTargetedBankQuestions({
      allQuestions: ALL_QUESTIONS,
      focusTags,
      topicId: rawTopic ?? (rawTags ? undefined : coverage.weakSpotPlan.topicId),
      subtest,
      seenQuestionIds: seenIds,
      count,
    });
    const items = picked
      .map((q) => resolveQuestion(db, q.id))
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .map((r) => ({ question: r.question, passage: r.passage, audioClip: r.audioClip }));

    res.json({
      date: today,
      titleDe: rawTopic ? coverage.topics.find((t) => t.id === rawTopic)?.labelDe ?? coverage.weakSpotPlan.topicDe : coverage.weakSpotPlan.topicDe,
      titleEn: rawTopic ? coverage.topics.find((t) => t.id === rawTopic)?.labelEn ?? coverage.weakSpotPlan.topicEn : coverage.weakSpotPlan.topicEn,
      subtest: subtest ?? coverage.weakSpotPlan.subtest,
      focusTags,
      items,
    });
  });

  app.get("/api/content/summary", (_req, res) => {
    const sessions = listExamSessions(db);
    const exams = MOCK_EXAMS.map((exam) => {
      const examSessions = sessions.filter((s) => s.examId === exam.id);
      const completed = examSessions.filter((s) => s.status === "completed" && s.telcResult);
      const inProgress = examSessions.find((s) => s.status === "in_progress");

      let bestScore: number | null = null;
      let bestPraedikat: Praedikat | null = null;
      for (const s of completed) {
        const total = s.telcResult?.grandTotal ?? 0;
        if (bestScore === null || total > bestScore) {
          bestScore = total;
          bestPraedikat = s.telcResult?.praedikat ?? null;
        }
      }

      return {
        id: exam.id,
        order: exam.order,
        titleDe: exam.titleDe,
        realmName: exam.realmName,
        subtitleEn: exam.subtitleEn,
        bestScore,
        bestPraedikat,
        attempts: completed.length,
        inProgressSessionId: inProgress?.id ?? null,
      };
    });

    const drills = ALL_DRILLS.map((d) => {
      const items = getBlockItems(d.block);
      const tagSet = new Set<GrammarTag>();
      for (const q of items) {
        for (const t of q.grammarTags) tagSet.add(t);
      }
      return {
        id: d.id,
        title: d.title,
        subtest: d.subtest,
        realmId: d.realmId,
        itemCount: items.length,
        grammarTags: Array.from(tagSet),
      };
    });

    const audioMetaMap = getSummaryAudioMetaMap();
    const audioClips = ALL_AUDIO_CLIPS.map((clip) => {
      const cachedInfo = audioMetaMap.get(clip.id);
      return {
        id: clip.id,
        title: clip.title,
        contextLabel: clip.contextLabel,
        region: clip.region,
        playLimitExam: clip.playLimitExam,
        prepSeconds: clip.prepSeconds,
        cached: Boolean(cachedInfo?.cached),
        durationSeconds: cachedInfo?.durationSeconds,
        segments: [],
        segmentCount: clip.segments.length,
      };
    });

    res.json({
      exams,
      drills,
      writingPrompts: ALL_WRITING_PROMPTS,
      speakingScenarios: ALL_SPEAKING_SCENARIOS,
      audioClips,
    });
  });

  app.get("/api/content/exams/:id", (req, res) => {
    const exam = MOCK_EXAM_BY_ID.get(paramStr(req.params.id));
    if (!exam) {
      res.status(404).json({ error: "Mock exam not found." });
      return;
    }
    res.json(exam);
  });

  app.get("/api/content/drills/:id", (req, res) => {
    const drill = DRILL_BY_ID.get(paramStr(req.params.id));
    if (!drill) {
      res.status(404).json({ error: "Drill set not found." });
      return;
    }
    res.json(drill);
  });

  app.get("/api/content/questions/:id", (req, res) => {
    const ctx = resolveQuestion(db, paramStr(req.params.id));
    if (!ctx) {
      res.status(404).json({ error: "Question not found." });
      return;
    }
    res.json(ctx);
  });

  app.get("/api/content/realms/:id", (req, res) => {
    const realmId = Number.parseInt(paramStr(req.params.id), 10);
    const realm = REALMS.find((r) => r.id === realmId);
    if (!realm) {
      res.status(404).json({ error: "Realm not found." });
      return;
    }
    const drills = ALL_DRILLS.filter((d) => d.realmId === realmId);
    const writingPrompts = ALL_WRITING_PROMPTS.filter((w) => w.realmId === realmId);
    const speakingScenarios = ALL_SPEAKING_SCENARIOS.filter((s) => s.realmId === realmId);
    const realmQuestions = ALL_QUESTIONS.filter((q) => q.realmId === realmId);
    const masteredIds = getMasteredQuestionIds(db);
    const masteredCount = realmQuestions.filter((q) => masteredIds.has(q.id)).length;

    res.json({
      realm,
      drills,
      writingPrompts,
      speakingScenarios,
      questionCount: realmQuestions.length,
      masteredCount,
    });
  });

  // -------------------------------------------------------------------------
  // Dashboard, Profile & Settings
  // -------------------------------------------------------------------------

  app.get("/api/dashboard", (_req, res) => {
    const today = todayIsoDate();
    const streakDays = computeStreakAndSyncProfile(db, today);
    const profile = getUserProfile(db);
    const settings = getAppSettings(db);
    const todayActivity = getDailyActivity(db, today);
    const recentActivity = listRecentActivity(db, 84, today);
    const mistakes = listMistakes(db);
    const activeMistakeCount = mistakes.filter((m) => m.status !== "mastered").length;
    const dueReviewCount = mistakes.filter(
      (m) => m.status !== "mastered" && m.nextReviewDate <= today,
    ).length;

    const sessions = listExamSessions(db);
    const completedMockExams = sessions.filter(
      (s) => s.status === "completed" && (s.mode === "full_mock" || s.mode === "written_mock"),
    ).length;
    const latestWithResult = sessions.find((s) => s.status === "completed" && s.telcResult);

    const questState = getOrCreateDailyQuestState(db, today);
    const daysUntilExam = profile.examDate ? Math.max(0, diffDaysIso(today, profile.examDate)) : null;

    const attemptsForReadiness = listAttemptsForReadiness(db);
    const readiness = computeReadinessReport({
      attempts: attemptsForReadiness,
      mistakes,
      examSessions: sessions,
      writingSubmissions: listWritingSubmissions(db),
      speakingSessions: listSpeakingSessions(db),
      recentActivity,
      bankTotalsBySubtest: BANK_TOTALS_BY_SUBTEST,
      totalMockExams: MOCK_EXAMS.length,
      examDate: profile.examDate,
      dailyGoalMinutes: profile.dailyGoalMinutes,
      today,
    });
    const topicCoverage = computeTopicCoverageReport({
      allQuestions: ALL_QUESTIONS,
      attempts: attemptsForReadiness,
      mistakes,
    });

    const formatPublicSettings = (s: ReturnType<typeof getAppSettings>) => ({
      agyModel: s.agyModel,
      edgeVoiceTier: s.edgeVoiceTier as EdgeVoiceTier,
      geminiTtsModel: s.geminiTtsModel,
      mistralTtsModel: s.mistralTtsModel,
      mistralRegion: s.mistralRegion,
      mistralMaleVoiceId: s.mistralMaleVoiceId,
      mistralFemaleVoiceId: s.mistralFemaleVoiceId,
      qwenTtsModel: s.qwenTtsModel,
      qwenRegion: s.qwenRegion,
      qwenMaleVoice: s.qwenMaleVoice,
      qwenFemaleVoice: s.qwenFemaleVoice,
      fishTtsModel: s.fishTtsModel,
      fishMaleVoiceId: s.fishMaleVoiceId,
      fishFemaleVoiceId: s.fishFemaleVoiceId,
      elevenlabsTtsModel: s.elevenlabsTtsModel,
      hasGeminiKey: Boolean(s.geminiApiKey || process.env.GEMINI_API_KEY?.trim()),
      hasMistralKey: Boolean(s.mistralApiKey || process.env.MISTRAL_API_KEY?.trim()),
      hasQwenKey: Boolean(
        s.qwenApiKey || process.env.DASHSCOPE_API_KEY?.trim() || process.env.QWEN_API_KEY?.trim(),
      ),
      hasFishKey: Boolean(s.fishApiKey || process.env.FISH_API_KEY?.trim()),
      hasElevenlabsKey: Boolean(s.elevenlabsApiKey || process.env.ELEVENLABS_API_KEY?.trim()),
      hasOpenaiKey: Boolean(s.openaiApiKey || process.env.OPENAI_API_KEY?.trim()),
      customTtsUrl: s.customTtsUrl,
      customTtsModel: s.customTtsModel,
      customTtsVoice: s.customTtsVoice,
      customTtsVoiceFemale: s.customTtsVoiceFemale,
      speechRate: s.speechRate,
      hasSimliKey: Boolean(s.simliApiKey.trim() || process.env.SIMLI_API_KEY?.trim()),
      simliFaceId: s.simliFaceId,
      hasAnamKey: Boolean(s.anamApiKey.trim() || process.env.ANAM_API_KEY?.trim()),
      anamAvatarId: s.anamAvatarId,
      hasLiveavatarKey: Boolean(
        s.liveavatarApiKey.trim() || process.env.LIVEAVATAR_API_KEY?.trim(),
      ),
      liveavatarAvatarId: s.liveavatarAvatarId,
      liveavatarSandbox: s.liveavatarSandbox,
      avatarEngine: s.avatarEngine,
      avatarPersona: s.avatarPersona,
    });

    const summary: DashboardSummary & {
      settings: ReturnType<typeof formatPublicSettings>;
    } = {
      profile,
      today: todayActivity,
      daysUntilExam,
      totalXp: profile.xp,
      streakDays,
      activeMistakeCount,
      dueReviewCount,
      completedMockExams,
      masteryBySubtest: readinessToMasteryBySubtest(readiness),
      weakestGrammarTags: computeWeakGrammarTags(mistakes).slice(0, 8),
      recentActivity,
      dailyQuests: buildDailyQuestCardItems(questState, dueReviewCount, profile),
      latestResult: latestWithResult?.telcResult ?? null,
      readiness,
      topicCoverage,
      settings: formatPublicSettings(settings),
    };
    res.json(summary);
  });

  app.patch("/api/profile", (req, res, next) => {
    try {
      const parsed = ProfilePatchSchema.parse(req.body);
      const {
        agyModel,
        geminiApiKey,
        geminiTtsModel,
        mistralApiKey,
        mistralTtsModel,
        mistralRegion,
        mistralMaleVoiceId,
        mistralFemaleVoiceId,
        qwenApiKey,
        qwenTtsModel,
        qwenRegion,
        qwenMaleVoice,
        qwenFemaleVoice,
        fishApiKey,
        fishTtsModel,
        fishMaleVoiceId,
        fishFemaleVoiceId,
        speechRate,
        edgeVoiceTier,
        elevenlabsApiKey,
        elevenlabsTtsModel,
        openaiApiKey,
        customTtsUrl,
        customTtsModel,
        customTtsVoice,
        customTtsVoiceFemale,
        simliApiKey,
        simliFaceId,
        anamApiKey,
        anamAvatarId,
        liveavatarApiKey,
        liveavatarAvatarId,
        liveavatarSandbox,
        avatarEngine,
        avatarPersona,
        ...profileFields
      } = parsed;

      const { settings, profile } = withTransaction(db, () => {
        const s = updateAppSettings(db, {
          agyModel,
          geminiApiKey,
          geminiTtsModel,
          mistralApiKey,
          mistralTtsModel,
          mistralRegion,
          mistralMaleVoiceId,
          mistralFemaleVoiceId,
          qwenApiKey,
          qwenTtsModel,
          qwenRegion,
          qwenMaleVoice,
          qwenFemaleVoice,
          fishApiKey,
          fishTtsModel,
          fishMaleVoiceId,
          fishFemaleVoiceId,
          speechRate,
          edgeVoiceTier,
          elevenlabsApiKey,
          elevenlabsTtsModel,
          openaiApiKey,
          customTtsUrl,
          customTtsModel,
          customTtsVoice,
          customTtsVoiceFemale,
          simliApiKey,
          simliFaceId,
          anamApiKey,
          anamAvatarId,
          liveavatarApiKey,
          liveavatarAvatarId,
          liveavatarSandbox,
          avatarEngine,
          avatarPersona,
        });
        const p = updateUserProfile(db, profileFields);
        return { settings: s, profile: p };
      });

      res.json({
        profile,
        settings: {
          agyModel: settings.agyModel,
          edgeVoiceTier: settings.edgeVoiceTier,
          geminiTtsModel: settings.geminiTtsModel,
          mistralTtsModel: settings.mistralTtsModel,
          mistralRegion: settings.mistralRegion,
          mistralMaleVoiceId: settings.mistralMaleVoiceId,
          mistralFemaleVoiceId: settings.mistralFemaleVoiceId,
          qwenTtsModel: settings.qwenTtsModel,
          qwenRegion: settings.qwenRegion,
          qwenMaleVoice: settings.qwenMaleVoice,
          qwenFemaleVoice: settings.qwenFemaleVoice,
          fishTtsModel: settings.fishTtsModel,
          fishMaleVoiceId: settings.fishMaleVoiceId,
          fishFemaleVoiceId: settings.fishFemaleVoiceId,
          elevenlabsTtsModel: settings.elevenlabsTtsModel,
          hasGeminiKey: Boolean(settings.geminiApiKey || process.env.GEMINI_API_KEY?.trim()),
          hasMistralKey: Boolean(settings.mistralApiKey || process.env.MISTRAL_API_KEY?.trim()),
          hasQwenKey: Boolean(
            settings.qwenApiKey ||
              process.env.DASHSCOPE_API_KEY?.trim() ||
              process.env.QWEN_API_KEY?.trim(),
          ),
          hasFishKey: Boolean(settings.fishApiKey || process.env.FISH_API_KEY?.trim()),
          hasElevenlabsKey: Boolean(
            settings.elevenlabsApiKey || process.env.ELEVENLABS_API_KEY?.trim(),
          ),
          hasOpenaiKey: Boolean(settings.openaiApiKey || process.env.OPENAI_API_KEY?.trim()),
          customTtsUrl: settings.customTtsUrl,
          customTtsModel: settings.customTtsModel,
          customTtsVoice: settings.customTtsVoice,
          customTtsVoiceFemale: settings.customTtsVoiceFemale,
          speechRate: settings.speechRate,
          hasSimliKey: Boolean(settings.simliApiKey.trim() || process.env.SIMLI_API_KEY?.trim()),
          simliFaceId: settings.simliFaceId,
          hasAnamKey: Boolean(settings.anamApiKey.trim() || process.env.ANAM_API_KEY?.trim()),
          anamAvatarId: settings.anamAvatarId,
          hasLiveavatarKey: Boolean(
            settings.liveavatarApiKey.trim() || process.env.LIVEAVATAR_API_KEY?.trim(),
          ),
          liveavatarAvatarId: settings.liveavatarAvatarId,
          liveavatarSandbox: settings.liveavatarSandbox,
          avatarEngine: settings.avatarEngine,
          avatarPersona: settings.avatarPersona,
        },
      });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/backup", (_req, res) => {
    res.json(exportBackup(db));
  });

  app.post("/api/backup/import", (req, res, next) => {
    try {
      const payload = req.body as Partial<BackupPayload>;
      if (!payload || typeof payload !== "object") {
        res.status(400).json({ error: "Invalid backup payload." });
        return;
      }
      const result = importBackup(db, payload);
      res.json({ ok: true, restoredRows: result.restoredRows });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/progress/reset", (_req, res) => {
    resetProgress(db);
    res.json({ ok: true });
  });

  // -------------------------------------------------------------------------
  // Daily Quest (Tagesmarsch)
  // -------------------------------------------------------------------------

  app.get("/api/daily-quest", (_req, res) => {
    const today = todayIsoDate();
    const state = getOrCreateDailyQuestState(db, today);
    const streakDays = computeStreakAndSyncProfile(db, today);

    const items = state.items
      .map((item) => {
        const resolved = resolveQuestion(db, item.questionId);
        if (!resolved) return null;
        return {
          question: resolved.question,
          passage: resolved.passage,
          audioClip: resolved.audioClip,
          source: item.source,
          answered: item.answered,
          isCorrect: item.isCorrect,
          userAnswer: item.userAnswer,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    res.json({
      date: state.date,
      items,
      completedCount: state.completedCount,
      totalCount: items.length,
      isCompleted: state.isCompleted,
      streakDays,
    });
  });

  app.post("/api/daily-quest/answer", (req, res, next) => {
    try {
      const body = AnswerSchema.parse(req.body);
      const today = todayIsoDate();
      const resolved = resolveQuestion(db, body.questionId);
      if (!resolved) {
        res.status(404).json({ error: "Question not found." });
        return;
      }

      const q = resolved.question;
      const normalizedUser = body.userAnswer.trim().toLowerCase();
      const normalizedCorrect = q.answer.trim().toLowerCase();
      const isCorrect = normalizedUser !== "" && normalizedUser === normalizedCorrect;

      const txResult = withTransaction(db, () => {
        const state = getOrCreateDailyQuestState(db, today);
        const existingItem = state.items.find((item) => item.questionId === q.id);
        if (existingItem?.answered) {
          return {
            alreadyAnswered: true,
            isCorrect: Boolean(existingItem.isCorrect),
            mistakeStatus: getMistakeEntry(db, q.id)?.status,
            completedCount: state.completedCount,
            totalCount: state.totalCount,
            isCompleted: state.isCompleted,
            streakDays: computeStreakAndSyncProfile(db, today),
          };
        }

        insertQuestionAttempt(db, {
          questionId: q.id,
          subtest: q.subtest,
          mode: "daily_quest",
          sessionId: `quest_${today}`,
          userAnswer: normalizedUser,
          correctAnswer: normalizedCorrect,
          isCorrect,
          timeSpentMs: Math.round(body.timeSpentMs ?? 0),
          grammarTags: q.grammarTags,
        });

        const existingMistake = getMistakeEntry(db, q.id);
        let updatedMistake: MistakeEntry | null = null;
        if (!isCorrect) {
          updatedMistake = upsertMistakeEntry(
            db,
            applySm2Wrong(
              existingMistake,
              {
                questionId: q.id,
                subtest: q.subtest,
                grammarTags: q.grammarTags,
                topicTags: q.topicTags,
                correctAnswer: q.answer,
                source: QUESTION_BY_ID.has(q.id) ? "bank" : "generated",
              },
              normalizedUser,
              today,
            ),
          );
        } else if (existingMistake && existingMistake.status !== "mastered") {
          updatedMistake = upsertMistakeEntry(db, applySm2Correct(existingMistake, today));
        }

        let newlyAnswered = false;
        const nextItems = state.items.map((item) => {
          if (item.questionId !== q.id) return item;
          if (!item.answered) newlyAnswered = true;
          return {
            ...item,
            answered: true,
            isCorrect,
            userAnswer: normalizedUser,
          };
        });
        const completedCount = nextItems.filter((i) => i.answered).length;
        const totalCount = nextItems.length;
        const wasCompleted = state.isCompleted;
        const isCompleted = totalCount > 0 && completedCount >= totalCount;

        saveDailyQuestState(db, {
          date: today,
          items: nextItems,
          completedCount,
          totalCount,
          isCompleted,
          updatedAt: new Date().toISOString(),
        });

        const xpGain = (isCorrect ? 10 : 3) + (!wasCompleted && isCompleted ? 40 : 0);
        const minutesDelta = Math.max(0.2, Math.min(5, (body.timeSpentMs ?? 30_000) / 60_000));
        recordDailyActivity(db, today, {
          minutesPracticed: newlyAnswered ? minutesDelta : 0,
          questionsAnswered: 1,
          questionsCorrect: isCorrect ? 1 : 0,
          xpEarned: xpGain,
          subtest: q.subtest,
        });

        const profile = getUserProfile(db);
        updateUserProfile(db, { xp: profile.xp + xpGain });
        const streakDays = computeStreakAndSyncProfile(db, today);

        return {
          alreadyAnswered: false,
          isCorrect,
          mistakeStatus: updatedMistake?.status ?? existingMistake?.status,
          completedCount,
          totalCount,
          isCompleted,
          streakDays,
        };
      });

      res.json({
        correctAnswer: q.answer,
        explanationDe: q.explanationDe,
        explanationEn: q.explanationEn,
        evidenceQuote: q.evidenceQuote,
        ...txResult,
      });
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // Practice & Drill Attempts
  // -------------------------------------------------------------------------

  app.post("/api/attempts", (req, res, next) => {
    try {
      const body = AttemptSchema.parse(req.body);
      const today = todayIsoDate();
      const resolved = resolveQuestion(db, body.questionId);
      if (!resolved) {
        res.status(404).json({ error: "Question not found." });
        return;
      }

      const q = resolved.question;
      const normalizedUser = body.userAnswer.trim().toLowerCase();
      const normalizedCorrect = q.answer.trim().toLowerCase();
      const isCorrect = normalizedUser !== "" && normalizedUser === normalizedCorrect;

      const mistakeEntry = withTransaction(db, () => {
        insertQuestionAttempt(db, {
          questionId: q.id,
          subtest: q.subtest,
          mode: body.mode,
          sessionId: body.sessionId ?? null,
          userAnswer: normalizedUser,
          correctAnswer: normalizedCorrect,
          isCorrect,
          timeSpentMs: Math.round(body.timeSpentMs ?? 0),
          grammarTags: q.grammarTags,
        });

        const existingMistake = getMistakeEntry(db, q.id);
        let nextMistake: MistakeEntry | undefined;
        if (!isCorrect) {
          nextMistake = upsertMistakeEntry(
            db,
            applySm2Wrong(
              existingMistake,
              {
                questionId: q.id,
                subtest: q.subtest,
                grammarTags: q.grammarTags,
                topicTags: q.topicTags,
                correctAnswer: q.answer,
                source: QUESTION_BY_ID.has(q.id) ? "bank" : "generated",
              },
              normalizedUser,
              today,
            ),
          );
        } else if (existingMistake && existingMistake.status !== "mastered") {
          nextMistake = upsertMistakeEntry(db, applySm2Correct(existingMistake, today));
        }

        const xpGain = isCorrect ? 8 : 2;
        const minutesDelta = Math.max(0.2, Math.min(5, (body.timeSpentMs ?? 30_000) / 60_000));
        recordDailyActivity(db, today, {
          minutesPracticed: minutesDelta,
          questionsAnswered: 1,
          questionsCorrect: isCorrect ? 1 : 0,
          xpEarned: xpGain,
          subtest: q.subtest,
        });

        const profile = getUserProfile(db);
        updateUserProfile(db, { xp: profile.xp + xpGain });
        computeStreakAndSyncProfile(db, today);
        return nextMistake;
      });

      res.json({
        isCorrect,
        correctAnswer: q.answer,
        explanationDe: q.explanationDe,
        explanationEn: q.explanationEn,
        evidenceQuote: q.evidenceQuote,
        mistakeEntry,
      });
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // Mock Exams
  // -------------------------------------------------------------------------

  app.get("/api/exams/sessions", (_req, res) => {
    res.json(listExamSessions(db));
  });

  app.post("/api/exams/sessions", (req, res, next) => {
    try {
      const body = CreateExamSessionSchema.parse(req.body);
      const exam = MOCK_EXAM_BY_ID.get(body.examId);
      if (!exam) {
        res.status(404).json({ error: "Mock exam not found." });
        return;
      }

      const subtests: SubtestId[] =
        body.subtests && body.subtests.length > 0
          ? body.subtests.filter((s): s is SubtestId => (ALL_SUBTESTS as readonly string[]).includes(s))
          : body.mode === "written_mock"
            ? [...OBJECTIVE_SUBTESTS, "schreiben"]
            : [...ALL_SUBTESTS];

      let remainingSeconds: number = EXAM_DURATIONS.fullWrittenSeconds;
      if (body.mode === "subtest_practice" && subtests.length > 0) {
        const hasLesenSb = subtests.some((s) => s.startsWith("lesen") || s.startsWith("sprachbausteine"));
        const hasHoeren = subtests.some((s) => s.startsWith("hoeren"));
        const hasSchreiben = subtests.includes("schreiben");
        remainingSeconds =
          (hasLesenSb ? EXAM_DURATIONS.lesenSprachbausteineSeconds : 0) +
          (hasHoeren ? EXAM_DURATIONS.hoerenSeconds : 0) +
          (hasSchreiben ? EXAM_DURATIONS.schreibenSeconds : 0);
        if (remainingSeconds <= 0) remainingSeconds = EXAM_DURATIONS.sprechenSeconds;
      }

      const now = new Date().toISOString();
      const session: ExamSession = {
        id: newId("exam"),
        mode: body.mode as ExamSessionMode,
        examId: exam.id,
        subtests,
        answers: {},
        startedAt: now,
        updatedAt: now,
        completedAt: null,
        remainingSeconds,
        elapsedSeconds: 0,
        audioPlayCounts: {},
        flaggedQuestionIds: [],
        status: "in_progress",
      };

      createExamSession(db, session);
      res.status(201).json(session);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/exams/sessions/:id", (req, res) => {
    const session = getExamSession(db, paramStr(req.params.id));
    if (!session) {
      res.status(404).json({ error: "Exam session not found." });
      return;
    }
    res.json(session);
  });

  app.patch("/api/exams/sessions/:id", (req, res, next) => {
    try {
      const session = getExamSession(db, paramStr(req.params.id));
      if (!session) {
        res.status(404).json({ error: "Exam session not found." });
        return;
      }
      if (session.status === "completed") {
        res.status(409).json({ error: "Exam session is already completed." });
        return;
      }
      const patch = PatchExamSessionSchema.parse(req.body);
      const updated = updateExamSession(db, {
        ...session,
        answers: patch.answers ?? session.answers,
        audioPlayCounts: patch.audioPlayCounts ?? session.audioPlayCounts,
        flaggedQuestionIds: patch.flaggedQuestionIds ?? session.flaggedQuestionIds,
        remainingSeconds: patch.remainingSeconds ?? session.remainingSeconds,
        elapsedSeconds: patch.elapsedSeconds ?? session.elapsedSeconds,
        writingText: patch.writingText ?? session.writingText,
      });
      res.json(updated);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/exams/sessions/:id/submit", (req, res, next) => {
    try {
      const session = getExamSession(db, paramStr(req.params.id));
      if (!session) {
        res.status(404).json({ error: "Exam session not found." });
        return;
      }
      if (session.status === "completed") {
        res.status(409).json({ error: "Exam session has already been submitted." });
        return;
      }
      const body = SubmitExamSessionSchema.parse(req.body);
      const exam = session.examId ? MOCK_EXAM_BY_ID.get(session.examId) : undefined;
      if (!exam) {
        res.status(404).json({ error: "Associated mock exam not found." });
        return;
      }

      const mergedAnswers: Record<string, string> = {
        ...session.answers,
        ...body.answers,
      };
      const allExamItems = getExamObjectiveItems(exam);
      const { updatedSession, telcResult, objectiveScores, wrongItems } = withTransaction(
        db,
        () => {
          const objScores: Partial<Record<ObjectiveSubtestId, ObjectiveSubtestScoreResult>> = {};
          const wrongs: ObjectiveWrongItem[] = [];
          const today = todayIsoDate();

          let totalAnswered = 0;
          let totalCorrect = 0;

          for (const subtest of OBJECTIVE_SUBTESTS) {
            if (!session.subtests.includes(subtest)) continue;
            const items = allExamItems.filter((q) => q.subtest === subtest);
            const result = scoreObjectiveSubtest(subtest, mergedAnswers, items);
            objScores[subtest] = result;
            wrongs.push(...result.wrongItems);
            totalAnswered += result.totalCount;
            totalCorrect += result.correctCount;

            for (const item of items) {
              const userAns = (mergedAnswers[item.id] ?? "").trim().toLowerCase();
              const correctAns = item.answer.trim().toLowerCase();
              const isCorrect = userAns !== "" && userAns === correctAns;
              insertQuestionAttempt(db, {
                questionId: item.id,
                subtest: item.subtest,
                mode: session.mode,
                sessionId: session.id,
                userAnswer: userAns,
                correctAnswer: correctAns,
                isCorrect,
                timeSpentMs: 0,
                grammarTags: item.grammarTags,
              });

              const existing = getMistakeEntry(db, item.id);
              if (!isCorrect) {
                upsertMistakeEntry(
                  db,
                  applySm2Wrong(
                    existing,
                    {
                      questionId: item.id,
                      subtest: item.subtest,
                      grammarTags: item.grammarTags,
                      topicTags: item.topicTags,
                      correctAnswer: item.answer,
                      source: "bank",
                    },
                    userAns,
                    today,
                  ),
                );
              } else if (existing && existing.status !== "mastered") {
                upsertMistakeEntry(db, applySm2Correct(existing, today));
              }
            }
          }

          const lesen =
            (objScores.lesen_t1?.score ?? 0) +
            (objScores.lesen_t2?.score ?? 0) +
            (objScores.lesen_t3?.score ?? 0);
          const sprachbausteine =
            (objScores.sprachbausteine_t1?.score ?? 0) +
            (objScores.sprachbausteine_t2?.score ?? 0);
          const hoeren =
            (objScores.hoeren_t1?.score ?? 0) +
            (objScores.hoeren_t2?.score ?? 0) +
            (objScores.hoeren_t3?.score ?? 0);
          const schreiben = session.writingEvaluation?.totalScore ?? 0;

          const computedTelcResult = computeTelcExamResult({
            lesen,
            sprachbausteine,
            hoeren,
            schreiben,
            sprechen: body.speakingScore ?? null,
          });

          const savedSession = updateExamSession(db, {
            ...session,
            answers: mergedAnswers,
            writingText: body.writingText ?? session.writingText,
            elapsedSeconds: body.elapsedSeconds ?? session.elapsedSeconds,
            completedAt: new Date().toISOString(),
            status: "completed",
            objectiveScores: objScores,
            telcResult: computedTelcResult,
          });

          const xpGain = 120 + totalCorrect * 2;
          recordDailyActivity(db, today, {
            minutesPracticed: Math.max(1, Math.round((savedSession.elapsedSeconds || 600) / 60)),
            questionsAnswered: totalAnswered,
            questionsCorrect: totalCorrect,
            xpEarned: xpGain,
            mockExamsCompleted: 1,
          });
          const profile = getUserProfile(db);
          updateUserProfile(db, { xp: profile.xp + xpGain });
          computeStreakAndSyncProfile(db, today);

          return {
            updatedSession: savedSession,
            telcResult: computedTelcResult,
            objectiveScores: objScores,
            wrongItems: wrongs,
          };
        },
      );

      res.json({
        session: updatedSession,
        telcResult,
        objectiveScores,
        wrongItems,
      });
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // Mistake Ledger & Follow-up Forge
  // -------------------------------------------------------------------------

  app.get("/api/mistakes", (req, res) => {
    const statusParam = queryStr(req.query.status) as MistakeStatus | undefined;
    const subtestParam = queryStr(req.query.subtest) as SubtestId | undefined;
    const tagParam = queryStr(req.query.tag) as GrammarTag | undefined;
    const today = todayIsoDate();

    const allMistakes = listMistakes(db);
    const filtered = listMistakes(db, {
      status:
        statusParam === "active" || statusParam === "improving" || statusParam === "mastered"
          ? statusParam
          : undefined,
      subtest:
        subtestParam && (ALL_SUBTESTS as readonly string[]).includes(subtestParam)
          ? subtestParam
          : undefined,
      tag: tagParam && VALID_GRAMMAR_TAGS.has(tagParam) ? tagParam : undefined,
    });

    const generatedMap = buildGeneratedQuestionMap(db);
    const entries = filtered.map((m) => {
      const ctx = resolveQuestion(db, m.questionId, generatedMap);
      return {
        ...m,
        question: ctx?.question,
        passage: ctx?.passage,
        audioClip: ctx?.audioClip,
      };
    });

    const stats = {
      active: allMistakes.filter((m) => m.status === "active").length,
      improving: allMistakes.filter((m) => m.status === "improving").length,
      mastered: allMistakes.filter((m) => m.status === "mastered").length,
      dueToday: allMistakes.filter((m) => m.status !== "mastered" && m.nextReviewDate <= today)
        .length,
    };

    res.json({
      entries,
      stats,
      weakTags: computeWeakGrammarTags(allMistakes),
    });
  });

  app.delete("/api/mistakes/:questionId", (req, res) => {
    const deleted = deleteMistakeEntry(db, paramStr(req.params.questionId));
    res.json({ ok: true, deleted });
  });

  app.get("/api/generated-sets", (_req, res) => {
    res.json(listGeneratedSets(db));
  });

  app.get("/api/generated-sets/:id", (req, res) => {
    const set = getGeneratedSet(db, paramStr(req.params.id));
    if (!set) {
      res.status(404).json({ error: "Generated set not found." });
      return;
    }
    res.json(set);
  });

  app.post("/api/ai/generate-followup-stream", async (req, res) => {
    const { emit, signal } = initSse(res);
    try {
      const body = GenerateFollowupSchema.parse(req.body ?? {});
      const settings = getAppSettings(db);
      const mistakes = listMistakes(db).filter((m) => m.status !== "mastered");

      const focusTags =
        body.focusTags && body.focusTags.length > 0
          ? sanitizeGrammarTags(body.focusTags)
          : computeWeakGrammarTags(mistakes)
              .slice(0, 3)
              .map((w) => w.tag);
      const focusTagSet = new Set(focusTags);
      const prioritizedMistakes = [
        ...mistakes.filter((m) => m.grammarTags.some((t) => focusTagSet.has(t))),
        ...mistakes.filter((m) => !m.grammarTags.some((t) => focusTagSet.has(t))),
      ];

      const hints = prioritizedMistakes.slice(0, 5).map((m) => {
        const q = QUESTION_BY_ID.get(m.questionId);
        return q
          ? `${q.subtest}: "${q.prompt}" (wrong: ${m.lastUserAnswer || "empty"}, right: ${m.correctAnswer})`
          : `${m.subtest}: ${m.customNote || m.grammarTags.join(", ")}`;
      });

      emit("status", { phase: "Preparing targeted B1 practice set…" });
      const generated = await generateFollowupSet({
        focusTags,
        subtest: body.subtest,
        count: body.count ?? 6,
        topic: body.topic,
        model: settings.agyModel,
        sourceMistakeHints: hints,
        signal,
        onEvent: ({ event, ...rest }) => emit(event, rest),
      });
      insertGeneratedSet(db, generated);
      emit("done", generated);
    } catch (err) {
      emit("error", { message: err instanceof Error ? err.message : "Failed to forge follow-up set." });
    }
    res.end();
  });

  app.post("/api/ai/generate-followup", async (req, res, next) => {
    try {
      const body = GenerateFollowupSchema.parse(req.body ?? {});
      const settings = getAppSettings(db);
      const mistakes = listMistakes(db).filter((m) => m.status !== "mastered");

      const focusTags =
        body.focusTags && body.focusTags.length > 0
          ? sanitizeGrammarTags(body.focusTags)
          : computeWeakGrammarTags(mistakes)
              .slice(0, 3)
              .map((w) => w.tag);
      const focusTagSet = new Set(focusTags);
      const prioritizedMistakes = [
        ...mistakes.filter((m) => m.grammarTags.some((t) => focusTagSet.has(t))),
        ...mistakes.filter((m) => !m.grammarTags.some((t) => focusTagSet.has(t))),
      ];

      const hints = prioritizedMistakes.slice(0, 5).map((m) => {
        const q = QUESTION_BY_ID.get(m.questionId);
        return q
          ? `${q.subtest}: "${q.prompt}" (wrong: ${m.lastUserAnswer || "empty"}, right: ${m.correctAnswer})`
          : `${m.subtest}: ${m.customNote || m.grammarTags.join(", ")}`;
      });

      const generated = await generateFollowupSet({
        focusTags,
        subtest: body.subtest,
        count: body.count ?? 6,
        topic: body.topic,
        model: settings.agyModel,
        sourceMistakeHints: hints,
      });
      insertGeneratedSet(db, generated);
      res.status(201).json(generated);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/ai/generate-practice-stream", async (req, res) => {
    const { emit, signal } = initSse(res);
    try {
      const body = GeneratePracticeSchema.parse(req.body);
      const settings = getAppSettings(db);
      const focusTags = body.grammarTags
        ? sanitizeGrammarTags(body.grammarTags)
        : (["wortschatz_alltag", "nebensaetze"] as GrammarTag[]);

      emit("status", { phase: "Generating practice set…" });
      const generated = await generateFollowupSet({
        focusTags,
        subtest: body.subtest,
        count: 6,
        topic: body.topic,
        model: settings.agyModel,
        signal,
        onEvent: ({ event, ...rest }) => emit(event, rest),
      });
      insertGeneratedSet(db, generated);
      emit("done", generated);
    } catch (err) {
      emit("error", { message: err instanceof Error ? err.message : "Failed to generate practice set." });
    }
    res.end();
  });

  app.post("/api/ai/generate-practice", async (req, res, next) => {
    try {
      const body = GeneratePracticeSchema.parse(req.body);
      const settings = getAppSettings(db);
      const focusTags = body.grammarTags
        ? sanitizeGrammarTags(body.grammarTags)
        : ["wortschatz_alltag", "nebensaetze"] as GrammarTag[];

      const generated = await generateFollowupSet({
        focusTags,
        subtest: body.subtest,
        count: 6,
        topic: body.topic,
        model: settings.agyModel,
      });
      insertGeneratedSet(db, generated);
      res.status(201).json(generated);
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // Audio (Neural D-A-CH Voices with HTTP Range 206)
  // -------------------------------------------------------------------------

  app.post("/api/audio/speak", async (req, res, next) => {
    try {
      const body = AudioSpeakSchema.parse(req.body);
      const profile = getUserProfile(db);
      const settings = getAppSettings(db);
      const voice: GermanNeuralVoice = body.voice ?? profile.defaultVoice;
      const ttsOptions = resolveTtsOptionsFromSettings(settings, profile.ttsProvider);
      const rate = body.rate ?? settings.speechRate;
      const { filePath, mimeType } = await synthesizeAdHocText(body.text, voice, rate, ttsOptions);
      await streamAudioWithRange(req, res, filePath, mimeType);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/audio/clear-cache", (_req, res, next) => {
    try {
      const result = clearAudioCache();
      res.json({ ok: true, deletedFiles: result.deletedFiles });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/audio/prefetch", async (req, res, next) => {
    try {
      const limit = Math.max(
        1,
        Math.min(ALL_AUDIO_CLIPS.length, Number(req.body?.limit ?? 10)),
      );
      const settings = getAppSettings(db);
      const profile = getUserProfile(db);
      const ttsOptions = resolveTtsOptionsFromSettings(settings, profile.ttsProvider);
      const effectiveProvider = resolveEffectiveProvider(ttsOptions);
      let synthesized = 0;
      let alreadyCached = 0;
      let failed = 0;

      const toSynthesize: AudioClip[] = [];
      for (const clip of ALL_AUDIO_CLIPS) {
        const meta = readCachedAudioMeta(clip.id);
        const expectedKey = buildClipCacheKey(clip, effectiveProvider, ttsOptions);
        if (meta && meta.cacheKey === expectedKey) {
          alreadyCached += 1;
          continue;
        }
        if (toSynthesize.length < limit) {
          toSynthesize.push(clip);
        }
      }

      const PREFETCH_CONCURRENCY = 3;
      let nextIdx = 0;
      async function prefetchWorker(): Promise<void> {
        while (true) {
          const i = nextIdx;
          nextIdx += 1;
          if (i >= toSynthesize.length) return;
          const clip = toSynthesize[i];
          try {
            await synthesizeClip(clip, ttsOptions);
            synthesized += 1;
          } catch (err) {
            failed += 1;
            console.warn(
              `[TTS prefetch] failed for ${clip.id}:`,
              err instanceof Error ? err.message : String(err),
            );
          }
        }
      }
      await Promise.all(
        Array.from({ length: Math.min(PREFETCH_CONCURRENCY, toSynthesize.length) }, () =>
          prefetchWorker(),
        ),
      );

      res.json({
        synthesized,
        alreadyCached,
        failed,
        total: ALL_AUDIO_CLIPS.length,
      });
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/audio/:clipId/meta", async (req, res, next) => {
    try {
      const clipId = paramStr(req.params.clipId);
      const clip = resolveAudioClip(db, clipId);
      if (!clip) {
        const existingMeta = readCachedAudioMeta(clipId);
        if (existingMeta) {
          res.json(existingMeta);
          return;
        }
        res.status(404).json({ error: "Audio clip not found." });
        return;
      }
      const profile = getUserProfile(db);
      const settings = getAppSettings(db);
      const ttsOptions = resolveTtsOptionsFromSettings(settings, profile.ttsProvider);
      const meta = await synthesizeClip(clip, ttsOptions);
      res.json(meta);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/audio/:clipId", async (req, res, next) => {
    try {
      const clipId = paramStr(req.params.clipId);
      const clip = resolveAudioClip(db, clipId);
      if (clip) {
        const profile = getUserProfile(db);
        const settings = getAppSettings(db);
        const ttsOptions = resolveTtsOptionsFromSettings(settings, profile.ttsProvider);
        await synthesizeClip(clip, ttsOptions);
      }
      const cached = getCachedAudioPath(clipId);
      if (!cached) {
        if (!clip) {
          res.status(404).json({ error: "Audio clip not found." });
          return;
        }
        res.status(500).json({ error: "Audio synthesis produced no cached file." });
        return;
      }
      await streamAudioWithRange(req, res, cached.audioPath, cached.mimeType);
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // AI Tutor, Mentor, Writing & Speaking
  // -------------------------------------------------------------------------

  app.post("/api/ai/upload", (req, res, next) => {
    try {
      const body = req.body as {
        name?: string;
        mimeType?: string;
        dataBase64?: string;
        dataUrl?: string;
      };
      const saved = saveChatAttachment(body || {});
      res.json({ ok: true, ...saved });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/ai/cancel", (_req, res) => {
    res.json({ ok: true, cancelled: cancelActiveChat() });
  });

  app.get("/api/ai/media/:filename", (req, res) => {
    const filename = paramStr(req.params.filename);
    const full = getSafeMediaPath(filename);
    if (!full || !fs.existsSync(full)) {
      res.status(404).json({ error: "Media not found." });
      return;
    }
    const ext = path.extname(full).toLowerCase();
    res.setHeader("Content-Type", EXT_TO_MIME[ext] || "application/octet-stream");
    res.setHeader("Cache-Control", "private, max-age=3600");
    res.sendFile(path.basename(full), { root: ensureChatMediaDir() });
  });

  app.post("/api/ai/warm", (req, res) => {
    const body = (req.body || {}) as { model?: string; webEnabled?: boolean; conversationId?: string };
    const settings = getAppSettings(db);
    const model = body.model?.trim() || settings.agyModel || DEFAULT_AGY_MODEL;
    if (process.env.AI_PROVIDER === "gemini" && process.env.GEMINI_API_KEY?.trim()) {
      res.json({ ok: true, status: "cloud" });
      return;
    }
    res.json(
      warmChatWorker({
        model,
        webEnabled: body.webEnabled !== false,
        conversationId: body.conversationId || "",
      }),
    );
  });

  app.post("/api/ai/ask-mentor-stream", async (req, res) => {
    res.socket?.setNoDelay?.(true);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-store, must-revalidate");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    res.flushHeaders?.();
    const emit = (evt: string, payload: unknown) => {
      if (res.writableEnded) return;
      try { res.write(`event: ${evt}\ndata: ${JSON.stringify(payload)}\n\n`); } catch { /* ignore */ }
    };
    res.on("close", () => {
      if (!res.writableEnded) cancelActiveChat();
    });
    try {
      const body = AskMentorSchema.parse(req.body);
      const settings = getAppSettings(db);
      const model = body.model?.trim() || settings.agyModel || DEFAULT_AGY_MODEL;
      const webEnabled = body.webEnabled !== false;
      const validAttachments = (body.attachments ?? []).filter(
        (a) => a.filename && getSafeMediaPath(a.filename),
      );
      if (!body.question.trim() && validAttachments.length === 0) {
        emit("error", { message: "Question or attachment required." });
        res.end();
        return;
      }
      const forceCloud = Boolean(process.env.AI_PROVIDER === "gemini" && process.env.GEMINI_API_KEY?.trim());
      const effectiveModel = forceCloud ? API_MODEL_ID : model;
      const uiLang: "tr" | "en" = body.lang === "tr" ? "tr" : "en";
      const snapshotBlock = buildAppSnapshotPrompt(body.appSnapshot as Partial<AppStateSnapshot> | undefined);
      const langDirective =
        uiLang === "tr"
          ? "ACTIVE UI LANGUAGE: Turkish (tr). Respond and describe actions in natural native Turkish ('sen' register, proper Turkish diacritics ç/ğ/ı/İ/ö/ş/ü, never 'Karanlık Mod', use 'Koyu Tema'/'Açık Tema', 've'/'/' instead of '&', %42/dk/sn formatting). Keep authentic German study examples/sentences strictly in German."
          : "ACTIVE UI LANGUAGE: English (en). Respond and describe actions cleanly in English. Keep authentic German study examples/sentences strictly in German.";
      const contextBlock = body.context?.trim()
        ? `\nContext: ${body.context.trim().slice(0, 1000)}\n`
        : "";
      const attachBlock = validAttachments.length
        ? `\nATTACHED FILES (call read_file if needed):\n${validAttachments
            .map((a) => `- ${a.name || a.filename} (${a.mimeType || "file"}): ${getSafeMediaPath(a.filename)}`)
            .join("\n")}\n`
        : "";
      const toolResultsBlock =
        body.toolResults && body.toolResults.length > 0
          ? `\n[TOOL_RESULTS]\n${scrubAgentSecrets(JSON.stringify(body.toolResults, null, 2))}\n[/TOOL_RESULTS]\n`
          : "";
      const mediaDir = ensureChatMediaDir();
      const q = (
        body.question.trim() ||
        (body.toolResults?.length
          ? "Summarize the tool results concisely for the learner."
          : "Analysiere die angehängte Datei / das Bild auf B1-Niveau.")
      ).slice(0, 3200);
      const toolBlock = webEnabled
        ? `Tools enabled (web search, file reading, image-generator). Save generated images to \`${mediaDir}\` and embed \`![alt](/api/ai/media/<filename>)\`. Cite web sources as \`[Source](https://...)\`.`
        : "Context-only mode: answer from your German B1 knowledge, context, and attached files.";
      const actionCatalog = buildAppActionCatalogPrompt();
      const systemInstruction = `You are DeutschDeck's In-App AI Agent & telc Deutsch B1 Tutor.
${langDirective}
${snapshotBlock}
You can answer B1 grammar/exam questions in clean Markdown AND control the DeutschDeck UI using the declared function tools when the learner asks to navigate, filter, launch exams/drills, open cheat sheet topics, toggle appearance/language, speak German, manage bookmarks/flashcards, or inspect/manage mistakes. Never expose API keys or vault tokens.`;
      const chatPrompt = `Du bist DeutschDecks In-App-Agent & telc Deutsch B1 Tutor.
${langDirective}
${snapshotBlock}
${toolBlock}
${actionCatalog}
${contextBlock}${attachBlock}${toolResultsBlock}
Frage: "${q}"
Antworte in sauberem Markdown (kein JSON außerhalb von \`\`\`app-action-Blöcken): klare B1-Erklärung in der aktiven UI-Sprache + authentische deutsche Beispiele, ggf. Tabellen, am Ende ein kurzer ★ **Prüfungstipp** (nur bei Lernfragen).`;
      const followUpPrompt = `${langDirective}\n${snapshotBlock}\n${contextBlock}${attachBlock}${toolResultsBlock}${q}`.trim();

      const chatRes = await runAgyChat({
        prompt: chatPrompt,
        followUpPrompt,
        systemInstruction,
        history: body.history,
        geminiContents: body.geminiContents,
        enableAppTools: true,
        model: effectiveModel,
        conversationId: body.conversationId,
        webEnabled,
        timeoutMs: 180_000,
        onEvent: ({ event, ...rest }) => emit(event, rest),
      });
      const reply: MentorReply = {
        answerDe: chatRes.text,
        answerEn: "",
        quickExamples: [],
        tipDe: "",
        markdown: chatRes.text,
        images: chatRes.images,
        sources: chatRes.sources,
        webEnabled,
        conversationId: chatRes.conversationId,
        model: chatRes.model,
        durationMs: chatRes.durationMs,
        firstTokenMs: chatRes.firstTokenMs,
        toolCalls: chatRes.toolCalls,
        transport: chatRes.transport,
        geminiContents: chatRes.geminiContents,
        pendingModelContent: chatRes.pendingModelContent,
      };
      emit("done", reply);
    } catch (err) {
      emit("error", { message: err instanceof Error ? err.message : "Mentor request failed." });
    }
    res.end();
  });

  app.post("/api/ai/ask-mentor", async (req, res, next) => {
    try {
      const body = AskMentorSchema.parse(req.body);
      const settings = getAppSettings(db);
      const model = body.model?.trim() || settings.agyModel || DEFAULT_AGY_MODEL;
      const webEnabled = body.webEnabled !== false;
      const validAttachments = (body.attachments ?? []).filter(
        (a) => a.filename && getSafeMediaPath(a.filename),
      );

      if (!body.question.trim() && validAttachments.length === 0) {
        res.status(400).json({ error: "Question or attachment required." });
        return;
      }

      const contextBlock = body.context?.trim()
        ? `\nLearner's current context:\n${body.context.trim().slice(0, 1500)}\n`
        : "";
      const attachBlock = validAttachments.length
        ? `\nATTACHED USER FILES (call read_file on each path you need to inspect — images, worksheets, handwritten letters, PDFs, audio):\n${validAttachments
            .map((a) => `- ${a.name || a.filename} (${a.mimeType || "file"}): ${getSafeMediaPath(a.filename)}`)
            .join("\n")}\n`
        : "";
      const mediaDir = ensureChatMediaDir();

      // Use full-package local agy chat (web search, MCP, file I/O, image-generator, multi-turn, app actions)
      const uiLang: "tr" | "en" = body.lang === "tr" ? "tr" : "en";
      const snapshotBlock = buildAppSnapshotPrompt(body.appSnapshot as Partial<AppStateSnapshot> | undefined);
      const langDirective =
        uiLang === "tr"
          ? "ACTIVE UI LANGUAGE: Turkish (tr). Respond and describe actions in natural native Turkish ('sen' register, proper Turkish diacritics). Keep German examples strictly in German."
          : "ACTIVE UI LANGUAGE: English (en). Respond cleanly in English. Keep German examples strictly in German.";
      const toolResultsBlock =
        body.toolResults && body.toolResults.length > 0
          ? `\n[TOOL_RESULTS]\n${scrubAgentSecrets(JSON.stringify(body.toolResults, null, 2))}\n[/TOOL_RESULTS]\n`
          : "";
      const forceCloud = Boolean(process.env.AI_PROVIDER === "gemini" && process.env.GEMINI_API_KEY?.trim());
      const effectiveModel = forceCloud ? API_MODEL_ID : model;
      const toolBlock = webEnabled
        ? `You have the FULL local Antigravity Desktop toolset enabled:
- Live web search (\`search_web\`) — look up current telc B1 / Goethe exam dates, rules, Duden grammar/spelling, German news, vocabulary nuances, or real-world examples.
- All configured MCP servers & plugins.
- Multimodal file reading (\`read_file\` works on images, PDFs, handwritten Briefe, audio, docs).
- Visuals & image generation (\`invoke_subagent\` with \`TypeName: "image-generator"\`): if the learner asks for a visual mnemonic, diagram, or illustration, save/copy it to \`${mediaDir}\` and embed with \`![alt](/api/ai/media/<filename>)\`.
- Cite any web sources as clickable Markdown links \`[Source](https://...)\`.`
        : "Context-only mode: answer from your German B1 knowledge, the learner context, and attached files.";
      const systemInstruction = `You are DeutschDeck's In-App AI Agent & telc Deutsch B1 Tutor.
${langDirective}
${snapshotBlock}
You can answer B1 grammar/exam questions in clean Markdown AND control the DeutschDeck UI using the declared function tools when the learner asks to navigate, filter, launch exams/drills, open cheat sheet topics, toggle appearance/language, speak German, manage bookmarks/flashcards, or inspect/manage mistakes. Never expose API keys or vault tokens.`;
      const q = (
        body.question.trim() ||
        (body.toolResults?.length
          ? "Summarize the tool results concisely for the learner."
          : "Analysiere die angehängte Datei / das Bild auf B1-Niveau.")
      ).slice(0, 2200);
      const chatPrompt = `Du bist DeutschDecks In-App-Agent & telc Deutsch B1 Tutor mit vollem Antigravity-Werkzeugset.
${langDirective}
${snapshotBlock}
${toolBlock}
${buildAppActionCatalogPrompt()}
${contextBlock}${attachBlock}${toolResultsBlock}
Frage / Aufgabe des Lernenden: "${q}"

Antworte in sauberem, gut lesbarem Markdown in der aktiven UI-Sprache. Gib KEIN JSON außerhalb von \`\`\`app-action-Blöcken zurück.`;
      const followUpPrompt = `${langDirective}\n${snapshotBlock}\n${contextBlock}${attachBlock}${toolResultsBlock}${q}`.trim();

      const chatRes = await runAgyChat({
        prompt: chatPrompt,
        followUpPrompt,
        systemInstruction,
        history: body.history,
        enableAppTools: true,
        geminiContents: body.geminiContents,
        model: effectiveModel,
        conversationId: body.conversationId,
        webEnabled,
        timeoutMs: 180_000,
      });

      const reply: MentorReply = {
        answerDe: chatRes.text,
        answerEn: "",
        quickExamples: [],
        tipDe: "",
        markdown: chatRes.text,
        images: chatRes.images,
        sources: chatRes.sources,
        webEnabled,
        conversationId: chatRes.conversationId,
        model: chatRes.model,
        durationMs: chatRes.durationMs,
        toolCalls: chatRes.toolCalls,
        transport: chatRes.transport,
        geminiContents: chatRes.geminiContents,
        pendingModelContent: chatRes.pendingModelContent,
      };
      res.json(reply);
      return;
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/ai/explain-mistake-stream", async (req, res) => {
    const { emit, signal } = initSse(res);
    try {
      const body = ExplainMistakeSchema.parse(req.body);
      const resolved = resolveQuestion(db, body.questionId);
      if (!resolved) {
        emit("error", { message: "Question not found." });
        res.end();
        return;
      }
      const settings = getAppSettings(db);
      const q = resolved.question;
      const contextText = resolved.passage
        ? resolved.passage.body
        : resolved.audioClip
          ? resolved.audioClip.segments.map((s) => `${s.speaker}: ${s.text}`).join("\n")
          : "";

      const prompt = `You are a warm, precise telc Deutsch B1 tutor. Explain why the learner's answer is wrong and teach the exact rule cleanly.

Subtest: ${SUBTEST_META[q.subtest].labelDe}
Context:
${contextText.slice(0, 1800)}

Prompt: ${q.prompt}
Options: ${q.options.map((o) => `${o.key}) ${o.text}`).join(" | ")}
Learner answer: "${body.userAnswer || "(blank)"}"
Correct answer: "${q.answer}"
Evidence quote: "${q.evidenceQuote}"
Grammar tags: ${q.grammarTags.join(", ")}

Return concise bilingual (German + English) tutoring feedback, one memorable German tip, and 2 short B1 example sentences.`;

      const schema: Record<string, unknown> = {
        type: "object",
        additionalProperties: false,
        required: [
          "summaryDe", "summaryEn", "ruleDe", "ruleEn",
          "whyWrongDe", "whyWrongEn", "memoryTipDe", "exampleSentences",
        ],
        properties: {
          summaryDe: { type: "string" },
          summaryEn: { type: "string" },
          ruleDe: { type: "string" },
          ruleEn: { type: "string" },
          whyWrongDe: { type: "string" },
          whyWrongEn: { type: "string" },
          memoryTipDe: { type: "string" },
          exampleSentences: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["de", "en"],
              properties: { de: { type: "string" }, en: { type: "string" } },
            },
          },
        },
      };

      emit("status", { phase: "Sprachmeister thinking…" });
      const { data } = await runAgyStructured<{
        summaryDe: string;
        summaryEn: string;
        ruleDe: string;
        ruleEn: string;
        whyWrongDe: string;
        whyWrongEn: string;
        memoryTipDe: string;
        exampleSentences: Array<{ de: string; en: string }>;
      }>({
        prompt,
        schema,
        model: settings.agyModel,
        signal,
        previewFields: ["ruleDe", "whyWrongEn", "memoryTipDe"],
        onEvent: ({ event, ...rest }) => emit(event, rest),
      });

      const explanation: MistakeExplanation = {
        questionId: q.id,
        grammarTags: q.grammarTags,
        summaryDe: data.summaryDe,
        summaryEn: data.summaryEn,
        ruleDe: data.ruleDe,
        ruleEn: data.ruleEn,
        whyWrongDe: data.whyWrongDe,
        whyWrongEn: data.whyWrongEn,
        evidenceQuote: q.evidenceQuote,
        memoryTipDe: data.memoryTipDe,
        exampleSentences: data.exampleSentences.slice(0, 3),
        generatedBy: "agy",
        createdAt: new Date().toISOString(),
      };
      emit("done", explanation);
    } catch (err) {
      emit("error", { message: err instanceof Error ? err.message : "Failed to explain mistake." });
    }
    res.end();
  });

  app.post("/api/ai/explain-mistake", async (req, res, next) => {
    try {
      const body = ExplainMistakeSchema.parse(req.body);
      const resolved = resolveQuestion(db, body.questionId);
      if (!resolved) {
        res.status(404).json({ error: "Question not found." });
        return;
      }
      const settings = getAppSettings(db);
      const q = resolved.question;
      const contextText = resolved.passage
        ? resolved.passage.body
        : resolved.audioClip
          ? resolved.audioClip.segments.map((s) => `${s.speaker}: ${s.text}`).join("\n")
          : "";

      const prompt = `You are a warm, precise telc Deutsch B1 tutor. Explain why the learner's answer is wrong and teach the exact rule cleanly.

Subtest: ${SUBTEST_META[q.subtest].labelDe}
Context:
${contextText.slice(0, 1800)}

Prompt: ${q.prompt}
Options: ${q.options.map((o) => `${o.key}) ${o.text}`).join(" | ")}
Learner answer: "${body.userAnswer || "(blank)"}"
Correct answer: "${q.answer}"
Evidence quote: "${q.evidenceQuote}"
Grammar tags: ${q.grammarTags.join(", ")}

Return concise bilingual (German + English) tutoring feedback, one memorable German tip, and 2 short B1 example sentences.`;

      const schema: Record<string, unknown> = {
        type: "object",
        additionalProperties: false,
        required: [
          "summaryDe",
          "summaryEn",
          "ruleDe",
          "ruleEn",
          "whyWrongDe",
          "whyWrongEn",
          "memoryTipDe",
          "exampleSentences",
        ],
        properties: {
          summaryDe: { type: "string" },
          summaryEn: { type: "string" },
          ruleDe: { type: "string" },
          ruleEn: { type: "string" },
          whyWrongDe: { type: "string" },
          whyWrongEn: { type: "string" },
          memoryTipDe: { type: "string" },
          exampleSentences: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["de", "en"],
              properties: {
                de: { type: "string" },
                en: { type: "string" },
              },
            },
          },
        },
      };

      const { data } = await runAgyStructured<{
        summaryDe: string;
        summaryEn: string;
        ruleDe: string;
        ruleEn: string;
        whyWrongDe: string;
        whyWrongEn: string;
        memoryTipDe: string;
        exampleSentences: Array<{ de: string; en: string }>;
      }>({
        prompt,
        schema,
        model: settings.agyModel,
      });

      const explanation: MistakeExplanation = {
        questionId: q.id,
        grammarTags: q.grammarTags,
        summaryDe: data.summaryDe,
        summaryEn: data.summaryEn,
        ruleDe: data.ruleDe,
        ruleEn: data.ruleEn,
        whyWrongDe: data.whyWrongDe,
        whyWrongEn: data.whyWrongEn,
        evidenceQuote: q.evidenceQuote,
        memoryTipDe: data.memoryTipDe,
        exampleSentences: data.exampleSentences.slice(0, 3),
        generatedBy: "agy",
        createdAt: new Date().toISOString(),
      };
      res.json(explanation);
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/writing/submissions", (_req, res) => {
    res.json(listWritingSubmissions(db));
  });

  app.post("/api/ai/grade-writing-stream", async (req, res) => {
    const { emit, signal } = initSse(res);
    try {
      const body = GradeWritingSchema.parse(req.body);
      const promptDef = WRITING_BY_ID.get(body.promptId);
      if (!promptDef) {
        emit("error", { message: "Writing prompt not found." });
        res.end();
        return;
      }

      const settings = getAppSettings(db);
      const wordCount = countWords(body.text);
      const today = todayIsoDate();

      const agyPrompt = buildWritingExaminerPrompt({
        promptDef,
        text: body.text,
        wordCount,
        allowedGrammarTags: Array.from(VALID_GRAMMAR_TAGS),
      });

      const schema: Record<string, unknown> = {
        type: "object",
        additionalProperties: false,
        required: [
          "aufgabenbewaeltigung", "kommunikativeGestaltung", "formaleRichtigkeit",
          "leitpunkteCheck", "errorSpans", "strengthsDe", "improvementsDe",
          "modelRewriteDe", "summaryEn",
        ],
        properties: {
          aufgabenbewaeltigung: { type: "string", enum: ["A", "B", "C", "D"] },
          kommunikativeGestaltung: { type: "string", enum: ["A", "B", "C", "D"] },
          formaleRichtigkeit: { type: "string", enum: ["A", "B", "C", "D"] },
          leitpunkteCheck: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["point", "status", "noteDe"],
              properties: {
                point: { type: "string" },
                status: { type: "string", enum: ["covered", "partial", "missing"] },
                noteDe: { type: "string" },
              },
            },
          },
          errorSpans: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["original", "corrected", "grammarTag", "explanationDe", "explanationEn"],
              properties: {
                original: { type: "string" },
                corrected: { type: "string" },
                grammarTag: { type: "string" },
                explanationDe: { type: "string" },
                explanationEn: { type: "string" },
              },
            },
          },
          strengthsDe: { type: "array", items: { type: "string" } },
          improvementsDe: { type: "array", items: { type: "string" } },
          modelRewriteDe: { type: "string" },
          summaryEn: { type: "string" },
        },
      };

      emit("status", { phase: "Evaluating letter against telc B1 rubric…" });
      const { data } = await runAgyStructured<{
        aufgabenbewaeltigung: WritingGradeLetter;
        kommunikativeGestaltung: WritingGradeLetter;
        formaleRichtigkeit: WritingGradeLetter;
        leitpunkteCheck: WritingEvaluation["leitpunkteCheck"];
        errorSpans: Array<{
          original: string;
          corrected: string;
          grammarTag: string;
          explanationDe: string;
          explanationEn: string;
        }>;
        strengthsDe: string[];
        improvementsDe: string[];
        modelRewriteDe: string;
        summaryEn: string;
      }>({
        prompt: agyPrompt,
        schema,
        model: settings.agyModel,
        timeoutMs: 120_000,
        signal,
        previewFields: ["summaryEn", "modelRewriteDe"],
        onEvent: ({ event, ...rest }) => emit(event, rest),
      });

      const normalizedSpans: WritingEvaluation["errorSpans"] = data.errorSpans.map((span) => ({
        original: span.original,
        corrected: span.corrected,
        grammarTag: sanitizeGrammarTags([span.grammarTag], ["adjektivdeklination"])[0],
        explanationDe: span.explanationDe,
        explanationEn: span.explanationEn,
      }));

      const evaluation: WritingEvaluation = calibrateWritingEvaluation({
        wordCount,
        aufgabenbewaeltigung: data.aufgabenbewaeltigung,
        kommunikativeGestaltung: data.kommunikativeGestaltung,
        formaleRichtigkeit: data.formaleRichtigkeit,
        leitpunkteCheck: data.leitpunkteCheck,
        errorSpans: normalizedSpans,
        strengthsDe: data.strengthsDe,
        improvementsDe: data.improvementsDe,
        modelRewriteDe: data.modelRewriteDe,
        summaryEn: data.summaryEn,
      });

      const submission: WritingSubmission = {
        id: newId("wrt"),
        promptId: promptDef.id,
        examId: promptDef.examId,
        realmId: promptDef.realmId,
        register: promptDef.register,
        text: body.text,
        wordCount,
        submittedAt: new Date().toISOString(),
        durationSeconds: Math.round(body.durationSeconds ?? 0),
        evaluation,
      };
      withTransaction(db, () => {
        insertWritingSubmission(db, submission);
        const seenTags = new Set<GrammarTag>();
        for (const span of normalizedSpans) {
          if (seenTags.has(span.grammarTag)) continue;
          seenTags.add(span.grammarTag);
          const mistakeId = `writing_${submission.id}_${span.grammarTag}`;
          upsertMistakeEntry(
            db,
            applySm2Wrong(
              getMistakeEntry(db, mistakeId),
              {
                questionId: mistakeId,
                subtest: "schreiben",
                grammarTags: [span.grammarTag],
                topicTags: ["schreiben", promptDef.register],
                correctAnswer: span.corrected,
                source: "writing",
                customNote: `${span.original} → ${span.corrected} (${span.explanationDe})`,
              },
              span.original,
              today,
            ),
          );
        }
        const xpGain = 45 + (evaluation.totalScore >= 27 ? 25 : 0);
        recordDailyActivity(db, today, {
          minutesPracticed: Math.max(2, Math.round((body.durationSeconds ?? 900) / 60)),
          xpEarned: xpGain,
          subtest: "schreiben",
          writingSubmissions: 1,
        });
        const profile = getUserProfile(db);
        updateUserProfile(db, { xp: profile.xp + xpGain });
        computeStreakAndSyncProfile(db, today);
      });

      emit("done", { submission, evaluation });
    } catch (err) {
      emit("error", { message: err instanceof Error ? err.message : "Failed to grade writing." });
    }
    res.end();
  });

  app.post("/api/ai/grade-writing", async (req, res, next) => {
    try {
      const body = GradeWritingSchema.parse(req.body);
      const promptDef = WRITING_BY_ID.get(body.promptId);
      if (!promptDef) {
        res.status(404).json({ error: "Writing prompt not found." });
        return;
      }

      const settings = getAppSettings(db);
      const wordCount = countWords(body.text);
      const today = todayIsoDate();

      const agyPrompt = buildWritingExaminerPrompt({
        promptDef,
        text: body.text,
        wordCount,
        allowedGrammarTags: Array.from(VALID_GRAMMAR_TAGS),
      });

      const schema: Record<string, unknown> = {
        type: "object",
        additionalProperties: false,
        required: [
          "aufgabenbewaeltigung",
          "kommunikativeGestaltung",
          "formaleRichtigkeit",
          "leitpunkteCheck",
          "errorSpans",
          "strengthsDe",
          "improvementsDe",
          "modelRewriteDe",
          "summaryEn",
        ],
        properties: {
          aufgabenbewaeltigung: { type: "string", enum: ["A", "B", "C", "D"] },
          kommunikativeGestaltung: { type: "string", enum: ["A", "B", "C", "D"] },
          formaleRichtigkeit: { type: "string", enum: ["A", "B", "C", "D"] },
          leitpunkteCheck: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["point", "status", "noteDe"],
              properties: {
                point: { type: "string" },
                status: { type: "string", enum: ["covered", "partial", "missing"] },
                noteDe: { type: "string" },
              },
            },
          },
          errorSpans: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["original", "corrected", "grammarTag", "explanationDe", "explanationEn"],
              properties: {
                original: { type: "string" },
                corrected: { type: "string" },
                grammarTag: { type: "string" },
                explanationDe: { type: "string" },
                explanationEn: { type: "string" },
              },
            },
          },
          strengthsDe: { type: "array", items: { type: "string" } },
          improvementsDe: { type: "array", items: { type: "string" } },
          modelRewriteDe: { type: "string" },
          summaryEn: { type: "string" },
        },
      };

      const { data } = await runAgyStructured<{
        aufgabenbewaeltigung: WritingGradeLetter;
        kommunikativeGestaltung: WritingGradeLetter;
        formaleRichtigkeit: WritingGradeLetter;
        leitpunkteCheck: WritingEvaluation["leitpunkteCheck"];
        errorSpans: Array<{
          original: string;
          corrected: string;
          grammarTag: string;
          explanationDe: string;
          explanationEn: string;
        }>;
        strengthsDe: string[];
        improvementsDe: string[];
        modelRewriteDe: string;
        summaryEn: string;
      }>({
        prompt: agyPrompt,
        schema,
        model: settings.agyModel,
        timeoutMs: 120_000,
      });

      const normalizedSpans: WritingEvaluation["errorSpans"] = data.errorSpans.map((span) => ({
        original: span.original,
        corrected: span.corrected,
        grammarTag: sanitizeGrammarTags([span.grammarTag], ["adjektivdeklination"])[0],
        explanationDe: span.explanationDe,
        explanationEn: span.explanationEn,
      }));

      const evaluation: WritingEvaluation = calibrateWritingEvaluation({
        wordCount,
        aufgabenbewaeltigung: data.aufgabenbewaeltigung,
        kommunikativeGestaltung: data.kommunikativeGestaltung,
        formaleRichtigkeit: data.formaleRichtigkeit,
        leitpunkteCheck: data.leitpunkteCheck,
        errorSpans: normalizedSpans,
        strengthsDe: data.strengthsDe,
        improvementsDe: data.improvementsDe,
        modelRewriteDe: data.modelRewriteDe,
        summaryEn: data.summaryEn,
      });

      const submission: WritingSubmission = {
        id: newId("wrt"),
        promptId: promptDef.id,
        examId: promptDef.examId,
        realmId: promptDef.realmId,
        register: promptDef.register,
        text: body.text,
        wordCount,
        submittedAt: new Date().toISOString(),
        durationSeconds: Math.round(body.durationSeconds ?? 0),
        evaluation,
      };
      withTransaction(db, () => {
        insertWritingSubmission(db, submission);

        // Log unique grammar error tags to mistake_ledger (source: "writing")
        const seenTags = new Set<GrammarTag>();
        for (const span of normalizedSpans) {
          if (seenTags.has(span.grammarTag)) continue;
          seenTags.add(span.grammarTag);
          const mistakeId = `writing_${submission.id}_${span.grammarTag}`;
          upsertMistakeEntry(
            db,
            applySm2Wrong(
              getMistakeEntry(db, mistakeId),
              {
                questionId: mistakeId,
                subtest: "schreiben",
                grammarTags: [span.grammarTag],
                topicTags: ["schreiben", promptDef.register],
                correctAnswer: span.corrected,
                source: "writing",
                customNote: `${span.original} → ${span.corrected} (${span.explanationDe})`,
              },
              span.original,
              today,
            ),
          );
        }

        const xpGain = 45 + (evaluation.totalScore >= 27 ? 25 : 0);
        recordDailyActivity(db, today, {
          minutesPracticed: Math.max(2, Math.round((body.durationSeconds ?? 900) / 60)),
          xpEarned: xpGain,
          subtest: "schreiben",
          writingSubmissions: 1,
        });
        const profile = getUserProfile(db);
        updateUserProfile(db, { xp: profile.xp + xpGain });
        computeStreakAndSyncProfile(db, today);
      });

      res.json({ submission, evaluation });
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // Hyper-Realistic AI Avatar (Simli Trinity-2, wav2arkit Neural Lip-Sync) & Gemini Live 1
  // -------------------------------------------------------------------------

  // Pre-warm local ARM64 CPU neural lip-sync model if installed (skip inside automated tests)
  if (!process.env.NODE_TEST_CONTEXT && process.env.NODE_ENV !== "test") {
    wav2ArkitService.warmup();
  }

  app.get("/api/avatar/lipsync-status", (_req, res) => {
    res.json({
      neuralAvailable: wav2ArkitService.isAvailable(),
      model: "wav2arkit_cpu",
      fps: 30,
    });
  });

  app.post("/api/avatar/wav2arkit", async (req, res) => {
    if (!wav2ArkitService.isAvailable()) {
      res.status(503).json({ error: "Local wav2arkit neural lip-sync model is not installed." });
      return;
    }
    try {
      const b64 = typeof req.body?.b64 === "string" ? req.body.b64 : "";
      const gain = req.body?.gain !== false;
      if (!b64) {
        res.status(400).json({ error: "Missing base64 float32 audio payload." });
        return;
      }
      const audioBytes = Buffer.from(b64, "base64");
      const result = await wav2ArkitService.infer(audioBytes, gain);
      res.json(result);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : "wav2arkit inference failed.",
      });
    }
  });

  app.post("/api/avatar/simli-token", async (req, res, next) => {
    try {
      const body = SimliTokenSchema.parse(req.body ?? {});
      const settings = getAppSettings(db);
      const apiKey = (settings.simliApiKey || process.env.SIMLI_API_KEY || "").trim();
      if (!apiKey) {
        res.status(400).json({
          error:
            "Simli API key is not configured. Get 50 free minutes/month (no card) at app.simli.com and add your key in Settings -> AI Avatar.",
        });
        return;
      }
      const persona = AVATAR_PERSONAS[(body.personaId ?? settings.avatarPersona) as AvatarPersonaId] ?? AVATAR_PERSONAS.anna;
      const faceId = (body.faceId || settings.simliFaceId || persona.simliFaceId).trim();
      const tokenRes = await generateSimliSessionToken({
        apiKey,
        config: {
          faceId,
          handleSilence: true,
          maxSessionLength: 900,
          maxIdleTime: 180,
          streaming_width: 768,
          streaming_height: 768,
          avatar_position_x: 0.5,
          avatar_position_y: 1.0,
        },
      });
      res.json({
        session_token: tokenRes.session_token,
        faceId,
        warnings: tokenRes.warnings ?? [],
      });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/avatar/anam-token", async (req, res, next) => {
    try {
      const personaId = (req.body?.personaId ?? "anna") as AvatarPersonaId;
      const avatarId = typeof req.body?.avatarId === "string" ? req.body.avatarId : undefined;
      const settings = getAppSettings(db);
      const apiKey = (settings.anamApiKey || process.env.ANAM_API_KEY || "").trim();
      if (!apiKey) {
        res.status(400).json({
          error:
            "Anam API key is not configured. Get 30 free minutes/month (no card) at lab.anam.ai and add your key in Settings -> AI Avatar.",
        });
        return;
      }
      const tokenRes = await requestAnamSessionToken({
        apiKey,
        personaId,
        avatarId: avatarId || settings.anamAvatarId,
      });
      res.json(tokenRes);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/avatar/liveavatar-token", async (req, res, next) => {
    try {
      const personaId = (req.body?.personaId ?? "anna") as AvatarPersonaId;
      const avatarId = typeof req.body?.avatarId === "string" ? req.body.avatarId : undefined;
      const settings = getAppSettings(db);
      const apiKey = (settings.liveavatarApiKey || process.env.LIVEAVATAR_API_KEY || "").trim();
      if (!apiKey) {
        res.status(400).json({
          error:
            "HeyGen LiveAvatar API key is not configured. Sign up free at app.liveavatar.com and add your key in Settings -> AI Avatar.",
        });
        return;
      }
      const sandbox =
        typeof req.body?.sandbox === "boolean" ? req.body.sandbox : settings.liveavatarSandbox;
      const tokenRes = await requestLiveAvatarSessionToken({
        apiKey,
        personaId,
        avatarId: avatarId || settings.liveavatarAvatarId,
        sandbox,
      });
      res.json(tokenRes);
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/speaking/live-session", async (req, res, next) => {
    try {
      const body = LiveSpeakingSessionSchema.parse(req.body ?? {});
      const session = getSpeakingSession(db, body.sessionId);
      if (!session) {
        res.status(404).json({ error: "Speaking session not found." });
        return;
      }
      const scenario = SPEAKING_BY_ID.get(session.scenarioId);
      if (!scenario) {
        res.status(404).json({ error: "Speaking scenario not found." });
        return;
      }
      const settings = getAppSettings(db);
      const geminiApiKey = (settings.geminiApiKey || process.env.GEMINI_API_KEY || "").trim();
      if (!geminiApiKey) {
        res.status(400).json({
          error: "Gemini API key is required for real-time voice-to-voice oral exam mode (Free Tier works!). Add your key in Settings.",
        });
        return;
      }

      const persona = AVATAR_PERSONAS[body.personaId as AvatarPersonaId] ?? AVATAR_PERSONAS.anna;
      const partnerCard =
        session.selectedCard === "A"
          ? scenario.part2.candidateBCard
          : scenario.part2.candidateACard;
      const candidateCard =
        session.selectedCard === "A"
          ? scenario.part2.candidateACard
          : scenario.part2.candidateBCard;

      const systemInstruction = [
        `Du bist ${persona.name}, ${persona.gender === "female" ? "eine sehr authentische, ruhige und freundliche deutsche Prüferin und Gesprächspartnerin" : "ein sehr authentischer, freundlicher deutscher Gesprächspartner und Prüfer"} in einer echten mündlichen telc Deutsch B1 Prüfung.`,
        `Sprich ausschließlich natürliches, klares, alltagstaugliches Hochdeutsch auf B1-Niveau — wie ein echter Mensch im Prüfungsraum, nicht steif und nicht wie ein Textbuch. Antworte meistens kurz und natürlich (2–4 Sätze pro Turn) und stelle am Ende eine natürliche Rückfrage oder gehe zum nächsten Gesprächsschritt über.`,
        `Wichtig: Korrigiere den Kandidaten während des Gesprächs nicht ständig. Merke dir Fehler für später, bleib aber im natürlichen Prüfungsfluss. Wenn der Kandidat stockt, gib eine kurze, freundliche Hilfestellung auf Deutsch.`,
        `Szenario: "${scenario.title}"`,
        `Aktueller Prüfungsteil: Teil ${body.part}`,
        `Teil 1 — Kontaktaufnahme (15 P.): Themen sind ${scenario.part1Topics.join(", ")}.`,
        `Teil 2 — Gespräch über ein Thema (30 P.): Thema „${scenario.part2.topicDe}“. Der Kandidat hat Karte ${session.selectedCard} („${candidateCard.titleDe}“). Deine Karte (Gegenperspektive) ist von ${partnerCard.authorRole}: „${partnerCard.statementDe}“.`,
        `Teil 3 — Gemeinsam etwas planen (30 P.): Aufgabe: ${scenario.part3.taskDe}. Situation: ${scenario.part3.situationDe}. Wichtige Punkte: ${scenario.part3.checklistDe.join("; ")}.`,
        `Beginne bei Gesprächsstart sofort freundlich auf Deutsch und führe das Gespräch passend zu Teil ${body.part}.`,
      ].join("\n");

      // Prefer Live Interactions API (v1beta) with interaction-scoped ephemeral auth_token
      const interactionResp = await fetch(
        "https://generativelanguage.googleapis.com/v1beta/interactions",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiApiKey,
          },
          body: JSON.stringify({
            model: "gemini-live-1",
            store: false,
            system_instruction: systemInstruction,
            generation_config: {
              thinking_level: "minimal",
              speech_config: [{ voice: persona.geminiVoice, language: "de-DE" }],
            },
          }),
        },
      );

      if (!interactionResp.ok) {
        const errText = await interactionResp.text().catch(() => "");
        // Fallback: mint a BidiGenerateContent constrained ephemeral token
        const expireTime = new Date(Date.now() + 30 * 60_000).toISOString();
        const bidiTokenResp = await fetch(
          "https://generativelanguage.googleapis.com/v1beta/auth_tokens",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": geminiApiKey,
            },
            body: JSON.stringify({
              uses: 1,
              expireTime,
              bidiGenerateContentSetup: {
                model: "models/gemini-live-1",
                generationConfig: {
                  responseModalities: ["AUDIO"],
                  speechConfig: {
                    voiceConfig: {
                      prebuiltVoiceConfig: {
                        voiceName: persona.geminiVoice,
                      },
                    },
                  },
                },
                systemInstruction: { parts: [{ text: systemInstruction }] },
                inputAudioTranscription: {},
                outputAudioTranscription: {},
              },
            }),
          },
        );
        if (!bidiTokenResp.ok) {
          const bidiErr = await bidiTokenResp.text().catch(() => "");
          res.status(502).json({
            error: `Gemini Live session failed (${interactionResp.status}/${bidiTokenResp.status}): ${errText.slice(0, 200)} ${bidiErr.slice(0, 200)}`.trim(),
          });
          return;
        }
        const bidiTokenData = (await bidiTokenResp.json()) as { name?: string };
        res.json({
          surface: "bidi",
          model: "gemini-live-1",
          authToken: bidiTokenData.name ?? "",
          voice: persona.geminiVoice,
          personaId: persona.id,
          systemInstruction,
        });
        return;
      }

      const interaction = (await interactionResp.json()) as { id?: string };
      if (!interaction.id) {
        res.status(502).json({ error: "Gemini Live returned no interaction id." });
        return;
      }

      const authResp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/interactions/${encodeURIComponent(interaction.id)}/auth_tokens`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": geminiApiKey,
          },
          body: JSON.stringify({}),
        },
      );
      if (!authResp.ok) {
        const errText = await authResp.text().catch(() => "");
        res.status(502).json({
          error: `Could not mint Gemini Live ephemeral token (${authResp.status}): ${errText.slice(0, 200)}`,
        });
        return;
      }
      const authData = (await authResp.json()) as { auth_token?: string };
      res.json({
        surface: "interactions",
        model: "gemini-live-1",
        interactionId: interaction.id,
        authToken: authData.auth_token ?? "",
        voice: persona.geminiVoice,
        personaId: persona.id,
        systemInstruction,
      });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/speaking/sessions/:id/sync-transcript", (req, res, next) => {
    try {
      const sessionId = paramStr(req.params.id);
      const body = SyncSpeakingTranscriptSchema.parse(req.body ?? {});
      const session = getSpeakingSession(db, sessionId);
      if (!session) {
        res.status(404).json({ error: "Speaking session not found." });
        return;
      }
      if (session.status === "completed") {
        res.json(toPublicSpeakingSession(session));
        return;
      }
      const mappedTurns: SpeakingTurn[] = body.turns.map((t) => ({
        id: t.id || newId("turn"),
        part: t.part,
        speaker: t.speaker,
        text: t.text.trim(),
        voice: (t.voice as GermanNeuralVoice | undefined) || undefined,
        timestamp: t.timestamp || new Date().toISOString(),
      }));
      const updated = updateSpeakingSession(db, {
        ...session,
        currentPart: body.currentPart ?? session.currentPart,
        turns: mappedTurns,
      });
      res.json(toPublicSpeakingSession(updated));
    } catch (err) {
      next(err);
    }
  });

  app.get("/api/speaking/sessions", (_req, res) => {
    res.json(listSpeakingSessions(db));
  });

  app.post("/api/speaking/sessions", (req, res, next) => {
    try {
      const body = CreateSpeakingSessionSchema.parse(req.body);
      const scenario = SPEAKING_BY_ID.get(body.scenarioId);
      if (!scenario) {
        res.status(404).json({ error: "Speaking scenario not found." });
        return;
      }

      const initialPart: 1 | 2 | 3 =
        body.mode === "part2" ? 2 : body.mode === "part3" ? 3 : 1;
      const openingText =
        initialPart === 1
          ? `Guten Tag und herzlich willkommen zur mündlichen Prüfung telc Deutsch B1! Ich bin Ihre Gesprächspartnerin. Im ersten Teil möchten wir uns kurz kennenlernen. Erzählen Sie doch bitte ein bisschen über sich: ${scenario.part1Topics.slice(0, 3).join(", ")}.`
          : initialPart === 2
            ? `Gut, kommen wir zu Teil 2: „${scenario.part2.topicDe}“. Ich habe eine andere Meinung gelesen als Sie. Bitte fassen Sie zuerst kurz zusammen, was Ihre Person auf Karte ${body.selectedCard} sagt, und sagen Sie dann Ihre eigene Meinung.`
            : `Sehr gut! Jetzt zu Teil 3 — wir planen etwas gemeinsam: ${scenario.part3.taskDe}. Haben Sie schon eine Idee, wie wir anfangen könnten?`;

      const openingTurn: SpeakingTurn = {
        id: newId("turn"),
        part: initialPart,
        speaker: "examiner",
        text: openingText,
        voice: "de-DE-SeraphinaMultilingualNeural",
        timestamp: new Date().toISOString(),
        hintDe:
          initialPart === 1
            ? "Stellen Sie sich kurz vor (Name, Wohnort, Beruf/Studium, Hobbys)."
            : initialPart === 2
              ? "Fassen Sie den Standpunkt Ihrer Karte in 2–3 Sätzen zusammen."
              : "Machen Sie einen konkreten Vorschlag mit „Wir könnten …“ oder „Wie wäre es, wenn …?“.",
      };

      const stored = createSpeakingSession(db, {
        id: newId("spk"),
        scenarioId: scenario.id,
        examId: scenario.examId,
        realmId: scenario.realmId,
        mode: body.mode,
        selectedCard: body.selectedCard,
        currentPart: initialPart,
        turns: [openingTurn],
        status: "in_progress",
        startedAt: new Date().toISOString(),
        completedAt: null,
        durationSeconds: 0,
        agyConversationId: null,
      });

      res.status(201).json(toPublicSpeakingSession(stored));
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/ai/speaking/turn-stream", async (req, res) => {
    const { emit, signal } = initSse(res);
    try {
      const body = SpeakingTurnSchema.parse(req.body);
      const session = getSpeakingSession(db, body.sessionId);
      if (!session) {
        emit("error", { message: "Speaking session not found." });
        res.end();
        return;
      }
      if (session.status === "completed") {
        emit("error", { message: "Speaking session is already completed." });
        res.end();
        return;
      }
      const scenario = SPEAKING_BY_ID.get(session.scenarioId);
      if (!scenario) {
        emit("error", { message: "Speaking scenario not found." });
        res.end();
        return;
      }

      const settings = getAppSettings(db);
      const partnerCard =
        session.selectedCard === "A"
          ? scenario.part2.candidateBCard
          : scenario.part2.candidateACard;

      const candidateTurn: SpeakingTurn = {
        id: newId("turn"),
        part: body.part,
        speaker: "candidate",
        text: body.candidateText.trim(),
        timestamp: new Date().toISOString(),
      };

      const recentContext = [...session.turns.slice(-6), candidateTurn]
        .map((t) => `[Teil ${t.part}] ${t.speaker}: ${t.text}`)
        .join("\n");

      const prompt = session.agyConversationId
        ? `Continue the telc Deutsch B1 oral exam roleplay naturally in German (2-4 concise spoken sentences).
Current part: Teil ${body.part}.
Candidate just said: "${body.candidateText.trim()}"
Respond as the friendly B1 partner/examiner, react directly, and ask one natural follow-up question or suggest the next step. Also include a short German hint (examinerHintDe) to help the candidate reply.`
        : `You are acting as the friendly German speaking partner & examiner in a telc Deutsch B1 oral exam.
Scenario: ${scenario.title}
Part 1 topics: ${scenario.part1Topics.join(", ")}
Part 2 topic: ${scenario.part2.topicDe} — Your card position: ${partnerCard.authorRole}: "${partnerCard.statementDe}"
Part 3 planning task: ${scenario.part3.taskDe} (${scenario.part3.situationDe}). Checklist: ${scenario.part3.checklistDe.join("; ")}

Conversation so far:
${recentContext}

Respond naturally in German (2-4 concise B1 spoken sentences) for Teil ${body.part}. React to what the candidate said and ask a follow-up question or propose/negotiate a detail. Provide a short examinerHintDe tip.`;

      const schema: Record<string, unknown> = {
        type: "object",
        additionalProperties: false,
        required: ["replyDe", "examinerHintDe"],
        properties: {
          replyDe: { type: "string" },
          examinerHintDe: { type: "string" },
        },
      };

      emit("status", { phase: "Partner thinking…" });
      const { data, conversationId } = await runAgyStructured<{
        replyDe: string;
        examinerHintDe: string;
      }>({
        prompt,
        schema,
        model: settings.agyModel,
        conversationId: session.agyConversationId ?? undefined,
        signal,
        previewFields: ["replyDe"],
        onEvent: ({ event, ...rest }) => emit(event, rest),
      });

      const partnerTurn: SpeakingTurn = {
        id: newId("turn"),
        part: body.part,
        speaker: body.part === 1 ? "examiner" : "partner",
        text: data.replyDe,
        voice: "de-DE-FlorianMultilingualNeural",
        timestamp: new Date().toISOString(),
        hintDe: data.examinerHintDe,
      };

      const updated = updateSpeakingSession(db, {
        ...session,
        currentPart: body.part,
        turns: [...session.turns, candidateTurn, partnerTurn],
        agyConversationId: conversationId || session.agyConversationId,
      });

      emit("done", {
        session: toPublicSpeakingSession(updated),
        partnerTurn,
        examinerHintDe: data.examinerHintDe,
      });
    } catch (err) {
      emit("error", { message: err instanceof Error ? err.message : "Speaking turn failed." });
    }
    res.end();
  });

  app.post("/api/ai/speaking/turn", async (req, res, next) => {
    try {
      const body = SpeakingTurnSchema.parse(req.body);
      const session = getSpeakingSession(db, body.sessionId);
      if (!session) {
        res.status(404).json({ error: "Speaking session not found." });
        return;
      }
      if (session.status === "completed") {
        res.status(409).json({ error: "Speaking session is already completed." });
        return;
      }
      const scenario = SPEAKING_BY_ID.get(session.scenarioId);
      if (!scenario) {
        res.status(404).json({ error: "Speaking scenario not found." });
        return;
      }

      const settings = getAppSettings(db);
      const partnerCard =
        session.selectedCard === "A"
          ? scenario.part2.candidateBCard
          : scenario.part2.candidateACard;

      const candidateTurn: SpeakingTurn = {
        id: newId("turn"),
        part: body.part,
        speaker: "candidate",
        text: body.candidateText.trim(),
        timestamp: new Date().toISOString(),
      };

      const recentContext = [...session.turns.slice(-6), candidateTurn]
        .map((t) => `[Teil ${t.part}] ${t.speaker}: ${t.text}`)
        .join("\n");

      const prompt = session.agyConversationId
        ? `Continue the telc Deutsch B1 oral exam roleplay naturally in German (2-4 concise spoken sentences).
Current part: Teil ${body.part}.
Candidate just said: "${body.candidateText.trim()}"
Respond as the friendly B1 partner/examiner, react directly, and ask one natural follow-up question or suggest the next step. Also include a short German hint (examinerHintDe) to help the candidate reply.`
        : `You are acting as the friendly German speaking partner & examiner in a telc Deutsch B1 oral exam.
Scenario: ${scenario.title}
Part 1 topics: ${scenario.part1Topics.join(", ")}
Part 2 topic: ${scenario.part2.topicDe} — Your card position: ${partnerCard.authorRole}: "${partnerCard.statementDe}"
Part 3 planning task: ${scenario.part3.taskDe} (${scenario.part3.situationDe}). Checklist: ${scenario.part3.checklistDe.join("; ")}

Conversation so far:
${recentContext}

Respond naturally in German (2-4 concise B1 spoken sentences) for Teil ${body.part}. React to what the candidate said and ask a follow-up question or propose/negotiate a detail. Provide a short examinerHintDe tip.`;

      const schema: Record<string, unknown> = {
        type: "object",
        additionalProperties: false,
        required: ["replyDe", "examinerHintDe"],
        properties: {
          replyDe: { type: "string" },
          examinerHintDe: { type: "string" },
        },
      };

      const { data, conversationId } = await runAgyStructured<{
        replyDe: string;
        examinerHintDe: string;
      }>({
        prompt,
        schema,
        model: settings.agyModel,
        conversationId: session.agyConversationId ?? undefined,
      });

      const partnerTurn: SpeakingTurn = {
        id: newId("turn"),
        part: body.part,
        speaker: body.part === 1 ? "examiner" : "partner",
        text: data.replyDe,
        voice: "de-DE-FlorianMultilingualNeural",
        timestamp: new Date().toISOString(),
        hintDe: data.examinerHintDe,
      };

      const updated = updateSpeakingSession(db, {
        ...session,
        currentPart: body.part,
        turns: [...session.turns, candidateTurn, partnerTurn],
        agyConversationId: conversationId || session.agyConversationId,
      });

      res.json({
        session: toPublicSpeakingSession(updated),
        partnerTurn,
        examinerHintDe: data.examinerHintDe,
      });
    } catch (err) {
      next(err);
    }
  });

  app.post("/api/ai/speaking/evaluate-stream", async (req, res) => {
    const { emit, signal } = initSse(res);
    try {
      const body = SpeakingEvaluateSchema.parse(req.body);
      const session = getSpeakingSession(db, body.sessionId);
      if (!session) {
        emit("error", { message: "Speaking session not found." });
        res.end();
        return;
      }
      if (session.status === "completed") {
        emit("error", { message: "Speaking session has already been evaluated." });
        res.end();
        return;
      }
      const scenario = SPEAKING_BY_ID.get(session.scenarioId);
      const settings = getAppSettings(db);
      const today = todayIsoDate();

      const prompt = buildSpeakingExaminerPrompt({
        scenario,
        selectedCard: session.selectedCard,
        turns: session.turns,
      });

      const gradeEnum = { type: "string", enum: ["A", "B", "C", "D"] };
      const partGradeSchema = {
        type: "object",
        additionalProperties: false,
        required: [
          "ausdrucksfaehigkeit",
          "aufgabenbewaeltigung",
          "formaleRichtigkeit",
          "ausspracheHinweis",
        ],
        properties: {
          ausdrucksfaehigkeit: gradeEnum,
          aufgabenbewaeltigung: gradeEnum,
          formaleRichtigkeit: gradeEnum,
          ausspracheHinweis: gradeEnum,
        },
      };

      const schema: Record<string, unknown> = {
        type: "object",
        additionalProperties: false,
        required: [
          "matrix", "feedbackDe", "corrections", "suggestedPhrasesDe", "summaryEn",
        ],
        properties: {
          matrix: {
            type: "object",
            additionalProperties: false,
            required: ["part1", "part2", "part3"],
            properties: {
              part1: partGradeSchema,
              part2: partGradeSchema,
              part3: partGradeSchema,
            },
          },
          feedbackDe: {
            type: "object",
            additionalProperties: false,
            required: [
              "ausdrucksfaehigkeit", "aufgabenbewaeltigung",
              "formaleRichtigkeit", "ausspracheHinweis",
            ],
            properties: {
              ausdrucksfaehigkeit: { type: "string" },
              aufgabenbewaeltigung: { type: "string" },
              formaleRichtigkeit: { type: "string" },
              ausspracheHinweis: { type: "string" },
            },
          },
          corrections: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["original", "improved", "explanationEn"],
              properties: { original: { type: "string" }, improved: { type: "string" }, explanationEn: { type: "string" } },
            },
          },
          suggestedPhrasesDe: { type: "array", items: { type: "string" } },
          summaryEn: { type: "string" },
        },
      };

      emit("status", { phase: "Grading oral exam on official telc B1 matrix (/75)…" });
      const { data } = await runAgyStructured<{
        matrix: SpeakingPartGradesInput;
        feedbackDe: {
          ausdrucksfaehigkeit: string;
          aufgabenbewaeltigung: string;
          formaleRichtigkeit: string;
          ausspracheHinweis: string;
        };
        corrections: SpeakingEvaluation["corrections"];
        suggestedPhrasesDe: string[];
        summaryEn: string;
      }>({
        prompt,
        schema,
        model: settings.agyModel,
        timeoutMs: 120_000,
        signal,
        previewFields: ["summaryEn"],
        onEvent: ({ event, ...rest }) => emit(event, rest),
      });

      const evaluation: SpeakingEvaluation = computeOfficialSpeakingEvaluation({
        turns: session.turns,
        matrix: data.matrix,
        feedbackDe: data.feedbackDe,
        corrections: data.corrections,
        suggestedPhrasesDe: data.suggestedPhrasesDe,
        summaryEn: data.summaryEn,
      });

      const durationSeconds = Math.max(60, Math.round((Date.now() - Date.parse(session.startedAt)) / 1000));
      const updated = withTransaction(db, () => {
        const saved = updateSpeakingSession(db, {
          ...session,
          status: "completed",
          completedAt: new Date().toISOString(),
          durationSeconds,
          evaluation,
        });
        const xpGain = 50 + (evaluation.passed ? 25 : 0);
        recordDailyActivity(db, today, {
          minutesPracticed: Math.max(2, Math.round(durationSeconds / 60)),
          xpEarned: xpGain,
          subtest: "sprechen",
          speakingSessions: 1,
        });
        const profile = getUserProfile(db);
        updateUserProfile(db, { xp: profile.xp + xpGain });
        computeStreakAndSyncProfile(db, today);
        return saved;
      });

      emit("done", { session: toPublicSpeakingSession(updated), evaluation });
    } catch (err) {
      emit("error", { message: err instanceof Error ? err.message : "Could not evaluate oral session." });
    }
    res.end();
  });

  app.post("/api/ai/speaking/evaluate", async (req, res, next) => {
    try {
      const body = SpeakingEvaluateSchema.parse(req.body);
      const session = getSpeakingSession(db, body.sessionId);
      if (!session) {
        res.status(404).json({ error: "Speaking session not found." });
        return;
      }
      if (session.status === "completed") {
        res.status(409).json({ error: "Speaking session has already been evaluated." });
        return;
      }
      const scenario = SPEAKING_BY_ID.get(session.scenarioId);
      const settings = getAppSettings(db);
      const today = todayIsoDate();

      const prompt = buildSpeakingExaminerPrompt({
        scenario,
        selectedCard: session.selectedCard,
        turns: session.turns,
      });

      const gradeEnum = { type: "string", enum: ["A", "B", "C", "D"] };
      const partGradeSchema = {
        type: "object",
        additionalProperties: false,
        required: [
          "ausdrucksfaehigkeit",
          "aufgabenbewaeltigung",
          "formaleRichtigkeit",
          "ausspracheHinweis",
        ],
        properties: {
          ausdrucksfaehigkeit: gradeEnum,
          aufgabenbewaeltigung: gradeEnum,
          formaleRichtigkeit: gradeEnum,
          ausspracheHinweis: gradeEnum,
        },
      };

      const schema: Record<string, unknown> = {
        type: "object",
        additionalProperties: false,
        required: [
          "matrix",
          "feedbackDe",
          "corrections",
          "suggestedPhrasesDe",
          "summaryEn",
        ],
        properties: {
          matrix: {
            type: "object",
            additionalProperties: false,
            required: ["part1", "part2", "part3"],
            properties: {
              part1: partGradeSchema,
              part2: partGradeSchema,
              part3: partGradeSchema,
            },
          },
          feedbackDe: {
            type: "object",
            additionalProperties: false,
            required: [
              "ausdrucksfaehigkeit",
              "aufgabenbewaeltigung",
              "formaleRichtigkeit",
              "ausspracheHinweis",
            ],
            properties: {
              ausdrucksfaehigkeit: { type: "string" },
              aufgabenbewaeltigung: { type: "string" },
              formaleRichtigkeit: { type: "string" },
              ausspracheHinweis: { type: "string" },
            },
          },
          corrections: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["original", "improved", "explanationEn"],
              properties: {
                original: { type: "string" },
                improved: { type: "string" },
                explanationEn: { type: "string" },
              },
            },
          },
          suggestedPhrasesDe: { type: "array", items: { type: "string" } },
          summaryEn: { type: "string" },
        },
      };

      const { data } = await runAgyStructured<{
        matrix: SpeakingPartGradesInput;
        feedbackDe: {
          ausdrucksfaehigkeit: string;
          aufgabenbewaeltigung: string;
          formaleRichtigkeit: string;
          ausspracheHinweis: string;
        };
        corrections: SpeakingEvaluation["corrections"];
        suggestedPhrasesDe: string[];
        summaryEn: string;
      }>({
        prompt,
        schema,
        model: settings.agyModel,
        timeoutMs: 120_000,
      });

      const evaluation: SpeakingEvaluation = computeOfficialSpeakingEvaluation({
        turns: session.turns,
        matrix: data.matrix,
        feedbackDe: data.feedbackDe,
        corrections: data.corrections,
        suggestedPhrasesDe: data.suggestedPhrasesDe,
        summaryEn: data.summaryEn,
      });

      const durationSeconds = Math.max(
        60,
        Math.round((Date.now() - Date.parse(session.startedAt)) / 1000),
      );
      const updated = withTransaction(db, () => {
        const saved = updateSpeakingSession(db, {
          ...session,
          status: "completed",
          completedAt: new Date().toISOString(),
          durationSeconds,
          evaluation,
        });

        const xpGain = 50 + (evaluation.passed ? 25 : 0);
        recordDailyActivity(db, today, {
          minutesPracticed: Math.max(2, Math.round(durationSeconds / 60)),
          xpEarned: xpGain,
          subtest: "sprechen",
          speakingSessions: 1,
        });
        const profile = getUserProfile(db);
        updateUserProfile(db, { xp: profile.xp + xpGain });
        computeStreakAndSyncProfile(db, today);
        return saved;
      });

      res.json({
        session: toPublicSpeakingSession(updated),
        evaluation,
      });
    } catch (err) {
      next(err);
    }
  });

  // -------------------------------------------------------------------------
  // Static SPA serving (production dist/)
  // -------------------------------------------------------------------------

  const distDir = process.env.DEUTSCHDECK_DIST_DIR
    ? path.resolve(process.env.DEUTSCHDECK_DIST_DIR)
    : path.resolve(process.cwd(), "dist");
  if (fs.existsSync(distDir)) {
    app.use(
      "/assets",
      express.static(path.join(distDir, "assets"), {
        maxAge: "1y",
        immutable: true,
      }),
    );
    app.use(
      "/art",
      express.static(path.join(distDir, "art"), {
        maxAge: "7d",
      }),
    );
    app.use(
      "/audio",
      express.static(path.join(distDir, "audio"), {
        maxAge: "7d",
      }),
    );
    app.use(
      "/visuals",
      express.static(path.join(distDir, "visuals"), {
        maxAge: "30d",
      }),
    );
    app.use(
      "/avatars",
      express.static(path.join(distDir, "avatars"), {
        maxAge: "30d",
      }),
    );
    app.use(
      express.static(distDir, {
        setHeaders(res, filePath) {
          if (filePath.endsWith(".html")) {
            res.setHeader("Cache-Control", "no-cache");
          }
        },
      }),
    );
    app.get("/{*splat}", (req, res, next) => {
      if (req.path.startsWith("/api/")) {
        next();
        return;
      }
      res.setHeader("Cache-Control", "no-cache");
      res.sendFile("index.html", { root: distDir });
    });
  }

  app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
      res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` });
      return;
    }
    res.status(404).send("Not Found");
  });

  app.use(handleError);

  return { app, db };
}
