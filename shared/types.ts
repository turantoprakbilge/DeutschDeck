export type SubtestId =
  | "lesen_t1"
  | "lesen_t2"
  | "lesen_t3"
  | "sprachbausteine_t1"
  | "sprachbausteine_t2"
  | "hoeren_t1"
  | "hoeren_t2"
  | "hoeren_t3"
  | "schreiben"
  | "sprechen";

export type ObjectiveSubtestId = Exclude<SubtestId, "schreiben" | "sprechen">;

export type GermanNeuralVoice =
  | "de-DE-FlorianMultilingualNeural"
  | "de-DE-SeraphinaMultilingualNeural"
  | "de-DE-ConradNeural"
  | "de-DE-KatjaNeural"
  | "de-DE-KillianNeural"
  | "de-DE-AmalaNeural"
  | "de-DE-ChristophNeural"
  | "de-DE-TanjaNeural"
  | "de-AT-JonasNeural"
  | "de-AT-IngridNeural"
  | "de-CH-JanNeural"
  | "de-CH-LeniNeural";

export type GrammarTag =
  | "wechselpraepositionen"
  | "nebensaetze"
  | "relativsaetze"
  | "konjunktiv_ii"
  | "passiv"
  | "adjektivdeklination"
  | "verben_mit_praepositionen"
  | "konnektoren"
  | "tempus_perfekt_praeteritum"
  | "infinitiv_mit_zu"
  | "n_deklination"
  | "indirekte_fragen"
  | "wortschatz_alltag"
  | "wortschatz_beruf"
  | "leseverstehen_global"
  | "leseverstehen_detail"
  | "leseverstehen_selektiv"
  | "hoerverstehen_global"
  | "hoerverstehen_detail"
  | "hoerverstehen_selektiv";

export type ThemeId = "parchment" | "moria";

export type TtsProvider =
  | "gemini"
  | "mistral"
  | "qwen"
  | "fish"
  | "custom"
  | "edge"
  | "elevenlabs"
  | "openai";

export type GeminiTtsModel = "gemini-3.8-flash-tts" | "gemini-3.8-flash-lite-tts";

export type MistralTtsModel = "voxtral-mini-tts-3-1";

export type MistralTtsRegion = "eu" | "global";

export type QwenTtsModel = "qwen-audio-3.1-tts-plus";

export type QwenTtsRegion = "intl" | "cn";

export type FishTtsModel = "s3-pro-free" | "s3-pro" | "drama-3";

export type ElevenLabsTtsModel = "eleven_v4" | "eleven_v4_turbo" | "eleven_multilingual_v2";

export type EdgeVoiceTier = "natural_distinct" | "multilingual_hd" | "dach_regional";

export type AvatarEngine = "gsplat" | "simli" | "anam" | "liveavatar" | "portrait" | "talkinghead3d";

export type AvatarPersonaId = "anna" | "lukas" | "sara" | "mateo";

export type SpeakingVoiceMode = "gemini-live" | "turn-based";

export interface AvatarPersonaMeta {
  id: AvatarPersonaId;
  name: string;
  roleDe: string;
  roleEn: string;
  roleTr: string;
  gender: "female" | "male";
  descriptionDe: string;
  descriptionEn: string;
  descriptionTr: string;
  portraitFile: string;
  gsplatUrl: string;
  simliFaceId: string;
  anamAvatarId: string;
  liveavatarAvatarId: string;
  geminiVoice: string;
  edgeVoice: GermanNeuralVoice;
  glbUrl: string;
  glbBody: "F" | "M";
  defaultForRole: "examiner" | "partner";
}

export type RealmId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type DachRegion = "DE" | "AT" | "CH" | "D-A-CH";

export interface RealmInfo {
  id: RealmId;
  nameDe: string;
  nameEn: string;
  subtitle: string;
  subtests: SubtestId[];
  grammarFocus: GrammarTag[];
  mapX: number;
  mapY: number;
  description: string;
}

