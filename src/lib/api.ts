import type {
  AgyHealthStatus,
  AudioClip,
  AudioMeta,
  AvatarEngine,
  AvatarPersonaId,
  BaseQuestion,
  DachRegion,
  DashboardSummary,
  DrillSet,
  EdgeVoiceTier,
  ElevenLabsTtsModel,
  ExamSession,
  ExamSessionMode,
  FishTtsModel,
  GeminiTtsModel,
  GeneratedSet,
  GermanNeuralVoice,
  GrammarTag,
  MistralTtsModel,
  MistralTtsRegion,
  QwenTtsModel,
  QwenTtsRegion,
  ChatAttachment,
  MentorReply,
  MistakeEntry,
  MistakeExplanation,
  MistakeStatus,
  MockExam,
  ObjectiveSubtestId,
  Passage,
  RealmInfo,
  SectionBlock,
  SpeakingEvaluation,
  SpeakingScenario,
  SpeakingSession,
  SpeakingTurn,
  SubtestId,
  TelcExamResult,
  ThemeId,
  TtsProvider,
  WordLookupResult,
  WritingEvaluation,
  WritingPrompt,
  WritingSubmission,
} from "../../shared/types.ts";
import { ApiError } from "./apiError.ts";
import { assetUrl } from "./assets.ts";
import { getSharedVaultBundle } from "./deckAiVault.ts";
import { createStreamScheduler } from "./streamScheduler.ts";
import type { QuotaConfigPatch, QuotaSnapshot } from "./quotaTracker.ts";

export { ApiError };
export type { QuotaConfigPatch, QuotaSnapshot };

type QuotaTrackerModule = typeof import("./quotaTracker.ts");
let quotaTrackerPromise: Promise<QuotaTrackerModule> | null = null;
function loadQuotaTracker(): Promise<QuotaTrackerModule> {
  if (!quotaTrackerPromise) {
    quotaTrackerPromise = import("./quotaTracker.ts");
  }
  return quotaTrackerPromise;
}

function getVaultTokenHeader(): Record<string, string> {
  try {
    const token = getSharedVaultBundle()?.vaultToken;
    if (token) return { "X-Deck-Vault-Token": token };
  } catch {
    // ignore
  }
  return {};
}

