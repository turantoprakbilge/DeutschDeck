import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  DatabaseSync,
  type SQLInputValue,
  type SQLOutputValue,
  type StatementSync,
} from "node:sqlite";
import type {
  AvatarEngine,
  AvatarPersonaId,
  DachRegion,
  DailyActivity,
  EdgeVoiceTier,
  ElevenLabsTtsModel,
  ExamSession,
  ExamSessionMode,
  FishTtsModel,
  GeminiTtsModel,
  GeneratedSet,
  GermanNeuralVoice,
  GrammarTag,
  MistakeEntry,
  MistakeSource,
  MistakeStatus,
  MistralTtsModel,
  MistralTtsRegion,
  ObjectiveSubtestId,
  ObjectiveSubtestScoreResult,
  QwenTtsModel,
  QwenTtsRegion,
  RealmId,
  SpeakingEvaluation,
  SpeakingSession,
  SpeakingTurn,
  SubtestId,
  TelcExamResult,
  ThemeId,
  TtsProvider,
  UserProfile,
  WritingEvaluation,
  WritingRegister,
  WritingSubmission,
} from "../shared/types.ts";

export interface AppSettings {
  agyModel: string;
  geminiApiKey: string;
  geminiTtsModel: GeminiTtsModel;
  mistralApiKey: string;
  mistralTtsModel: MistralTtsModel;
  mistralRegion: MistralTtsRegion;
  mistralMaleVoiceId: string;
  mistralFemaleVoiceId: string;
  qwenApiKey: string;
  qwenTtsModel: QwenTtsModel;
  qwenRegion: QwenTtsRegion;
  qwenMaleVoice: string;
  qwenFemaleVoice: string;
  fishApiKey: string;
  fishTtsModel: FishTtsModel;
  fishMaleVoiceId: string;
  fishFemaleVoiceId: string;
  speechRate: string;
  edgeVoiceTier: EdgeVoiceTier;
  elevenlabsApiKey: string;
  elevenlabsTtsModel: ElevenLabsTtsModel;
  openaiApiKey: string;
  customTtsUrl: string;
  customTtsModel: string;
  customTtsVoice: string;
  customTtsVoiceFemale: string;
  simliApiKey: string;
  simliFaceId: string;
  anamApiKey: string;
  anamAvatarId: string;
  liveavatarApiKey: string;
  liveavatarAvatarId: string;
  liveavatarSandbox: boolean;
  avatarEngine: AvatarEngine;
  avatarPersona: AvatarPersonaId;
}

export interface StoredDailyQuestItem {
  questionId: string;
  source: "mistake" | "weak_tag" | "fresh";
  answered: boolean;
  isCorrect?: boolean;
  userAnswer?: string;
}

export interface StoredDailyQuestState {
  date: string;
  items: StoredDailyQuestItem[];
  completedCount: number;
  totalCount: number;
  isCompleted: boolean;
  updatedAt: string;
}