export interface SubtestMeta {
  id: SubtestId;
  labelDe: string;
  labelEn: string;
  shortLabelDe: string;
  shortLabelEn: string;
  section: "lesen" | "sprachbausteine" | "hoeren" | "schreiben" | "sprechen";
  itemCount: number;
  weightPerItem: number;
  maxPoints: number;
  playLimitExam?: 1 | 2;
  descriptionDe: string;
  descriptionEn: string;
}

export interface GrammarTagLabel {
  de: string;
  en: string;
  category: "grammar" | "vocabulary" | "reading" | "listening";
}

export interface GermanVoiceMeta {
  id: GermanNeuralVoice;
  label: string;
  region: "DE" | "AT" | "CH";
  gender: "male" | "female";
  roleHint: string;
}

export interface AudioSegment {
  speaker: string;
  voice: GermanNeuralVoice;
  rate?: string;
  text: string;
  pauseAfterMs?: number;
}

export interface AudioClip {
  id: string;
  title: string;
  contextLabel: string;
  playLimitExam: 1 | 2;
  prepSeconds: number;
  region: DachRegion;
  segments: AudioSegment[];
  segmentCount?: number;
}

export interface TextOption {
  key: string;
  text: string;
}

export interface Passage {
  id: string;
  title?: string;
  body: string;
  label?: string;
}

export interface BaseQuestion {
  id: string;
  number: number; // e.g., 1..60 in mock exam
  subtest: ObjectiveSubtestId;
  examId?: string;
  realmId: RealmId;
  prompt: string;
  options: TextOption[]; // Lesen T1: a-j; Lesen T2: a-c; Lesen T3: a-l + x; SB T1: a-c; SB T2: a-o; Hoeren: richtig/falsch
  answer: string; // lowercase key ("a".."o", "x", "richtig", "falsch")
  grammarTags: GrammarTag[];
  topicTags: string[];
  explanationDe: string;
  explanationEn: string;
  evidenceQuote: string; // verbatim quote present in passage/ad/transcript
  passageId?: string;
  audioClipId?: string;
}

export interface LesenT1Block {
  subtest: "lesen_t1";
  id: string;
  title: string;
  instructionsDe: string;
  headings: TextOption[];
  texts: Passage[];
  items: BaseQuestion[];
}

export interface LesenT2Block {
  subtest: "lesen_t2";
  id: string;
  title: string;
  instructionsDe: string;
  article: Passage;
  items: BaseQuestion[];
}

export interface LesenT3Block {
  subtest: "lesen_t3";
  id: string;
  title: string;
  instructionsDe: string;
  ads: Passage[];
  items: BaseQuestion[];
}

export interface SprachbausteineT1Block {
  subtest: "sprachbausteine_t1";
  id: string;
  title: string;
  instructionsDe: string;
  letter: Passage;
  items: BaseQuestion[];
}

export interface SprachbausteineT2Block {
  subtest: "sprachbausteine_t2";
  id: string;
  title: string;
  instructionsDe: string;
  letter: Passage;
  wordBank: TextOption[];
  items: BaseQuestion[];
}

export interface HoerenT1Block {
  subtest: "hoeren_t1";
  id: string;
  title: string;
  instructionsDe: string;
  playLimitExam: 1;
  clips: AudioClip[];
  items: BaseQuestion[];
}

export interface HoerenT2Block {
  subtest: "hoeren_t2";
  id: string;
  title: string;
  instructionsDe: string;
  playLimitExam: 2;
  clip: AudioClip;
  items: BaseQuestion[];
}

export interface HoerenT3Block {
  subtest: "hoeren_t3";
  id: string;
  title: string;
  instructionsDe: string;
  playLimitExam: 2;
  clips: AudioClip[];
  items: BaseQuestion[];
}

export type SectionBlock =
  | LesenT1Block
  | LesenT2Block
  | LesenT3Block
  | SprachbausteineT1Block
  | SprachbausteineT2Block
  | HoerenT1Block
  | HoerenT2Block
  | HoerenT3Block;

export type WritingRegister = "informell" | "halbformell" | "formell";

