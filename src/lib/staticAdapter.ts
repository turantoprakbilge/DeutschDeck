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
} from "../../data/bank/index.ts";
import {
  buildAppActionCatalogPrompt,
  buildAppSnapshotPrompt,
  parseAppActionBlocks,
  scrubAgentSecrets,
  toGeminiFunctionDeclarations,
  validateAgentToolCall,
  type AppStateSnapshot,
} from "../../shared/agent-tools.ts";
import { getStoredAppLang } from "./i18n.tsx";
import {
  EXAM_DURATIONS,
  GRAMMAR_TAG_LABELS,
  OBJECTIVE_SUBTESTS,
  REALMS,
  SUBTEST_META,
} from "../../shared/constants.ts";
import {
  computeTelcExamResult,
  scoreObjectiveSubtest,
  scoreWritingGrades,
} from "../../shared/telcScoring.ts";
import {
  computeReadinessReport,
  readinessToMasteryBySubtest,
} from "../../shared/readiness.ts";
import { computeTopicCoverageReport, pickTargetedBankQuestions, type TelcB1TopicId } from "../../shared/topicPlanner.ts";
import {
  buildProxyHeaders,
  isHardwareVault,
  isOpenAiGatewayUrl,
  readVaultSecret,
  writeVaultSecret,
} from "./secureVault.ts";
import { getSharedGatewayConfig, getSharedGeminiKey, isTailnetProxyUrl } from "./deckAiVault.ts";
import { scheduleCloudSync } from "./deckAccountSync.ts";
import { recordMobileGeminiUsage } from "./quotaTracker.ts";
import type {
  AudioClip,
  AvatarEngine,
  AvatarPersonaId,
  BaseQuestion,
  DailyActivity,
  DailyQuestItem,
  EdgeVoiceTier,
  ElevenLabsTtsModel,
  ExamSession,
  ExamSessionMode,
  FishTtsModel,
  GeminiTtsModel,
  GeneratedSet,
  GermanNeuralVoice,
  GrammarTag,
  HoerenT3Block,
  LesenT2Block,
  MentorReply,
  MistakeEntry,
  MistakeExplanation,
  MistakeStatus,
  MistralTtsModel,
  MistralTtsRegion,
  ObjectiveSubtestId,
  ObjectiveSubtestScoreResult,
  ObjectiveWrongItem,
  Passage,
  Praedikat,
  QwenTtsModel,
  QwenTtsRegion,
  RealmId,
  SectionBlock,
  SpeakingEvaluation,
  SpeakingSession,
  SpeakingTurn,
  SprachbausteineT1Block,
  SubtestId,
  SubtestMasteryStat,
  UserProfile,
  WeakGrammarStat,
  WordLookupResult,
  WritingEvaluation,
  WritingGradeLetter,
  WritingSubmission,
} from "../../shared/types.ts";
import {
  applySm2Correct,
  applySm2Wrong,
  buildDailyQuestItems,
  computeStreak,
  diffDaysIso,
} from "../../server/services/sm2.ts";
import { assetUrl } from "./assets.ts";
import {
  buildWordLookupPrompt,
  isValidLookupText,
  normalizeWordLookupResult,
  sanitizeLookupText,
  WORD_LOOKUP_SCHEMA,
} from "../../shared/wordLookup.ts";
import type {
  AiStatusResponse,
  AiTestResponse,
  AttemptResponse,
  AudioMetaExtended,
  ContentSummary,
  DailyQuestAnswerResponse,
  DailyQuestSession,
  DashboardResponse,
  DashboardSettings,
  ProfilePatch,
  QuestionLookup,
  RealmDetail,
} from "./api.ts";

import {
  ALL_MODELS_CATALOG,
  DEFAULT_AGY_MODEL_ID,
  DEFAULT_API_MODEL_ID,
  parseModelSpec,
  resolveGeminiThinkingConfig,
} from "../../shared/ai-models.ts";
import { ApiError } from "./apiError.ts";
export { ApiError };

export const STATIC_STORAGE_KEY = "deutschdeck-static-state-v1";
const LEGACY_STATIC_STORAGE_KEY = "mellon-b1-static-state-v1";

export const CLOUD_AI_MODELS: Array<{ id: string; label: string; provider?: string; supportedEfforts?: string[]; family?: string; effort?: string | null }> = ALL_MODELS_CATALOG;

export const DEFAULT_CLOUD_MODEL = DEFAULT_API_MODEL_ID;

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

interface StoredAttempt {
  id: string;
  questionId: string;
  subtest: SubtestId;
  mode: string;
  sessionId: string | null;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  timeSpentMs: number;
  grammarTags: GrammarTag[];
  createdAt: string;
}

interface StoredDailyQuestItem {
  questionId: string;
  source: string;
  answered: boolean;
  isCorrect?: boolean;
  userAnswer?: string;
}

interface StoredDailyQuestState {
  date: string;
  items: StoredDailyQuestItem[];
  completedCount: number;
  totalCount: number;
  isCompleted: boolean;
  updatedAt: string;
}

interface StaticSettingsState {
  aiModel: string;
  aiProxyUrl: string;
  aiProxyToken: string;
  geminiApiKey: string;
  geminiTtsModel: GeminiTtsModel;
  mistralApiKey?: string;
  mistralTtsModel?: MistralTtsModel;
  mistralRegion?: MistralTtsRegion;
  mistralMaleVoiceId?: string;
  mistralFemaleVoiceId?: string;
  qwenApiKey?: string;
  qwenTtsModel?: QwenTtsModel;
  qwenRegion?: QwenTtsRegion;
  qwenMaleVoice?: string;
  qwenFemaleVoice?: string;
  fishApiKey: string;
  fishTtsModel: FishTtsModel;
  fishMaleVoiceId: string;
  fishFemaleVoiceId: string;
  edgeVoiceTier: EdgeVoiceTier;
  speechRate: string;
  elevenlabsApiKey: string;
  elevenlabsTtsModel: ElevenLabsTtsModel;
  openaiApiKey: string;
  customTtsUrl: string;
  customTtsModel: string;
  customTtsVoice: string;
  customTtsVoiceFemale: string;
  simliApiKey?: string;
  simliFaceId?: string;
  anamApiKey?: string;
  anamAvatarId?: string;
  liveavatarApiKey?: string;
  liveavatarAvatarId?: string;
  liveavatarSandbox?: boolean;
  avatarEngine?: AvatarEngine;
  avatarPersona?: AvatarPersonaId;
}

interface StaticState {
  version: 1;
  profile: UserProfile;
  settings: StaticSettingsState;
  attempts: StoredAttempt[];
  mistakes: Record<string, MistakeEntry>;
  dailyActivity: Record<string, DailyActivity>;
  dailyQuestByDate: Record<string, StoredDailyQuestState>;
  examSessions: ExamSession[];
  writingSubmissions: WritingSubmission[];
  speakingSessions: SpeakingSession[];
  generatedSets: GeneratedSet[];
}