export const IS_STATIC_MODE =
  import.meta.env?.VITE_STATIC_MODE === "true" ||
  (typeof window !== "undefined" &&
    (Boolean((window as unknown as { Capacitor?: { isNativePlatform?: () => boolean } }).Capacitor?.isNativePlatform?.()) ||
      !["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname)));

type StaticApiModule = typeof import("./staticAdapter.ts")["staticApi"];
let staticApiPromise: Promise<StaticApiModule> | null = null;

function loadStaticApi(): Promise<StaticApiModule> {
  if (!staticApiPromise) {
    staticApiPromise = import("./staticAdapter.ts").then((m) => m.staticApi);
  }
  return staticApiPromise;
}

/* Extended API Response Types */

export interface AiStatusResponse extends AgyHealthStatus {
  models: Array<{ id: string; label: string }>;
  selectedModel: string;
  edgeTtsAvailable: boolean;
  geminiTtsAvailable: boolean;
  mistralTtsAvailable?: boolean;
  qwenTtsAvailable?: boolean;
  fishTtsAvailable?: boolean;
  elevenlabsTtsAvailable?: boolean;
  openaiTtsAvailable?: boolean;
  customTtsAvailable?: boolean;
  activeTtsProvider?: TtsProvider;
  simliAvailable?: boolean;
  geminiLiveAvailable?: boolean;
  avatarEngine?: AvatarEngine;
  avatarPersona?: AvatarPersonaId;
}

export interface AiTestResponse {
  ok: boolean;
  message: string;
  latencyMs: number;
  model: string;
}

export interface ExamSummaryItem {
  id: string;
  order: number;
  titleDe: string;
  realmName: string;
  subtitleEn: string;
  bestResult?: TelcExamResult | null;
  bestScore?: number | null;
  completedCount?: number;
  questionCount?: number;
}

export interface DrillSummaryItem {
  id: string;
  title: string;
  subtest: ObjectiveSubtestId;
  realmId: number;
  itemCount?: number;
  grammarTags?: GrammarTag[];
}

export interface ContentSummary {
  exams: ExamSummaryItem[];
  drills: DrillSummaryItem[];
  writingPrompts: WritingPrompt[];
  speakingScenarios: SpeakingScenario[];
  audioClips: AudioClip[];
}

export interface QuestionLookup {
  question: BaseQuestion;
  passage?: Passage;
  audioClip?: AudioClip;
  block?: SectionBlock;
}

export interface RealmDetail {
  realm: RealmInfo;
  drills: DrillSummaryItem[];
  writingPrompts: WritingPrompt[];
  speakingScenarios: SpeakingScenario[];
  questionCount: number;
  masteredCount: number;
}

export interface DashboardSettings {
  agyModel: string;
  aiProxyUrl?: string;
  hasProxyToken?: boolean;
  edgeVoiceTier?: EdgeVoiceTier;
  geminiTtsModel?: GeminiTtsModel;
  mistralTtsModel?: MistralTtsModel;
  mistralRegion?: MistralTtsRegion;
  mistralMaleVoiceId?: string;
  mistralFemaleVoiceId?: string;
  qwenTtsModel?: QwenTtsModel;
  qwenRegion?: QwenTtsRegion;
  qwenMaleVoice?: string;
  qwenFemaleVoice?: string;
  fishTtsModel?: FishTtsModel;
  fishMaleVoiceId?: string;
  fishFemaleVoiceId?: string;
  elevenlabsTtsModel?: ElevenLabsTtsModel;
  hasGeminiKey: boolean;
  hasMistralKey?: boolean;
  hasQwenKey?: boolean;
  hasFishKey?: boolean;
  hasElevenlabsKey?: boolean;
  hasOpenaiKey?: boolean;
  customTtsUrl?: string;
  customTtsModel?: string;
  customTtsVoice?: string;
  customTtsVoiceFemale?: string;
  speechRate: string;
  hasSimliKey?: boolean;
  simliFaceId?: string;
  hasAnamKey?: boolean;
  anamAvatarId?: string;
  hasLiveavatarKey?: boolean;
  liveavatarAvatarId?: string;
  liveavatarSandbox?: boolean;
  avatarEngine?: AvatarEngine;
  avatarPersona?: AvatarPersonaId;
}

export interface DashboardResponse extends DashboardSummary {
  settings: DashboardSettings;
}

export interface ProfilePatch {
  displayName?: string;
  examDate?: string | null;
  dailyGoalMinutes?: number;
  theme?: ThemeId;
  ttsProvider?: TtsProvider;
  preferredRegion?: DachRegion;
  defaultVoice?: GermanNeuralVoice;
  audioPlaybackRate?: number;
  agyModel?: string;
  aiProxyUrl?: string;
  aiProxyToken?: string;
  edgeVoiceTier?: EdgeVoiceTier;
  geminiApiKey?: string;
  geminiTtsModel?: GeminiTtsModel;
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
  fishApiKey?: string;
  fishTtsModel?: FishTtsModel;
  fishMaleVoiceId?: string;
  fishFemaleVoiceId?: string;
  elevenlabsApiKey?: string;
  elevenlabsTtsModel?: ElevenLabsTtsModel;
  openaiApiKey?: string;
  customTtsUrl?: string;
  customTtsModel?: string;
  customTtsVoice?: string;
  customTtsVoiceFemale?: string;
  speechRate?: string;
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

export interface DailyQuestApiItem {
  question: BaseQuestion;
  passage?: Passage;
  audioClip?: AudioClip;
  source: string;
  answered?: boolean;
  isCorrect?: boolean;
  userAnswer?: string;
}

export interface DailyQuestSession {
  date: string;
  items: DailyQuestApiItem[];
  completedCount: number;
  totalCount: number;
  isCompleted: boolean;
  streakDays: number;
}

export interface DailyQuestAnswerResponse {
  isCorrect: boolean;
  correctAnswer: string;
  explanationDe: string;
  explanationEn: string;
  evidenceQuote: string;
  xpEarned?: number;
  completedCount?: number;
  totalCount?: number;
  isCompleted?: boolean;
  streakDays?: number;
  mistakeStatus?: MistakeStatus | null;
}

export interface AttemptResponse {
  isCorrect: boolean;
  correctAnswer: string;
  explanationDe?: string;
  explanationEn?: string;
  evidenceQuote?: string;
  xpEarned?: number;
  mistakeStatus?: MistakeStatus | null;
}

export interface SegmentTiming {
  index: number;
  speaker?: string;
  startSec: number;
  endSec: number;
}

export interface AudioMetaExtended extends AudioMeta {
  segmentTimings?: SegmentTiming[];
  clip?: AudioClip;
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const data = await res.json();
      if (data && typeof data.error === "string") message = data.error;
      else if (data && typeof data.message === "string") message = data.message;
    } catch {
      const text = await res.text().catch(() => "");
      if (text) message = text.slice(0, 240);
    }
    throw new ApiError(message, res.status);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

const serverApi = {
  /* Health & AI Status */
  getHealth: () => requestJson<{ ok: boolean }>("/api/health"),
  getAiStatus: () => requestJson<AiStatusResponse>("/api/ai/status"),
  getQuota: (opts?: { refresh?: boolean }) =>
    requestJson<QuotaSnapshot>(`/api/quota${opts?.refresh ? "?refresh=1" : ""}`, {
      headers: getVaultTokenHeader(),
    }),
  updateQuotaConfig: (patch: QuotaConfigPatch) =>
    requestJson<QuotaSnapshot>("/api/quota/config", {
      method: "POST",
      headers: getVaultTokenHeader(),
      body: JSON.stringify(patch),
    }),
  resetQuota: (opts?: { includeConfig?: boolean; includeManualOffset?: boolean }) =>
    requestJson<QuotaSnapshot>("/api/quota/reset", {
      method: "POST",
      headers: getVaultTokenHeader(),
      body: JSON.stringify(opts ?? {}),
    }),
  testAi: () => requestJson<AiTestResponse>("/api/ai/test", { method: "POST" }),
  askMentor: (body: {
    question: string;
    conversationId?: string;
    context?: string;
    model?: string;
    webEnabled?: boolean;
    attachments?: ChatAttachment[];
    lang?: "tr" | "en";
    appSnapshot?: Record<string, unknown>;
    history?: Array<{ role: "user" | "assistant"; content: string }>;
    geminiContents?: Array<Record<string, unknown>>;
    toolResults?: Array<{ id: string; name: string; ok: boolean; summary: string; data?: unknown; error?: string }>;
  }) =>
    requestJson<MentorReply>("/api/ai/ask-mentor", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  lookupWord: (body: { word: string; context?: string }, signal?: AbortSignal) =>
    requestJson<WordLookupResult>("/api/ai/lookup-word", {
      method: "POST",
      body: JSON.stringify(body),
      signal,
    }),
  uploadAiAttachment: (body: {
    name: string;
    mimeType?: string;
    dataUrl: string;
  }) =>
    requestJson<ChatAttachment & { ok: boolean }>("/api/ai/upload", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  cancelAiChat: () =>
    requestJson<{ ok: boolean; cancelled: boolean }>("/api/ai/cancel", {
      method: "POST",
    }),

  /* Content */
  getWeakSpotDrill: (params?: {
    tags?: GrammarTag[];
    topicId?: string;
    subtest?: ObjectiveSubtestId;
    count?: number;
  }) => {
    const qs = new URLSearchParams();
    if (params?.tags && params.tags.length > 0) qs.set("tags", params.tags.join(","));
    if (params?.topicId) qs.set("topicId", params.topicId);
    if (params?.subtest) qs.set("subtest", params.subtest);
    if (params?.count) qs.set("count", String(params.count));
    const qStr = qs.toString();
    return requestJson<{
      date: string;
      titleDe: string;
      titleEn: string;
      subtest: ObjectiveSubtestId;
      focusTags: GrammarTag[];
      items: Array<{ question: BaseQuestion; passage?: Passage; audioClip?: AudioClip }>;
    }>(`/api/content/weak-spot-drill${qStr ? `?${qStr}` : ""}`);
  },
  getContentSummary: () => requestJson<ContentSummary>("/api/content/summary"),
  getExam: (id: string) => requestJson<MockExam>(`/api/content/exams/${encodeURIComponent(id)}`),
  getDrill: (id: string) => requestJson<DrillSet>(`/api/content/drills/${encodeURIComponent(id)}`),
  getQuestion: (id: string) =>
    requestJson<QuestionLookup>(`/api/content/questions/${encodeURIComponent(id)}`),
  getRealmDetail: (id: number) => requestJson<RealmDetail>(`/api/content/realms/${id}`),

  /* Dashboard & Profile */
  getDashboard: () => requestJson<DashboardResponse>("/api/dashboard"),
  patchProfile: (patch: ProfilePatch) =>
    requestJson<DashboardResponse["profile"]>("/api/profile", {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
  exportBackup: () => requestJson<unknown>("/api/backup"),
  importBackup: (payload: unknown) =>
    requestJson<{ ok: boolean }>("/api/backup/import", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resetProgress: () =>
    requestJson<{ ok: boolean }>("/api/progress/reset", { method: "POST" }),

  /* Daily Quest */
  getDailyQuest: () => requestJson<DailyQuestSession>("/api/daily-quest"),
  answerDailyQuest: (body: { questionId: string; userAnswer: string; timeSpentMs?: number }) =>
    requestJson<DailyQuestAnswerResponse>("/api/daily-quest/answer", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /* Attempts */
  submitAttempt: (body: {
    questionId: string;
    userAnswer: string;
    mode: string;
    sessionId?: string;
    timeSpentMs?: number;
  }) =>
    requestJson<AttemptResponse>("/api/attempts", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /* Exam Sessions */
  listExamSessions: () => requestJson<ExamSession[]>("/api/exams/sessions"),
  createExamSession: (body: {
    mode: ExamSessionMode;
    examId?: string;
    drillSetId?: string;
    generatedSetId?: string;
    subtests: SubtestId[];
    remainingSeconds?: number;
  }) =>
    requestJson<ExamSession>("/api/exams/sessions", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getExamSession: (id: string) =>
    requestJson<ExamSession>(`/api/exams/sessions/${encodeURIComponent(id)}`),
  updateExamSession: (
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
  ) =>
    requestJson<ExamSession>(`/api/exams/sessions/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(patch),
    }),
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
    const res = await requestJson<ExamSession | { session?: ExamSession }>(
      `/api/exams/sessions/${encodeURIComponent(id)}/submit`,
      {
        method: "POST",
        body: JSON.stringify(body ?? {}),
      },
    );
    return (res as { session?: ExamSession }).session ?? (res as ExamSession);
  },

  /* Mistakes */
  listMistakes: async (filters?: { status?: MistakeStatus | ""; subtest?: SubtestId | ""; tag?: GrammarTag | "" }) => {
    const params = new URLSearchParams();
    if (filters?.status) params.set("status", filters.status);
    if (filters?.subtest) params.set("subtest", filters.subtest);
    if (filters?.tag) params.set("tag", filters.tag);
    const qs = params.toString();
    const res = await requestJson<MistakeEntry[] | { entries: MistakeEntry[] }>(
      `/api/mistakes${qs ? `?${qs}` : ""}`,
    );
    return Array.isArray(res) ? res : (res.entries ?? []);
  },
  deleteMistake: (questionId: string) =>
    requestJson<{ ok: boolean }>(`/api/mistakes/${encodeURIComponent(questionId)}`, {
      method: "DELETE",
    }),

  /* AI Generated Sets */
  listGeneratedSets: () => requestJson<GeneratedSet[]>("/api/generated-sets"),
  getGeneratedSet: (id: string) =>
    requestJson<GeneratedSet>(`/api/generated-sets/${encodeURIComponent(id)}`),
  generateFollowup: (body: {
    focusTags?: GrammarTag[];
    count?: number;
    subtest?: ObjectiveSubtestId;
    topic?: string;
  }) =>
    requestJson<GeneratedSet>("/api/ai/generate-followup", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  generatePractice: (body: { topic: string; subtest: ObjectiveSubtestId; grammarTags?: GrammarTag[] }) =>
    requestJson<GeneratedSet>("/api/ai/generate-practice", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /* Audio & Neural TTS */
  getAudioUrl: (clipId: string) => `/api/audio/${encodeURIComponent(clipId)}`,
  getAudioMeta: (clipId: string) =>
    requestJson<AudioMetaExtended>(`/api/audio/${encodeURIComponent(clipId)}/meta`),
  speakText: async (body: { text: string; voice?: string; rate?: string | number }): Promise<Blob> => {
    const res = await fetch("/api/audio/speak", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new ApiError(`Voice synthesis failed (${res.status})`, res.status);
    }
    return res.blob();
  },
  clearAudioCache: () =>
    requestJson<{ ok: boolean; deletedFiles: number }>("/api/audio/clear-cache", {
      method: "POST",
    }),
  prefetchAudio: (limit = 16) =>
    requestJson<{
      synthesized?: number;
      alreadyCached?: number;
      failed?: number;
      total?: number;
      message?: string;
    }>("/api/audio/prefetch", {
      method: "POST",
      body: JSON.stringify({ limit }),
    }),

  /* AI Coaching */
  explainMistake: (body: { questionId: string; userAnswer: string }) =>
    requestJson<MistakeExplanation>("/api/ai/explain-mistake", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /* Writing */
  listWritingSubmissions: () => requestJson<WritingSubmission[]>("/api/writing/submissions"),
  gradeWriting: (body: { promptId: string; text: string; durationSeconds?: number }) =>
    requestJson<{ submission: WritingSubmission; evaluation: WritingEvaluation }>(
      "/api/ai/grade-writing",
      {
        method: "POST",
        body: JSON.stringify(body),
      },
    ),

  /* Speaking */
  listSpeakingSessions: () => requestJson<SpeakingSession[]>("/api/speaking/sessions"),
  createSpeakingSession: (body: {
    scenarioId: string;
    mode?: "full" | "part1" | "part2" | "part3";
    selectedCard?: "A" | "B";
  }) =>
    requestJson<SpeakingSession>("/api/speaking/sessions", {
      method: "POST",
      body: JSON.stringify(body),
    }),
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
    const res = await requestJson<{
      session: SpeakingSession;
      reply?: {
        speaker: "examiner" | "partner";
        text: string;
        voice?: GermanNeuralVoice;
        hintDe?: string;
        part?: 1 | 2 | 3;
      };
      partnerTurn?: SpeakingTurn;
    }>("/api/ai/speaking/turn", {
      method: "POST",
      body: JSON.stringify(body),
    });
    const rawReply = res.reply ?? res.partnerTurn;
    return {
      session: res.session,
      reply: {
        speaker: (rawReply?.speaker === "examiner" ? "examiner" : "partner") as
          | "examiner"
          | "partner",
        text: rawReply?.text ?? "",
        voice: rawReply?.voice,
        hintDe: rawReply?.hintDe,
        part: rawReply?.part,
      },
    };
  },
  evaluateSpeaking: (body: { sessionId: string; durationSeconds?: number }) =>
    requestJson<{ session: SpeakingSession; evaluation: SpeakingEvaluation }>(
      "/api/ai/speaking/evaluate",
      {
        method: "POST",
        body: JSON.stringify(body),
      },
    ),
  getSimliToken: (body?: { faceId?: string; personaId?: AvatarPersonaId }) =>
    requestJson<{ session_token: string; faceId: string; warnings: string[] }>(
      "/api/avatar/simli-token",
      {
        method: "POST",
        body: JSON.stringify(body ?? {}),
      },
    ),
  getAnamToken: (body?: { avatarId?: string; personaId?: AvatarPersonaId }) =>
    requestJson<{ sessionToken: string; avatarId: string }>(
      "/api/avatar/anam-token",
      {
        method: "POST",
        body: JSON.stringify(body ?? {}),
      },
    ),
  getLiveAvatarToken: (body?: {
    avatarId?: string;
    personaId?: AvatarPersonaId;
    sandbox?: boolean;
  }) =>
    requestJson<{ session_token: string; avatarId: string; sandbox: boolean }>(
      "/api/avatar/liveavatar-token",
      {
        method: "POST",
        body: JSON.stringify(body ?? {}),
      },
    ),
  createLiveSpeakingSession: (body: {
    sessionId: string;
    part: 1 | 2 | 3;
    personaId: AvatarPersonaId;
  }) =>
    requestJson<{
      surface: "interactions" | "bidi";
      model: string;
      interactionId?: string;
      authToken: string;
      voice: string;
      personaId: AvatarPersonaId;
      systemInstruction: string;
    }>("/api/speaking/live-session", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  syncSpeakingTranscript: (
    sessionId: string,
    body: {
      turns: Array<{
        id?: string;
        part: 1 | 2 | 3;
        speaker: "examiner" | "partner" | "candidate";
        text: string;
        voice?: string;
        timestamp?: string;
      }>;
      currentPart?: 1 | 2 | 3;
    },
  ) =>
    requestJson<SpeakingSession>(
      `/api/speaking/sessions/${encodeURIComponent(sessionId)}/sync-transcript`,
      {
        method: "POST",
        body: JSON.stringify(body),
      },
    ),
};

const lazyStaticApi: typeof serverApi = {
  getHealth: () => loadStaticApi().then((s) => s.getHealth()),
  getAiStatus: () => loadStaticApi().then((s) => s.getAiStatus()),
  getQuota: (opts) => loadQuotaTracker().then((q) => q.fetchLiveQuotaSnapshot(opts)),
  updateQuotaConfig: (patch) => loadQuotaTracker().then((q) => q.updateMobileQuotaConfigLive(patch)),
  resetQuota: (opts) => loadQuotaTracker().then((q) => q.resetMobileQuotaUsageLive(opts)),
  testAi: () => loadStaticApi().then((s) => s.testAi()),
  askMentor: (body) => loadStaticApi().then((s) => s.askMentor(body)),
  lookupWord: (body, signal) => loadStaticApi().then((s) => s.lookupWord(body, signal)),
  uploadAiAttachment: async () => {
    throw new Error("File uploads require the local DeutschDeck desktop server.");
  },
  cancelAiChat: async () => ({ ok: true, cancelled: false }),
  getWeakSpotDrill: (params) =>
    loadStaticApi().then((s) =>
      s.getWeakSpotDrill(
        params as Parameters<typeof s.getWeakSpotDrill>[0],
      ),
    ),
  getContentSummary: () => loadStaticApi().then((s) => s.getContentSummary()),
  getExam: (id) => loadStaticApi().then((s) => s.getExam(id)),
  getDrill: (id) => loadStaticApi().then((s) => s.getDrill(id)),
  getQuestion: (id) => loadStaticApi().then((s) => s.getQuestion(id)),
  getRealmDetail: (id) => loadStaticApi().then((s) => s.getRealmDetail(id)),
  getDashboard: () => loadStaticApi().then((s) => s.getDashboard()),
  patchProfile: (patch) => loadStaticApi().then((s) => s.patchProfile(patch)),
  exportBackup: () => loadStaticApi().then((s) => s.exportBackup()),
  importBackup: (payload) => loadStaticApi().then((s) => s.importBackup(payload)),
  resetProgress: () => loadStaticApi().then((s) => s.resetProgress()),
  getDailyQuest: () => loadStaticApi().then((s) => s.getDailyQuest()),
  answerDailyQuest: (body) => loadStaticApi().then((s) => s.answerDailyQuest(body)),
  submitAttempt: (body) => loadStaticApi().then((s) => s.submitAttempt(body)),
  listExamSessions: () => loadStaticApi().then((s) => s.listExamSessions()),
  createExamSession: (body) => loadStaticApi().then((s) => s.createExamSession(body)),
  getExamSession: (id) => loadStaticApi().then((s) => s.getExamSession(id)),
  updateExamSession: (id, patch) => loadStaticApi().then((s) => s.updateExamSession(id, patch)),
  submitExamSession: (id, body) => loadStaticApi().then((s) => s.submitExamSession(id, body)),
  listMistakes: (filters) => loadStaticApi().then((s) => s.listMistakes(filters)),
  deleteMistake: (questionId) => loadStaticApi().then((s) => s.deleteMistake(questionId)),
  listGeneratedSets: () => loadStaticApi().then((s) => s.listGeneratedSets()),
  getGeneratedSet: (id) => loadStaticApi().then((s) => s.getGeneratedSet(id)),
  generateFollowup: (body) => loadStaticApi().then((s) => s.generateFollowup(body)),
  generatePractice: (body) => loadStaticApi().then((s) => s.generatePractice(body)),
  getAudioUrl: (clipId) => assetUrl(`audio/${encodeURIComponent(clipId)}.mp3`),
  getAudioMeta: (clipId) => loadStaticApi().then((s) => s.getAudioMeta(clipId)),
  speakText: (body) => loadStaticApi().then((s) => s.speakText(body)),
  clearAudioCache: () => loadStaticApi().then((s) => s.clearAudioCache()),
  prefetchAudio: (limit) => loadStaticApi().then((s) => s.prefetchAudio(limit)),
  explainMistake: (body) => loadStaticApi().then((s) => s.explainMistake(body)),
  listWritingSubmissions: () => loadStaticApi().then((s) => s.listWritingSubmissions()),
  gradeWriting: (body) => loadStaticApi().then((s) => s.gradeWriting(body)),
  listSpeakingSessions: () => loadStaticApi().then((s) => s.listSpeakingSessions()),
  createSpeakingSession: (body) => loadStaticApi().then((s) => s.createSpeakingSession(body)),
  speakingTurn: (body) => loadStaticApi().then((s) => s.speakingTurn(body)),
  evaluateSpeaking: (body) => loadStaticApi().then((s) => s.evaluateSpeaking(body)),
  getSimliToken: async (body) => {
    const simliKey =
      typeof window !== "undefined"
        ? (window.localStorage.getItem("deutschdeck_simli_key") || "").trim()
        : "";
    if (!simliKey) {
      throw new Error(
        "Simli API key is not configured. Add your free key (50 min/mo) in Settings -> AI Avatar.",
      );
    }
    const { generateSimliSessionToken } = await import("simli-client");
    const faceId = (
      body?.faceId ||
      (typeof window !== "undefined" ? window.localStorage.getItem("deutschdeck_simli_face_id") || "" : "") ||
      "14c60d62-6ebf-424d-b626-1f4f91c33b04"
    ).trim();
    const res = await generateSimliSessionToken({
      apiKey: simliKey,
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
    return {
      session_token: res.session_token,
      faceId,
      warnings: res.warnings ?? [],
    };
  },
  getAnamToken: async (body) => {
    const apiKey =
      typeof window !== "undefined"
        ? (window.localStorage.getItem("deutschdeck_anam_key") || "").trim()
        : "";
    const explicitId =
      body?.avatarId ||
      (typeof window !== "undefined"
        ? (window.localStorage.getItem("deutschdeck_anam_avatar_id") || "").trim()
        : "");
    const { requestAnamSessionToken } = await import("../../shared/avatarProviders.ts");
    return requestAnamSessionToken({
      apiKey,
      personaId: body?.personaId ?? "anna",
      avatarId: explicitId || undefined,
    });
  },
  getLiveAvatarToken: async (body) => {
    const apiKey =
      typeof window !== "undefined"
        ? (window.localStorage.getItem("deutschdeck_liveavatar_key") || "").trim()
        : "";
    const explicitId =
      body?.avatarId ||
      (typeof window !== "undefined"
        ? (window.localStorage.getItem("deutschdeck_liveavatar_avatar_id") || "").trim()
        : "");
    const savedSandbox =
      typeof window !== "undefined"
        ? window.localStorage.getItem("deutschdeck_liveavatar_sandbox") === "true"
        : false;
    const { requestLiveAvatarSessionToken } = await import("../../shared/avatarProviders.ts");
    return requestLiveAvatarSessionToken({
      apiKey,
      personaId: body?.personaId ?? "anna",
      avatarId: explicitId || undefined,
      sandbox: typeof body?.sandbox === "boolean" ? body.sandbox : savedSandbox,
    });
  },
  createLiveSpeakingSession: async (body) => {
    const vaultKey = getSharedVaultBundle()?.geminiApiKey?.trim() || "";
    const localKey =
      typeof window !== "undefined"
        ? (window.localStorage.getItem("deutschdeck_gemini_key") || "").trim()
        : "";
    const apiKey = vaultKey || localKey;
    if (!apiKey) {
      throw new Error(
        "Gemini API key required for live voice-to-voice mode. Connect Deck AI Vault or add your free key in Settings.",
      );
    }
    const { AVATAR_PERSONAS } = await import("../../shared/constants.ts");
    const persona = AVATAR_PERSONAS[body.personaId] ?? AVATAR_PERSONAS.anna;
    const systemInstruction = `Du bist ${persona.name}, ${persona.roleDe} in einer echten mündlichen telc Deutsch B1 Prüfung. Sprich ausschließlich natürliches Hochdeutsch auf B1-Niveau (2–4 Sätze pro Turn) für Teil ${body.part}.`;
    const expireTime = new Date(Date.now() + 30 * 60_000).toISOString();
    const bidiResp = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/auth_tokens",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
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
                  prebuiltVoiceConfig: { voiceName: persona.geminiVoice },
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
    if (!bidiResp.ok) {
      const txt = await bidiResp.text().catch(() => "");
      throw new Error(`Could not start Gemini Live (${bidiResp.status}): ${txt.slice(0, 180)}`);
    }
    const data = (await bidiResp.json()) as { name?: string };
    return {
      surface: "bidi" as const,
      model: "gemini-live-1",
      authToken: data.name ?? "",
      voice: persona.geminiVoice,
      personaId: persona.id,
      systemInstruction,
    };
  },
  syncSpeakingTranscript: async (sessionId, body) => {
    const s = await loadStaticApi();
    const sessions = await s.listSpeakingSessions();
    const found = sessions.find((x) => x.id === sessionId);
    if (!found) throw new Error("Speaking session not found.");
    return {
      ...found,
      currentPart: body.currentPart ?? found.currentPart,
      turns: body.turns.map((t) => ({
        id: t.id || `turn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        part: t.part,
        speaker: t.speaker,
        text: t.text,
        voice: t.voice as GermanNeuralVoice | undefined,
        timestamp: t.timestamp || new Date().toISOString(),
      })),
    };
  },
};

export const api = IS_STATIC_MODE ? lazyStaticApi : serverApi;

export interface StreamCallbacks {
  onStatus?: (phase: string) => void;
  onText?: (fullText: string) => void;
  signal?: AbortSignal;
}

async function streamSsePost<T>(
  url: string,
  body: unknown,
  callbacks: StreamCallbacks | undefined,
  fallback: () => Promise<T>,
): Promise<T> {
  if (IS_STATIC_MODE) {
    return fallback();
  }
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
    signal: callbacks?.signal,
  });
  if (!res.ok || !res.body?.getReader) {
    return fallback();
  }
  const reader = res.body.getReader();
  const dec = new TextDecoder("utf-8");
  let buf = "";
  let fullText = "";
  let donePayload: T | null = null;
  let streamErr: Error | null = null;
  const scheduler = createStreamScheduler(() => {
    callbacks?.onText?.(fullText);
  }, 35);

  const processChunk = (chunk: string) => {
    let evt = "message";
    const dataLines: string[] = [];
    for (const line of chunk.split(/\r?\n/)) {
      if (line.startsWith("event:")) evt = line.slice(6).trim();
      else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
    }
    if (!dataLines.length) return;
    let obj: Record<string, unknown>;
    try {
      obj = JSON.parse(dataLines.join("\n")) as Record<string, unknown>;
    } catch {
      return;
    }
    if (evt === "status" && typeof obj.phase === "string") {
      callbacks?.onStatus?.(obj.phase);
    } else if (evt === "delta" && typeof obj.text === "string" && obj.text) {
      fullText += obj.text;
      scheduler.schedule();
    } else if (evt === "replace" && typeof obj.text === "string") {
      fullText = obj.text;
      scheduler.schedule();
    } else if (evt === "done") {
      scheduler.flush();
      donePayload = obj as unknown as T;
    } else if (evt === "error") {
      scheduler.flush();
      streamErr = new Error(
        typeof obj.message === "string" ? obj.message : "Streaming request failed.",
      );
    }
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buf += dec.decode(value, { stream: true });
      let sep: number;
      while ((sep = buf.indexOf("\n\n")) >= 0) {
        const chunk = buf.slice(0, sep);
        buf = buf.slice(sep + 2);
        processChunk(chunk);
      }
    }
    buf += dec.decode();
    if (buf.trim()) {
      processChunk(buf);
    }
    scheduler.flush();
  } finally {
    scheduler.cancel();
  }
  if (streamErr) throw streamErr;
  if (!donePayload) throw new Error("Stream ended before completion.");
  return donePayload;
}

export const aiStreamApi = {
  testAi: (cb?: StreamCallbacks) =>
    streamSsePost<AiTestResponse & { firstTokenMs?: number | null }>(
      "/api/ai/test-stream",
      {},
      cb,
      () => api.testAi(),
    ),
  generateFollowup: (
    body: { focusTags?: GrammarTag[]; count?: number; subtest?: ObjectiveSubtestId; topic?: string },
    cb?: StreamCallbacks,
  ) =>
    streamSsePost<GeneratedSet>(
      "/api/ai/generate-followup-stream",
      body,
      cb,
      () => api.generateFollowup(body),
    ),
  generatePractice: (
    body: { topic: string; subtest: ObjectiveSubtestId; grammarTags?: GrammarTag[] },
    cb?: StreamCallbacks,
  ) =>
    streamSsePost<GeneratedSet>(
      "/api/ai/generate-practice-stream",
      body,
      cb,
      () => api.generatePractice(body),
    ),
  explainMistake: (body: { questionId: string; userAnswer: string }, cb?: StreamCallbacks) =>
    streamSsePost<MistakeExplanation>(
      "/api/ai/explain-mistake-stream",
      body,
      cb,
      () => api.explainMistake(body),
    ),
  gradeWriting: (
    body: { promptId: string; text: string; durationSeconds?: number },
    cb?: StreamCallbacks,
  ) =>
    streamSsePost<{ submission: WritingSubmission; evaluation: WritingEvaluation }>(
      "/api/ai/grade-writing-stream",
      body,
      cb,
      () => api.gradeWriting(body),
    ),
  speakingTurn: (
    body: { sessionId: string; part: 1 | 2 | 3; candidateText: string },
    cb?: StreamCallbacks,
  ) =>
    streamSsePost<{
      session: SpeakingSession;
      partnerTurn?: SpeakingTurn;
      examinerHintDe?: string;
      reply?: {
        speaker: "examiner" | "partner";
        text: string;
        voice?: GermanNeuralVoice;
        hintDe?: string;
        part?: 1 | 2 | 3;
      };
    }>("/api/ai/speaking/turn-stream", body, cb, () => api.speakingTurn(body)),
  evaluateSpeaking: (body: { sessionId: string }, cb?: StreamCallbacks) =>
    streamSsePost<{ session: SpeakingSession; evaluation: SpeakingEvaluation }>(
      "/api/ai/speaking/evaluate-stream",
      body,
      cb,
      () => api.evaluateSpeaking(body),
    ),
};

export function speakGermanInBrowser(
  text: string,
  options?: { rate?: number; onEnd?: () => void },
): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options?.onEnd?.();
    return false;
  }
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "de-DE";
    if (options?.rate) utterance.rate = options.rate;
    const voices = window.speechSynthesis.getVoices();
    const deVoice =
      voices.find((v) => v.lang.toLowerCase() === "de-de") ??
      voices.find((v) => v.lang.toLowerCase().startsWith("de"));
    if (deVoice) utterance.voice = deVoice;
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = () => options?.onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options?.onEnd?.();
    return false;
  }
}

export function formatDuration(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function extractBlockItems(block: SectionBlock): BaseQuestion[] {
  return block.items;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).filter(Boolean).length;
}

export function formatModelShortLabel(modelId?: string): string {
  const id = (modelId || "gemini-helium-low").toLowerCase();
  if (id === "gemini-2.5-flash") return "Gemini 2.5";
  if (id === "gemini-2.5-flash-lite") return "Flash Lite";
  if (id === "gemini-flash-latest") return "Gemini Flash";
  if (id === "gemini-api:gemini-4-helium-medium") return "Helium Med · API";
  if (id.includes("helium-low")) return "Helium Low";
  if (id.includes("helium-medium")) return "Helium Med";
  if (id.includes("helium-xhigh")) return "Helium XHigh";
  if (id.includes("helium-high")) return "Helium High";
  if (id.includes("hydrogen-low")) return "Hydrogen Low";
  if (id.includes("hydrogen-medium")) return "Hydrogen Med";
  if (id.includes("neon")) return "Neon Med";
  if (id.includes("carbon")) return "Carbon Med";
  return (modelId || "Helium Low").replace(/^gemini-api:/i, "");
}