export interface WritingPrompt {
  id: string;
  examId?: string;
  realmId: RealmId;
  title: string;
  register: WritingRegister;
  contextDe: string;
  stimulusTextDe: string;
  instructionsDe: string;
  leitpunkte: [string, string, string, string];
  minWords: number;
  maxWords: number;
  redemittel: string[];
  musterloesungDe: string;
}

export interface SpeakingCandidateCard {
  titleDe: string;
  authorRole: string;
  statementDe: string;
  guidingPoints: string[];
}

export interface SpeakingScenario {
  id: string;
  examId?: string;
  realmId: RealmId;
  title: string;
  part1Topics: string[];
  part2: {
    topicDe: string;
    candidateACard: SpeakingCandidateCard;
    candidateBCard: SpeakingCandidateCard;
  };
  part3: {
    taskDe: string;
    situationDe: string;
    checklistDe: string[];
  };
  redemittel: {
    part1: string[];
    part2: string[];
    part3: string[];
  };
}

export interface MockExam {
  id: string;
  order: number;
  titleDe: string;
  realmName: string;
  subtitleEn: string;
  lesenT1: LesenT1Block;
  lesenT2: LesenT2Block;
  lesenT3: LesenT3Block;
  sprachbausteineT1: SprachbausteineT1Block;
  sprachbausteineT2: SprachbausteineT2Block;
  hoerenT1: HoerenT1Block;
  hoerenT2: HoerenT2Block;
  hoerenT3: HoerenT3Block;
  schreiben: WritingPrompt;
  sprechen: SpeakingScenario;
}

export interface DrillSet {
  id: string;
  title: string;
  subtest: ObjectiveSubtestId;
  realmId: RealmId;
  block: SectionBlock;
}

export type WritingGradeLetter = "A" | "B" | "C" | "D";

export interface WritingGrades {
  aufgabenbewaeltigung: WritingGradeLetter;
  kommunikativeGestaltung: WritingGradeLetter;
  formaleRichtigkeit: WritingGradeLetter;
}

export interface WritingScoreResult {
  rawTotal: number;
  totalScore: number;
  maxScore: 45;
  zeroByRule: boolean;
  passed: boolean;
}

export interface WritingEvaluation {
  aufgabenbewaeltigung: WritingGradeLetter;
  kommunikativeGestaltung: WritingGradeLetter;
  formaleRichtigkeit: WritingGradeLetter;
  totalScore: number;
  maxScore: 45;
  zeroByRule: boolean;
  leitpunkteCheck: Array<{
    point: string;
    status: "covered" | "partial" | "missing";
    noteDe: string;
  }>;
  errorSpans: Array<{
    original: string;
    corrected: string;
    grammarTag: GrammarTag;
    explanationDe: string;
    explanationEn: string;
  }>;
  strengthsDe: string[];
  improvementsDe: string[];
  modelRewriteDe: string;
  summaryEn: string;
}

export interface SpeakingPartMatrixRow {
  part: 1 | 2 | 3;
  candidateTurns: number;
  candidateWords: number;
  ausdrucksfaehigkeit: WritingGradeLetter;
  aufgabenbewaeltigung: WritingGradeLetter;
  formaleRichtigkeit: WritingGradeLetter;
  ausspracheHinweis: WritingGradeLetter;
  score: number;
  maxScore: number;
}

export interface SpeakingEvaluation {
  part1Score: number;
  part1Max: 15;
  part2Score: number;
  part2Max: 30;
  part3Score: number;
  part3Max: 30;
  totalScore: number;
  maxScore: 75;
  passed: boolean;
  criteria: {
    ausdrucksfaehigkeit: { score: number; feedbackDe: string };
    aufgabenbewaeltigung: { score: number; feedbackDe: string };
    formaleRichtigkeit: { score: number; feedbackDe: string };
    ausspracheHinweis: { score: number; feedbackDe: string };
  };
  partMatrix?: SpeakingPartMatrixRow[];
  corrections: Array<{
    original: string;
    improved: string;
    explanationEn: string;
  }>;
  suggestedPhrasesDe: string[];
  summaryEn: string;
}

export type MistakeStatus = "active" | "improving" | "mastered";