function newId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}_${rand}`;
}

function todayIsoDate(): string {
  const dt = new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, "0");
  const d = String(dt.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
}

function sanitizeGrammarTags(
  raw: unknown,
  fallback: GrammarTag[] = ["wortschatz_alltag"],
): GrammarTag[] {
  if (!Array.isArray(raw)) return fallback;
  const valid = raw.filter(
    (t): t is GrammarTag => typeof t === "string" && VALID_GRAMMAR_TAGS.has(t),
  );
  return valid.length > 0 ? valid.slice(0, 3) : fallback;
}

function sanitizeVoice(raw: unknown, idx: number): GermanNeuralVoice {
  if (typeof raw === "string" && (VALID_VOICES as string[]).includes(raw)) {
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

function createEmptyDailyActivity(date: string): DailyActivity {
  return {
    date,
    minutesPracticed: 0,
    questionsAnswered: 0,
    questionsCorrect: 0,
    xpEarned: 0,
    subtestsPracticed: [],
    writingSubmissions: 0,
    speakingSessions: 0,
    mockExamsCompleted: 0,
  };
}

function createDefaultState(): StaticState {
  const now = new Date().toISOString();
  const envProxy = (import.meta.env?.VITE_AI_BACKEND_URL || "").trim();
  return {
    version: 1,
    profile: {
      id: "local",
      displayName: "Wanderer",
      examDate: null,
      dailyGoalMinutes: 10,
      theme: "parchment",
      ttsProvider: "gemini",
      preferredRegion: "D-A-CH",
      defaultVoice: "de-DE-FlorianMultilingualNeural",
      audioPlaybackRate: 1,
      xp: 0,
      streakDays: 0,
      lastActiveDate: null,
      currentRealmId: 1,
      unlockedRealmIds: [1, 2, 3, 4, 5, 6, 7, 8],
      createdAt: now,
      updatedAt: now,
    },
    settings: {
      aiModel: DEFAULT_CLOUD_MODEL,
      aiProxyUrl: envProxy,
      aiProxyToken: "",
      geminiApiKey: "",
      geminiTtsModel: "gemini-3.8-flash-tts",
      mistralApiKey: "",
      mistralTtsModel: "voxtral-mini-tts-3-1",
      mistralRegion: "eu",
      mistralMaleVoiceId: "",
      mistralFemaleVoiceId: "",
      qwenApiKey: "",
      qwenTtsModel: "qwen-audio-3.1-tts-plus",
      qwenRegion: "intl",
      qwenMaleVoice: "xunanchuan_v4",
      qwenFemaleVoice: "longanhuan_v4",
      fishApiKey: "",
      fishTtsModel: "s3-pro-free",
      fishMaleVoiceId: "",
      fishFemaleVoiceId: "",
      edgeVoiceTier: "natural_distinct",
      speechRate: "+0%",
      elevenlabsApiKey: "",
      elevenlabsTtsModel: "eleven_v4",
      openaiApiKey: "",
      customTtsUrl: "",
      customTtsModel: "kokoro",
      customTtsVoice: "dm_bernd",
      customTtsVoiceFemale: "df_eva",
      simliApiKey: "",
      simliFaceId: "",
      anamApiKey: "",
      anamAvatarId: "",
      liveavatarApiKey: "",
      liveavatarAvatarId: "",
      liveavatarSandbox: false,
      avatarEngine: "gsplat",
      avatarPersona: "anna",
    },
    attempts: [],
    mistakes: {},
    dailyActivity: {},
    dailyQuestByDate: {},
    examSessions: [],
    writingSubmissions: [],
    speakingSessions: [],
    generatedSets: [],
  };
}

let cachedState: StaticState | null = null;
let saveDebounceTimer: ReturnType<typeof setTimeout> | null = null;
let flushListenersAttached = false;
const SAVE_DEBOUNCE_MS = 250;

function writeStateToStorage(state: StaticState): void {
  if (typeof window === "undefined") return;
  try {
    const toPersist = isHardwareVault()
      ? {
          ...state,
          settings: {
            ...state.settings,
            aiProxyToken: "",
            geminiApiKey: "",
          },
        }
      : state;
    window.localStorage.setItem(STATIC_STORAGE_KEY, JSON.stringify(toPersist));
    scheduleCloudSync("deutschdeck");
  } catch {
    // Storage quota full or disabled; keep in memory
  }
}

export function reloadStaticStateFromStorage(): void {
  cachedState = null;
  if (saveDebounceTimer !== null) {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
  }
}

function flushPendingSave(): void {
  if (saveDebounceTimer !== null) {
    clearTimeout(saveDebounceTimer);
    saveDebounceTimer = null;
  }
  if (cachedState) {
    writeStateToStorage(cachedState);
  }
}

function ensureFlushListeners(): void {
  if (flushListenersAttached || typeof window === "undefined") return;
  flushListenersAttached = true;
  window.addEventListener("pagehide", flushPendingSave);
  window.addEventListener("beforeunload", flushPendingSave);
}

function loadState(): StaticState {
  if (cachedState) return cachedState;
  const defaults = createDefaultState();
  if (typeof window === "undefined") {
    cachedState = defaults;
    return cachedState;
  }
  ensureFlushListeners();
  try {
    const raw =
      window.localStorage.getItem(STATIC_STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STATIC_STORAGE_KEY);
    if (!raw) {
      cachedState = defaults;
      return cachedState;
    }
    const parsed = JSON.parse(raw) as Partial<StaticState>;
    if (!parsed || typeof parsed !== "object") {
      cachedState = defaults;
      return cachedState;
    }
    const loadedProxyToken = readVaultSecret("dd_ai_proxy_token", parsed.settings?.aiProxyToken || "");
    const rawLoadedProxy = String(parsed.settings?.aiProxyUrl || defaults.settings.aiProxyUrl || "").trim();
    const cleanedProxyUrl =
      rawLoadedProxy && isTailnetProxyUrl(rawLoadedProxy) && !loadedProxyToken
        ? ""
        : rawLoadedProxy;
    cachedState = {
      version: 1,
      profile: {
        ...defaults.profile,
        ...(parsed.profile ?? {}),
        unlockedRealmIds:
          Array.isArray(parsed.profile?.unlockedRealmIds) &&
          parsed.profile.unlockedRealmIds.length > 0
            ? parsed.profile.unlockedRealmIds
            : defaults.profile.unlockedRealmIds,
      },
      settings: {
        ...defaults.settings,
        ...(parsed.settings ?? {}),
        aiProxyUrl: cleanedProxyUrl,
        aiProxyToken: loadedProxyToken,
        geminiApiKey: readVaultSecret("dd_gemini_api_key", parsed.settings?.geminiApiKey || ""),
        aiModel: parsed.settings?.aiModel
          ? parseModelSpec(parsed.settings.aiModel, { fallback: defaults.settings.aiModel }).id
          : defaults.settings.aiModel,
      },
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      mistakes:
        parsed.mistakes && typeof parsed.mistakes === "object"
          ? parsed.mistakes
          : {},
      dailyActivity:
        parsed.dailyActivity && typeof parsed.dailyActivity === "object"
          ? parsed.dailyActivity
          : {},
      dailyQuestByDate:
        parsed.dailyQuestByDate && typeof parsed.dailyQuestByDate === "object"
          ? parsed.dailyQuestByDate
          : {},
      examSessions: Array.isArray(parsed.examSessions)
        ? parsed.examSessions
        : [],
      writingSubmissions: Array.isArray(parsed.writingSubmissions)
        ? parsed.writingSubmissions
        : [],
      speakingSessions: Array.isArray(parsed.speakingSessions)
        ? parsed.speakingSessions
        : [],
      generatedSets: Array.isArray(parsed.generatedSets)
        ? parsed.generatedSets
        : [],
    };
    if (rawLoadedProxy !== cleanedProxyUrl) {
      writeStateToStorage(cachedState);
    }
    return cachedState;
  } catch {
    cachedState = defaults;
    return cachedState;
  }
}

function saveState(state: StaticState, immediate = false): void {
  cachedState = state;
  if (typeof window === "undefined") return;
  ensureFlushListeners();
  if (immediate) {
    flushPendingSave();
    return;
  }
  if (saveDebounceTimer !== null) {
    clearTimeout(saveDebounceTimer);
  }
  saveDebounceTimer = setTimeout(() => {
    saveDebounceTimer = null;
    if (cachedState) writeStateToStorage(cachedState);
  }, SAVE_DEBOUNCE_MS);
}

function formatPublicSettings(s: StaticSettingsState): DashboardSettings {
  const effectiveProxy = getEffectiveProxyUrl(s);
  const sharedGw = getSharedGatewayConfig();
  const hasSharedKey = Boolean(getSharedGeminiKey());
  return {
    agyModel: s.aiModel || DEFAULT_CLOUD_MODEL,
    aiProxyUrl: effectiveProxy || sharedGw.aiProxyUrl,
    hasProxyToken: Boolean((s.aiProxyToken || "").trim() || sharedGw.aiProxyToken),
    edgeVoiceTier: s.edgeVoiceTier || "natural_distinct",
    geminiTtsModel: s.geminiTtsModel || "gemini-3.8-flash-tts",
    mistralTtsModel: s.mistralTtsModel || "voxtral-mini-tts-3-1",
    mistralRegion: s.mistralRegion || "eu",
    mistralMaleVoiceId: s.mistralMaleVoiceId || "",
    mistralFemaleVoiceId: s.mistralFemaleVoiceId || "",
    qwenTtsModel: s.qwenTtsModel || "qwen-audio-3.1-tts-plus",
    qwenRegion: s.qwenRegion || "intl",
    qwenMaleVoice: s.qwenMaleVoice || "xunanchuan_v4",
    qwenFemaleVoice: s.qwenFemaleVoice || "longanhuan_v4",
    fishTtsModel: s.fishTtsModel || "s3-pro-free",
    fishMaleVoiceId: s.fishMaleVoiceId || "",
    fishFemaleVoiceId: s.fishFemaleVoiceId || "",
    elevenlabsTtsModel: s.elevenlabsTtsModel || "eleven_v4",
    hasGeminiKey: Boolean(s.geminiApiKey.trim() || hasSharedKey),
    hasMistralKey: Boolean((s.mistralApiKey || "").trim()),
    hasQwenKey: Boolean((s.qwenApiKey || "").trim()),
    hasFishKey: Boolean((s.fishApiKey || "").trim()),
    hasElevenlabsKey: Boolean(s.elevenlabsApiKey.trim()),
    hasOpenaiKey: Boolean(s.openaiApiKey.trim()),
    customTtsUrl: s.customTtsUrl,
    customTtsModel: s.customTtsModel,
    customTtsVoice: s.customTtsVoice,
    customTtsVoiceFemale: s.customTtsVoiceFemale || "",
    speechRate: s.speechRate || "+0%",
    hasSimliKey: Boolean(
      (s.simliApiKey || "").trim() ||
        (typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_simli_key")?.trim()),
    ),
    simliFaceId: s.simliFaceId || "",
    hasAnamKey: Boolean(
      (s.anamApiKey || "").trim() ||
        (typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_anam_key")?.trim()),
    ),
    anamAvatarId: s.anamAvatarId || "",
    hasLiveavatarKey: Boolean(
      (s.liveavatarApiKey || "").trim() ||
        (typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_liveavatar_key")?.trim()),
    ),
    liveavatarAvatarId: s.liveavatarAvatarId || "",
    liveavatarSandbox: Boolean(
      s.liveavatarSandbox ||
        (typeof window !== "undefined" && window.localStorage.getItem("deutschdeck_liveavatar_sandbox") === "true"),
    ),
    avatarEngine: s.avatarEngine || "gsplat",
    avatarPersona: s.avatarPersona || "anna",
  };
}

function getEffectiveProxyUrl(s: StaticSettingsState): string {
  const raw = (s.aiProxyUrl || "").trim() || (import.meta.env?.VITE_AI_BACKEND_URL || "").trim() || getSharedGatewayConfig().aiProxyUrl;
  const cleaned = raw.replace(/\/+$/, "");
  if (!cleaned) return "";
  const hasToken = Boolean((s.aiProxyToken || "").trim() || getSharedGatewayConfig().aiProxyToken);
  const hasDirectKey = Boolean((s.geminiApiKey || "").trim() || getSharedGeminiKey());
  if (isTailnetProxyUrl(cleaned) && !hasToken && hasDirectKey) {
    return "";
  }
  return cleaned;
}

function resolveQuestion(state: StaticState, questionId: string): QuestionLookup | null {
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

  for (const genSet of state.generatedSets) {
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

function computeWeakGrammarTags(mistakes: MistakeEntry[]): WeakGrammarStat[] {
  const map = new Map<GrammarTag, { wrongCount: number; activeMistakes: number }>();
  for (const m of mistakes) {
    for (const tag of m.grammarTags) {
      const current = map.get(tag) ?? { wrongCount: 0, activeMistakes: 0 };
      current.wrongCount += m.wrongCount;
      if (m.status !== "mastered") current.activeMistakes += 1;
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

function buildMasteryBySubtest(state: StaticState): Record<SubtestId, SubtestMasteryStat> {
  const counts = new Map<string, { attempted: number; correct: number }>();
  for (const a of state.attempts) {
    const cur = counts.get(a.subtest) ?? { attempted: 0, correct: 0 };
    cur.attempted += 1;
    if (a.isCorrect) cur.correct += 1;
    counts.set(a.subtest, cur);
  }

  const out = {} as Record<SubtestId, SubtestMasteryStat>;
  for (const subtest of ALL_SUBTESTS) {
    if (subtest === "schreiben") {
      const graded = state.writingSubmissions.filter((s) => s.evaluation);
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
        attempted: state.writingSubmissions.length,
        correct: passedCount,
        percentage: pct,
        averageScore: avg,
      };
      continue;
    }

    if (subtest === "sprechen") {
      const graded = state.speakingSessions.filter((s) => s.evaluation);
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
        attempted: state.speakingSessions.length,
        correct: passedCount,
        percentage: pct,
        averageScore: avg,
      };
      continue;
    }

    const row = counts.get(subtest) ?? { attempted: 0, correct: 0 };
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

function recordDailyActivity(
  state: StaticState,
  date: string,
  delta: {
    minutesPracticed?: number;
    questionsAnswered?: number;
    questionsCorrect?: number;
    xpEarned?: number;
    subtest?: SubtestId;
    writingSubmissions?: number;
    speakingSessions?: number;
    mockExamsCompleted?: number;
  },
): void {
  const existing = state.dailyActivity[date] ?? createEmptyDailyActivity(date);
  const nextSubtests = new Set<SubtestId>(existing.subtestsPracticed);
  if (delta.subtest) nextSubtests.add(delta.subtest);
  state.dailyActivity[date] = {
    date,
    minutesPracticed: Math.round((existing.minutesPracticed + (delta.minutesPracticed ?? 0)) * 10) / 10,
    questionsAnswered: existing.questionsAnswered + (delta.questionsAnswered ?? 0),
    questionsCorrect: existing.questionsCorrect + (delta.questionsCorrect ?? 0),
    xpEarned: existing.xpEarned + (delta.xpEarned ?? 0),
    subtestsPracticed: Array.from(nextSubtests),
    writingSubmissions: existing.writingSubmissions + (delta.writingSubmissions ?? 0),
    speakingSessions: existing.speakingSessions + (delta.speakingSessions ?? 0),
    mockExamsCompleted: existing.mockExamsCompleted + (delta.mockExamsCompleted ?? 0),
  };
}

function getActiveDates(state: StaticState): string[] {
  return Object.values(state.dailyActivity)
    .filter(
      (d) =>
        d.questionsAnswered > 0 ||
        d.xpEarned > 0 ||
        d.writingSubmissions > 0 ||
        d.speakingSessions > 0 ||
        d.mockExamsCompleted > 0,
    )
    .map((d) => d.date)
    .sort((a, b) => b.localeCompare(a));
}

function syncStreak(state: StaticState, today: string): number {
  const activeDates = getActiveDates(state);
  const streak = computeStreak(activeDates, today);
  state.profile.streakDays = streak;
  if (activeDates[0]) {
    state.profile.lastActiveDate = activeDates[0];
  }
  return streak;
}

function listRecentActivity(state: StaticState, days: number, today: string): DailyActivity[] {
  const out: DailyActivity[] = [];
  const [y, m, d] = today.split("-").map(Number);
  for (let i = days - 1; i >= 0; i -= 1) {
    const dt = new Date(Date.UTC(y, m - 1, d - i, 12, 0, 0));
    const iso = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    out.push(state.dailyActivity[iso] ?? createEmptyDailyActivity(iso));
  }
  return out;
}

function getOrCreateDailyQuestState(state: StaticState, date: string): StoredDailyQuestState {
  const existing = state.dailyQuestByDate[date];
  if (existing && existing.items.length > 0) return existing;

  const mistakes = Object.values(state.mistakes);
  const coverage = computeTopicCoverageReport({
    allQuestions: ALL_QUESTIONS,
    attempts: state.attempts.map((a) => ({
      questionId: a.questionId,
      subtest: a.subtest,
      isCorrect: a.isCorrect,
      grammarTags: a.grammarTags,
      createdAt: a.createdAt,
    })),
    mistakes,
  });
  const weakTags = Array.from(
    new Set([
      ...coverage.weakGrammarTagsRanked,
      ...computeWeakGrammarTags(mistakes).map((w) => w.tag),
    ]),
  );
  const seenIds = new Set(state.attempts.map((a) => a.questionId));
  const mastery = buildMasteryBySubtest(state);
  const weakSubtests = OBJECTIVE_SUBTESTS.filter(
    (st) => mastery[st].attempted > 0 && mastery[st].percentage < 70,
  );

  const seedItems = buildDailyQuestItems({
    dailyGoalMinutes: state.profile.dailyGoalMinutes,
    allQuestions: ALL_QUESTIONS,
    mistakes,
    seenQuestionIds: seenIds,
    weakGrammarTags: weakTags,
    weakSubtests,
    uncoveredGrammarTags: coverage.uncoveredGrammarTags,
    priorityTopicKeywords: coverage.priorityTopicKeywords,
    today: date,
  });

  const questState: StoredDailyQuestState = {
    date,
    items: seedItems.map((s) => ({
      questionId: s.questionId,
      source: s.source,
      answered: false,
    })),
    completedCount: 0,
    totalCount: seedItems.length,
    isCompleted: false,
    updatedAt: new Date().toISOString(),
  };
  state.dailyQuestByDate[date] = questState;
  return questState;
}

function buildDailyQuestCardItems(
  questState: StoredDailyQuestState,
  dueReviewCount: number,
  profile: UserProfile,
): DailyQuestItem[] {
  const progressPct =
    questState.totalCount > 0
      ? Math.round((questState.completedCount / questState.totalCount) * 100)
      : 0;
  return [
    {
      id: `tagesmarsch_${questState.date}`,
      titleDe: "Tagesmarsch",
      titleEn: "Daily Adaptive Quest",
      subtest: "lesen_t1",
      realmId: profile.currentRealmId,
      grammarFocus: ["wortschatz_alltag", "nebensaetze"],
      itemCount: questState.totalCount,
      estimatedMinutes: profile.dailyGoalMinutes,
      xpReward: 50,
      kind: "review",
      date: questState.date,
      completed: questState.isCompleted,
      completedAt: questState.isCompleted ? questState.updatedAt : null,
      progressCurrent: questState.completedCount,
      progressTarget: questState.totalCount,
      scorePercentage: questState.completedCount > 0 ? progressPct : undefined,
    },
    ...(dueReviewCount > 0
      ? [
          {
            id: `review_${questState.date}`,
            titleDe: "Fehlerbuch-Wiederholung",
            titleEn: "Due Mistake Review",
            subtest: "sprachbausteine_t1" as SubtestId,
            realmId: 3 as RealmId,
            grammarFocus: ["verben_mit_praepositionen" as GrammarTag],
            itemCount: dueReviewCount,
            estimatedMinutes: Math.max(3, Math.min(15, dueReviewCount * 2)),
            xpReward: 30,
            kind: "review" as const,
            date: questState.date,
            completed: false,
            completedAt: null,
            progressCurrent: 0,
            progressTarget: dueReviewCount,
          },
        ]
      : []),
  ];
}

// ---------------------------------------------------------------------------
// Cloud Structured AI Helper (Server Proxy or Gemini BYOK)
// ---------------------------------------------------------------------------

async function callCloudStructuredJson<T>(options: {
  prompt: string;
  schema: Record<string, unknown>;
  model?: string;
  timeoutMs?: number;
  webEnabled?: boolean;
  thinkingLevel?: string;
  disableThinking?: boolean;
  signal?: AbortSignal;
}): Promise<{ data: T; model: string; durationMs: number }> {
  const state = loadState();
  const proxyUrl = getEffectiveProxyUrl(state.settings);
  const apiKey = state.settings.geminiApiKey.trim() || getSharedGeminiKey();
  const proxyToken = (state.settings.aiProxyToken || "").trim() || getSharedGatewayConfig().aiProxyToken;
  const hasExplicitCustomProxy = Boolean(proxyUrl && !isTailnetProxyUrl(proxyUrl));
  const spec = parseModelSpec(options.model || state.settings.aiModel || DEFAULT_CLOUD_MODEL, {
    effort: options.thinkingLevel || "",
    fallback: apiKey ? DEFAULT_CLOUD_MODEL : DEFAULT_AGY_MODEL_ID,
  });
  const model = spec.id;
  const endpointModel = spec.provider === "gemini-api" ? spec.endpointModel : "gemini-4-helium";
  const started = Date.now();
  const timeoutMs = options.timeoutMs ?? 60_000;
  const webEnabled = options.webEnabled !== false;
  const thinkingConfig = resolveGeminiThinkingConfig(endpointModel, options.thinkingLevel || spec.effort || "medium");

  const controller = new AbortController();
  const onParentAbort = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) controller.abort();
    else options.signal.addEventListener("abort", onParentAbort, { once: true });
  }
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const runDirectGemini = async (): Promise<{ data: T; model: string; durationMs: number }> => {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(endpointModel)}:generateContent`;
    let httpStatus = 0;
    let serviceTier: string | null = null;
    let usageMetadata: Record<string, unknown> | null = null;
    let searchGrounded = false;
    let mapsGrounded = false;
    let quotaRecorded = false;
    const flushQuota = (statusOverride?: number) => {
      if (quotaRecorded) return;
      quotaRecorded = true;
      const status = statusOverride ?? httpStatus;
      try {
        recordMobileGeminiUsage({
          app: "deutschdeck",
          model: endpointModel,
          endpoint: "generateContent",
          usageMetadata,
          serviceTier,
          searchGrounded,
          mapsGrounded,
          status,
          rateLimited: status === 429,
          durationMs: Date.now() - started,
        });
      } catch {
        // Never break AI requests if quota tracking fails
      }
    };

    try {
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: options.prompt }] }],
          ...(webEnabled
            ? { tools: [{ google_search: {} }, { url_context: {} }, { code_execution: {} }] }
            : {}),
          generationConfig: {
            ...(options.disableThinking ? {} : { thinkingConfig }),
            responseMimeType: "application/json",
            responseJsonSchema: options.schema,
          },
        }),
        signal: controller.signal,
      });

      httpStatus = res.status;
      serviceTier = res.headers?.get?.("x-gemini-service-tier") || null;

      if (!res.ok) {
        flushQuota(res.status);
        let message = `Gemini API request failed (${res.status})`;
        try {
          const errJson = (await res.json()) as { error?: { message?: string } };
          if (errJson.error?.message) message = errJson.error.message;
        } catch {
          // keep generic message
        }
        throw new ApiError(message, res.status);
      }

      const payload = (await res.json()) as {
        usageMetadata?: Record<string, unknown>;
        candidates?: Array<{
          groundingMetadata?: {
            webSearchQueries?: string[];
            groundingChunks?: Array<{ web?: unknown; maps?: unknown }>;
          };
          content?: { parts?: Array<{ text?: string; thought?: boolean }> };
        }>;
      };
      if (payload.usageMetadata && typeof payload.usageMetadata === "object") {
        usageMetadata = payload.usageMetadata;
      }
      const gm = payload.candidates?.[0]?.groundingMetadata;
      if (gm) {
        if ((gm.webSearchQueries?.length ?? 0) > 0) searchGrounded = true;
        for (const ch of gm.groundingChunks ?? []) {
          if (ch?.web) searchGrounded = true;
          if (ch?.maps) mapsGrounded = true;
        }
      }
      flushQuota(res.status);

      const rawText = (payload.candidates?.[0]?.content?.parts ?? [])
        .filter((p) => p?.thought !== true && typeof p?.text === "string")
        .map((p) => p.text)
        .join("")
        .trim();
      if (!rawText) {
        throw new ApiError("Gemini API returned an empty response.", 502);
      }
      const data = JSON.parse(rawText) as T;
      return {
        data,
        model,
        durationMs: Date.now() - started,
      };
    } catch (err) {
      flushQuota(httpStatus);
      throw err;
    }
  };

  const runProxy = async (): Promise<{ data: T; model: string; durationMs: number }> => {
    if (isOpenAiGatewayUrl(proxyUrl)) {
      const schemaHint = JSON.stringify(options.schema);
      const res = await fetch(`${proxyUrl}/chat/completions`, {
        method: "POST",
        headers: buildProxyHeaders(proxyToken),
        body: JSON.stringify({
          model: spec.provider === "agy" ? `agy/${spec.endpointModel}` : `gemini/${endpointModel}`,
          ...(spec.effort ? { reasoning_effort: spec.effort } : {}),
          stream: false,
          temperature: 0.2,
          messages: [
            {
              role: "system",
              content: `Return ONLY valid raw JSON matching this schema (no markdown fences, no commentary): ${schemaHint}`,
            },
            { role: "user", content: options.prompt },
          ],
        }),
        signal: controller.signal,
      });
      if (!res.ok) {
        throw new ApiError(`AI gateway request failed (${res.status})`, res.status);
      }
      const json = (await res.json()) as {
        model?: string;
        choices?: Array<{ message?: { content?: string } }>;
      };
      const raw = String(json?.choices?.[0]?.message?.content || "").trim();
      const fence = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(raw);
      const candidate = fence ? fence[1].trim() : raw;
      let parsedData: T;
      try {
        parsedData = JSON.parse(candidate) as T;
      } catch {
        const sIdx = candidate.indexOf("{");
        const eIdx = candidate.lastIndexOf("}");
        if (sIdx >= 0 && eIdx > sIdx) {
          parsedData = JSON.parse(candidate.slice(sIdx, eIdx + 1)) as T;
        } else {
          throw new ApiError("AI gateway returned invalid JSON.", 502);
        }
      }
      return {
        data: parsedData,
        model: json.model || model,
        durationMs: Date.now() - started,
      };
    }

    const res = await fetch(`${proxyUrl}/api/gemini/structured`, {
      method: "POST",
      headers: buildProxyHeaders(proxyToken),
      body: JSON.stringify({
        prompt: options.prompt,
        schema: options.schema,
        model: endpointModel,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      let message = `AI proxy request failed (${res.status})`;
      try {
        const errJson = (await res.json()) as { error?: string; message?: string };
        if (errJson.error) message = errJson.error;
        else if (errJson.message) message = errJson.message;
      } catch {
        // keep generic message
      }
      throw new ApiError(message, res.status);
    }

    const json = (await res.json()) as {
      data: T;
      model?: string;
      durationMs?: number;
    };
    return {
      data: json.data,
      model: json.model || model,
      durationMs: json.durationMs ?? Date.now() - started,
    };
  };

  try {
    if (apiKey && !hasExplicitCustomProxy) {
      return await runDirectGemini();
    }

    if (proxyUrl) {
      try {
        return await runProxy();
      } catch (proxyErr) {
        if (apiKey) {
          return await runDirectGemini();
        }
        throw proxyErr;
      }
    }

    if (apiKey) {
      return await runDirectGemini();
    }

    throw new ApiError(
      getStoredAppLang() === "tr"
        ? "Deck AI Kasası kilitli. Google ile giriş yap veya Ayarlar'dan bir Gemini API anahtarı ekle."
        : "Deck AI Vault is locked. Sign in with Google or add a Gemini API key in Settings.",
      400,
    );
  } catch (err) {
    if (options.signal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    if (err instanceof ApiError) throw err;
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError(
        getStoredAppLang() === "tr"
          ? "Bulut AI isteği zaman aşımına uğradı. Lütfen tekrar dene."
          : "Cloud AI request timed out. Please try again.",
        504,
      );
    }
    throw new ApiError(
      err instanceof Error
        ? err.message
        : getStoredAppLang() === "tr"
          ? "Bulut AI isteği başarısız oldu."
          : "Cloud AI request failed.",
      502,
    );
  } finally {
    window.clearTimeout(timer);
    if (options.signal) {
      options.signal.removeEventListener("abort", onParentAbort);
    }
  }
}

// ---------------------------------------------------------------------------
// Follow-up / Practice Set Block Builder (browser-safe)
// ---------------------------------------------------------------------------

interface RawGeneratedItem {
  prompt: string;
  options: Array<{ key: string; text: string }>;
  answer: string;
  grammarTags: string[];
  topicTags?: string[];
  explanationDe: string;
  explanationEn: string;
  evidenceQuote: string;
}

interface RawGeneratedPayload {
  titleDe: string;
  titleEn: string;
  passageTitle?: string;
  passageBody?: string;
  audioClips?: Array<{
    title: string;
    contextLabel: string;
    segments: Array<{ speaker: string; voice?: string; text: string }>;
  }>;
  items: RawGeneratedItem[];
}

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

function pickRealmForSubtest(subtest: ObjectiveSubtestId): RealmId {
  const match = REALMS.find((r) => r.subtests.includes(subtest));
  return match ? match.id : 3;
}

function buildSectionBlock(
  setId: string,
  subtest: ObjectiveSubtestId,
  realmId: RealmId,
  parsed: RawGeneratedPayload,
  fallbackTags: GrammarTag[],
  topicFocus?: string,
): SectionBlock {
  const rawItems = Array.isArray(parsed.items) ? parsed.items.slice(0, 10) : [];
  if (rawItems.length === 0) {
    throw new ApiError("Cloud AI did not return any practice items.", 502);
  }

  const isListening =
    subtest === "hoeren_t1" || subtest === "hoeren_t2" || subtest === "hoeren_t3";

  if (isListening) {
    const rawClips = Array.isArray(parsed.audioClips) ? parsed.audioClips : [];
    const clips: AudioClip[] = rawItems.map((item, idx) => {
      const sourceClip = rawClips[idx];
      const clipId = `${setId}_clip_${idx + 1}`;
      const segments =
        sourceClip && Array.isArray(sourceClip.segments) && sourceClip.segments.length > 0
          ? sourceClip.segments.map((seg, sIdx) => ({
              speaker: seg.speaker || "Ansage",
              voice: sanitizeVoice(seg.voice, idx + sIdx),
              text: seg.text || "",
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

    const items: BaseQuestion[] = rawItems.map((item, idx) => ({
      id: `${setId}_q_${idx + 1}`,
      number: idx + 1,
      subtest,
      realmId,
      prompt: item.prompt,
      options: [
        { key: "richtig", text: "richtig" },
        { key: "falsch", text: "falsch" },
      ],
      answer: (item.answer || "").trim().toLowerCase() === "falsch" ? "falsch" : "richtig",
      grammarTags: sanitizeGrammarTags(item.grammarTags, fallbackTags),
      topicTags:
        Array.isArray(item.topicTags) && item.topicTags.length > 0
          ? item.topicTags
          : topicFocus
            ? [topicFocus]
            : ["alltag"],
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

  const items: BaseQuestion[] = rawItems.map((item, idx) => {
    const normalizedOptions = (item.options ?? []).map((opt) => ({
      key: String(opt.key).trim().toLowerCase(),
      text: String(opt.text).trim(),
    }));
    const rawAns = String(item.answer ?? "").trim().toLowerCase();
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
      topicTags:
        Array.isArray(item.topicTags) && item.topicTags.length > 0
          ? item.topicTags
          : topicFocus
            ? [topicFocus]
            : ["b1"],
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

async function generateCloudFollowupSet(options: {
  focusTags: GrammarTag[];
  subtest?: ObjectiveSubtestId;
  count?: number;
  topic?: string;
  sourceMistakeHints?: string[];
}): Promise<GeneratedSet> {
  const subtest: ObjectiveSubtestId = options.subtest ?? "sprachbausteine_t1";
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
Allowed grammarTags values: ${Array.from(VALID_GRAMMAR_TAGS).join(", ")}.
${formatInstructions}${mistakeHintSection}

Rules:
- Authentic modern standard German (telc B1 level, CEFR B1).
- Clear, unambiguous single correct answer per item.
- Write explanationDe in concise encouraging German and explanationEn in clear English.
- Include exact verbatim evidenceQuote from the passage or audio transcript.`;

  const { data } = await callCloudStructuredJson<RawGeneratedPayload>({
    prompt,
    schema: FOLLOWUP_JSON_SCHEMA,
    timeoutMs: 90_000,
  });

  const setId = newId("gen");
  const block = buildSectionBlock(setId, subtest, realmId, data, focusTags, options.topic);
  const generated: GeneratedSet = {
    id: setId,
    titleDe: data.titleDe || "Gezieltes B1-Übungsset",
    titleEn: data.titleEn || "Targeted B1 Practice Set",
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

  const state = loadState();
  state.generatedSets = [generated, ...state.generatedSets];
  saveState(state);
  return generated;
}

// ---------------------------------------------------------------------------
// Static Browser-Local API Adapter
// ---------------------------------------------------------------------------

export const staticApi = {
  /* Health & AI Status */
  getHealth: async (): Promise<{ ok: boolean }> => ({ ok: true }),

  getAiStatus: async (): Promise<AiStatusResponse> => {
    const state = loadState();
    const selectedModel = state.settings.aiModel || DEFAULT_CLOUD_MODEL;
    const proxyUrl = getEffectiveProxyUrl(state.settings);
    const hasGeminiKey = Boolean(state.settings.geminiApiKey.trim() || getSharedGeminiKey());
    const checkedAt = new Date().toISOString();

    if (hasGeminiKey) {
      return {
        available: true,
        provider:
          getStoredAppLang() === "tr"
            ? "Gemini API (Deck AI Kasası)"
            : "Gemini API (Deck AI Vault)",
        model: selectedModel,
        selectedModel,
        ttsAvailable: true,
        edgeTtsAvailable: true,
        geminiTtsAvailable: true,
        mistralTtsAvailable: Boolean((state.settings.mistralApiKey || "").trim()),
        qwenTtsAvailable: Boolean((state.settings.qwenApiKey || "").trim()),
        fishTtsAvailable: Boolean((state.settings.fishApiKey || "").trim()),
        elevenlabsTtsAvailable: Boolean(state.settings.elevenlabsApiKey.trim()),
        openaiTtsAvailable: Boolean(state.settings.openaiApiKey.trim()),
        customTtsAvailable: Boolean(state.settings.customTtsUrl.trim()),
        activeTtsProvider: "edge",
        models: CLOUD_AI_MODELS,
        checkedAt,
      };
    }

    if (proxyUrl) {
      const started = Date.now();
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 5000);
      try {
        const isGw = isOpenAiGatewayUrl(proxyUrl);
        const healthUrl = isGw ? `${proxyUrl}/models` : `${proxyUrl}/api/health`;
        const res = await fetch(healthUrl, {
          method: "GET",
          headers: isGw ? buildProxyHeaders(state.settings.aiProxyToken || getSharedGatewayConfig().aiProxyToken) : undefined,
          signal: controller.signal,
        });
        const latencyMs = Date.now() - started;
        if (res.ok) {
          return {
            available: true,
            provider: "Cloud AI Proxy",
            model: selectedModel,
            selectedModel,
            latencyMs,
            ttsAvailable: true,
            edgeTtsAvailable: true,
            geminiTtsAvailable: hasGeminiKey,
            mistralTtsAvailable: Boolean((state.settings.mistralApiKey || "").trim()),
            qwenTtsAvailable: Boolean((state.settings.qwenApiKey || "").trim()),
            fishTtsAvailable: Boolean((state.settings.fishApiKey || "").trim()),
            elevenlabsTtsAvailable: Boolean(state.settings.elevenlabsApiKey.trim()),
            openaiTtsAvailable: Boolean(state.settings.openaiApiKey.trim()),
            customTtsAvailable: Boolean(state.settings.customTtsUrl.trim()),
            activeTtsProvider: "edge",
            models: CLOUD_AI_MODELS,
            checkedAt,
          };
        }
        return {
          available: false,
          provider: "Cloud AI Proxy",
          model: selectedModel,
          selectedModel,
          latencyMs,
          ttsAvailable: true,
          edgeTtsAvailable: true,
          geminiTtsAvailable: hasGeminiKey,
          models: CLOUD_AI_MODELS,
          error: `AI proxy responded with HTTP ${res.status}.`,
          checkedAt,
        };
      } catch {
        return {
          available: false,
          provider: "Cloud AI Proxy",
          model: selectedModel,
          selectedModel,
          ttsAvailable: true,
          edgeTtsAvailable: true,
          geminiTtsAvailable: hasGeminiKey,
          models: CLOUD_AI_MODELS,
          error: `Could not reach AI proxy at ${proxyUrl}.`,
          checkedAt,
        };
      } finally {
        window.clearTimeout(timer);
      }
    }

    return {
      available: false,
      provider: "Cloud AI (Configure in Settings)",
      model: selectedModel,
      selectedModel,
      ttsAvailable: true,
      edgeTtsAvailable: true,
      geminiTtsAvailable: false,
      models: CLOUD_AI_MODELS,
      error: "Add your Server AI Proxy URL or a Gemini API key in Settings.",
      checkedAt,
    };
  },

  testAi: async (): Promise<AiTestResponse> => {
    const state = loadState();
    const model = state.settings.aiModel || DEFAULT_CLOUD_MODEL;
    const started = Date.now();
    try {
      const { data, durationMs, model: usedModel } = await callCloudStructuredJson<{
        ok: boolean;
        replyDe: string;
      }>({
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
        model,
        timeoutMs: 30_000,
      });
      return {
        ok: Boolean(data.ok),
        message: data.replyDe || "Bereit für telc Deutsch B1.",
        latencyMs: durationMs || Date.now() - started,
        model: usedModel || model,
      };
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error ? err.message : "Failed to reach Cloud AI endpoint.",
        latencyMs: Date.now() - started,
        model,
      };
    }
  },

  lookupWord: async (
    body: { word: string; context?: string },
    signal?: AbortSignal,
  ): Promise<WordLookupResult> => {
    const cleanWord = sanitizeLookupText(body.word);
    if (!isValidLookupText(cleanWord)) {
      throw new ApiError("Highlight a valid word or short phrase.", 400);
    }
    const prompt = buildWordLookupPrompt(cleanWord, body.context);
    const { data } = await callCloudStructuredJson<Record<string, unknown>>({
      prompt,
      schema: WORD_LOOKUP_SCHEMA,
      model: "gemini-api:gemini-3.5-flash-lite",
      disableThinking: true,
      webEnabled: false,
      timeoutMs: 8_000,
      signal,
    });
    return normalizeWordLookupResult(cleanWord, data, "ai");
  },

  askMentor: async (body: {
    question: string;
    conversationId?: string;
    context?: string;
    model?: string;
    webEnabled?: boolean;
    lang?: "tr" | "en";
    appSnapshot?: Record<string, unknown>;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
    geminiContents?: Array<Record<string, unknown>>;
    toolResults?: Array<{ id: string; name: string; ok: boolean; summary: string; data?: unknown; error?: string }>;
  }): Promise<MentorReply> => {
    const state = loadState();
    const uiLang: "tr" | "en" = body.lang === "tr" || body.lang === "en" ? body.lang : getStoredAppLang();
    const proxyUrl = getEffectiveProxyUrl(state.settings);
    const apiKey = state.settings.geminiApiKey.trim() || getSharedGeminiKey();
    const proxyToken = (state.settings.aiProxyToken || "").trim() || getSharedGatewayConfig().aiProxyToken;
    const hasExplicitCustomProxy = Boolean(proxyUrl && !isTailnetProxyUrl(proxyUrl));
    const started = Date.now();
    const spec = parseModelSpec(body.model || state.settings.aiModel || "", {
      fallback: apiKey ? DEFAULT_CLOUD_MODEL : DEFAULT_AGY_MODEL_ID,
    });
    const isAgyRequested = spec.provider === "agy";
    const requestedEndpoint = spec.provider === "gemini-api" ? spec.endpointModel : "gemini-4-helium";
    const reportedModel = spec.id;
    const thinkingConfig = resolveGeminiThinkingConfig(requestedEndpoint, spec.effort || "medium");

    const snapshotBlock = buildAppSnapshotPrompt(body.appSnapshot as Partial<AppStateSnapshot> | undefined);
    const langDirective =
      uiLang === "tr"
        ? "ACTIVE UI LANGUAGE: Turkish (tr). Respond and describe actions in natural native Turkish ('sen' register, proper Turkish diacritics ç/ğ/ı/İ/ö/ş/ü, 'Koyu Tema'/'Açık Tema', 've'/'/' instead of '&', %42/dk/sn formatting). Keep authentic German examples strictly in German."
        : "ACTIVE UI LANGUAGE: English (en). Respond and describe actions cleanly in English. Keep authentic German examples strictly in German.";
    const contextBlock = body.context?.trim()
      ? `\nLearner's current context:\n${body.context.trim().slice(0, 1500)}\n`
      : "";
    const toolResultsText =
      body.toolResults && body.toolResults.length > 0
        ? `\n[TOOL_RESULTS]\n${scrubAgentSecrets(JSON.stringify(body.toolResults, null, 2))}\n[/TOOL_RESULTS]\n`
        : "";
    const sysInstruction = `You are DeutschDeck's In-App AI Agent & telc Deutsch B1 Tutor.
${langDirective}
${snapshotBlock}
Answer B1 grammar/exam questions in clean Markdown AND use the app tools when the learner wants to navigate, filter, launch exams/drills, open cheat sheet topics, toggle appearance/language, speak German, manage bookmarks/flashcards, or inspect/manage mistakes. Never expose API keys or vault tokens.`;

    const runDirectGeminiAgent = async (): Promise<MentorReply> => {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(requestedEndpoint)}:generateContent`;
      const fnDeclarations = toGeminiFunctionDeclarations();
      const contents: Array<Record<string, unknown>> =
        body.geminiContents && body.geminiContents.length > 0
          ? [...body.geminiContents]
          : [
              ...(body.history ?? []).slice(-16).map((h) => ({
                role: h.role === "assistant" ? "model" : "user",
                parts: [{ text: h.content }],
              })),
              {
                role: "user",
                parts: [{ text: `${contextBlock}${toolResultsText}${body.question.trim()}`.trim() }],
              },
            ];

      const sendReq = async (includeGrounding: boolean) => {
        const tools: Array<Record<string, unknown>> = [];
        if (body.webEnabled !== false && includeGrounding) {
          tools.push({ google_search: {} }, { url_context: {} }, { code_execution: {} });
        }
        tools.push({ functionDeclarations: fnDeclarations });

        return fetch(url, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sysInstruction }] },
            contents,
            tools,
            generationConfig: {
              thinkingConfig,
            },
          }),
        });
      };

      let httpStatus = 0;
      let res = await sendReq(true);
      // Automatic HTTP 400 fallback: retry with functionDeclarations only!
      if (res.status === 400 && body.webEnabled !== false) {
        res = await sendReq(false);
      }
      httpStatus = res.status;
      const serviceTier = res.headers?.get?.("x-gemini-service-tier") || null;

      if (!res.ok) {
        recordMobileGeminiUsage({
          app: "deutschdeck",
          model: requestedEndpoint,
          endpoint: "generateContent",
          serviceTier,
          status: httpStatus,
          rateLimited: httpStatus === 429,
          durationMs: Date.now() - started,
        });
        let message = `Gemini API request failed (${res.status})`;
        try {
          const errJson = (await res.json()) as { error?: { message?: string } };
          if (errJson.error?.message) message = errJson.error.message;
        } catch {
          // keep generic message
        }
        throw new ApiError(message, res.status);
      }

      const payload = (await res.json()) as {
        usageMetadata?: Record<string, unknown>;
        candidates?: Array<{
          groundingMetadata?: {
            webSearchQueries?: string[];
            groundingChunks?: Array<{ web?: { uri?: string; title?: string }; maps?: { uri?: string; title?: string } }>;
          };
          content?: {
            role?: string;
            parts?: Array<Record<string, unknown>>;
          };
        }>;
      };

      const cand = payload.candidates?.[0];
      const gm = cand?.groundingMetadata;
      const sources: Array<{ title: string; url: string }> = [];
      const seenUrls = new Set<string>();
      let searchGrounded = false;
      let mapsGrounded = false;
      if (gm) {
        if ((gm.webSearchQueries?.length ?? 0) > 0) searchGrounded = true;
        for (const ch of gm.groundingChunks ?? []) {
          if (ch?.web) searchGrounded = true;
          if (ch?.maps) mapsGrounded = true;
          const src = ch?.web || ch?.maps;
          const uri = String(src?.uri || "").trim();
          if (/^https?:\/\//i.test(uri) && !seenUrls.has(uri) && sources.length < 12) {
            seenUrls.add(uri);
            sources.push({ title: String(src?.title || uri).slice(0, 80), url: uri });
          }
        }
      }
      recordMobileGeminiUsage({
        app: "deutschdeck",
        model: requestedEndpoint,
        endpoint: "generateContent",
        usageMetadata: payload.usageMetadata ?? null,
        serviceTier,
        searchGrounded,
        mapsGrounded,
        status: httpStatus,
        rateLimited: httpStatus === 429,
        durationMs: Date.now() - started,
      });

      // Preserve exact candidate.content verbatim (including thoughtSignature & thought parts!)
      const rawModelContent = cand?.content
        ? { role: cand.content.role || "model", parts: cand.content.parts ?? [] }
        : undefined;
      const toolCalls: Array<{ id: string; name: string; args: Record<string, unknown> }> = [];
      let text = "";
      let callSeq = 0;
      for (const p of cand?.content?.parts ?? []) {
        const fc = p.functionCall as { id?: string; name?: string; args?: Record<string, unknown> } | undefined;
        if (fc && typeof fc.name === "string") {
          const v = validateAgentToolCall(fc.name, fc.args ?? {});
          if (v.ok) {
            callSeq += 1;
            toolCalls.push({
              id: fc.id || `gfc-${Date.now().toString(36)}-${callSeq}`,
              name: v.tool.name,
              args: v.args,
            });
          }
          continue;
        }
        if (p?.thought === true) continue;
        if (typeof p?.text === "string") text += p.text;
      }

      const fenceParsed = toolCalls.length === 0 ? parseAppActionBlocks(text) : null;
      const finalCalls = toolCalls.length > 0 ? toolCalls : (fenceParsed?.calls ?? []);
      const cleanText = (fenceParsed ? fenceParsed.cleanText : text).trim();

      return {
        answerDe: cleanText,
        answerEn: "",
        quickExamples: [],
        tipDe: "",
        markdown: cleanText,
        sources,
        webEnabled: body.webEnabled !== false,
        conversationId: body.conversationId || newId("conv"),
        model: reportedModel,
        durationMs: Date.now() - started,
        toolCalls: finalCalls,
        transport: toolCalls.length > 0 ? "gemini_native" : finalCalls.length > 0 ? "app_action_fence" : undefined,
        geminiContents: contents,
        pendingModelContent: rawModelContent,
      };
    };

    const runProxyAgent = async (): Promise<MentorReply> => {
      const actionCatalog = buildAppActionCatalogPrompt();
      const systemText = `${sysInstruction}\n\n${actionCatalog}`;
      if (isOpenAiGatewayUrl(proxyUrl) || isAgyRequested) {
        const messages = [
          { role: "system", content: systemText },
          ...(body.history ?? []).slice(-16).map((h) => ({ role: h.role, content: h.content })),
          {
            role: "user",
            content: `${contextBlock}${toolResultsText}${body.question.trim()}`.trim(),
          },
        ];
        const gwModel = isAgyRequested ? `agy/${spec.endpointModel}` : `gemini/${requestedEndpoint}`;
        const res = await fetch(`${proxyUrl}/chat/completions`, {
          method: "POST",
          headers: buildProxyHeaders(proxyToken),
          body: JSON.stringify({
            model: gwModel,
            ...(spec.effort ? { reasoning_effort: spec.effort } : {}),
            stream: false,
            temperature: 0.35,
            messages,
          }),
        });
        if (!res.ok) throw new ApiError(`AI gateway request failed (${res.status})`, res.status);
        const json = (await res.json()) as {
          model?: string;
          choices?: Array<{ message?: { content?: string } }>;
        };
        const raw = String(json?.choices?.[0]?.message?.content || "").trim();
        const parsed = parseAppActionBlocks(raw);
        return {
          answerDe: parsed.cleanText,
          answerEn: "",
          quickExamples: [],
          tipDe: "",
          markdown: parsed.cleanText,
          webEnabled: body.webEnabled !== false,
          conversationId: body.conversationId || newId("conv"),
          model: json.model || reportedModel,
          durationMs: Date.now() - started,
          toolCalls: parsed.calls,
          transport: parsed.calls.length > 0 ? "app_action_fence" : undefined,
        };
      }

      const res = await fetch(`${proxyUrl}/api/ai/ask-mentor`, {
        method: "POST",
        headers: buildProxyHeaders(proxyToken),
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new ApiError(`AI proxy request failed (${res.status})`, res.status);
      return (await res.json()) as MentorReply;
    };

    // Explicit PC Antigravity (agy) selection MUST route to aiProxyUrl — never silently override with Gemini API key!
    if (isAgyRequested) {
      if (!proxyUrl) {
        throw new ApiError(
          uiLang === "tr"
            ? `PC Antigravity (${spec.endpointModel}) için Ayarlar / Vault üzerinden PC toprak-ai-server bağlantısı gerekli (veya bir Gemini API modeli seç).`
            : `PC Antigravity (${spec.endpointModel}) requires connecting PC toprak-ai-server in Settings/Vault (or pick a Gemini API model).`,
          400,
        );
      }
      return runProxyAgent();
    }

    if (apiKey && !hasExplicitCustomProxy) {
      return runDirectGeminiAgent();
    }
    if (proxyUrl) {
      try {
        return await runProxyAgent();
      } catch (err) {
        if (apiKey) return runDirectGeminiAgent();
        throw err;
      }
    }
    if (apiKey) {
      return runDirectGeminiAgent();
    }
    throw new ApiError(
      uiLang === "tr"
        ? "Deck AI Kasası kilitli. Google ile giriş yap veya Ayarlar'dan bir Gemini API anahtarı ekle."
        : "Deck AI Vault is locked. Sign in with Google or add a Gemini API key in Settings.",
      400,
    );
  },

  getWeakSpotDrill: async (params?: {
    tags?: GrammarTag[];
    topicId?: TelcB1TopicId;
    subtest?: ObjectiveSubtestId;
    count?: number;
  }): Promise<{
    date: string;
    titleDe: string;
    titleEn: string;
    subtest: ObjectiveSubtestId;
    focusTags: GrammarTag[];
    items: Array<{ question: BaseQuestion; passage?: Passage; audioClip?: AudioClip }>;
  }> => {
    const state = loadState();
    const today = todayIsoDate();
    const mistakes = Object.values(state.mistakes);
    const coverage = computeTopicCoverageReport({
      allQuestions: ALL_QUESTIONS,
      attempts: state.attempts.map((a) => ({
        questionId: a.questionId,
        subtest: a.subtest,
        isCorrect: a.isCorrect,
        grammarTags: a.grammarTags,
        createdAt: a.createdAt,
      })),
      mistakes,
    });
    const focusTags =
      params?.tags && params.tags.length > 0 ? params.tags : coverage.weakSpotPlan.focusTags;
    const topicId =
      params?.topicId ?? (params?.tags?.length ? undefined : coverage.weakSpotPlan.topicId);
    const seenIds = new Set(state.attempts.map((a) => a.questionId));
    const picked = pickTargetedBankQuestions({
      allQuestions: ALL_QUESTIONS,
      focusTags,
      topicId,
      subtest: params?.subtest,
      seenQuestionIds: seenIds,
      count: params?.count ?? 6,
    });
    const items = picked.map((q) => {
      const ctx = getQuestionContext(q.id);
      return {
        question: q,
        passage: q.passageId ? PASSAGE_BY_ID.get(q.passageId) : ctx?.passage,
        audioClip: q.audioClipId ? AUDIO_CLIP_BY_ID.get(q.audioClipId) : ctx?.audioClip,
      };
    });
    return {
      date: today,
      titleDe:
        (params?.topicId
          ? coverage.topics.find((t) => t.id === params.topicId)?.labelDe
          : undefined) ?? coverage.weakSpotPlan.topicDe,
      titleEn:
        (params?.topicId
          ? coverage.topics.find((t) => t.id === params.topicId)?.labelEn
          : undefined) ?? coverage.weakSpotPlan.topicEn,
      subtest: params?.subtest ?? coverage.weakSpotPlan.subtest,
      focusTags,
      items,
    };
  },

  /* Content */
  getContentSummary: async (): Promise<ContentSummary> => {
    const state = loadState();
    const exams = MOCK_EXAMS.map((exam) => {
      const completed = state.examSessions.filter(
        (s) => s.examId === exam.id && s.status === "completed" && s.telcResult,
      );
      let bestResult = null;
      let bestScore: number | null = null;
      for (const s of completed) {
        const total = s.telcResult?.grandTotal ?? 0;
        if (bestScore === null || total > bestScore) {
          bestScore = total;
          bestResult = s.telcResult ?? null;
        }
      }
      return {
        id: exam.id,
        order: exam.order,
        titleDe: exam.titleDe,
        realmName: exam.realmName,
        subtitleEn: exam.subtitleEn,
        bestResult,
        bestScore,
        completedCount: completed.length,
        questionCount: getExamObjectiveItems(exam).length,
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

    return {
      exams,
      drills,
      writingPrompts: ALL_WRITING_PROMPTS,
      speakingScenarios: ALL_SPEAKING_SCENARIOS,
      audioClips: ALL_AUDIO_CLIPS,
    };
  },

  getExam: async (id: string) => {
    const exam = MOCK_EXAM_BY_ID.get(id);
    if (!exam) throw new ApiError("Mock exam not found.", 404);
    return exam;
  },

  getDrill: async (id: string) => {
    const drill = DRILL_BY_ID.get(id);
    if (!drill) throw new ApiError("Drill set not found.", 404);
    return drill;
  },

  getQuestion: async (id: string): Promise<QuestionLookup> => {
    const state = loadState();
    const ctx = resolveQuestion(state, id);
    if (!ctx) throw new ApiError("Question not found.", 404);
    return ctx;
  },

  getRealmDetail: async (id: number): Promise<RealmDetail> => {
    const realm = REALMS.find((r) => r.id === id);
    if (!realm) throw new ApiError("Realm not found.", 404);
    const state = loadState();
    const drills = ALL_DRILLS.filter((d) => d.realmId === id).map((d) => ({
      id: d.id,
      title: d.title,
      subtest: d.subtest,
      realmId: d.realmId,
      itemCount: getBlockItems(d.block).length,
    }));
    const writingPrompts = ALL_WRITING_PROMPTS.filter((w) => w.realmId === id);
    const speakingScenarios = ALL_SPEAKING_SCENARIOS.filter((s) => s.realmId === id);
    const realmQuestions = ALL_QUESTIONS.filter((q) => q.realmId === id);
    const masteredIds = new Set(
      Object.values(state.mistakes)
        .filter((m) => m.status === "mastered")
        .map((m) => m.questionId),
    );
    const masteredCount = realmQuestions.filter((q) => masteredIds.has(q.id)).length;
    return {
      realm,
      drills,
      writingPrompts,
      speakingScenarios,
      questionCount: realmQuestions.length,
      masteredCount,
    };
  },

  /* Dashboard & Profile */
  getDashboard: async (): Promise<DashboardResponse> => {
    const state = loadState();
    const today = todayIsoDate();
    const streakDays = syncStreak(state, today);
    const todayActivity = state.dailyActivity[today] ?? createEmptyDailyActivity(today);
    const recentActivity = listRecentActivity(state, 84, today);
    const mistakes = Object.values(state.mistakes);
    const activeMistakeCount = mistakes.filter((m) => m.status !== "mastered").length;
    const dueReviewCount = mistakes.filter(
      (m) => m.status !== "mastered" && m.nextReviewDate <= today,
    ).length;

    const completedMockExams = state.examSessions.filter(
      (s) => s.status === "completed" && (s.mode === "full_mock" || s.mode === "written_mock"),
    ).length;
    const latestWithResult = [...state.examSessions]
      .sort((a, b) => (b.completedAt ?? b.updatedAt).localeCompare(a.completedAt ?? a.updatedAt))
      .find((s) => s.status === "completed" && s.telcResult);

    const questState = getOrCreateDailyQuestState(state, today);
    saveState(state);

    const daysUntilExam = state.profile.examDate
      ? Math.max(0, diffDaysIso(today, state.profile.examDate))
      : null;

    const readinessAttempts = state.attempts.map((a) => ({
      questionId: a.questionId,
      subtest: a.subtest,
      mode: a.mode,
      isCorrect: a.isCorrect,
      timeSpentMs: a.timeSpentMs,
      grammarTags: a.grammarTags,
      createdAt: a.createdAt,
    }));
    const readiness = computeReadinessReport({
      attempts: readinessAttempts,
      mistakes,
      examSessions: state.examSessions,
      writingSubmissions: state.writingSubmissions,
      speakingSessions: state.speakingSessions,
      recentActivity,
      bankTotalsBySubtest: BANK_TOTALS_BY_SUBTEST,
      totalMockExams: MOCK_EXAMS.length,
      examDate: state.profile.examDate,
      dailyGoalMinutes: state.profile.dailyGoalMinutes,
      today,
    });
    const topicCoverage = computeTopicCoverageReport({
      allQuestions: ALL_QUESTIONS,
      attempts: readinessAttempts,
      mistakes,
    });

    return {
      profile: state.profile,
      today: todayActivity,
      daysUntilExam,
      totalXp: state.profile.xp,
      streakDays,
      activeMistakeCount,
      dueReviewCount,
      completedMockExams,
      masteryBySubtest: readinessToMasteryBySubtest(readiness),
      weakestGrammarTags: computeWeakGrammarTags(mistakes).slice(0, 8),
      recentActivity,
      dailyQuests: buildDailyQuestCardItems(questState, dueReviewCount, state.profile),
      latestResult: latestWithResult?.telcResult ?? null,
      readiness,
      topicCoverage,
      settings: formatPublicSettings(state.settings),
    };
  },

  patchProfile: async (patch: ProfilePatch): Promise<UserProfile> => {
    const state = loadState();
    const now = new Date().toISOString();

    if (patch.displayName !== undefined) state.profile.displayName = patch.displayName;
    if (patch.examDate !== undefined) state.profile.examDate = patch.examDate;
    if (patch.dailyGoalMinutes !== undefined) state.profile.dailyGoalMinutes = patch.dailyGoalMinutes;
    if (patch.theme !== undefined) state.profile.theme = patch.theme;
    if (patch.ttsProvider !== undefined) state.profile.ttsProvider = patch.ttsProvider;
    if (patch.preferredRegion !== undefined) state.profile.preferredRegion = patch.preferredRegion;
    if (patch.defaultVoice !== undefined) state.profile.defaultVoice = patch.defaultVoice;
    if (patch.audioPlaybackRate !== undefined) state.profile.audioPlaybackRate = patch.audioPlaybackRate;
    state.profile.updatedAt = now;

    if (patch.agyModel !== undefined) state.settings.aiModel = patch.agyModel;
    if (patch.aiProxyUrl !== undefined) state.settings.aiProxyUrl = patch.aiProxyUrl.trim();
    if (patch.aiProxyToken !== undefined) {
      state.settings.aiProxyToken = patch.aiProxyToken.trim();
      writeVaultSecret("dd_ai_proxy_token", state.settings.aiProxyToken);
    }
    if (patch.geminiApiKey !== undefined) {
      state.settings.geminiApiKey = patch.geminiApiKey.trim();
      writeVaultSecret("dd_gemini_api_key", state.settings.geminiApiKey);
    }
    if (patch.geminiTtsModel !== undefined) state.settings.geminiTtsModel = patch.geminiTtsModel;
    if (patch.mistralApiKey !== undefined) state.settings.mistralApiKey = patch.mistralApiKey.trim();
    if (patch.mistralTtsModel !== undefined) state.settings.mistralTtsModel = patch.mistralTtsModel;
    if (patch.mistralRegion !== undefined) state.settings.mistralRegion = patch.mistralRegion;
    if (patch.mistralMaleVoiceId !== undefined) state.settings.mistralMaleVoiceId = patch.mistralMaleVoiceId.trim();
    if (patch.mistralFemaleVoiceId !== undefined) state.settings.mistralFemaleVoiceId = patch.mistralFemaleVoiceId.trim();
    if (patch.qwenApiKey !== undefined) state.settings.qwenApiKey = patch.qwenApiKey.trim();
    if (patch.qwenTtsModel !== undefined) state.settings.qwenTtsModel = patch.qwenTtsModel;
    if (patch.qwenRegion !== undefined) state.settings.qwenRegion = patch.qwenRegion;
    if (patch.qwenMaleVoice !== undefined) state.settings.qwenMaleVoice = patch.qwenMaleVoice.trim() || "xunanchuan_v4";
    if (patch.qwenFemaleVoice !== undefined) state.settings.qwenFemaleVoice = patch.qwenFemaleVoice.trim() || "longanhuan_v4";
    if (patch.fishApiKey !== undefined) state.settings.fishApiKey = patch.fishApiKey.trim();
    if (patch.fishTtsModel !== undefined) state.settings.fishTtsModel = patch.fishTtsModel;
    if (patch.fishMaleVoiceId !== undefined) state.settings.fishMaleVoiceId = patch.fishMaleVoiceId.trim();
    if (patch.fishFemaleVoiceId !== undefined) state.settings.fishFemaleVoiceId = patch.fishFemaleVoiceId.trim();
    if (patch.edgeVoiceTier !== undefined) state.settings.edgeVoiceTier = patch.edgeVoiceTier;
    if (patch.speechRate !== undefined) state.settings.speechRate = patch.speechRate;
    if (patch.elevenlabsApiKey !== undefined) state.settings.elevenlabsApiKey = patch.elevenlabsApiKey.trim();
    if (patch.elevenlabsTtsModel !== undefined) state.settings.elevenlabsTtsModel = patch.elevenlabsTtsModel;
    if (patch.openaiApiKey !== undefined) state.settings.openaiApiKey = patch.openaiApiKey.trim();
    if (patch.customTtsUrl !== undefined) state.settings.customTtsUrl = patch.customTtsUrl.trim();
    if (patch.customTtsModel !== undefined) state.settings.customTtsModel = patch.customTtsModel.trim();
    if (patch.customTtsVoice !== undefined) state.settings.customTtsVoice = patch.customTtsVoice.trim();
    if (patch.customTtsVoiceFemale !== undefined) {
      state.settings.customTtsVoiceFemale = patch.customTtsVoiceFemale.trim();
    }
    if (patch.simliApiKey !== undefined) {
      state.settings.simliApiKey = patch.simliApiKey.trim();
      if (typeof window !== "undefined") {
        window.localStorage.setItem("deutschdeck_simli_key", patch.simliApiKey.trim());
      }
    }
    if (patch.simliFaceId !== undefined) {
      state.settings.simliFaceId = patch.simliFaceId.trim();
    }
    if (patch.anamApiKey !== undefined) {
      state.settings.anamApiKey = patch.anamApiKey.trim();
      if (typeof window !== "undefined") {
        window.localStorage.setItem("deutschdeck_anam_key", patch.anamApiKey.trim());
      }
    }
    if (patch.anamAvatarId !== undefined) {
      state.settings.anamAvatarId = patch.anamAvatarId.trim();
      if (typeof window !== "undefined") {
        window.localStorage.setItem("deutschdeck_anam_avatar_id", patch.anamAvatarId.trim());
      }
    }
    if (patch.liveavatarApiKey !== undefined) {
      state.settings.liveavatarApiKey = patch.liveavatarApiKey.trim();
      if (typeof window !== "undefined") {
        window.localStorage.setItem("deutschdeck_liveavatar_key", patch.liveavatarApiKey.trim());
      }
    }
    if (patch.liveavatarAvatarId !== undefined) {
      state.settings.liveavatarAvatarId = patch.liveavatarAvatarId.trim();
      if (typeof window !== "undefined") {
        window.localStorage.setItem("deutschdeck_liveavatar_avatar_id", patch.liveavatarAvatarId.trim());
      }
    }
    if (patch.liveavatarSandbox !== undefined) {
      state.settings.liveavatarSandbox = patch.liveavatarSandbox;
      if (typeof window !== "undefined") {
        window.localStorage.setItem("deutschdeck_liveavatar_sandbox", patch.liveavatarSandbox ? "true" : "false");
      }
    }
    if (patch.avatarEngine !== undefined) {
      state.settings.avatarEngine = patch.avatarEngine;
    }
    if (patch.avatarPersona !== undefined) {
      state.settings.avatarPersona = patch.avatarPersona;
    }

    saveState(state);
    return state.profile;
  },

  exportBackup: async (): Promise<unknown> => {
    const state = loadState();
    return {
      ...state,
      exportedAt: new Date().toISOString(),
      settings: {
        ...state.settings,
        // Keep keys blank in exported backups unless intentionally re-added
        aiProxyToken: "",
        geminiApiKey: "",
        mistralApiKey: "",
        qwenApiKey: "",
        fishApiKey: "",
        elevenlabsApiKey: "",
        openaiApiKey: "",
        simliApiKey: "",
        anamApiKey: "",
        liveavatarApiKey: "",
      },
    };
  },

  importBackup: async (payload: unknown): Promise<{ ok: boolean }> => {
    if (!payload || typeof payload !== "object") {
      throw new ApiError("Invalid backup payload.", 400);
    }
    const defaults = createDefaultState();
    const raw = payload as Partial<StaticState>;
    const current = loadState();
    const next: StaticState = {
      version: 1,
      profile: {
        ...defaults.profile,
        ...(raw.profile ?? current.profile),
      },
      settings: {
        ...defaults.settings,
        ...current.settings,
        ...(raw.settings ?? {}),
        aiProxyToken: current.settings.aiProxyToken,
        geminiApiKey: current.settings.geminiApiKey,
        mistralApiKey: current.settings.mistralApiKey,
        qwenApiKey: current.settings.qwenApiKey,
        fishApiKey: current.settings.fishApiKey,
        elevenlabsApiKey: current.settings.elevenlabsApiKey,
        openaiApiKey: current.settings.openaiApiKey,
      },
      attempts: Array.isArray(raw.attempts) ? raw.attempts : current.attempts,
      mistakes:
        raw.mistakes && typeof raw.mistakes === "object"
          ? raw.mistakes
          : current.mistakes,
      dailyActivity:
        raw.dailyActivity && typeof raw.dailyActivity === "object"
          ? raw.dailyActivity
          : current.dailyActivity,
      dailyQuestByDate:
        raw.dailyQuestByDate && typeof raw.dailyQuestByDate === "object"
          ? raw.dailyQuestByDate
          : current.dailyQuestByDate,
      examSessions: Array.isArray(raw.examSessions) ? raw.examSessions : current.examSessions,
      writingSubmissions: Array.isArray(raw.writingSubmissions)
        ? raw.writingSubmissions
        : current.writingSubmissions,
      speakingSessions: Array.isArray(raw.speakingSessions)
        ? raw.speakingSessions
        : current.speakingSessions,
      generatedSets: Array.isArray(raw.generatedSets) ? raw.generatedSets : current.generatedSets,
    };
    saveState(next, true);
    return { ok: true };
  },

  resetProgress: async (): Promise<{ ok: boolean }> => {
    const current = loadState();
    const fresh = createDefaultState();
    // Preserve theme and AI connection settings across progress resets
    fresh.profile.theme = current.profile.theme;
    fresh.settings = { ...current.settings };
    saveState(fresh, true);
    return { ok: true };
  },

  /* Daily Quest */
  getDailyQuest: async (): Promise<DailyQuestSession> => {
    const state = loadState();
    const today = todayIsoDate();
    const questState = getOrCreateDailyQuestState(state, today);
    const streakDays = syncStreak(state, today);
    saveState(state);

    const items = questState.items
      .map((item) => {
        const resolved = resolveQuestion(state, item.questionId);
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

    return {
      date: questState.date,
      items,
      completedCount: questState.completedCount,
      totalCount: items.length,
      isCompleted: questState.isCompleted,
      streakDays,
    };
  },

  answerDailyQuest: async (body: {
    questionId: string;
    userAnswer: string;
    timeSpentMs?: number;
  }): Promise<DailyQuestAnswerResponse> => {
    const state = loadState();
    const today = todayIsoDate();
    const resolved = resolveQuestion(state, body.questionId);
    if (!resolved) throw new ApiError("Question not found.", 404);

    const q = resolved.question;
    const normalizedUser = body.userAnswer.trim().toLowerCase();
    const normalizedCorrect = q.answer.trim().toLowerCase();
    const isCorrect = normalizedUser !== "" && normalizedUser === normalizedCorrect;

    state.attempts.push({
      id: newId("att"),
      questionId: q.id,
      subtest: q.subtest,
      mode: "daily_quest",
      sessionId: `quest_${today}`,
      userAnswer: normalizedUser,
      correctAnswer: normalizedCorrect,
      isCorrect,
      timeSpentMs: Math.round(body.timeSpentMs ?? 0),
      grammarTags: q.grammarTags,
      createdAt: new Date().toISOString(),
    });

    const existingMistake = state.mistakes[q.id] ?? null;
    let updatedMistake: MistakeEntry | null = null;
    if (!isCorrect) {
      updatedMistake = applySm2Wrong(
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
      );
      state.mistakes[q.id] = updatedMistake;
    } else if (existingMistake && existingMistake.status !== "mastered") {
      updatedMistake = applySm2Correct(existingMistake, today);
      state.mistakes[q.id] = updatedMistake;
    }

    const questState = getOrCreateDailyQuestState(state, today);
    let newlyAnswered = false;
    const nextItems = questState.items.map((item) => {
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
    const wasCompleted = questState.isCompleted;
    const isCompleted = totalCount > 0 && completedCount >= totalCount;

    state.dailyQuestByDate[today] = {
      date: today,
      items: nextItems,
      completedCount,
      totalCount,
      isCompleted,
      updatedAt: new Date().toISOString(),
    };

    const xpEarned = (isCorrect ? 10 : 3) + (!wasCompleted && isCompleted ? 40 : 0);
    const minutesDelta = Math.max(0.2, Math.min(5, (body.timeSpentMs ?? 30_000) / 60_000));
    recordDailyActivity(state, today, {
      minutesPracticed: newlyAnswered ? minutesDelta : 0,
      questionsAnswered: 1,
      questionsCorrect: isCorrect ? 1 : 0,
      xpEarned,
      subtest: q.subtest,
    });
    state.profile.xp += xpEarned;
    const streakDays = syncStreak(state, today);
    saveState(state);

    return {
      isCorrect,
      correctAnswer: q.answer,
      explanationDe: q.explanationDe,
      explanationEn: q.explanationEn,
      evidenceQuote: q.evidenceQuote,
      xpEarned,
      completedCount,
      totalCount,
      isCompleted,
      streakDays,
      mistakeStatus: updatedMistake?.status ?? existingMistake?.status ?? null,
    };
  },

  /* Attempts */
  submitAttempt: async (body: {
    questionId: string;
    userAnswer: string;
    mode: string;
    sessionId?: string;
    timeSpentMs?: number;
  }): Promise<AttemptResponse> => {
    const state = loadState();
    const today = todayIsoDate();
    const resolved = resolveQuestion(state, body.questionId);
    if (!resolved) throw new ApiError("Question not found.", 404);

    const q = resolved.question;
    const normalizedUser = body.userAnswer.trim().toLowerCase();
    const normalizedCorrect = q.answer.trim().toLowerCase();
    const isCorrect = normalizedUser !== "" && normalizedUser === normalizedCorrect;

    state.attempts.push({
      id: newId("att"),
      questionId: q.id,
      subtest: q.subtest,
      mode: body.mode || "drill",
      sessionId: body.sessionId ?? null,
      userAnswer: normalizedUser,
      correctAnswer: normalizedCorrect,
      isCorrect,
      timeSpentMs: Math.round(body.timeSpentMs ?? 0),
      grammarTags: q.grammarTags,
      createdAt: new Date().toISOString(),
    });

    const existingMistake = state.mistakes[q.id] ?? null;
    let updatedMistake: MistakeEntry | null = null;
    if (!isCorrect) {
      updatedMistake = applySm2Wrong(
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
      );
      state.mistakes[q.id] = updatedMistake;
    } else if (existingMistake && existingMistake.status !== "mastered") {
      updatedMistake = applySm2Correct(existingMistake, today);
      state.mistakes[q.id] = updatedMistake;
    }

    const xpEarned = isCorrect ? 8 : 2;
    const minutesDelta = Math.max(0.2, Math.min(5, (body.timeSpentMs ?? 30_000) / 60_000));
    recordDailyActivity(state, today, {
      minutesPracticed: minutesDelta,
      questionsAnswered: 1,
      questionsCorrect: isCorrect ? 1 : 0,
      xpEarned,
      subtest: q.subtest,
    });
    state.profile.xp += xpEarned;
    syncStreak(state, today);
    saveState(state);

    return {
      isCorrect,
      correctAnswer: q.answer,
      explanationDe: q.explanationDe,
      explanationEn: q.explanationEn,
      evidenceQuote: q.evidenceQuote,
      xpEarned,
      mistakeStatus: updatedMistake?.status ?? existingMistake?.status ?? null,
    };
  },

  /* Exam Sessions */
  listExamSessions: async (): Promise<ExamSession[]> => {
    const state = loadState();
    return [...state.examSessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  },

  createExamSession: async (body: {
    mode: ExamSessionMode;
    examId?: string;
    drillSetId?: string;
    generatedSetId?: string;
    subtests: SubtestId[];
    remainingSeconds?: number;
  }): Promise<ExamSession> => {
    const state = loadState();
    const subtests: SubtestId[] =
      body.subtests && body.subtests.length > 0
        ? body.subtests
        : body.mode === "written_mock"
          ? [...OBJECTIVE_SUBTESTS, "schreiben"]
          : [...ALL_SUBTESTS];

    let remainingSeconds = body.remainingSeconds ?? EXAM_DURATIONS.fullWrittenSeconds;
    if (!body.remainingSeconds && body.mode === "subtest_practice" && subtests.length > 0) {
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
      mode: body.mode,
      examId: body.examId,
      drillSetId: body.drillSetId,
      generatedSetId: body.generatedSetId,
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

    state.examSessions = [session, ...state.examSessions];
    saveState(state);
    return session;
  },

  getExamSession: async (id: string): Promise<ExamSession> => {
    const state = loadState();
    const session = state.examSessions.find((s) => s.id === id);
    if (!session) throw new ApiError("Exam session not found.", 404);
    return session;
  },

  updateExamSession: async (
    id: string,
    patch: Partial<{
      answers: Record<string, string>;
      writingText: string;
      remainingSeconds: number;
      elapsedSeconds: number;
      audioPlayCounts: Record<string, number>;
      flaggedQuestionIds: string[];
      status: "in_progress" | "completed" | "abandoned";
    }>,
  ): Promise<ExamSession> => {
    const state = loadState();
    const idx = state.examSessions.findIndex((s) => s.id === id);
    if (idx === -1) throw new ApiError("Exam session not found.", 404);
    const current = state.examSessions[idx];
    const updated: ExamSession = {
      ...current,
      answers: patch.answers ?? current.answers,
      writingText: patch.writingText ?? current.writingText,
      remainingSeconds: patch.remainingSeconds ?? current.remainingSeconds,
      elapsedSeconds: patch.elapsedSeconds ?? current.elapsedSeconds,
      audioPlayCounts: patch.audioPlayCounts ?? current.audioPlayCounts,
      flaggedQuestionIds: patch.flaggedQuestionIds ?? current.flaggedQuestionIds,
      status: patch.status ?? current.status,
      updatedAt: new Date().toISOString(),
    };
    state.examSessions[idx] = updated;
    saveState(state);
    return updated;
  },

  submitExamSession: async (
    id: string,
    body?: {
      answers?: Record<string, string>;
      writingText?: string;
      speakingScore?: number | null;
      elapsedSeconds?: number;
      remainingSeconds?: number;
      audioPlayCounts?: Record<string, number>;
    },
  ): Promise<ExamSession> => {
    const state = loadState();
    const idx = state.examSessions.findIndex((s) => s.id === id);
    if (idx === -1) throw new ApiError("Exam session not found.", 404);
    const session = state.examSessions[idx];
    const exam = session.examId ? MOCK_EXAM_BY_ID.get(session.examId) : undefined;
    if (!exam) throw new ApiError("Associated mock exam not found.", 404);

    const mergedAnswers: Record<string, string> = {
      ...session.answers,
      ...(body?.answers ?? {}),
    };
    const allExamItems = getExamObjectiveItems(exam);
    const objectiveScores: Partial<Record<ObjectiveSubtestId, ObjectiveSubtestScoreResult>> = {};
    const wrongItems: ObjectiveWrongItem[] = [];
    const today = todayIsoDate();

    let totalAnswered = 0;
    let totalCorrect = 0;

    for (const subtest of OBJECTIVE_SUBTESTS) {
      if (!session.subtests.includes(subtest)) continue;
      const items = allExamItems.filter((q) => q.subtest === subtest);
      const result = scoreObjectiveSubtest(subtest, mergedAnswers, items);
      objectiveScores[subtest] = result;
      wrongItems.push(...result.wrongItems);
      totalAnswered += result.totalCount;
      totalCorrect += result.correctCount;

      for (const item of items) {
        const userAns = (mergedAnswers[item.id] ?? "").trim().toLowerCase();
        const correctAns = item.answer.trim().toLowerCase();
        const isCorrect = userAns !== "" && userAns === correctAns;
        state.attempts.push({
          id: newId("att"),
          questionId: item.id,
          subtest: item.subtest,
          mode: session.mode,
          sessionId: session.id,
          userAnswer: userAns,
          correctAnswer: correctAns,
          isCorrect,
          timeSpentMs: 0,
          grammarTags: item.grammarTags,
          createdAt: new Date().toISOString(),
        });

        const existing = state.mistakes[item.id] ?? null;
        if (!isCorrect) {
          state.mistakes[item.id] = applySm2Wrong(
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
          );
        } else if (existing && existing.status !== "mastered") {
          state.mistakes[item.id] = applySm2Correct(existing, today);
        }
      }
    }

    const lesen =
      (objectiveScores.lesen_t1?.score ?? 0) +
      (objectiveScores.lesen_t2?.score ?? 0) +
      (objectiveScores.lesen_t3?.score ?? 0);
    const sprachbausteine =
      (objectiveScores.sprachbausteine_t1?.score ?? 0) +
      (objectiveScores.sprachbausteine_t2?.score ?? 0);
    const hoeren =
      (objectiveScores.hoeren_t1?.score ?? 0) +
      (objectiveScores.hoeren_t2?.score ?? 0) +
      (objectiveScores.hoeren_t3?.score ?? 0);
    const schreiben = session.writingEvaluation?.totalScore ?? 0;

    const telcResult = computeTelcExamResult({
      lesen,
      sprachbausteine,
      hoeren,
      schreiben,
      sprechen:
        body?.speakingScore !== undefined && body?.speakingScore !== null
          ? Math.max(0, Math.min(75, Number(body.speakingScore)))
          : null,
    });

    const now = new Date().toISOString();
    const updatedSession: ExamSession = {
      ...session,
      answers: mergedAnswers,
      writingText: body?.writingText ?? session.writingText,
      elapsedSeconds: body?.elapsedSeconds ?? session.elapsedSeconds,
      remainingSeconds: body?.remainingSeconds ?? session.remainingSeconds,
      audioPlayCounts: body?.audioPlayCounts ?? session.audioPlayCounts,
      updatedAt: now,
      completedAt: now,
      status: "completed",
      objectiveScores,
      telcResult,
    };

    state.examSessions[idx] = updatedSession;
    const xpGain = 120 + totalCorrect * 2;
    recordDailyActivity(state, today, {
      minutesPracticed: Math.max(1, Math.round((updatedSession.elapsedSeconds || 600) / 60)),
      questionsAnswered: totalAnswered,
      questionsCorrect: totalCorrect,
      xpEarned: xpGain,
      mockExamsCompleted: 1,
    });
    state.profile.xp += xpGain;
    syncStreak(state, today);
    saveState(state);

    void wrongItems;
    return updatedSession;
  },

  /* Mistakes */
  listMistakes: async (filters?: {
    status?: MistakeStatus | "";
    subtest?: SubtestId | "";
    tag?: GrammarTag | "";
  }): Promise<Array<MistakeEntry & { question?: BaseQuestion; passage?: Passage; audioClip?: AudioClip }>> => {
    const state = loadState();
    let entries = Object.values(state.mistakes);
    if (filters?.status) entries = entries.filter((m) => m.status === filters.status);
    if (filters?.subtest) entries = entries.filter((m) => m.subtest === filters.subtest);
    if (filters?.tag) entries = entries.filter((m) => m.grammarTags.includes(filters.tag as GrammarTag));
    entries.sort((a, b) => a.nextReviewDate.localeCompare(b.nextReviewDate));

    return entries.map((m) => {
      const ctx = resolveQuestion(state, m.questionId);
      return {
        ...m,
        question: ctx?.question,
        passage: ctx?.passage,
        audioClip: ctx?.audioClip,
      };
    });
  },

  deleteMistake: async (questionId: string): Promise<{ ok: boolean }> => {
    const state = loadState();
    delete state.mistakes[questionId];
    saveState(state);
    return { ok: true };
  },

  /* AI Generated Sets */
  listGeneratedSets: async (): Promise<GeneratedSet[]> => {
    const state = loadState();
    return [...state.generatedSets].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  getGeneratedSet: async (id: string): Promise<GeneratedSet> => {
    const state = loadState();
    const set = state.generatedSets.find((s) => s.id === id);
    if (!set) throw new ApiError("Generated set not found.", 404);
    return set;
  },

  generateFollowup: async (body: {
    focusTags?: GrammarTag[];
    count?: number;
    subtest?: ObjectiveSubtestId;
    topic?: string;
  }): Promise<GeneratedSet> => {
    const state = loadState();
    const mistakes = Object.values(state.mistakes).filter((m) => m.status !== "mastered");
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

    return generateCloudFollowupSet({
      focusTags,
      subtest: body.subtest,
      count: body.count ?? 6,
      topic: body.topic,
      sourceMistakeHints: hints,
    });
  },

  generatePractice: async (body: {
    topic: string;
    subtest: ObjectiveSubtestId;
    grammarTags?: GrammarTag[];
  }): Promise<GeneratedSet> => {
    const focusTags = body.grammarTags
      ? sanitizeGrammarTags(body.grammarTags)
      : (["wortschatz_alltag", "nebensaetze"] as GrammarTag[]);
    return generateCloudFollowupSet({
      focusTags,
      subtest: body.subtest,
      count: 6,
      topic: body.topic,
    });
  },

  /* Audio & Pre-baked Static MP3s */
  getAudioUrl: (clipId: string): string => assetUrl(`audio/${encodeURIComponent(clipId)}.mp3`),

  getAudioMeta: async (clipId: string): Promise<AudioMetaExtended> => {
    const clip = AUDIO_CLIP_BY_ID.get(clipId);
    const url = assetUrl(`audio/${encodeURIComponent(clipId)}.mp3`);
    try {
      const res = await fetch(assetUrl(`audio/${encodeURIComponent(clipId)}.json`));
      if (res.ok) {
        const meta = (await res.json()) as AudioMetaExtended;
        return {
          ...meta,
          clipId: meta.clipId || clipId,
          provider: meta.provider || "edge",
          url,
          clip: meta.clip ?? clip,
        };
      }
    } catch {
      // Graceful fallback below
    }
    return {
      clipId,
      provider: "edge",
      format: "mp3",
      durationSeconds: 0,
      byteSize: 0,
      cacheKey: `static-${clipId}`,
      url,
      voiceIds: clip ? Array.from(new Set(clip.segments.map((s) => s.voice))) : [],
      region: clip?.region ?? "DE",
      createdAt: new Date().toISOString(),
      clip,
    };
  },

  speakText: async (_body: {
    text: string;
    voice?: string;
    rate?: string | number;
  }): Promise<Blob> => {
    throw new ApiError(
      getStoredAppLang() === "tr"
        ? "Statik modda tarayıcı konuşma sentezini (speakGermanInBrowser) kullan."
        : "Use browser speech synthesis (speakGermanInBrowser) in static mode.",
      400,
    );
  },

  clearAudioCache: async (): Promise<{ ok: boolean; deletedFiles: number }> => ({
    ok: true,
    deletedFiles: 0,
  }),

  prefetchAudio: async (_limit = 16) => ({
    synthesized: 0,
    alreadyCached: ALL_AUDIO_CLIPS.length,
    failed: 0,
    total: ALL_AUDIO_CLIPS.length,
    message: `${ALL_AUDIO_CLIPS.length} pre-generated 96 kbps HD German MP3 tracks are already active.`,
  }),

  /* AI Coaching */
  explainMistake: async (body: {
    questionId: string;
    userAnswer: string;
  }): Promise<MistakeExplanation> => {
    const state = loadState();
    const resolved = resolveQuestion(state, body.questionId);
    if (!resolved) throw new ApiError("Question not found.", 404);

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

    const { data } = await callCloudStructuredJson<{
      summaryDe: string;
      summaryEn: string;
      ruleDe: string;
      ruleEn: string;
      whyWrongDe: string;
      whyWrongEn: string;
      memoryTipDe: string;
      exampleSentences: Array<{ de: string; en: string }>;
    }>({ prompt, schema });

    return {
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
      exampleSentences: Array.isArray(data.exampleSentences)
        ? data.exampleSentences.slice(0, 3)
        : [],
      generatedBy: "agy",
      createdAt: new Date().toISOString(),
    };
  },

  /* Writing */
  listWritingSubmissions: async (): Promise<WritingSubmission[]> => {
    const state = loadState();
    return [...state.writingSubmissions].sort((a, b) =>
      b.submittedAt.localeCompare(a.submittedAt),
    );
  },

  gradeWriting: async (body: {
    promptId: string;
    text: string;
    durationSeconds?: number;
  }): Promise<{ submission: WritingSubmission; evaluation: WritingEvaluation }> => {
    const promptDef = WRITING_BY_ID.get(body.promptId);
    if (!promptDef) throw new ApiError("Writing prompt not found.", 404);
    if (body.text.trim().length < 5) {
      throw new ApiError("Please write a German response before grading.", 400);
    }

    const wordCount = countWords(body.text);
    const today = todayIsoDate();

    const prompt = `You are a certified telc Deutsch B1 examiner grading "Schreiben".
Apply the official telc Deutsch B1 grading rubric strictly and fairly:
- aufgabenbewaeltigung: A (5), B (3), C (1), D (0 — NOTE: if D, total score becomes 0!)
- kommunikativeGestaltung: A (5), B (3), C (1), D (0)
- formaleRichtigkeit: A (5), B (3), C (1), D (0)

Task Title: ${promptDef.title}
Register: ${promptDef.register}
Context: ${promptDef.contextDe}
Stimulus: ${promptDef.stimulusTextDe}
Four mandatory Leitpunkte:
1. ${promptDef.leitpunkte[0]}
2. ${promptDef.leitpunkte[1]}
3. ${promptDef.leitpunkte[2]}
4. ${promptDef.leitpunkte[3]}

Candidate submission (${wordCount} words):
"""
${body.text}
"""

Allowed grammarTag values: ${Array.from(VALID_GRAMMAR_TAGS).join(", ")}.
Provide exact leitpunkteCheck for all 4 points, concrete errorSpans from the text, strengthsDe, improvementsDe, an improved B1 modelRewriteDe (keeping the candidate's ideas), and a clear summaryEn.`;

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

    const { data } = await callCloudStructuredJson<{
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
    }>({ prompt, schema, timeoutMs: 90_000 });

    const scoreResult = scoreWritingGrades({
      aufgabenbewaeltigung: data.aufgabenbewaeltigung,
      kommunikativeGestaltung: data.kommunikativeGestaltung,
      formaleRichtigkeit: data.formaleRichtigkeit,
    });

    const normalizedSpans: WritingEvaluation["errorSpans"] = (data.errorSpans ?? []).map(
      (span) => ({
        original: span.original,
        corrected: span.corrected,
        grammarTag: sanitizeGrammarTags([span.grammarTag], ["adjektivdeklination"])[0],
        explanationDe: span.explanationDe,
        explanationEn: span.explanationEn,
      }),
    );

    const evaluation: WritingEvaluation = {
      aufgabenbewaeltigung: data.aufgabenbewaeltigung,
      kommunikativeGestaltung: data.kommunikativeGestaltung,
      formaleRichtigkeit: data.formaleRichtigkeit,
      totalScore: scoreResult.totalScore,
      maxScore: 45,
      zeroByRule: scoreResult.zeroByRule,
      leitpunkteCheck: data.leitpunkteCheck ?? [],
      errorSpans: normalizedSpans,
      strengthsDe: data.strengthsDe ?? [],
      improvementsDe: data.improvementsDe ?? [],
      modelRewriteDe: data.modelRewriteDe ?? "",
      summaryEn: data.summaryEn ?? "",
    };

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

    const state = loadState();
    state.writingSubmissions = [submission, ...state.writingSubmissions];

    const seenTags = new Set<GrammarTag>();
    for (const span of normalizedSpans) {
      if (seenTags.has(span.grammarTag)) continue;
      seenTags.add(span.grammarTag);
      const mistakeId = `writing_${submission.id}_${span.grammarTag}`;
      state.mistakes[mistakeId] = applySm2Wrong(
        state.mistakes[mistakeId] ?? null,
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
      );
    }

    const xpGain = 45 + (scoreResult.passed ? 25 : 0);
    recordDailyActivity(state, today, {
      minutesPracticed: Math.max(2, Math.round((body.durationSeconds ?? 900) / 60)),
      xpEarned: xpGain,
      subtest: "schreiben",
      writingSubmissions: 1,
    });
    state.profile.xp += xpGain;
    syncStreak(state, today);
    saveState(state);

    return { submission, evaluation };
  },

  /* Speaking */
  listSpeakingSessions: async (): Promise<SpeakingSession[]> => {
    const state = loadState();
    return [...state.speakingSessions].sort((a, b) =>
      b.startedAt.localeCompare(a.startedAt),
    );
  },

  createSpeakingSession: async (body: {
    scenarioId: string;
    mode?: "full" | "part1" | "part2" | "part3";
    selectedCard?: "A" | "B";
  }): Promise<SpeakingSession> => {
    const scenario = SPEAKING_BY_ID.get(body.scenarioId);
    if (!scenario) throw new ApiError("Speaking scenario not found.", 404);

    const mode = body.mode ?? "full";
    const selectedCard = body.selectedCard ?? "A";
    const initialPart: 1 | 2 | 3 =
      mode === "part2" ? 2 : mode === "part3" ? 3 : 1;

    const openingText =
      initialPart === 1
        ? `Guten Tag und herzlich willkommen zur mündlichen Prüfung telc Deutsch B1! Ich bin Ihre Gesprächspartnerin. Im ersten Teil möchten wir uns kurz kennenlernen. Erzählen Sie doch bitte ein bisschen über sich: ${scenario.part1Topics.slice(0, 3).join(", ")}.`
        : initialPart === 2
          ? `Gut, kommen wir zu Teil 2: „${scenario.part2.topicDe}“. Ich habe eine andere Meinung gelesen als Sie. Bitte fassen Sie zuerst kurz zusammen, was Ihre Person auf Karte ${selectedCard} sagt, und sagen Sie dann Ihre eigene Meinung.`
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

    const session: SpeakingSession = {
      id: newId("spk"),
      scenarioId: scenario.id,
      examId: scenario.examId,
      realmId: scenario.realmId,
      mode,
      selectedCard,
      currentPart: initialPart,
      turns: [openingTurn],
      status: "in_progress",
      startedAt: new Date().toISOString(),
      completedAt: null,
      durationSeconds: 0,
    };

    const state = loadState();
    state.speakingSessions = [session, ...state.speakingSessions];
    saveState(state);
    return session;
  },

  speakingTurn: async (body: {
    sessionId: string;
    candidateText: string;
    part?: 1 | 2 | 3;
  }): Promise<{
    session: SpeakingSession;
    reply: {
      speaker: "examiner" | "partner";
      text: string;
      voice?: GermanNeuralVoice;
      hintDe?: string;
      part?: 1 | 2 | 3;
    };
  }> => {
    const state = loadState();
    const idx = state.speakingSessions.findIndex((s) => s.id === body.sessionId);
    if (idx === -1) throw new ApiError("Speaking session not found.", 404);
    const session = state.speakingSessions[idx];
    const scenario = SPEAKING_BY_ID.get(session.scenarioId);
    if (!scenario) throw new ApiError("Speaking scenario not found.", 404);

    const part: 1 | 2 | 3 = body.part ?? session.currentPart;
    const partnerCard =
      session.selectedCard === "A"
        ? scenario.part2.candidateBCard
        : scenario.part2.candidateACard;

    const candidateTurn: SpeakingTurn = {
      id: newId("turn"),
      part,
      speaker: "candidate",
      text: body.candidateText.trim(),
      timestamp: new Date().toISOString(),
    };

    const recentContext = [...session.turns.slice(-6), candidateTurn]
      .map((t) => `[Teil ${t.part}] ${t.speaker}: ${t.text}`)
      .join("\n");

    const prompt = `You are acting as the friendly German speaking partner & examiner in a telc Deutsch B1 oral exam.
Scenario: ${scenario.title}
Part 1 topics: ${scenario.part1Topics.join(", ")}
Part 2 topic: ${scenario.part2.topicDe} — Your card position: ${partnerCard.authorRole}: "${partnerCard.statementDe}"
Part 3 planning task: ${scenario.part3.taskDe} (${scenario.part3.situationDe}). Checklist: ${scenario.part3.checklistDe.join("; ")}

Conversation so far:
${recentContext}

Respond naturally in German (2-4 concise B1 spoken sentences) for Teil ${part}. React to what the candidate said and ask a follow-up question or propose/negotiate a detail. Provide a short examinerHintDe tip.`;

    const schema: Record<string, unknown> = {
      type: "object",
      additionalProperties: false,
      required: ["replyDe", "examinerHintDe"],
      properties: {
        replyDe: { type: "string" },
        examinerHintDe: { type: "string" },
      },
    };

    const { data } = await callCloudStructuredJson<{
      replyDe: string;
      examinerHintDe: string;
    }>({ prompt, schema });

    const speaker: "examiner" | "partner" = part === 1 ? "examiner" : "partner";
    const partnerTurn: SpeakingTurn = {
      id: newId("turn"),
      part,
      speaker,
      text: data.replyDe,
      voice: "de-DE-FlorianMultilingualNeural",
      timestamp: new Date().toISOString(),
      hintDe: data.examinerHintDe,
    };

    const updated: SpeakingSession = {
      ...session,
      currentPart: part,
      turns: [...session.turns, candidateTurn, partnerTurn],
    };

    // Re-load state just in case anything changed during async AI call
    const fresh = loadState();
    const fIdx = fresh.speakingSessions.findIndex((s) => s.id === body.sessionId);
    if (fIdx !== -1) {
      fresh.speakingSessions[fIdx] = updated;
      saveState(fresh);
    }

    return {
      session: updated,
      reply: {
        speaker,
        text: partnerTurn.text,
        voice: partnerTurn.voice,
        hintDe: partnerTurn.hintDe,
        part,
      },
    };
  },

  evaluateSpeaking: async (body: {
    sessionId: string;
    durationSeconds?: number;
  }): Promise<{ session: SpeakingSession; evaluation: SpeakingEvaluation }> => {
    const state = loadState();
    const idx = state.speakingSessions.findIndex((s) => s.id === body.sessionId);
    if (idx === -1) throw new ApiError("Speaking session not found.", 404);
    const session = state.speakingSessions[idx];
    const scenario = SPEAKING_BY_ID.get(session.scenarioId);
    const today = todayIsoDate();

    const transcript = session.turns
      .map((t) => `[Teil ${t.part}] ${t.speaker}: ${t.text}`)
      .join("\n");

    const prompt = `You are a certified telc Deutsch B1 oral examiner. Grade the CANDIDATE's performance strictly on the official 75-point telc B1 speaking rubric:
- part1Score: 0..15 (Kontaktaufnahme)
- part2Score: 0..30 (Gespräch über ein Thema)
- part3Score: 0..30 (Gemeinsam etwas planen)
- criteria scores: each 0..20 (ausdrucksfaehigkeit, aufgabenbewaeltigung, formaleRichtigkeit) and 0..15 (ausspracheHinweis — note text-based pacing/fluency cues only)

Scenario: ${scenario?.title ?? session.scenarioId}
Transcript:
${transcript}

Provide constructive German feedback for each criterion, up to 5 concrete corrections from the candidate's turns, useful B1 Redemittel phrases in suggestedPhrasesDe, and a concise English summary.`;

    const schema: Record<string, unknown> = {
      type: "object",
      additionalProperties: false,
      required: [
        "part1Score",
        "part2Score",
        "part3Score",
        "criteria",
        "corrections",
        "suggestedPhrasesDe",
        "summaryEn",
      ],
      properties: {
        part1Score: { type: "number" },
        part2Score: { type: "number" },
        part3Score: { type: "number" },
        criteria: {
          type: "object",
          additionalProperties: false,
          required: [
            "ausdrucksfaehigkeit",
            "aufgabenbewaeltigung",
            "formaleRichtigkeit",
            "ausspracheHinweis",
          ],
          properties: {
            ausdrucksfaehigkeit: {
              type: "object",
              additionalProperties: false,
              required: ["score", "feedbackDe"],
              properties: { score: { type: "number" }, feedbackDe: { type: "string" } },
            },
            aufgabenbewaeltigung: {
              type: "object",
              additionalProperties: false,
              required: ["score", "feedbackDe"],
              properties: { score: { type: "number" }, feedbackDe: { type: "string" } },
            },
            formaleRichtigkeit: {
              type: "object",
              additionalProperties: false,
              required: ["score", "feedbackDe"],
              properties: { score: { type: "number" }, feedbackDe: { type: "string" } },
            },
            ausspracheHinweis: {
              type: "object",
              additionalProperties: false,
              required: ["score", "feedbackDe"],
              properties: { score: { type: "number" }, feedbackDe: { type: "string" } },
            },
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

    const { data } = await callCloudStructuredJson<{
      part1Score: number;
      part2Score: number;
      part3Score: number;
      criteria: SpeakingEvaluation["criteria"];
      corrections: SpeakingEvaluation["corrections"];
      suggestedPhrasesDe: string[];
      summaryEn: string;
    }>({ prompt, schema, timeoutMs: 90_000 });

    const part1Score = Math.max(0, Math.min(15, Math.round(data.part1Score * 10) / 10));
    const part2Score = Math.max(0, Math.min(30, Math.round(data.part2Score * 10) / 10));
    const part3Score = Math.max(0, Math.min(30, Math.round(data.part3Score * 10) / 10));
    const totalScore = Math.round((part1Score + part2Score + part3Score) * 10) / 10;

    const evaluation: SpeakingEvaluation = {
      part1Score,
      part1Max: 15,
      part2Score,
      part2Max: 30,
      part3Score,
      part3Max: 30,
      totalScore,
      maxScore: 75,
      passed: totalScore >= 45,
      criteria: data.criteria,
      corrections: data.corrections ?? [],
      suggestedPhrasesDe: data.suggestedPhrasesDe ?? [],
      summaryEn: data.summaryEn ?? "",
    };

    const durationSeconds = Math.max(
      60,
      Math.round(
        body.durationSeconds ?? (Date.now() - Date.parse(session.startedAt)) / 1000,
      ),
    );
    const updated: SpeakingSession = {
      ...session,
      status: "completed",
      completedAt: new Date().toISOString(),
      durationSeconds,
      evaluation,
    };

    const fresh = loadState();
    const fIdx = fresh.speakingSessions.findIndex((s) => s.id === body.sessionId);
    if (fIdx !== -1) {
      fresh.speakingSessions[fIdx] = updated;
    }

    const xpGain = 50 + (evaluation.passed ? 25 : 0);
    recordDailyActivity(fresh, today, {
      minutesPracticed: Math.max(2, Math.round(durationSeconds / 60)),
      xpEarned: xpGain,
      subtest: "sprechen",
      speakingSessions: 1,
    });
    fresh.profile.xp += xpGain;
    syncStreak(fresh, today);
    saveState(fresh);

    return { session: updated, evaluation };
  },
};

export type { Praedikat };