export interface AttemptRecord {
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

export interface BackupPayload {
  version: number;
  exportedAt: string;
  user_profile: Record<string, SQLOutputValue>[];
  daily_activity: Record<string, SQLOutputValue>[];
  question_attempts: Record<string, SQLOutputValue>[];
  mistake_ledger: Record<string, SQLOutputValue>[];
  exam_sessions: Record<string, SQLOutputValue>[];
  writing_submissions: Record<string, SQLOutputValue>[];
  speaking_sessions: Record<string, SQLOutputValue>[];
  generated_sets: Record<string, SQLOutputValue>[];
  daily_quest_state: Record<string, SQLOutputValue>[];
  app_settings: Record<string, SQLOutputValue>[];
}

export const DEFAULT_AGY_MODEL = "gemini-helium-low";
export const DEFAULT_SPEECH_RATE = "+0%";
export const DEFAULT_TTS_PROVIDER: TtsProvider = "gemini";
export const DEFAULT_GEMINI_TTS_MODEL: GeminiTtsModel = "gemini-3.8-flash-tts";
export const DEFAULT_MISTRAL_TTS_MODEL: MistralTtsModel = "voxtral-mini-tts-3-1";
export const DEFAULT_MISTRAL_REGION: MistralTtsRegion = "eu";
export const DEFAULT_QWEN_TTS_MODEL: QwenTtsModel = "qwen-audio-3.1-tts-plus";
export const DEFAULT_QWEN_REGION: QwenTtsRegion = "intl";
export const DEFAULT_QWEN_MALE_VOICE = "xunanchuan_v4";
export const DEFAULT_QWEN_FEMALE_VOICE = "longanhuan_v4";
export const DEFAULT_FISH_TTS_MODEL: FishTtsModel = "s3-pro-free";
export const DEFAULT_ELEVENLABS_TTS_MODEL: ElevenLabsTtsModel = "eleven_v4";
export const DEFAULT_EDGE_VOICE_TIER: EdgeVoiceTier = "natural_distinct";
export const DEFAULT_CUSTOM_TTS_MODEL = "kokoro";
export const DEFAULT_CUSTOM_TTS_VOICE = "dm_bernd";
export const DEFAULT_CUSTOM_TTS_VOICE_FEMALE = "df_eva";
export const DEFAULT_AVATAR_ENGINE: AvatarEngine = "gsplat";
export const DEFAULT_AVATAR_PERSONA: AvatarPersonaId = "anna";
export const DEFAULT_PROFILE_ID = "default";

export function todayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function newId(prefix: string): string {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`;
}

type DbRow = Record<string, SQLOutputValue>;

function asString(value: SQLOutputValue, fallback = ""): string {
  return typeof value === "string" ? value : value == null ? fallback : String(value);
}

function asNullableString(value: SQLOutputValue): string | null {
  return typeof value === "string" ? value : null;
}

function asNumber(value: SQLOutputValue, fallback = 0): number {
  if (typeof value === "number") return Number.isFinite(value) ? value : fallback;
  if (typeof value === "bigint") return Number(value);
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

function asBoolean(value: SQLOutputValue): boolean {
  return asNumber(value, 0) !== 0;
}

function parseJson<T>(raw: SQLOutputValue, fallback: T): T {
  if (typeof raw !== "string" || raw.trim() === "") return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const stmtCache = new WeakMap<DatabaseSync, Map<string, StatementSync>>();

function prepareCached(db: DatabaseSync, sql: string): StatementSync {
  let cache = stmtCache.get(db);
  if (!cache) {
    cache = new Map<string, StatementSync>();
    stmtCache.set(db, cache);
  }
  let stmt = cache.get(sql);
  if (!stmt) {
    stmt = db.prepare(sql);
    cache.set(sql, stmt);
  }
  return stmt;
}

const txDepth = new WeakMap<DatabaseSync, number>();

export function withTransaction<T>(db: DatabaseSync, fn: () => T): T {
  const depth = txDepth.get(db) ?? 0;
  if (depth > 0) {
    const sp = `sp_${depth}`;
    db.exec(`SAVEPOINT ${sp};`);
    txDepth.set(db, depth + 1);
    try {
      const result = fn();
      db.exec(`RELEASE SAVEPOINT ${sp};`);
      return result;
    } catch (err) {
      db.exec(`ROLLBACK TO SAVEPOINT ${sp}; RELEASE SAVEPOINT ${sp};`);
      throw err;
    } finally {
      txDepth.set(db, depth);
    }
  }
  db.exec("BEGIN TRANSACTION;");
  txDepth.set(db, 1);
  try {
    const result = fn();
    db.exec("COMMIT;");
    return result;
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  } finally {
    txDepth.set(db, 0);
  }
}

export function openDatabase(dbPath?: string): DatabaseSync {
  const defaultPath = path.resolve(process.cwd(), "data", "deutschdeck.sqlite");
  const legacyPath = path.resolve(process.cwd(), "data", "mellon-b1.sqlite");
  const resolved =
    dbPath ?? (!fs.existsSync(defaultPath) && fs.existsSync(legacyPath) ? legacyPath : defaultPath);
  if (resolved !== ":memory:") {
    fs.mkdirSync(path.dirname(resolved), { recursive: true });
  }

  const db = new DatabaseSync(resolved);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA synchronous = NORMAL;");
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec("PRAGMA busy_timeout = 5000;");
  db.exec("PRAGMA temp_store = MEMORY;");
  db.exec("PRAGMA cache_size = -16000;");

  initSchema(db);
  migrateAppSettings(db);
  ensureDefaultProfile(db);
  return db;
}

function migrateAppSettings(db: DatabaseSync): void {
  const existingModel = db
    .prepare("SELECT value FROM app_settings WHERE key = ?")
    .get("agy_model") as DbRow | undefined;
  if (existingModel && asString(existingModel.value) === "gemini-4-hydrogen-low") {
    db.prepare(
      "UPDATE app_settings SET value = ?, updated_at = ? WHERE key = ?",
    ).run(DEFAULT_AGY_MODEL, new Date().toISOString(), "agy_model");
  }

  // One-time upgrade to natural v3 TTS defaults (Gemini 3.8 Flash TTS with auto Edge fallback)
  const migratedV3 = db
    .prepare("SELECT value FROM app_settings WHERE key = ?")
    .get("tts_defaults_v3_migrated") as DbRow | undefined;
  if (!migratedV3) {
    const profileRow = db
      .prepare("SELECT tts_provider FROM user_profile WHERE id = ?")
      .get(DEFAULT_PROFILE_ID) as DbRow | undefined;
    const edgeTierRow = db
      .prepare("SELECT value FROM app_settings WHERE key = ?")
      .get("edge_voice_tier") as DbRow | undefined;
    if (profileRow && asString(profileRow.tts_provider) === "edge" && !edgeTierRow) {
      db.prepare("UPDATE user_profile SET tts_provider = ?, updated_at = ? WHERE id = ?").run(
        DEFAULT_TTS_PROVIDER,
        new Date().toISOString(),
        DEFAULT_PROFILE_ID,
      );
    }
    setAppSetting(db, "tts_defaults_v3_migrated", "1");
  }
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS user_profile (
      id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      exam_date TEXT,
      daily_goal_minutes INTEGER NOT NULL DEFAULT 10,
      theme TEXT NOT NULL DEFAULT 'parchment',
      tts_provider TEXT NOT NULL DEFAULT 'gemini',
      preferred_region TEXT NOT NULL DEFAULT 'D-A-CH',
      default_voice TEXT NOT NULL DEFAULT 'de-DE-FlorianMultilingualNeural',
      audio_playback_rate REAL NOT NULL DEFAULT 1.0,
      xp INTEGER NOT NULL DEFAULT 0,
      streak_days INTEGER NOT NULL DEFAULT 0,
      last_active_date TEXT,
      current_realm_id INTEGER NOT NULL DEFAULT 1,
      unlocked_realm_ids_json TEXT NOT NULL DEFAULT '[1]',
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS daily_activity (
      date TEXT PRIMARY KEY,
      minutes_practiced REAL NOT NULL DEFAULT 0,
      questions_answered INTEGER NOT NULL DEFAULT 0,
      questions_correct INTEGER NOT NULL DEFAULT 0,
      xp_earned INTEGER NOT NULL DEFAULT 0,
      subtests_practiced_json TEXT NOT NULL DEFAULT '[]',
      writing_submissions INTEGER NOT NULL DEFAULT 0,
      speaking_sessions INTEGER NOT NULL DEFAULT 0,
      mock_exams_completed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS question_attempts (
      id TEXT PRIMARY KEY,
      question_id TEXT NOT NULL,
      subtest TEXT NOT NULL,
      mode TEXT NOT NULL,
      session_id TEXT,
      user_answer TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      is_correct INTEGER NOT NULL,
      time_spent_ms INTEGER NOT NULL DEFAULT 0,
      grammar_tags_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_attempts_question ON question_attempts(question_id);
    CREATE INDEX IF NOT EXISTS idx_attempts_subtest ON question_attempts(subtest);
    CREATE INDEX IF NOT EXISTS idx_attempts_subtest_correct ON question_attempts(subtest, is_correct);
    CREATE INDEX IF NOT EXISTS idx_attempts_created ON question_attempts(created_at);

    CREATE TABLE IF NOT EXISTS mistake_ledger (
      question_id TEXT PRIMARY KEY,
      subtest TEXT NOT NULL,
      grammar_tags_json TEXT NOT NULL DEFAULT '[]',
      topic_tags_json TEXT NOT NULL DEFAULT '[]',
      wrong_count INTEGER NOT NULL DEFAULT 0,
      consecutive_correct INTEGER NOT NULL DEFAULT 0,
      ease_factor REAL NOT NULL DEFAULT 2.5,
      interval_days INTEGER NOT NULL DEFAULT 0,
      next_review_date TEXT NOT NULL,
      last_user_answer TEXT NOT NULL DEFAULT '',
      correct_answer TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'active',
      source TEXT NOT NULL DEFAULT 'bank',
      custom_note TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_mistakes_status_due ON mistake_ledger(status, next_review_date);

    CREATE TABLE IF NOT EXISTS exam_sessions (
      id TEXT PRIMARY KEY,
      mode TEXT NOT NULL,
      exam_id TEXT,
      drill_set_id TEXT,
      generated_set_id TEXT,
      subtests_json TEXT NOT NULL DEFAULT '[]',
      answers_json TEXT NOT NULL DEFAULT '{}',
      writing_text TEXT,
      writing_evaluation_json TEXT,
      speaking_session_id TEXT,
      started_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      completed_at TEXT,
      remaining_seconds INTEGER NOT NULL DEFAULT 0,
      elapsed_seconds INTEGER NOT NULL DEFAULT 0,
      audio_play_counts_json TEXT NOT NULL DEFAULT '{}',
      flagged_question_ids_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'in_progress',
      objective_scores_json TEXT,
      telc_result_json TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_exam_sessions_exam ON exam_sessions(exam_id);
    CREATE INDEX IF NOT EXISTS idx_exam_sessions_status ON exam_sessions(status);

    CREATE TABLE IF NOT EXISTS writing_submissions (
      id TEXT PRIMARY KEY,
      prompt_id TEXT NOT NULL,
      exam_id TEXT,
      realm_id INTEGER NOT NULL DEFAULT 1,
      register TEXT NOT NULL,
      text TEXT NOT NULL,
      word_count INTEGER NOT NULL DEFAULT 0,
      submitted_at TEXT NOT NULL,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      evaluation_json TEXT
    );

    CREATE TABLE IF NOT EXISTS speaking_sessions (
      id TEXT PRIMARY KEY,
      scenario_id TEXT NOT NULL,
      exam_id TEXT,
      realm_id INTEGER NOT NULL DEFAULT 1,
      mode TEXT NOT NULL,
      selected_card TEXT NOT NULL,
      current_part INTEGER NOT NULL DEFAULT 1,
      turns_json TEXT NOT NULL DEFAULT '[]',
      status TEXT NOT NULL DEFAULT 'prep',
      started_at TEXT NOT NULL,
      completed_at TEXT,
      duration_seconds INTEGER NOT NULL DEFAULT 0,
      evaluation_json TEXT,
      agy_conversation_id TEXT
    );

    CREATE TABLE IF NOT EXISTS generated_sets (
      id TEXT PRIMARY KEY,
      title_de TEXT NOT NULL,
      title_en TEXT NOT NULL,
      subtest TEXT NOT NULL,
      realm_id INTEGER NOT NULL DEFAULT 1,
      grammar_focus_json TEXT NOT NULL DEFAULT '[]',
      topic_focus TEXT,
      difficulty TEXT NOT NULL DEFAULT 'b1_exam',
      source TEXT NOT NULL DEFAULT 'agy',
      block_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      used_at TEXT
    );

    CREATE TABLE IF NOT EXISTS daily_quest_state (
      date TEXT PRIMARY KEY,
      items_json TEXT NOT NULL DEFAULT '[]',
      completed_count INTEGER NOT NULL DEFAULT 0,
      total_count INTEGER NOT NULL DEFAULT 0,
      is_completed INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

function ensureDefaultProfile(db: DatabaseSync): void {
  const existing = db
    .prepare("SELECT id FROM user_profile WHERE id = ?")
    .get(DEFAULT_PROFILE_ID);
  if (existing) return;

  const now = new Date().toISOString();
  db.prepare(`
    INSERT INTO user_profile (
      id, display_name, exam_date, daily_goal_minutes, theme, tts_provider,
      preferred_region, default_voice, audio_playback_rate, xp, streak_days,
      last_active_date, current_realm_id, unlocked_realm_ids_json, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    DEFAULT_PROFILE_ID,
    "Wanderer",
    null,
    10,
    "parchment",
    DEFAULT_TTS_PROVIDER,
    "D-A-CH",
    "de-DE-FlorianMultilingualNeural",
    1.0,
    0,
    0,
    null,
    1,
    JSON.stringify([1, 2, 3, 4, 5, 6, 7, 8]),
    now,
    now,
  );
}

// ---------------------------------------------------------------------------
// Profile & App Settings
// ---------------------------------------------------------------------------

function mapUserProfile(row: DbRow): UserProfile {
  return {
    id: asString(row.id, DEFAULT_PROFILE_ID),
    displayName: asString(row.display_name, "Wanderer"),
    examDate: asNullableString(row.exam_date),
    dailyGoalMinutes: asNumber(row.daily_goal_minutes, 10),
    theme: asString(row.theme, "parchment") as ThemeId,
    ttsProvider: asString(row.tts_provider, DEFAULT_TTS_PROVIDER) as TtsProvider,
    preferredRegion: asString(row.preferred_region, "D-A-CH") as DachRegion,
    defaultVoice: asString(
      row.default_voice,
      "de-DE-FlorianMultilingualNeural",
    ) as GermanNeuralVoice,
    audioPlaybackRate: asNumber(row.audio_playback_rate, 1.0),
    xp: asNumber(row.xp, 0),
    streakDays: asNumber(row.streak_days, 0),
    lastActiveDate: asNullableString(row.last_active_date),
    currentRealmId: asNumber(row.current_realm_id, 1) as RealmId,
    unlockedRealmIds: parseJson<RealmId[]>(row.unlocked_realm_ids_json, [1]),
    createdAt: asString(row.created_at),
    updatedAt: asString(row.updated_at),
  };
}

export function getUserProfile(db: DatabaseSync): UserProfile {
  ensureDefaultProfile(db);
  const row = prepareCached(db, "SELECT * FROM user_profile WHERE id = ?").get(
    DEFAULT_PROFILE_ID,
  ) as DbRow;
  return mapUserProfile(row);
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
  xp?: number;
  streakDays?: number;
  lastActiveDate?: string | null;
  currentRealmId?: RealmId;
  unlockedRealmIds?: RealmId[];
}

export function updateUserProfile(db: DatabaseSync, patch: ProfilePatch): UserProfile {
  const current = getUserProfile(db);
  const updated: UserProfile = {
    ...current,
    displayName: patch.displayName ?? current.displayName,
    examDate: patch.examDate === undefined ? current.examDate : patch.examDate,
    dailyGoalMinutes: patch.dailyGoalMinutes ?? current.dailyGoalMinutes,
    theme: patch.theme ?? current.theme,
    ttsProvider: patch.ttsProvider ?? current.ttsProvider,
    preferredRegion: patch.preferredRegion ?? current.preferredRegion,
    defaultVoice: patch.defaultVoice ?? current.defaultVoice,
    audioPlaybackRate: patch.audioPlaybackRate ?? current.audioPlaybackRate,
    xp: patch.xp ?? current.xp,
    streakDays: patch.streakDays ?? current.streakDays,
    lastActiveDate:
      patch.lastActiveDate === undefined ? current.lastActiveDate : patch.lastActiveDate,
    currentRealmId: patch.currentRealmId ?? current.currentRealmId,
    unlockedRealmIds: patch.unlockedRealmIds ?? current.unlockedRealmIds,
    updatedAt: new Date().toISOString(),
  };

  prepareCached(
    db,
    `
    UPDATE user_profile SET
      display_name = ?,
      exam_date = ?,
      daily_goal_minutes = ?,
      theme = ?,
      tts_provider = ?,
      preferred_region = ?,
      default_voice = ?,
      audio_playback_rate = ?,
      xp = ?,
      streak_days = ?,
      last_active_date = ?,
      current_realm_id = ?,
      unlocked_realm_ids_json = ?,
      updated_at = ?
    WHERE id = ?
  `,
  ).run(
    updated.displayName,
    updated.examDate,
    updated.dailyGoalMinutes,
    updated.theme,
    updated.ttsProvider,
    updated.preferredRegion,
    updated.defaultVoice,
    updated.audioPlaybackRate,
    updated.xp,
    updated.streakDays,
    updated.lastActiveDate,
    updated.currentRealmId,
    JSON.stringify(updated.unlockedRealmIds),
    updated.updatedAt,
    DEFAULT_PROFILE_ID,
  );

  return updated;
}

export function getAppSetting(db: DatabaseSync, key: string): string | null {
  const row = prepareCached(db, "SELECT value FROM app_settings WHERE key = ?").get(key) as
    | DbRow
    | undefined;
  return row ? asString(row.value) : null;
}

export function setAppSetting(db: DatabaseSync, key: string, value: string): void {
  const now = new Date().toISOString();
  prepareCached(
    db,
    `
    INSERT INTO app_settings (key, value, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
  `,
  ).run(key, value, now);
}

function normalizeEdgeVoiceTier(value: string | null): EdgeVoiceTier {
  if (value === "dach_regional" || value === "multilingual_hd" || value === "natural_distinct") {
    return value;
  }
  return DEFAULT_EDGE_VOICE_TIER;
}

function normalizeGeminiTtsModel(value: string | null): GeminiTtsModel {
  return value === "gemini-3.8-flash-lite-tts"
    ? "gemini-3.8-flash-lite-tts"
    : DEFAULT_GEMINI_TTS_MODEL;
}

function normalizeMistralTtsModel(value: string | null): MistralTtsModel {
  return value === "voxtral-mini-tts-3-1" ? value : DEFAULT_MISTRAL_TTS_MODEL;
}

function normalizeMistralRegion(value: string | null): MistralTtsRegion {
  return value === "global" ? "global" : DEFAULT_MISTRAL_REGION;
}

function normalizeQwenTtsModel(value: string | null): QwenTtsModel {
  return value === "qwen-audio-3.1-tts-plus" ? value : DEFAULT_QWEN_TTS_MODEL;
}

function normalizeQwenRegion(value: string | null): QwenTtsRegion {
  return value === "cn" ? "cn" : DEFAULT_QWEN_REGION;
}

function normalizeFishTtsModel(value: string | null): FishTtsModel {
  if (value === "s3-pro" || value === "drama-3" || value === "s3-pro-free") {
    return value;
  }
  return DEFAULT_FISH_TTS_MODEL;
}

function normalizeElevenLabsTtsModel(value: string | null): ElevenLabsTtsModel {
  if (value === "eleven_v4_turbo" || value === "eleven_multilingual_v2" || value === "eleven_v4") {
    return value;
  }
  return DEFAULT_ELEVENLABS_TTS_MODEL;
}

function normalizeAvatarEngine(value: string | null): AvatarEngine {
  if (
    value === "gsplat" ||
    value === "simli" ||
    value === "anam" ||
    value === "liveavatar" ||
    value === "portrait" ||
    value === "talkinghead3d"
  ) {
    return value;
  }
  return DEFAULT_AVATAR_ENGINE;
}

function normalizeAvatarPersona(value: string | null): AvatarPersonaId {
  if (value === "anna" || value === "lukas" || value === "sara" || value === "mateo") {
    return value;
  }
  return DEFAULT_AVATAR_PERSONA;
}

export function getAppSettings(db: DatabaseSync): AppSettings {
  const rows = prepareCached(db, "SELECT key, value FROM app_settings").all() as DbRow[];
  const values = new Map<string, string>();
  for (const row of rows) {
    values.set(asString(row.key), asString(row.value));
  }
  return {
    agyModel: values.get("agy_model") || DEFAULT_AGY_MODEL,
    geminiApiKey: values.get("gemini_api_key") || "",
    geminiTtsModel: normalizeGeminiTtsModel(values.get("gemini_tts_model") ?? null),
    mistralApiKey: values.get("mistral_api_key") || "",
    mistralTtsModel: normalizeMistralTtsModel(values.get("mistral_tts_model") ?? null),
    mistralRegion: normalizeMistralRegion(values.get("mistral_region") ?? null),
    mistralMaleVoiceId: values.get("mistral_male_voice_id") || "",
    mistralFemaleVoiceId: values.get("mistral_female_voice_id") || "",
    qwenApiKey: values.get("qwen_api_key") || "",
    qwenTtsModel: normalizeQwenTtsModel(values.get("qwen_tts_model") ?? null),
    qwenRegion: normalizeQwenRegion(values.get("qwen_region") ?? null),
    qwenMaleVoice: values.get("qwen_male_voice") || DEFAULT_QWEN_MALE_VOICE,
    qwenFemaleVoice: values.get("qwen_female_voice") || DEFAULT_QWEN_FEMALE_VOICE,
    fishApiKey: values.get("fish_api_key") || "",
    fishTtsModel: normalizeFishTtsModel(values.get("fish_tts_model") ?? null),
    fishMaleVoiceId: values.get("fish_male_voice_id") || "",
    fishFemaleVoiceId: values.get("fish_female_voice_id") || "",
    speechRate: values.get("speech_rate") || DEFAULT_SPEECH_RATE,
    edgeVoiceTier: normalizeEdgeVoiceTier(values.get("edge_voice_tier") ?? null),
    elevenlabsApiKey: values.get("elevenlabs_api_key") || "",
    elevenlabsTtsModel: normalizeElevenLabsTtsModel(values.get("elevenlabs_tts_model") ?? null),
    openaiApiKey: values.get("openai_api_key") || "",
    customTtsUrl: values.get("custom_tts_url") || "",
    customTtsModel: values.get("custom_tts_model") || DEFAULT_CUSTOM_TTS_MODEL,
    customTtsVoice: values.get("custom_tts_voice") || DEFAULT_CUSTOM_TTS_VOICE,
    customTtsVoiceFemale:
      values.get("custom_tts_voice_female") || DEFAULT_CUSTOM_TTS_VOICE_FEMALE,
    simliApiKey: values.get("simli_api_key") || "",
    simliFaceId: values.get("simli_face_id") || "",
    anamApiKey: values.get("anam_api_key") || "",
    anamAvatarId: values.get("anam_avatar_id") || "",
    liveavatarApiKey: values.get("liveavatar_api_key") || "",
    liveavatarAvatarId: values.get("liveavatar_avatar_id") || "",
    liveavatarSandbox: values.get("liveavatar_sandbox") === "true",
    avatarEngine: normalizeAvatarEngine(values.get("avatar_engine") ?? null),
    avatarPersona: normalizeAvatarPersona(values.get("avatar_persona") ?? null),
  };
}

export function updateAppSettings(
  db: DatabaseSync,
  patch: Partial<AppSettings>,
): AppSettings {
  if (patch.agyModel !== undefined) setAppSetting(db, "agy_model", patch.agyModel);
  if (patch.geminiApiKey !== undefined) setAppSetting(db, "gemini_api_key", patch.geminiApiKey);
  if (patch.geminiTtsModel !== undefined) {
    setAppSetting(db, "gemini_tts_model", normalizeGeminiTtsModel(patch.geminiTtsModel));
  }
  if (patch.mistralApiKey !== undefined) {
    setAppSetting(db, "mistral_api_key", patch.mistralApiKey.trim());
  }
  if (patch.mistralTtsModel !== undefined) {
    setAppSetting(db, "mistral_tts_model", normalizeMistralTtsModel(patch.mistralTtsModel));
  }
  if (patch.mistralRegion !== undefined) {
    setAppSetting(db, "mistral_region", normalizeMistralRegion(patch.mistralRegion));
  }
  if (patch.mistralMaleVoiceId !== undefined) {
    setAppSetting(db, "mistral_male_voice_id", patch.mistralMaleVoiceId.trim());
  }
  if (patch.mistralFemaleVoiceId !== undefined) {
    setAppSetting(db, "mistral_female_voice_id", patch.mistralFemaleVoiceId.trim());
  }
  if (patch.qwenApiKey !== undefined) {
    setAppSetting(db, "qwen_api_key", patch.qwenApiKey.trim());
  }
  if (patch.qwenTtsModel !== undefined) {
    setAppSetting(db, "qwen_tts_model", normalizeQwenTtsModel(patch.qwenTtsModel));
  }
  if (patch.qwenRegion !== undefined) {
    setAppSetting(db, "qwen_region", normalizeQwenRegion(patch.qwenRegion));
  }
  if (patch.qwenMaleVoice !== undefined) {
    setAppSetting(db, "qwen_male_voice", patch.qwenMaleVoice.trim() || DEFAULT_QWEN_MALE_VOICE);
  }
  if (patch.qwenFemaleVoice !== undefined) {
    setAppSetting(
      db,
      "qwen_female_voice",
      patch.qwenFemaleVoice.trim() || DEFAULT_QWEN_FEMALE_VOICE,
    );
  }
  if (patch.fishApiKey !== undefined) setAppSetting(db, "fish_api_key", patch.fishApiKey);
  if (patch.fishTtsModel !== undefined) {
    setAppSetting(db, "fish_tts_model", normalizeFishTtsModel(patch.fishTtsModel));
  }
  if (patch.fishMaleVoiceId !== undefined) {
    setAppSetting(db, "fish_male_voice_id", patch.fishMaleVoiceId.trim());
  }
  if (patch.fishFemaleVoiceId !== undefined) {
    setAppSetting(db, "fish_female_voice_id", patch.fishFemaleVoiceId.trim());
  }
  if (patch.speechRate !== undefined) setAppSetting(db, "speech_rate", patch.speechRate);
  if (patch.edgeVoiceTier !== undefined) {
    setAppSetting(db, "edge_voice_tier", normalizeEdgeVoiceTier(patch.edgeVoiceTier));
  }
  if (patch.elevenlabsApiKey !== undefined) {
    setAppSetting(db, "elevenlabs_api_key", patch.elevenlabsApiKey);
  }
  if (patch.elevenlabsTtsModel !== undefined) {
    setAppSetting(
      db,
      "elevenlabs_tts_model",
      normalizeElevenLabsTtsModel(patch.elevenlabsTtsModel),
    );
  }
  if (patch.openaiApiKey !== undefined) {
    setAppSetting(db, "openai_api_key", patch.openaiApiKey);
  }
  if (patch.customTtsUrl !== undefined) {
    setAppSetting(db, "custom_tts_url", patch.customTtsUrl.trim());
  }
  if (patch.customTtsModel !== undefined) {
    setAppSetting(db, "custom_tts_model", patch.customTtsModel.trim() || DEFAULT_CUSTOM_TTS_MODEL);
  }
  if (patch.customTtsVoice !== undefined) {
    setAppSetting(db, "custom_tts_voice", patch.customTtsVoice.trim() || DEFAULT_CUSTOM_TTS_VOICE);
  }
  if (patch.customTtsVoiceFemale !== undefined) {
    setAppSetting(
      db,
      "custom_tts_voice_female",
      patch.customTtsVoiceFemale.trim() || DEFAULT_CUSTOM_TTS_VOICE_FEMALE,
    );
  }
  if (patch.simliApiKey !== undefined) {
    setAppSetting(db, "simli_api_key", patch.simliApiKey.trim());
  }
  if (patch.simliFaceId !== undefined) {
    setAppSetting(db, "simli_face_id", patch.simliFaceId.trim());
  }
  if (patch.anamApiKey !== undefined) {
    setAppSetting(db, "anam_api_key", patch.anamApiKey.trim());
  }
  if (patch.anamAvatarId !== undefined) {
    setAppSetting(db, "anam_avatar_id", patch.anamAvatarId.trim());
  }
  if (patch.liveavatarApiKey !== undefined) {
    setAppSetting(db, "liveavatar_api_key", patch.liveavatarApiKey.trim());
  }
  if (patch.liveavatarAvatarId !== undefined) {
    setAppSetting(db, "liveavatar_avatar_id", patch.liveavatarAvatarId.trim());
  }
  if (patch.liveavatarSandbox !== undefined) {
    setAppSetting(db, "liveavatar_sandbox", patch.liveavatarSandbox ? "true" : "false");
  }
  if (patch.avatarEngine !== undefined) {
    setAppSetting(db, "avatar_engine", normalizeAvatarEngine(patch.avatarEngine));
  }
  if (patch.avatarPersona !== undefined) {
    setAppSetting(db, "avatar_persona", normalizeAvatarPersona(patch.avatarPersona));
  }
  return getAppSettings(db);
}

// ---------------------------------------------------------------------------
// Daily Activity
// ---------------------------------------------------------------------------

function mapDailyActivity(row: DbRow): DailyActivity {
  return {
    date: asString(row.date),
    minutesPracticed: Math.round(asNumber(row.minutes_practiced, 0) * 10) / 10,
    questionsAnswered: asNumber(row.questions_answered, 0),
    questionsCorrect: asNumber(row.questions_correct, 0),
    xpEarned: asNumber(row.xp_earned, 0),
    subtestsPracticed: parseJson<SubtestId[]>(row.subtests_practiced_json, []),
    writingSubmissions: asNumber(row.writing_submissions, 0),
    speakingSessions: asNumber(row.speaking_sessions, 0),
    mockExamsCompleted: asNumber(row.mock_exams_completed, 0),
  };
}

export function emptyDailyActivity(date: string): DailyActivity {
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

export function getDailyActivity(db: DatabaseSync, date: string): DailyActivity {
  const row = prepareCached(db, "SELECT * FROM daily_activity WHERE date = ?").get(date) as
    | DbRow
    | undefined;
  return row ? mapDailyActivity(row) : emptyDailyActivity(date);
}

export function recordDailyActivity(
  db: DatabaseSync,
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
): DailyActivity {
  const minutesDelta = Math.round((delta.minutesPracticed ?? 0) * 10) / 10;
  const subtest = delta.subtest ?? null;
  const initialSubtestsJson = subtest ? JSON.stringify([subtest]) : "[]";

  const row = prepareCached(
    db,
    `
    INSERT INTO daily_activity (
      date, minutes_practiced, questions_answered, questions_correct, xp_earned,
      subtests_practiced_json, writing_submissions, speaking_sessions, mock_exams_completed
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET
      minutes_practiced = ROUND(daily_activity.minutes_practiced + excluded.minutes_practiced, 1),
      questions_answered = daily_activity.questions_answered + excluded.questions_answered,
      questions_correct = daily_activity.questions_correct + excluded.questions_correct,
      xp_earned = daily_activity.xp_earned + excluded.xp_earned,
      subtests_practiced_json = CASE
        WHEN ? IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM json_each(daily_activity.subtests_practiced_json) WHERE value = ?
        ) THEN json_insert(daily_activity.subtests_practiced_json, '$[#]', ?)
        ELSE daily_activity.subtests_practiced_json
      END,
      writing_submissions = daily_activity.writing_submissions + excluded.writing_submissions,
      speaking_sessions = daily_activity.speaking_sessions + excluded.speaking_sessions,
      mock_exams_completed = daily_activity.mock_exams_completed + excluded.mock_exams_completed
    RETURNING *
  `,
  ).get(
    date,
    minutesDelta,
    delta.questionsAnswered ?? 0,
    delta.questionsCorrect ?? 0,
    delta.xpEarned ?? 0,
    initialSubtestsJson,
    delta.writingSubmissions ?? 0,
    delta.speakingSessions ?? 0,
    delta.mockExamsCompleted ?? 0,
    subtest,
    subtest,
    subtest,
  ) as DbRow;

  return mapDailyActivity(row);
}

export function listRecentActivity(db: DatabaseSync, days: number, endDate: string): DailyActivity[] {
  const rows = db
    .prepare(
      "SELECT * FROM daily_activity WHERE date <= ? ORDER BY date DESC LIMIT ?",
    )
    .all(endDate, days) as DbRow[];
  const byDate = new Map<string, DailyActivity>();
  for (const row of rows) {
    const item = mapDailyActivity(row);
    byDate.set(item.date, item);
  }

  const [y, m, d] = endDate.split("-").map(Number);
  const result: DailyActivity[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const dt = new Date(Date.UTC(y, m - 1, d - i, 12, 0, 0));
    const iso = `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
    result.push(byDate.get(iso) ?? emptyDailyActivity(iso));
  }
  return result;
}

export function getActiveDates(db: DatabaseSync): string[] {
  const rows = db
    .prepare(
      `SELECT date FROM daily_activity
       WHERE questions_answered > 0
          OR writing_submissions > 0
          OR speaking_sessions > 0
          OR mock_exams_completed > 0
          OR minutes_practiced > 0
       ORDER BY date DESC`,
    )
    .all() as DbRow[];
  return rows.map((r) => asString(r.date));
}

// ---------------------------------------------------------------------------
// Question Attempts
// ---------------------------------------------------------------------------

export function insertQuestionAttempt(
  db: DatabaseSync,
  attempt: Omit<AttemptRecord, "id" | "createdAt"> & { id?: string; createdAt?: string },
): AttemptRecord {
  const record: AttemptRecord = {
    id: attempt.id ?? newId("att"),
    questionId: attempt.questionId,
    subtest: attempt.subtest,
    mode: attempt.mode,
    sessionId: attempt.sessionId,
    userAnswer: attempt.userAnswer,
    correctAnswer: attempt.correctAnswer,
    isCorrect: attempt.isCorrect,
    timeSpentMs: attempt.timeSpentMs,
    grammarTags: attempt.grammarTags,
    createdAt: attempt.createdAt ?? new Date().toISOString(),
  };

  prepareCached(
    db,
    `
    INSERT INTO question_attempts (
      id, question_id, subtest, mode, session_id, user_answer,
      correct_answer, is_correct, time_spent_ms, grammar_tags_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
  ).run(
    record.id,
    record.questionId,
    record.subtest,
    record.mode,
    record.sessionId,
    record.userAnswer,
    record.correctAnswer,
    record.isCorrect ? 1 : 0,
    record.timeSpentMs,
    JSON.stringify(record.grammarTags),
    record.createdAt,
  );

  return record;
}

export function getSeenQuestionIds(db: DatabaseSync): Set<string> {
  const rows = db
    .prepare("SELECT DISTINCT question_id FROM question_attempts")
    .all() as DbRow[];
  return new Set(rows.map((r) => asString(r.question_id)));
}

export function getMasteredQuestionIds(db: DatabaseSync): Set<string> {
  const rows = db
    .prepare(
      `SELECT DISTINCT question_id FROM question_attempts WHERE is_correct = 1
       EXCEPT
       SELECT question_id FROM mistake_ledger WHERE status IN ('active', 'improving')`,
    )
    .all() as DbRow[];
  return new Set(rows.map((r) => asString(r.question_id)));
}

export function getAttemptStatsBySubtest(
  db: DatabaseSync,
): Record<string, { attempted: number; correct: number }> {
  const rows = prepareCached(
    db,
    `SELECT subtest, COUNT(*) AS attempted, SUM(is_correct) AS correct
       FROM question_attempts
       GROUP BY subtest`,
  ).all() as DbRow[];
  const stats: Record<string, { attempted: number; correct: number }> = {};
  for (const row of rows) {
    stats[asString(row.subtest)] = {
      attempted: asNumber(row.attempted, 0),
      correct: asNumber(row.correct, 0),
    };
  }
  return stats;
}

export function listAttemptsForReadiness(
  db: DatabaseSync,
): Array<{
  questionId: string;
  subtest: SubtestId;
  mode: string;
  isCorrect: boolean;
  timeSpentMs: number;
  grammarTags: GrammarTag[];
  createdAt: string;
}> {
  const rows = prepareCached(
    db,
    `SELECT question_id, subtest, mode, is_correct, time_spent_ms, grammar_tags_json, created_at
       FROM question_attempts
       ORDER BY created_at ASC`,
  ).all() as DbRow[];
  return rows.map((row) => ({
    questionId: asString(row.question_id),
    subtest: asString(row.subtest) as SubtestId,
    mode: asString(row.mode, "drill"),
    isCorrect: asBoolean(row.is_correct),
    timeSpentMs: asNumber(row.time_spent_ms, 0),
    grammarTags: parseJson<GrammarTag[]>(row.grammar_tags_json, []),
    createdAt: asString(row.created_at),
  }));
}

// ---------------------------------------------------------------------------
// Mistake Ledger
// ---------------------------------------------------------------------------

function mapMistakeEntry(row: DbRow): MistakeEntry {
  return {
    questionId: asString(row.question_id),
    subtest: asString(row.subtest) as SubtestId,
    grammarTags: parseJson<GrammarTag[]>(row.grammar_tags_json, []),
    topicTags: parseJson<string[]>(row.topic_tags_json, []),
    wrongCount: asNumber(row.wrong_count, 0),
    consecutiveCorrect: asNumber(row.consecutive_correct, 0),
    easeFactor: asNumber(row.ease_factor, 2.5),
    intervalDays: asNumber(row.interval_days, 0),
    nextReviewDate: asString(row.next_review_date),
    lastUserAnswer: asString(row.last_user_answer),
    correctAnswer: asString(row.correct_answer),
    status: asString(row.status, "active") as MistakeStatus,
    source: asString(row.source, "bank") as MistakeSource,
    customNote: asString(row.custom_note),
    updatedAt: asString(row.updated_at),
  };
}

export function getMistakeEntry(db: DatabaseSync, questionId: string): MistakeEntry | null {
  const row = prepareCached(db, "SELECT * FROM mistake_ledger WHERE question_id = ?").get(
    questionId,
  ) as DbRow | undefined;
  return row ? mapMistakeEntry(row) : null;
}

export function upsertMistakeEntry(db: DatabaseSync, entry: MistakeEntry): MistakeEntry {
  prepareCached(
    db,
    `
    INSERT INTO mistake_ledger (
      question_id, subtest, grammar_tags_json, topic_tags_json, wrong_count,
      consecutive_correct, ease_factor, interval_days, next_review_date,
      last_user_answer, correct_answer, status, source, custom_note, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(question_id) DO UPDATE SET
      subtest = excluded.subtest,
      grammar_tags_json = excluded.grammar_tags_json,
      topic_tags_json = excluded.topic_tags_json,
      wrong_count = excluded.wrong_count,
      consecutive_correct = excluded.consecutive_correct,
      ease_factor = excluded.ease_factor,
      interval_days = excluded.interval_days,
      next_review_date = excluded.next_review_date,
      last_user_answer = excluded.last_user_answer,
      correct_answer = excluded.correct_answer,
      status = excluded.status,
      source = excluded.source,
      custom_note = excluded.custom_note,
      updated_at = excluded.updated_at
  `,
  ).run(
    entry.questionId,
    entry.subtest,
    JSON.stringify(entry.grammarTags),
    JSON.stringify(entry.topicTags),
    entry.wrongCount,
    entry.consecutiveCorrect,
    entry.easeFactor,
    entry.intervalDays,
    entry.nextReviewDate,
    entry.lastUserAnswer,
    entry.correctAnswer,
    entry.status,
    entry.source,
    entry.customNote,
    entry.updatedAt,
  );
  return entry;
}

export function listMistakes(
  db: DatabaseSync,
  filters?: { status?: MistakeStatus; subtest?: SubtestId; tag?: GrammarTag },
): MistakeEntry[] {
  const clauses: string[] = [];
  const params: SQLInputValue[] = [];
  if (filters?.status) {
    clauses.push("status = ?");
    params.push(filters.status);
  }
  if (filters?.subtest) {
    clauses.push("subtest = ?");
    params.push(filters.subtest);
  }
  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM mistake_ledger ${where} ORDER BY next_review_date ASC, wrong_count DESC`)
    .all(...params) as DbRow[];
  const entries = rows.map(mapMistakeEntry);
  if (filters?.tag) {
    return entries.filter((e) => e.grammarTags.includes(filters.tag as GrammarTag));
  }
  return entries;
}

export function deleteMistakeEntry(db: DatabaseSync, questionId: string): boolean {
  const result = db
    .prepare("DELETE FROM mistake_ledger WHERE question_id = ?")
    .run(questionId);
  return result.changes > 0;
}

// ---------------------------------------------------------------------------
// Exam Sessions
// ---------------------------------------------------------------------------

function mapExamSession(row: DbRow): ExamSession {
  return {
    id: asString(row.id),
    mode: asString(row.mode) as ExamSessionMode,
    examId: asNullableString(row.exam_id) ?? undefined,
    drillSetId: asNullableString(row.drill_set_id) ?? undefined,
    generatedSetId: asNullableString(row.generated_set_id) ?? undefined,
    subtests: parseJson<SubtestId[]>(row.subtests_json, []),
    answers: parseJson<Record<string, string>>(row.answers_json, {}),
    writingText: asNullableString(row.writing_text) ?? undefined,
    writingEvaluation: parseJson<WritingEvaluation | undefined>(
      row.writing_evaluation_json,
      undefined,
    ),
    speakingSessionId: asNullableString(row.speaking_session_id) ?? undefined,
    startedAt: asString(row.started_at),
    updatedAt: asString(row.updated_at),
    completedAt: asNullableString(row.completed_at),
    remainingSeconds: asNumber(row.remaining_seconds, 0),
    elapsedSeconds: asNumber(row.elapsed_seconds, 0),
    audioPlayCounts: parseJson<Record<string, number>>(row.audio_play_counts_json, {}),
    flaggedQuestionIds: parseJson<string[]>(row.flagged_question_ids_json, []),
    status: asString(row.status, "in_progress") as ExamSession["status"],
    objectiveScores: parseJson<
      Partial<Record<ObjectiveSubtestId, ObjectiveSubtestScoreResult>> | undefined
    >(row.objective_scores_json, undefined),
    telcResult: parseJson<TelcExamResult | undefined>(row.telc_result_json, undefined),
  };
}

export function createExamSession(db: DatabaseSync, session: ExamSession): ExamSession {
  db.prepare(`
    INSERT INTO exam_sessions (
      id, mode, exam_id, drill_set_id, generated_set_id, subtests_json, answers_json,
      writing_text, writing_evaluation_json, speaking_session_id, started_at, updated_at,
      completed_at, remaining_seconds, elapsed_seconds, audio_play_counts_json,
      flagged_question_ids_json, status, objective_scores_json, telc_result_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    session.id,
    session.mode,
    session.examId ?? null,
    session.drillSetId ?? null,
    session.generatedSetId ?? null,
    JSON.stringify(session.subtests),
    JSON.stringify(session.answers),
    session.writingText ?? null,
    session.writingEvaluation ? JSON.stringify(session.writingEvaluation) : null,
    session.speakingSessionId ?? null,
    session.startedAt,
    session.updatedAt,
    session.completedAt,
    session.remainingSeconds,
    session.elapsedSeconds,
    JSON.stringify(session.audioPlayCounts),
    JSON.stringify(session.flaggedQuestionIds),
    session.status,
    session.objectiveScores ? JSON.stringify(session.objectiveScores) : null,
    session.telcResult ? JSON.stringify(session.telcResult) : null,
  );
  return session;
}

export function getExamSession(db: DatabaseSync, id: string): ExamSession | null {
  const row = prepareCached(db, "SELECT * FROM exam_sessions WHERE id = ?").get(id) as
    | DbRow
    | undefined;
  return row ? mapExamSession(row) : null;
}

export function listExamSessions(db: DatabaseSync): ExamSession[] {
  const rows = prepareCached(db, "SELECT * FROM exam_sessions ORDER BY started_at DESC").all() as DbRow[];
  return rows.map(mapExamSession);
}

export function updateExamSession(db: DatabaseSync, session: ExamSession): ExamSession {
  const updatedAt = new Date().toISOString();
  const next: ExamSession = { ...session, updatedAt };
  prepareCached(
    db,
    `
    UPDATE exam_sessions SET
      answers_json = ?,
      writing_text = ?,
      writing_evaluation_json = ?,
      speaking_session_id = ?,
      updated_at = ?,
      completed_at = ?,
      remaining_seconds = ?,
      elapsed_seconds = ?,
      audio_play_counts_json = ?,
      flagged_question_ids_json = ?,
      status = ?,
      objective_scores_json = ?,
      telc_result_json = ?
    WHERE id = ?
  `).run(
    JSON.stringify(next.answers),
    next.writingText ?? null,
    next.writingEvaluation ? JSON.stringify(next.writingEvaluation) : null,
    next.speakingSessionId ?? null,
    next.updatedAt,
    next.completedAt,
    next.remainingSeconds,
    next.elapsedSeconds,
    JSON.stringify(next.audioPlayCounts),
    JSON.stringify(next.flaggedQuestionIds),
    next.status,
    next.objectiveScores ? JSON.stringify(next.objectiveScores) : null,
    next.telcResult ? JSON.stringify(next.telcResult) : null,
    next.id,
  );
  return next;
}

// ---------------------------------------------------------------------------
// Writing Submissions
// ---------------------------------------------------------------------------

function mapWritingSubmission(row: DbRow): WritingSubmission {
  return {
    id: asString(row.id),
    promptId: asString(row.prompt_id),
    examId: asNullableString(row.exam_id) ?? undefined,
    realmId: asNumber(row.realm_id, 1) as RealmId,
    register: asString(row.register, "informell") as WritingRegister,
    text: asString(row.text),
    wordCount: asNumber(row.word_count, 0),
    submittedAt: asString(row.submitted_at),
    durationSeconds: asNumber(row.duration_seconds, 0),
    evaluation: parseJson<WritingEvaluation | undefined>(row.evaluation_json, undefined),
  };
}

export function insertWritingSubmission(
  db: DatabaseSync,
  submission: WritingSubmission,
): WritingSubmission {
  db.prepare(`
    INSERT INTO writing_submissions (
      id, prompt_id, exam_id, realm_id, register, text,
      word_count, submitted_at, duration_seconds, evaluation_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    submission.id,
    submission.promptId,
    submission.examId ?? null,
    submission.realmId,
    submission.register,
    submission.text,
    submission.wordCount,
    submission.submittedAt,
    submission.durationSeconds,
    submission.evaluation ? JSON.stringify(submission.evaluation) : null,
  );
  return submission;
}

export function listWritingSubmissions(db: DatabaseSync): WritingSubmission[] {
  const rows = db
    .prepare("SELECT * FROM writing_submissions ORDER BY submitted_at DESC")
    .all() as DbRow[];
  return rows.map(mapWritingSubmission);
}

// ---------------------------------------------------------------------------
// Speaking Sessions
// ---------------------------------------------------------------------------

export interface StoredSpeakingSession extends SpeakingSession {
  agyConversationId: string | null;
}

function mapSpeakingSession(row: DbRow): StoredSpeakingSession {
  return {
    id: asString(row.id),
    scenarioId: asString(row.scenario_id),
    examId: asNullableString(row.exam_id) ?? undefined,
    realmId: asNumber(row.realm_id, 1) as RealmId,
    mode: asString(row.mode, "full") as SpeakingSession["mode"],
    selectedCard: asString(row.selected_card, "A") as "A" | "B",
    currentPart: asNumber(row.current_part, 1) as 1 | 2 | 3,
    turns: parseJson<SpeakingTurn[]>(row.turns_json, []),
    status: asString(row.status, "in_progress") as SpeakingSession["status"],
    startedAt: asString(row.started_at),
    completedAt: asNullableString(row.completed_at),
    durationSeconds: asNumber(row.duration_seconds, 0),
    evaluation: parseJson<SpeakingEvaluation | undefined>(row.evaluation_json, undefined),
    agyConversationId: asNullableString(row.agy_conversation_id),
  };
}

export function toPublicSpeakingSession(session: StoredSpeakingSession): SpeakingSession {
  const { agyConversationId: _ignored, ...rest } = session;
  return rest;
}

export function createSpeakingSession(
  db: DatabaseSync,
  session: StoredSpeakingSession,
): StoredSpeakingSession {
  db.prepare(`
    INSERT INTO speaking_sessions (
      id, scenario_id, exam_id, realm_id, mode, selected_card, current_part,
      turns_json, status, started_at, completed_at, duration_seconds,
      evaluation_json, agy_conversation_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    session.id,
    session.scenarioId,
    session.examId ?? null,
    session.realmId,
    session.mode,
    session.selectedCard,
    session.currentPart,
    JSON.stringify(session.turns),
    session.status,
    session.startedAt,
    session.completedAt,
    session.durationSeconds,
    session.evaluation ? JSON.stringify(session.evaluation) : null,
    session.agyConversationId,
  );
  return session;
}

export function getSpeakingSession(
  db: DatabaseSync,
  id: string,
): StoredSpeakingSession | null {
  const row = db.prepare("SELECT * FROM speaking_sessions WHERE id = ?").get(id) as
    | DbRow
    | undefined;
  return row ? mapSpeakingSession(row) : null;
}

export function listSpeakingSessions(db: DatabaseSync): SpeakingSession[] {
  const rows = db
    .prepare("SELECT * FROM speaking_sessions ORDER BY started_at DESC")
    .all() as DbRow[];
  return rows.map((r) => toPublicSpeakingSession(mapSpeakingSession(r)));
}

export function updateSpeakingSession(
  db: DatabaseSync,
  session: StoredSpeakingSession,
): StoredSpeakingSession {
  db.prepare(`
    UPDATE speaking_sessions SET
      current_part = ?,
      turns_json = ?,
      status = ?,
      completed_at = ?,
      duration_seconds = ?,
      evaluation_json = ?,
      agy_conversation_id = ?
    WHERE id = ?
  `).run(
    session.currentPart,
    JSON.stringify(session.turns),
    session.status,
    session.completedAt,
    session.durationSeconds,
    session.evaluation ? JSON.stringify(session.evaluation) : null,
    session.agyConversationId,
    session.id,
  );
  return session;
}

// ---------------------------------------------------------------------------
// Generated Sets
// ---------------------------------------------------------------------------

function mapGeneratedSet(row: DbRow): GeneratedSet {
  return {
    id: asString(row.id),
    titleDe: asString(row.title_de),
    titleEn: asString(row.title_en),
    subtest: asString(row.subtest) as ObjectiveSubtestId,
    realmId: asNumber(row.realm_id, 1) as RealmId,
    grammarFocus: parseJson<GrammarTag[]>(row.grammar_focus_json, []),
    topicFocus: asNullableString(row.topic_focus) ?? undefined,
    difficulty: asString(row.difficulty, "b1_exam") as GeneratedSet["difficulty"],
    source: asString(row.source, "agy") as GeneratedSet["source"],
    block: parseJson<GeneratedSet["block"]>(
      row.block_json,
      {} as GeneratedSet["block"],
    ),
    createdAt: asString(row.created_at),
    usedAt: asNullableString(row.used_at),
  };
}

export function insertGeneratedSet(db: DatabaseSync, set: GeneratedSet): GeneratedSet {
  db.prepare(`
    INSERT INTO generated_sets (
      id, title_de, title_en, subtest, realm_id, grammar_focus_json,
      topic_focus, difficulty, source, block_json, created_at, used_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    set.id,
    set.titleDe,
    set.titleEn,
    set.subtest,
    set.realmId,
    JSON.stringify(set.grammarFocus),
    set.topicFocus ?? null,
    set.difficulty,
    set.source,
    JSON.stringify(set.block),
    set.createdAt,
    set.usedAt ?? null,
  );
  return set;
}

export function getGeneratedSet(db: DatabaseSync, id: string): GeneratedSet | null {
  const row = db.prepare("SELECT * FROM generated_sets WHERE id = ?").get(id) as
    | DbRow
    | undefined;
  return row ? mapGeneratedSet(row) : null;
}

export function listGeneratedSets(db: DatabaseSync): GeneratedSet[] {
  const rows = db
    .prepare("SELECT * FROM generated_sets ORDER BY created_at DESC")
    .all() as DbRow[];
  return rows.map(mapGeneratedSet);
}

// ---------------------------------------------------------------------------
// Daily Quest State
// ---------------------------------------------------------------------------

export function getDailyQuestState(
  db: DatabaseSync,
  date: string,
): StoredDailyQuestState | null {
  const row = prepareCached(db, "SELECT * FROM daily_quest_state WHERE date = ?").get(date) as
    | DbRow
    | undefined;
  if (!row) return null;
  return {
    date: asString(row.date),
    items: parseJson<StoredDailyQuestItem[]>(row.items_json, []),
    completedCount: asNumber(row.completed_count, 0),
    totalCount: asNumber(row.total_count, 0),
    isCompleted: asBoolean(row.is_completed),
    updatedAt: asString(row.updated_at),
  };
}

export function saveDailyQuestState(
  db: DatabaseSync,
  state: StoredDailyQuestState,
): StoredDailyQuestState {
  prepareCached(
    db,
    `
    INSERT INTO daily_quest_state (
      date, items_json, completed_count, total_count, is_completed, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(date) DO UPDATE SET
      items_json = excluded.items_json,
      completed_count = excluded.completed_count,
      total_count = excluded.total_count,
      is_completed = excluded.is_completed,
      updated_at = excluded.updated_at
  `).run(
    state.date,
    JSON.stringify(state.items),
    state.completedCount,
    state.totalCount,
    state.isCompleted ? 1 : 0,
    state.updatedAt,
  );
  return state;
}

// ---------------------------------------------------------------------------
// Backup, Import & Reset
// ---------------------------------------------------------------------------

const SECRET_SETTING_KEYS = new Set<string>([
  "gemini_api_key",
  "mistral_api_key",
  "qwen_api_key",
  "fish_api_key",
  "elevenlabs_api_key",
  "openai_api_key",
]);

function makeBadRequestError(message: string): Error & { status: number } {
  return Object.assign(new Error(message), { status: 400 });
}

export function exportBackup(db: DatabaseSync): BackupPayload {
  const dump = (table: string): DbRow[] =>
    db.prepare(`SELECT * FROM ${table}`).all() as DbRow[];
  const appSettings = dump("app_settings").filter(
    (row) => !SECRET_SETTING_KEYS.has(asString(row.key)),
  );
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    user_profile: dump("user_profile"),
    daily_activity: dump("daily_activity"),
    question_attempts: dump("question_attempts"),
    mistake_ledger: dump("mistake_ledger"),
    exam_sessions: dump("exam_sessions"),
    writing_submissions: dump("writing_submissions"),
    speaking_sessions: dump("speaking_sessions"),
    generated_sets: dump("generated_sets"),
    daily_quest_state: dump("daily_quest_state"),
    app_settings: appSettings,
  };
}

const BACKUP_TABLES: ReadonlyArray<{ key: keyof Omit<BackupPayload, "version" | "exportedAt">; table: string }> = [
  { key: "user_profile", table: "user_profile" },
  { key: "daily_activity", table: "daily_activity" },
  { key: "question_attempts", table: "question_attempts" },
  { key: "mistake_ledger", table: "mistake_ledger" },
  { key: "exam_sessions", table: "exam_sessions" },
  { key: "writing_submissions", table: "writing_submissions" },
  { key: "speaking_sessions", table: "speaking_sessions" },
  { key: "generated_sets", table: "generated_sets" },
  { key: "daily_quest_state", table: "daily_quest_state" },
  { key: "app_settings", table: "app_settings" },
];

export function importBackup(db: DatabaseSync, payload: Partial<BackupPayload>): { restoredRows: number } {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    throw makeBadRequestError("Invalid backup payload.");
  }

  // Validate all table rows and column names against the real SQLite schema before mutating data.
  const validatedEntries: Array<{ table: string; rows: DbRow[] }> = [];
  for (const { key, table } of BACKUP_TABLES) {
    const rows = payload[key];
    if (rows === undefined) continue;
    if (!Array.isArray(rows)) {
      throw makeBadRequestError(`Backup field "${key}" must be an array.`);
    }
    const schemaCols = new Set(
      (db.prepare(`PRAGMA table_info("${table}")`).all() as DbRow[]).map((c) => asString(c.name)),
    );
    const cleanRows: DbRow[] = [];
    for (let i = 0; i < rows.length; i += 1) {
      const row = rows[i];
      if (!row || typeof row !== "object" || Array.isArray(row)) {
        throw makeBadRequestError(`Row ${i} in "${key}" must be an object.`);
      }
      const cols = Object.keys(row);
      if (cols.length === 0) {
        throw makeBadRequestError(`Row ${i} in "${key}" has no columns.`);
      }
      for (const col of cols) {
        if (!schemaCols.has(col)) {
          throw makeBadRequestError(`Invalid column "${col}" for table "${table}".`);
        }
      }
      cleanRows.push(row);
    }
    validatedEntries.push({ table, rows: cleanRows });
  }

  let restoredRows = 0;
  db.exec("BEGIN TRANSACTION;");
  try {
    // Preserve existing local API keys when importing a redacted backup.
    const preservedSecrets = new Map<string, { value: string; updatedAt: string }>();
    const hasAppSettingsImport = validatedEntries.some((entry) => entry.table === "app_settings");
    if (hasAppSettingsImport) {
      const existingSettings = db
        .prepare("SELECT key, value, updated_at FROM app_settings")
        .all() as DbRow[];
      for (const row of existingSettings) {
        const k = asString(row.key);
        const v = asString(row.value);
        if (SECRET_SETTING_KEYS.has(k) && v) {
          preservedSecrets.set(k, {
            value: v,
            updatedAt: asString(row.updated_at, new Date().toISOString()),
          });
        }
      }
    }

    for (const { table, rows } of validatedEntries) {
      db.prepare(`DELETE FROM "${table}"`).run();
      if (rows.length === 0) continue;

      const stmtByShape = new Map<string, StatementSync>();
      for (const row of rows) {
        const columns = Object.keys(row);
        const shapeKey = columns.join("\0");
        let stmt = stmtByShape.get(shapeKey);
        if (!stmt) {
          const quotedCols = columns.map((col) => `"${col}"`).join(", ");
          const placeholders = columns.map(() => "?").join(", ");
          stmt = db.prepare(`INSERT INTO "${table}" (${quotedCols}) VALUES (${placeholders})`);
          stmtByShape.set(shapeKey, stmt);
        }
        const values: SQLInputValue[] = columns.map((col) => {
          const val = row[col];
          if (
            val === null ||
            typeof val === "string" ||
            typeof val === "number" ||
            typeof val === "bigint" ||
            val instanceof Uint8Array
          ) {
            return val;
          }
          return null;
        });
        stmt.run(...values);
        restoredRows += 1;
      }
    }

    if (hasAppSettingsImport && preservedSecrets.size > 0) {
      const upsertSecret = db.prepare(
        `INSERT INTO app_settings (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET
           value = CASE WHEN app_settings.value = '' THEN excluded.value ELSE app_settings.value END,
           updated_at = CASE WHEN app_settings.value = '' THEN excluded.updated_at ELSE app_settings.updated_at END`,
      );
      for (const [k, meta] of preservedSecrets) {
        upsertSecret.run(k, meta.value, meta.updatedAt);
      }
    }

    ensureDefaultProfile(db);
    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
  return { restoredRows };
}

export function resetProgress(db: DatabaseSync): void {
  db.exec("BEGIN TRANSACTION;");
  try {
    db.prepare("DELETE FROM daily_activity").run();
    db.prepare("DELETE FROM question_attempts").run();
    db.prepare("DELETE FROM mistake_ledger").run();
    db.prepare("DELETE FROM exam_sessions").run();
    db.prepare("DELETE FROM writing_submissions").run();
    db.prepare("DELETE FROM speaking_sessions").run();
    db.prepare("DELETE FROM generated_sets").run();
    db.prepare("DELETE FROM daily_quest_state").run();
    db.prepare(
      `UPDATE user_profile
       SET xp = 0, streak_days = 0, last_active_date = NULL, current_realm_id = 1, updated_at = ?
       WHERE id = ?`,
    ).run(new Date().toISOString(), DEFAULT_PROFILE_ID);
    db.exec("COMMIT;");
  } catch (err) {
    db.exec("ROLLBACK;");
    throw err;
  }
}