export type MistakeSource = "bank" | "writing" | "generated";

export interface MistakeEntry {
  questionId: string;
  subtest: SubtestId;
  grammarTags: GrammarTag[];
  topicTags: string[];
  wrongCount: number;
  consecutiveCorrect: number;
  easeFactor: number;
  intervalDays: number;
  nextReviewDate: string;
  lastUserAnswer: string;
  correctAnswer: string;
  status: MistakeStatus;
  source: MistakeSource;
  customNote: string;
  updatedAt: string;
}

export type Praedikat =
  | "sehr gut"
  | "gut"
  | "befriedigend"
  | "ausreichend"
  | "nicht bestanden";

export interface TelcExamResult {
  lesen: number;
  sprachbausteine: number;
  hoeren: number;
  schreiben: number;
  sprechen: number | null;
  writtenTotal: number;
  writtenMax: 225;
  writtenPassed: boolean;
  oralTotal: number | null;
  oralMax: 75;
  oralPassed: boolean | null;
  grandTotal: number;
  grandMax: 300;
  passed: boolean;
  writtenOnlyPassed: boolean;
  praedikat: Praedikat;
  percentage: number;
}

export interface ObjectiveWrongItem {
  questionId: string;
  number: number;
  userAnswer: string;
  correctAnswer: string;
}

export interface ObjectiveSubtestScoreResult {
  subtest: ObjectiveSubtestId;
  score: number;
  maxScore: number;
  correctCount: number;
  totalCount: number;
  wrongItems: ObjectiveWrongItem[];
}

export interface UserProfile {
  id: string;
  displayName: string;
  examDate: string | null;
  dailyGoalMinutes: number;
  theme: ThemeId;
  ttsProvider: TtsProvider;
  preferredRegion: DachRegion;
  defaultVoice: GermanNeuralVoice;
  audioPlaybackRate: number;
  xp: number;
  streakDays: number;
  lastActiveDate: string | null;
  currentRealmId: RealmId;
  unlockedRealmIds: RealmId[];
  createdAt: string;
  updatedAt: string;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  minutesPracticed: number;
  questionsAnswered: number;
  questionsCorrect: number;
  xpEarned: number;
  subtestsPracticed: SubtestId[];
  writingSubmissions: number;
  speakingSessions: number;
  mockExamsCompleted: number;
}

export type ExamSessionMode =
  | "full_mock"
  | "written_mock"
  | "subtest_practice"
  | "drill"
  | "generated";

export interface ExamSession {
  id: string;
  mode: ExamSessionMode;
  examId?: string;
  drillSetId?: string;
  generatedSetId?: string;
  subtests: SubtestId[];
  answers: Record<string, string>;
  writingText?: string;
  writingEvaluation?: WritingEvaluation;
  speakingSessionId?: string;
  startedAt: string;
  updatedAt: string;
  completedAt: string | null;
  remainingSeconds: number;
  elapsedSeconds: number;
  audioPlayCounts: Record<string, number>;
  flaggedQuestionIds: string[];
  status: "in_progress" | "completed" | "abandoned";
  objectiveScores?: Partial<Record<ObjectiveSubtestId, ObjectiveSubtestScoreResult>>;
  telcResult?: TelcExamResult;
}

export type DailyQuestKind =
  | "drill"
  | "review"
  | "writing"
  | "speaking"
  | "listening"
  | "generated";

export interface DailyQuestBlueprint {
  id: string;
  titleDe: string;
  titleEn: string;
  subtest: SubtestId;
  realmId: RealmId;
  grammarFocus: GrammarTag[];
  itemCount: number;
  estimatedMinutes: number;
  xpReward: number;
  kind: DailyQuestKind;
}

export interface DailyQuestItem extends DailyQuestBlueprint {
  date: string;
  completed: boolean;
  completedAt: string | null;
  progressCurrent: number;
  progressTarget: number;
  scorePercentage?: number;
  sessionId?: string;
}

export interface GeneratedSet {
  id: string;
  titleDe: string;
  titleEn: string;
  subtest: ObjectiveSubtestId;
  realmId: RealmId;
  grammarFocus: GrammarTag[];
  topicFocus?: string;
  difficulty: "b1_foundation" | "b1_exam" | "b1_stretch";
  source: "agy" | "curated";
  block: SectionBlock;
  createdAt: string;
  usedAt?: string | null;
}

export interface SpeakingTurn {
  id: string;
  part: 1 | 2 | 3;
  speaker: "examiner" | "partner" | "candidate";
  text: string;
  voice?: GermanNeuralVoice;
  audioClipId?: string;
  timestamp: string;
  hintDe?: string;
}

export interface SpeakingSession {
  id: string;
  scenarioId: string;
  examId?: string;
  realmId: RealmId;
  mode: "full" | "part1" | "part2" | "part3";
  selectedCard: "A" | "B";
  currentPart: 1 | 2 | 3;
  turns: SpeakingTurn[];
  status: "prep" | "in_progress" | "completed";
  startedAt: string;
  completedAt: string | null;
  durationSeconds: number;
  evaluation?: SpeakingEvaluation;
}

export interface WritingSubmission {
  id: string;
  promptId: string;
  examId?: string;
  realmId: RealmId;
  register: WritingRegister;
  text: string;
  wordCount: number;
  submittedAt: string;
  durationSeconds: number;
  evaluation?: WritingEvaluation;
}

export interface MistakeExplanation {
  questionId: string;
  grammarTags: GrammarTag[];
  summaryDe: string;
  summaryEn: string;
  ruleDe: string;
  ruleEn: string;
  whyWrongDe: string;
  whyWrongEn: string;
  evidenceQuote: string;
  memoryTipDe: string;
  exampleSentences: Array<{
    de: string;
    en: string;
  }>;
  generatedBy: "bank" | "agy";
  createdAt: string;
}

export interface AudioMeta {
  clipId: string;
  provider: TtsProvider;
  format: "mp3" | "wav" | "ogg";
  durationSeconds: number;
  byteSize: number;
  cacheKey: string;
  url: string;
  voiceIds: GermanNeuralVoice[];
  region: DachRegion;
  createdAt: string;
}

export type SubtestReadinessStatus =
  | "untested"
  | "calibrating"
  | "weak"
  | "borderline"
  | "exam_ready";

export type PacingStatus = "no_data" | "slow" | "on_pace" | "rushing";

export type CalibrationState =
  | "diagnostic_needed"
  | "calibrating"
  | "moderate"
  | "high";

export type ExamPacingStatus = "on_track" | "behind" | "ahead" | "no_exam_date";

export interface SubtestReadiness {
  subtest: SubtestId;
  maxPoints: number;
  bankTotal: number;
  attempted: number;
  correct: number;
  uniqueAttempted: number;
  uniqueMastered: number;
  rawAccuracy: number | null;
  nEff: number;
  kEff: number;
  estimatedPct: number;
  marginPct: number;
  estimatedPoints: number;
  posteriorVarPoints: number;
  confidence: number;
  verifiedMasteryPct: number;
  status: SubtestReadinessStatus;
  medianTimeSec: number | null;
  targetTimeSec: number | null;
  pacingStatus: PacingStatus;
}

export interface ReadinessRecommendation {
  id: string;
  priority: number;
  title: string;
  reason: string;
  impactLabel: string;
  view: "daily" | "exams" | "studio" | "cheatsheet" | "mistakes";
  studioTab?: "lesen" | "sprachbausteine" | "hoeren" | "schreiben" | "sprechen";
}

export interface RetentionStats {
  retentionPct: number | null;
  healingRatePct: number | null;
  totalMistakes: number;
  activeMistakes: number;
  improvingMistakes: number;
  masteredMistakes: number;
  dueReviewCount: number;
  trackedItemCount: number;
}

export interface StudyEffortStats {
  todayMinutes: number;
  dailyGoalMinutes: number;
  last7DaysMinutes: number;
  activeDaysLast7: number;
  last7DaysItems: number;
  last28DaysMinutes: number;
  activeDaysLast28: number;
  recommendedDailyMinutes: number | null;
  pacingStatus: ExamPacingStatus;
}

export interface ReadinessReport {
  subtests: Record<SubtestId, SubtestReadiness>;
  calibrationPct: number;
  calibrationState: CalibrationState;
  testedSubtestCount: number;
  totalSubtestCount: number;
  writtenProjected: number;
  writtenTestedPointsMax: number;
  writtenUntestedMax: number;
  writtenPassProb: number | null;
  projectedMarginWritten: number;
  oralProjected: number | null;
  oralPassProb: number | null;
  projectedMarginOral: number | null;
  overallProjected: number | null;
  projectedMarginTotal: number | null;
  overallPassProb: number | null;
  predictedPraedikat: Praedikat | null;
  blueprintCoveragePct: number;
  objectiveMasteredTotal: number;
  objectivePracticalTarget: number;
  gradedWritingCount: number;
  gradedSpeakingCount: number;
  completedMockExams: number;
  totalMockExams: number;
  retention: RetentionStats;
  studyEffort: StudyEffortStats;
  recommendations: ReadinessRecommendation[];
  computedAt: string;
}

export interface SubtestMasteryStat {
  attempted: number;
  correct: number;
  percentage: number;
  averageScore: number;
  uniqueAttempted?: number;
  uniqueMastered?: number;
  bankTotal?: number;
  rawAccuracy?: number | null;
  estimatedPct?: number;
  marginPct?: number;
  estimatedPoints?: number;
  maxPoints?: number;
  confidence?: number;
  verifiedMasteryPct?: number;
  status?: SubtestReadinessStatus;
  medianTimeSec?: number | null;
  targetTimeSec?: number | null;
  pacingStatus?: PacingStatus;
}

export interface WeakGrammarStat {
  tag: GrammarTag;
  wrongCount: number;
  activeMistakes: number;
}

export interface DashboardSummary {
  profile: UserProfile;
  today: DailyActivity;
  daysUntilExam: number | null;
  totalXp: number;
  streakDays: number;
  activeMistakeCount: number;
  dueReviewCount: number;
  completedMockExams: number;
  masteryBySubtest: Record<SubtestId, SubtestMasteryStat>;
  weakestGrammarTags: WeakGrammarStat[];
  recentActivity: DailyActivity[];
  dailyQuests: DailyQuestItem[];
  latestResult: TelcExamResult | null;
  readiness?: ReadinessReport;
  topicCoverage?: import("./topicPlanner.ts").TopicCoverageReport;
}

export interface ChatAttachment {
  id: string;
  name: string;
  filename: string;
  mimeType: string;
  size: number;
  isImage: boolean;
  url: string;
}

export interface MentorToolCallItem {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface MentorReply {
  answerDe: string;
  answerEn: string;
  quickExamples: Array<{ de: string; en: string }>;
  tipDe: string;
  markdown?: string;
  images?: Array<{ url: string; alt: string; filename?: string }>;
  sources?: Array<{ title: string; url: string }>;
  webEnabled?: boolean;
  conversationId: string;
  model: string;
  durationMs: number;
  firstTokenMs?: number | null;
  toolCalls?: MentorToolCallItem[];
  transport?: "gemini_native" | "app_action_fence";
  /** Exact verbatim Gemini candidate.content & contents array (preserves thoughtSignature & thought parts). */
  geminiContents?: Array<Record<string, unknown>>;
  pendingModelContent?: Record<string, unknown>;
}

export interface AgyHealthStatus {
  available: boolean;
  provider: string;
  model?: string;
  selectedModel?: string;
  latencyMs?: number;
  ttsAvailable: boolean;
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
  error?: string;
  checkedAt: string;
}

export interface WordLookupResult {
  word: string;
  lemma: string;
  translationEn: string;
  partOfSpeech: string;
  article?: "der" | "die" | "das" | "";
  plural?: string;
  verbForms?: string;
  grammarNote?: string;
  contextMeaning?: string;
  exampleDe?: string;
  exampleEn?: string;
  cefrLevel?: string;
  synonymsDe?: string[];
  source: "ai" | "wiktionary" | "cache";
}
