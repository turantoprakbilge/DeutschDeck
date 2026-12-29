import {
  OBJECTIVE_SUBTESTS,
  SECTION_MAX_POINTS,
  SUBTEST_META,
  TELC_PASS_THRESHOLDS,
} from "./constants.ts";
import { computePraedikat } from "./telcScoring.ts";
import type {
  CalibrationState,
  DailyActivity,
  ExamPacingStatus,
  ExamSession,
  GrammarTag,
  MistakeEntry,
  ObjectiveSubtestId,
  PacingStatus,
  Praedikat,
  ReadinessRecommendation,
  ReadinessReport,
  SpeakingSession,
  SubtestId,
  SubtestMasteryStat,
  SubtestReadiness,
  SubtestReadinessStatus,
  WritingSubmission,
} from "./types.ts";

export interface ReadinessAttemptInput {
  questionId: string;
  subtest: SubtestId;
  mode: string;
  isCorrect: boolean;
  timeSpentMs: number;
  grammarTags: GrammarTag[];
  createdAt: string;
}

export interface ReadinessInput {
  attempts: ReadinessAttemptInput[];
  mistakes: MistakeEntry[];
  examSessions: ExamSession[];
  writingSubmissions: WritingSubmission[];
  speakingSessions: SpeakingSession[];
  recentActivity: DailyActivity[];
  bankTotalsBySubtest: Record<SubtestId, number>;
  totalMockExams: number;
  examDate: string | null;
  dailyGoalMinutes: number;
  today: string;
}

const ALL_SUBTESTS: readonly SubtestId[] = [
  ...OBJECTIVE_SUBTESTS,
  "schreiben",
  "sprechen",
];

const WRITTEN_SUBTESTS: readonly SubtestId[] = [
  ...OBJECTIVE_SUBTESTS,
  "schreiben",
];

const TARGET_PACING_SECONDS: Partial<Record<SubtestId, number>> = {
  lesen_t1: 150,
  lesen_t2: 240,
  lesen_t3: 120,
  sprachbausteine_t1: 90,
  sprachbausteine_t2: 108,
};

const OBJECTIVE_PRIOR_MEAN = 0.45;
const OBJECTIVE_PRIOR_STRENGTH = 3.0;
const PRODUCTIVE_PRIOR_MEAN = 0.45;
const PRODUCTIVE_PRIOR_STRENGTH = 2.5;
const PRODUCTIVE_TASK_WEIGHT = 3.5;
const PRODUCTIVE_CAL_TARGET = 10.5;
const HALF_LIFE_DAYS = 28;
const Z_80 = 1.2816;

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function diffDaysIsoLocal(fromIso: string, toIso: string): number {
  const fromDate = fromIso.slice(0, 10);
  const toDate = toIso.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromDate) || !/^\d{4}-\d{2}-\d{2}$/.test(toDate)) {
    return 0;
  }
  const [y1, m1, d1] = fromDate.split("-").map(Number);
  const [y2, m2, d2] = toDate.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1, 12, 0, 0);
  const t2 = Date.UTC(y2, m2 - 1, d2, 12, 0, 0);
  return Math.round((t2 - t1) / 86_400_000);
}

function shiftDaysIso(isoDate: string, deltaDays: number): string {
  const [y, m, d] = isoDate.slice(0, 10).split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays, 12, 0, 0));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(
    dt.getUTCDate(),
  ).padStart(2, "0")}`;
}

function modeRealismWeight(mode: string): number {
  const m = mode.toLowerCase();
  if (m === "full_mock" || m === "written_mock") return 1.25;
  if (m === "subtest_practice") return 1.15;
  if (m === "review") return 0.8;
  return 1.0;
}

function isTimedExamMode(mode: string): boolean {
  const m = mode.toLowerCase();
  return m === "full_mock" || m === "written_mock" || m === "subtest_practice";
}

function recencyWeight(daysSince: number): number {
  const clamped = Math.max(0, daysSince);
  return Math.max(0.25, Math.pow(2, -clamped / HALF_LIFE_DAYS));
}

/** Abramowitz & Stegun 7.1.26 error function approximation (max error < 1.5e-7). */
function erf(x: number): number {
  const sign = x >= 0 ? 1 : -1;
  const absX = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * absX);
  const y =
    1 -
    (((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t) *
      Math.exp(-absX * absX);
  return sign * y;
}

function normalCdf(z: number): number {
  return 0.5 * (1 + erf(z / Math.SQRT2));
}

function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 1) return sorted[mid];
  return (sorted[mid - 1] + sorted[mid]) / 2;
}

function computeObjectiveSubtest(
  subtest: ObjectiveSubtestId,
  attempts: ReadinessAttemptInput[],
  mistakeMap: Map<string, MistakeEntry>,
  bankTotal: number,
  today: string,
): { stat: SubtestReadiness; nonMistakeLastDays: number[] } {
  const meta = SUBTEST_META[subtest];
  const maxPoints = meta.maxPoints;
  const targetTimeSec = TARGET_PACING_SECONDS[subtest] ?? null;
  const nCal = Math.max(8, meta.itemCount);

  if (attempts.length === 0) {
    return {
      stat: {
        subtest,
        maxPoints,
        bankTotal,
        attempted: 0,
        correct: 0,
        uniqueAttempted: 0,
        uniqueMastered: 0,
        rawAccuracy: null,
        nEff: 0,
        kEff: 0,
        estimatedPct: 0,
        marginPct: 50,
        estimatedPoints: 0,
        posteriorVarPoints: Math.pow(0.25 * maxPoints, 2),
        confidence: 0,
        verifiedMasteryPct: 0,
        status: "untested",
        medianTimeSec: null,
        targetTimeSec,
        pacingStatus: "no_data",
      },
      nonMistakeLastDays: [],
    };
  }

  const byQuestion = new Map<string, ReadinessAttemptInput[]>();
  let totalCorrect = 0;
  let hasTimedExamAttempt = false;
  const validTimedSec: number[] = [];

  for (const att of attempts) {
    if (att.isCorrect) totalCorrect += 1;
    if (isTimedExamMode(att.mode)) hasTimedExamAttempt = true;
    if (targetTimeSec !== null && att.timeSpentMs >= 1500 && att.timeSpentMs <= 600_000) {
      validTimedSec.push(att.timeSpentMs / 1000);
    }
    const list = byQuestion.get(att.questionId);
    if (list) list.push(att);
    else byQuestion.set(att.questionId, [att]);
  }

  const rawAccuracy = Math.round((totalCorrect / attempts.length) * 100);
  let nEff = 0;
  let kEff = 0;
  let uniqueMastered = 0;
  const nonMistakeLastDays: number[] = [];

  for (const [questionId, list] of byQuestion.entries()) {
    list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));

    // Recency EMA across attempts for the same unique item (prevents spamming 1 easy item)
    let yQ = list[0].isCorrect ? 1 : 0;
    let maxModeW = modeRealismWeight(list[0].mode);
    for (let i = 1; i < list.length; i += 1) {
      const val = list[i].isCorrect ? 1 : 0;
      yQ = 0.65 * val + 0.35 * yQ;
      const w = modeRealismWeight(list[i].mode);
      if (w > maxModeW) maxModeW = w;
    }

    const mistake = mistakeMap.get(questionId);
    if (mistake) {
      if (mistake.status === "active") yQ = Math.min(yQ, 0.35);
      else if (mistake.status === "improving") yQ = Math.min(yQ, 0.7);
    }

    const latest = list[list.length - 1];
    const daysSince = Math.max(0, diffDaysIsoLocal(latest.createdAt, today));
    const wRec = recencyWeight(daysSince);
    const eQ = Math.min(1.25, wRec * maxModeW);

    nEff += eQ;
    kEff += eQ * yQ;

    const isStillWeak = mistake && (mistake.status === "active" || mistake.status === "improving");
    if (latest.isCorrect && !isStillWeak) {
      uniqueMastered += 1;
    }
    if (!mistake) {
      nonMistakeLastDays.push(daysSince);
    }
  }

  const alpha0 = OBJECTIVE_PRIOR_MEAN * OBJECTIVE_PRIOR_STRENGTH;
  const beta0 = (1 - OBJECTIVE_PRIOR_MEAN) * OBJECTIVE_PRIOR_STRENGTH;
  const alpha = alpha0 + kEff;
  const beta = beta0 + Math.max(0, nEff - kEff);
  const sumAB = alpha + beta;
  const hatP = alpha / sumAB;
  const varP = (alpha * beta) / (sumAB * sumAB * (sumAB + 1));

  const marginPct = Math.round(Z_80 * Math.sqrt(varP) * 100);
  const rawConf = 1 - Math.exp(-1.6 * (nEff / nCal));
  const confidence = round2(hasTimedExamAttempt ? rawConf : Math.min(0.85, rawConf));
  const estimatedPct = Math.round(hatP * 100);
  const estimatedPoints = round1(hatP * maxPoints);
  const verifiedMasteryPct = Math.round(hatP * 100 * Math.min(1, nEff / nCal));
  const uniqueAttempted = byQuestion.size;

  let status: SubtestReadinessStatus;
  if (uniqueAttempted < Math.ceil(nCal / 2)) {
    status = "calibrating";
  } else if (estimatedPct < 55) {
    status = "weak";
  } else if (estimatedPct < 68) {
    status = "borderline";
  } else {
    status = "exam_ready";
  }

  let medianTimeSec: number | null = null;
  let pacingStatus: PacingStatus = "no_data";
  if (targetTimeSec !== null && validTimedSec.length >= 3) {
    const med = median(validTimedSec);
    if (med !== null) {
      medianTimeSec = round1(med);
      const ratio = med / targetTimeSec;
      if (ratio > 1.3) pacingStatus = "slow";
      else if (ratio < 0.35 && rawAccuracy < 70) pacingStatus = "rushing";
      else pacingStatus = "on_pace";
    }
  }

  return {
    stat: {
      subtest,
      maxPoints,
      bankTotal,
      attempted: attempts.length,
      correct: totalCorrect,
      uniqueAttempted,
      uniqueMastered,
      rawAccuracy,
      nEff: round2(nEff),
      kEff: round2(kEff),
      estimatedPct,
      marginPct,
      estimatedPoints,
      posteriorVarPoints: varP * maxPoints * maxPoints,
      confidence,
      verifiedMasteryPct,
      status,
      medianTimeSec,
      targetTimeSec,
      pacingStatus,
    },
    nonMistakeLastDays,
  };
}

interface GradedTask {
  score: number;
  maxScore: number;
  passed: boolean;
  timestamp: string;
}

function computeProductiveSubtest(
  subtest: "schreiben" | "sprechen",
  totalAttempted: number,
  gradedTasks: GradedTask[],
  bankTotal: number,
  today: string,
): SubtestReadiness {
  const maxPoints = SUBTEST_META[subtest].maxPoints;
  const passCount = gradedTasks.filter((t) => t.passed).length;

  if (gradedTasks.length === 0) {
    return {
      subtest,
      maxPoints,
      bankTotal,
      attempted: totalAttempted,
      correct: 0,
      uniqueAttempted: 0,
      uniqueMastered: 0,
      rawAccuracy: null,
      nEff: 0,
      kEff: 0,
      estimatedPct: 0,
      marginPct: 50,
      estimatedPoints: 0,
      posteriorVarPoints: Math.pow(0.25 * maxPoints, 2),
      confidence: 0,
      verifiedMasteryPct: 0,
      status: "untested",
      medianTimeSec: null,
      targetTimeSec: null,
      pacingStatus: "no_data",
    };
  }

  let nEff = 0;
  let kEff = 0;
  let ratioSum = 0;

  for (const task of gradedTasks) {
    const r = clamp(task.score / Math.max(1, task.maxScore), 0, 1);
    const daysSince = Math.max(0, diffDaysIsoLocal(task.timestamp, today));
    const wRec = recencyWeight(daysSince);
    const eTask = PRODUCTIVE_TASK_WEIGHT * wRec;
    nEff += eTask;
    kEff += eTask * r;
    ratioSum += r;
  }

  const alpha0 = PRODUCTIVE_PRIOR_MEAN * PRODUCTIVE_PRIOR_STRENGTH;
  const beta0 = (1 - PRODUCTIVE_PRIOR_MEAN) * PRODUCTIVE_PRIOR_STRENGTH;
  const alpha = alpha0 + kEff;
  const beta = beta0 + Math.max(0, nEff - kEff);
  const sumAB = alpha + beta;
  const hatP = alpha / sumAB;
  const varP = (alpha * beta) / (sumAB * sumAB * (sumAB + 1));

  const marginPct = Math.round(Z_80 * Math.sqrt(varP) * 100);
  const confidence = round2(1 - Math.exp(-1.6 * (nEff / PRODUCTIVE_CAL_TARGET)));
  const estimatedPct = Math.round(hatP * 100);
  const estimatedPoints = round1(hatP * maxPoints);
  const verifiedMasteryPct = Math.round(hatP * 100 * Math.min(1, nEff / PRODUCTIVE_CAL_TARGET));
  const rawAccuracy = Math.round((ratioSum / gradedTasks.length) * 100);

  let status: SubtestReadinessStatus;
  if (gradedTasks.length < 2) {
    status = "calibrating";
  } else if (estimatedPct < 55) {
    status = "weak";
  } else if (estimatedPct < 68) {
    status = "borderline";
  } else {
    status = "exam_ready";
  }

  return {
    subtest,
    maxPoints,
    bankTotal,
    attempted: Math.max(totalAttempted, gradedTasks.length),
    correct: passCount,
    uniqueAttempted: gradedTasks.length,
    uniqueMastered: passCount,
    rawAccuracy,
    nEff: round2(nEff),
    kEff: round2(kEff),
    estimatedPct,
    marginPct,
    estimatedPoints,
    posteriorVarPoints: varP * maxPoints * maxPoints,
    confidence,
    verifiedMasteryPct,
    status,
    medianTimeSec: null,
    targetTimeSec: null,
    pacingStatus: "no_data",
  };
}

function collectGradedWritingTasks(
  writingSubmissions: WritingSubmission[],
  examSessions: ExamSession[],
): GradedTask[] {
  const tasks: GradedTask[] = [];
  const subTimestamps: Array<{ ts: number; score: number }> = [];

  for (const sub of writingSubmissions) {
    if (!sub.evaluation) continue;
    const ts = Date.parse(sub.submittedAt) || 0;
    subTimestamps.push({ ts, score: sub.evaluation.totalScore });
    tasks.push({
      score: sub.evaluation.totalScore,
      maxScore: sub.evaluation.maxScore || SECTION_MAX_POINTS.schreiben,
      passed: sub.evaluation.totalScore >= TELC_PASS_THRESHOLDS.writing,
      timestamp: sub.submittedAt,
    });
  }

  // Include graded mock-exam letters that weren't separately logged in writing_submissions
  for (const sess of examSessions) {
    if (sess.status !== "completed" || !sess.writingEvaluation) continue;
    const completedAt = sess.completedAt ?? sess.updatedAt;
    const ts = Date.parse(completedAt) || 0;
    const score = sess.writingEvaluation.totalScore;
    const alreadyLogged = subTimestamps.some(
      (s) => Math.abs(s.ts - ts) < 60_000 && s.score === score,
    );
    if (alreadyLogged) continue;
    tasks.push({
      score,
      maxScore: sess.writingEvaluation.maxScore || SECTION_MAX_POINTS.schreiben,
      passed: score >= TELC_PASS_THRESHOLDS.writing,
      timestamp: completedAt,
    });
  }

  return tasks;
}

function skillGroupInfo(
  keys: readonly SubtestId[],
  subtests: Record<SubtestId, SubtestReadiness>,
): {
  label: string;
  studioTab: "lesen" | "sprachbausteine" | "hoeren" | "schreiben" | "sprechen";
  maxPoints: number;
  testedMaxPoints: number;
  estimatedPct: number;
  estimatedPoints: number;
} {
  const first = keys[0];
  const studioTab =
    first.startsWith("lesen")
      ? "lesen"
      : first.startsWith("sprachbausteine")
        ? "sprachbausteine"
        : first.startsWith("hoeren")
          ? "hoeren"
          : first === "schreiben"
            ? "schreiben"
            : "sprechen";
  const label =
    studioTab === "lesen"
      ? "Lesen"
      : studioTab === "sprachbausteine"
        ? "Sprachbausteine"
        : studioTab === "hoeren"
          ? "Hören"
          : studioTab === "schreiben"
            ? "Schreiben"
            : "Sprechen";

  const maxPoints = keys.reduce((s, k) => s + subtests[k].maxPoints, 0);
  const tested = keys.filter((k) => subtests[k].uniqueAttempted > 0);
  const testedMaxPoints = tested.reduce((s, k) => s + subtests[k].maxPoints, 0);
  const estimatedPoints = round1(tested.reduce((s, k) => s + subtests[k].estimatedPoints, 0));
  const estimatedPct =
    testedMaxPoints > 0 ? Math.round((estimatedPoints / testedMaxPoints) * 100) : 0;

  return { label, studioTab, maxPoints, testedMaxPoints, estimatedPct, estimatedPoints };
}

export function computeReadinessReport(input: ReadinessInput): ReadinessReport {
  const {
    attempts,
    mistakes,
    examSessions,
    writingSubmissions,
    speakingSessions,
    recentActivity,
    bankTotalsBySubtest,
    totalMockExams,
    examDate,
    dailyGoalMinutes,
    today,
  } = input;

  const mistakeMap = new Map<string, MistakeEntry>();
  for (const m of mistakes) {
    mistakeMap.set(m.questionId, m);
  }

  const attemptsBySubtest = new Map<SubtestId, ReadinessAttemptInput[]>();
  for (const att of attempts) {
    const list = attemptsBySubtest.get(att.subtest);
    if (list) list.push(att);
    else attemptsBySubtest.set(att.subtest, [att]);
  }

  const subtests = {} as Record<SubtestId, SubtestReadiness>;
  const nonMistakeLastDaysAll: number[] = [];

  for (const st of OBJECTIVE_SUBTESTS) {
    const { stat, nonMistakeLastDays } = computeObjectiveSubtest(
      st,
      attemptsBySubtest.get(st) ?? [],
      mistakeMap,
      bankTotalsBySubtest[st] ?? 0,
      today,
    );
    subtests[st] = stat;
    nonMistakeLastDaysAll.push(...nonMistakeLastDays);
  }

  const gradedWritingTasks = collectGradedWritingTasks(writingSubmissions, examSessions);
  subtests.schreiben = computeProductiveSubtest(
    "schreiben",
    writingSubmissions.length,
    gradedWritingTasks,
    bankTotalsBySubtest.schreiben ?? 0,
    today,
  );

  const gradedSpeakingTasks: GradedTask[] = speakingSessions
    .filter((s) => Boolean(s.evaluation))
    .map((s) => ({
      score: s.evaluation!.totalScore,
      maxScore: s.evaluation!.maxScore || SECTION_MAX_POINTS.oralTotal,
      passed: s.evaluation!.passed,
      timestamp: s.completedAt ?? s.startedAt,
    }));
  subtests.sprechen = computeProductiveSubtest(
    "sprechen",
    speakingSessions.length,
    gradedSpeakingTasks,
    bankTotalsBySubtest.sprechen ?? 0,
    today,
  );

  // Completed mock exams (full_mock or written_mock)
  const completedMockSessions = examSessions.filter(
    (s) => s.status === "completed" && (s.mode === "full_mock" || s.mode === "written_mock"),
  );
  const completedMockExams = completedMockSessions.length;
  const lastMockTs = completedMockSessions.reduce<string | null>((latest, s) => {
    const ts = s.completedAt ?? s.updatedAt;
    if (!latest || ts > latest) return ts;
    return latest;
  }, null);
  const daysSinceLastMock = lastMockTs ? Math.max(0, diffDaysIsoLocal(lastMockTs, today)) : null;

  // Dual-Gate Pass Probability & Projected Scores
  const testedSubtestCount = ALL_SUBTESTS.filter((s) => subtests[s].uniqueAttempted > 0).length;

  let writtenProjected = 0;
  let writtenTestedPointsMax = 0;
  let writtenMu = 0;
  let writtenVar = 0;

  for (const st of WRITTEN_SUBTESTS) {
    const s = subtests[st];
    if (s.uniqueAttempted > 0) {
      writtenProjected += s.estimatedPoints;
      writtenTestedPointsMax += s.maxPoints;
      writtenMu += s.estimatedPoints;
      writtenVar += s.posteriorVarPoints;
    } else {
      // Conservative unassessed prior for pass probability only (never added to writtenProjected!)
      writtenMu += 0.35 * s.maxPoints;
      writtenVar += Math.pow(0.25 * s.maxPoints, 2);
    }
  }
  writtenProjected = round1(writtenProjected);
  const writtenUntestedMax = round1(SECTION_MAX_POINTS.writtenTotal - writtenTestedPointsMax);

  const writtenTransferSd = completedMockExams === 0 ? 10 : completedMockExams === 1 ? 5 : 2.5;
  const writtenTestedVar = WRITTEN_SUBTESTS.reduce(
    (sum, st) => (subtests[st].uniqueAttempted > 0 ? sum + subtests[st].posteriorVarPoints : sum),
    0,
  );
  const projectedMarginWritten =
    writtenTestedPointsMax > 0 ? round1(Z_80 * Math.sqrt(writtenTestedVar)) : 0;

  let writtenPassProb: number | null = null;
  if (writtenTestedPointsMax >= 105) {
    const sdW = Math.sqrt(writtenVar + writtenTransferSd * writtenTransferSd);
    const prob = 1 - normalCdf((TELC_PASS_THRESHOLDS.written - writtenMu) / Math.max(1e-6, sdW));
    writtenPassProb = clamp(Math.round(prob * 100), 1, 99);
  }

  const oralTested = subtests.sprechen.uniqueAttempted > 0;
  const oralProjected = oralTested ? subtests.sprechen.estimatedPoints : null;
  const oralTransferSd = gradedSpeakingTasks.length >= 2 ? 4 : 7;
  const projectedMarginOral = oralTested
    ? round1(Z_80 * Math.sqrt(subtests.sprechen.posteriorVarPoints))
    : null;

  let oralPassProb: number | null = null;
  if (oralTested) {
    const sdO = Math.hypot(Math.sqrt(subtests.sprechen.posteriorVarPoints), oralTransferSd);
    const prob =
      1 -
      normalCdf(
        (TELC_PASS_THRESHOLDS.oral - subtests.sprechen.estimatedPoints) / Math.max(1e-6, sdO),
      );
    oralPassProb = clamp(Math.round(prob * 100), 1, 99);
  }

  const overallPassProb =
    writtenPassProb !== null && oralPassProb !== null
      ? Math.round((writtenPassProb / 100) * (oralPassProb / 100) * 100)
      : null;

  const overallProjected =
    writtenTestedPointsMax > 0 && oralProjected !== null
      ? round1(writtenProjected + oralProjected)
      : null;

  const projectedMarginTotal =
    overallProjected !== null
      ? round1(
          Z_80 * Math.sqrt(writtenTestedVar + subtests.sprechen.posteriorVarPoints),
        )
      : null;

  const predictedPraedikat: Praedikat | null =
    overallPassProb !== null && overallProjected !== null && oralProjected !== null
      ? computePraedikat(
          overallProjected,
          writtenProjected >= TELC_PASS_THRESHOLDS.written,
          oralProjected >= TELC_PASS_THRESHOLDS.oral,
        )
      : null;

  const calibrationPct = Math.round(
    (ALL_SUBTESTS.reduce((sum, st) => sum + subtests[st].maxPoints * subtests[st].confidence, 0) /
      SECTION_MAX_POINTS.grandTotal) *
      100,
  );
  const calibrationState: CalibrationState =
    calibrationPct < 20
      ? "diagnostic_needed"
      : calibrationPct < 55
        ? "calibrating"
        : calibrationPct < 80
          ? "moderate"
          : "high";

  // Blueprint Coverage (0-100): 45% objective balanced mastery, 20% writing, 20% speaking, 15% mocks
  let objectiveMasteredTotal = 0;
  let objectivePracticalTarget = 0;
  for (const st of OBJECTIVE_SUBTESTS) {
    const cap = Math.min(
      subtests[st].bankTotal || SUBTEST_META[st].itemCount * 4,
      SUBTEST_META[st].itemCount * 4,
    );
    objectivePracticalTarget += cap;
    objectiveMasteredTotal += Math.min(subtests[st].uniqueMastered, cap);
  }
  const objCoverage =
    objectivePracticalTarget > 0 ? objectiveMasteredTotal / objectivePracticalTarget : 0;
  const writingCoverage = Math.min(1, gradedWritingTasks.length / 4);
  const speakingCoverage = Math.min(1, gradedSpeakingTasks.length / 4);
  const mockCoverage = Math.min(1, completedMockExams / 3);
  const blueprintCoveragePct = Math.round(
    (0.45 * objCoverage + 0.2 * writingCoverage + 0.2 * speakingCoverage + 0.15 * mockCoverage) *
      100,
  );

  // Memory Retention & Error Recovery
  const activeMistakes = mistakes.filter((m) => m.status === "active").length;
  const improvingMistakes = mistakes.filter((m) => m.status === "improving").length;
  const masteredMistakes = mistakes.filter((m) => m.status === "mastered").length;
  const dueReviewCount = mistakes.filter(
    (m) => m.status !== "mastered" && m.nextReviewDate <= today,
  ).length;
  const totalMistakes = mistakes.length;
  const healingRatePct =
    totalMistakes > 0 ? Math.round((masteredMistakes / totalMistakes) * 100) : null;

  const retrievabilities: number[] = [];
  for (const days of nonMistakeLastDaysAll) {
    retrievabilities.push(0.92 * Math.pow(2, -Math.max(0, days) / 28));
  }
  for (const m of mistakes) {
    const overdue = Math.max(0, diffDaysIsoLocal(m.nextReviewDate, today));
    if (m.status === "mastered") {
      retrievabilities.push(Math.max(0.75, 0.95 * Math.pow(2, -overdue / 14)));
    } else if (m.status === "improving") {
      retrievabilities.push(0.8 * Math.pow(2, -overdue / Math.max(2, m.intervalDays)));
    } else {
      retrievabilities.push(0.35 * Math.pow(2, -overdue / 3));
    }
  }
  const trackedItemCount = retrievabilities.length;
  const retentionPct =
    trackedItemCount >= 5
      ? Math.round(
          (retrievabilities.reduce((sum, r) => sum + r, 0) / trackedItemCount) * 100,
        )
      : null;

  // Study Effort & Exam-Date Pacing
  const activityByDate = new Map<string, DailyActivity>();
  for (const a of recentActivity) {
    activityByDate.set(a.date, a);
  }
  const todayMinutes = round1(activityByDate.get(today)?.minutesPracticed ?? 0);

  let last7DaysMinutes = 0;
  let activeDaysLast7 = 0;
  let last7DaysItems = 0;
  for (let i = 0; i < 7; i += 1) {
    const a = activityByDate.get(shiftDaysIso(today, -i));
    if (!a) continue;
    last7DaysMinutes += a.minutesPracticed;
    last7DaysItems += a.questionsAnswered;
    if (
      a.minutesPracticed > 0 ||
      a.questionsAnswered > 0 ||
      a.writingSubmissions > 0 ||
      a.speakingSessions > 0 ||
      a.mockExamsCompleted > 0
    ) {
      activeDaysLast7 += 1;
    }
  }
  last7DaysMinutes = round1(last7DaysMinutes);

  let last28DaysMinutes = 0;
  let activeDaysLast28 = 0;
  for (let i = 0; i < 28; i += 1) {
    const a = activityByDate.get(shiftDaysIso(today, -i));
    if (!a) continue;
    last28DaysMinutes += a.minutesPracticed;
    if (
      a.minutesPracticed > 0 ||
      a.questionsAnswered > 0 ||
      a.writingSubmissions > 0 ||
      a.speakingSessions > 0 ||
      a.mockExamsCompleted > 0
    ) {
      activeDaysLast28 += 1;
    }
  }
  last28DaysMinutes = round1(last28DaysMinutes);

  const testedSubtests = ALL_SUBTESTS.filter((st) => subtests[st].uniqueAttempted > 0);
  const testedPointsDenom = testedSubtests.reduce((s, st) => s + subtests[st].maxPoints, 0);
  const avgTestedPct =
    testedPointsDenom > 0
      ? testedSubtests.reduce((s, st) => s + subtests[st].estimatedPoints, 0) / testedPointsDenom * 100
      : 0;

  let recommendedDailyMinutes: number | null = null;
  let pacingStatus: ExamPacingStatus = "no_exam_date";
  if (examDate) {
    const daysUntilExam = diffDaysIsoLocal(today, examDate);
    if (daysUntilExam > 0) {
      const remainingHours =
        (1 - blueprintCoveragePct / 100) * 35 +
        (testedSubtests.length === 0 || avgTestedPct < 65 ? 15 : 0);
      recommendedDailyMinutes = clamp(
        Math.round((remainingHours * 60) / daysUntilExam),
        10,
        90,
      );
      const avgLast7Daily = last7DaysMinutes / 7;
      if (avgLast7Daily >= recommendedDailyMinutes * 1.15) {
        pacingStatus = "ahead";
      } else if (
        avgLast7Daily >= recommendedDailyMinutes * 0.75 ||
        todayMinutes >= recommendedDailyMinutes
      ) {
        pacingStatus = "on_track";
      } else {
        pacingStatus = "behind";
      }
    }
  }

  // Highest-ROI Next Actions (top 3)
  const candidates: ReadinessRecommendation[] = [];

  if (dueReviewCount >= 3 || (retentionPct !== null && retentionPct < 75 && dueReviewCount > 0)) {
    candidates.push({
      id: "roi-due-reviews",
      priority: 95 + Math.min(10, dueReviewCount),
      title: `Clear ${dueReviewCount} due mistake review${dueReviewCount === 1 ? "" : "s"}`,
      reason:
        retentionPct !== null
          ? `Estimated retention is ${retentionPct}%. Timely SM-2 recall prevents forgetting weak rules.`
          : "Spaced-repetition reviews are overdue in your Mistake Ledger.",
      impactLabel: "Retention boost",
      view: "mistakes",
    });
  }

  if (subtests.sprechen.uniqueAttempted === 0) {
    candidates.push({
      id: "roi-oral-gate-untested",
      priority: 82,
      title: "Run a graded Sprechen session",
      reason: "Oral is a mandatory 60% gate (≥45/75 pts). Without a graded session, pass probability cannot be forecast.",
      impactLabel: "75 pts oral gate",
      view: "studio",
      studioTab: "sprechen",
    });
  } else if (subtests.sprechen.estimatedPoints < TELC_PASS_THRESHOLDS.oral) {
    const gap = round1(TELC_PASS_THRESHOLDS.oral - subtests.sprechen.estimatedPoints);
    candidates.push({
      id: "roi-oral-gate-weak",
      priority: 98 + Math.min(12, gap),
      title: "Raise Sprechen above the 45/75 pass gate",
      reason: `Projected oral score is ${subtests.sprechen.estimatedPoints}/75 (${gap} pts below pass). Failing oral fails the entire exam.`,
      impactLabel: `+${gap} pts to pass`,
      view: "studio",
      studioTab: "sprechen",
    });
  }

  // Weakest calibrated subtest below 60%
  const weakCalibrated = ALL_SUBTESTS.map((st) => subtests[st])
    .filter((s) => s.uniqueAttempted >= 4 || (s.subtest === "schreiben" && s.uniqueAttempted >= 1))
    .filter((s) => s.estimatedPct < 60)
    .map((s) => ({
      stat: s,
      roi: s.maxPoints * (0.72 - s.estimatedPct / 100),
    }))
    .sort((a, b) => b.roi - a.roi);

  if (weakCalibrated.length > 0) {
    const top = weakCalibrated[0].stat;
    const studioTab: ReadinessRecommendation["studioTab"] = top.subtest.startsWith("lesen")
      ? "lesen"
      : top.subtest.startsWith("sprachbausteine")
        ? "sprachbausteine"
        : top.subtest.startsWith("hoeren")
          ? "hoeren"
          : top.subtest === "schreiben"
            ? "schreiben"
            : "sprechen";
    const gainPts = round1(Math.max(1, top.maxPoints * 0.65 - top.estimatedPoints));
    candidates.push({
      id: `roi-weak-${top.subtest}`,
      priority: 75 + Math.min(20, weakCalibrated[0].roi * 0.6),
      title: `Target ${SUBTEST_META[top.subtest].shortLabelDe} (${top.estimatedPct}% est.)`,
      reason: `Highest point-recovery upside among tested parts: currently ${top.estimatedPoints}/${top.maxPoints} pts est.`,
      impactLabel: `+${gainPts} pts upside`,
      view: "studio",
      studioTab,
    });
  }

  // Highest-weight untested skill group
  const skillGroups = [
    skillGroupInfo(["lesen_t1", "lesen_t2", "lesen_t3"], subtests),
    skillGroupInfo(["hoeren_t1", "hoeren_t2", "hoeren_t3"], subtests),
    skillGroupInfo(["sprechen"], subtests),
    skillGroupInfo(["schreiben"], subtests),
    skillGroupInfo(["sprachbausteine_t1", "sprachbausteine_t2"], subtests),
  ];
  const untestedGroups = skillGroups
    .filter((g) => g.testedMaxPoints === 0 && g.studioTab !== "sprechen")
    .sort((a, b) => b.maxPoints - a.maxPoints);

  if (untestedGroups.length > 0) {
    const top = untestedGroups[0];
    candidates.push({
      id: `roi-untested-${top.studioTab}`,
      priority: 65 + top.maxPoints * 0.2,
      title: `Baseline ${top.label} (${top.maxPoints} pts)`,
      reason: `No attempts recorded yet in ${top.label}. Sampling this section sharpens your readiness forecast.`,
      impactLabel: `${top.maxPoints} pts untested`,
      view: "studio",
      studioTab: top.studioTab,
    });
  }

  // Timed mock calibration when ≥ 3 written skills tested
  const testedWrittenSkillCount = skillGroups
    .filter((g) => g.studioTab !== "sprechen" && g.testedMaxPoints > 0)
    .length;
  if (testedWrittenSkillCount >= 3 && (completedMockExams === 0 || (daysSinceLastMock ?? 999) > 14)) {
    candidates.push({
      id: "roi-mock-calibration",
      priority: completedMockExams === 0 ? 78 : 68,
      title: completedMockExams === 0 ? "Take a timed written mock exam" : "Refresh timed mock stamina",
      reason:
        completedMockExams === 0
          ? "Timed simulations eliminate transfer uncertainty between drills and real telc conditions."
          : `Last completed mock was ${daysSinceLastMock} days ago. Re-calibrate under full exam timing.`,
      impactLabel: "Calibration + stamina",
      view: "exams",
    });
  }

  // Pacing alert for Lesen / SB
  const slowSubtests = (["lesen_t1", "lesen_t2", "lesen_t3", "sprachbausteine_t1", "sprachbausteine_t2"] as const)
    .map((st) => subtests[st])
    .filter((s) => s.pacingStatus === "slow");
  if (slowSubtests.length > 0) {
    const slowest = slowSubtests.sort(
      (a, b) =>
        (b.medianTimeSec ?? 0) / (b.targetTimeSec ?? 1) -
        (a.medianTimeSec ?? 0) / (a.targetTimeSec ?? 1),
    )[0];
    const studioTab = slowest.subtest.startsWith("lesen") ? "lesen" : "sprachbausteine";
    candidates.push({
      id: `roi-pacing-${slowest.subtest}`,
      priority: 70,
      title: `Speed up ${SUBTEST_META[slowest.subtest].shortLabelDe} pacing`,
      reason: `Median ${slowest.medianTimeSec}s/item vs. ${slowest.targetTimeSec}s telc target risks running out of time.`,
      impactLabel: "Time budget",
      view: "studio",
      studioTab,
    });
  }

  // Fallback daily quest recommendation so card is never empty
  if (candidates.length === 0) {
    candidates.push({
      id: "roi-daily-momentum",
      priority: 40,
      title: "Keep daily momentum with adaptive drills",
      reason: "Balanced exposure across all 10 telc subtests reinforces exam readiness.",
      impactLabel: `${dailyGoalMinutes} min goal`,
      view: "daily",
    });
  }

  const recommendations = candidates
    .sort((a, b) => b.priority - a.priority)
    .slice(0, 3);

  return {
    subtests,
    calibrationPct,
    calibrationState,
    testedSubtestCount,
    totalSubtestCount: ALL_SUBTESTS.length,
    writtenProjected,
    writtenTestedPointsMax,
    writtenUntestedMax,
    writtenPassProb,
    projectedMarginWritten,
    oralProjected,
    oralPassProb,
    projectedMarginOral,
    overallProjected,
    projectedMarginTotal,
    overallPassProb,
    predictedPraedikat,
    blueprintCoveragePct,
    objectiveMasteredTotal,
    objectivePracticalTarget,
    gradedWritingCount: gradedWritingTasks.length,
    gradedSpeakingCount: gradedSpeakingTasks.length,
    completedMockExams,
    totalMockExams,
    retention: {
      retentionPct,
      healingRatePct,
      totalMistakes,
      activeMistakes,
      improvingMistakes,
      masteredMistakes,
      dueReviewCount,
      trackedItemCount,
    },
    studyEffort: {
      todayMinutes,
      dailyGoalMinutes,
      last7DaysMinutes,
      activeDaysLast7,
      last7DaysItems,
      last28DaysMinutes,
      activeDaysLast28,
      recommendedDailyMinutes,
      pacingStatus,
    },
    recommendations,
    computedAt: new Date().toISOString(),
  };
}

export function readinessToMasteryBySubtest(
  report: ReadinessReport,
): Record<SubtestId, SubtestMasteryStat> {
  const out = {} as Record<SubtestId, SubtestMasteryStat>;
  for (const st of ALL_SUBTESTS) {
    const s = report.subtests[st];
    out[st] = {
      attempted: s.attempted,
      correct: s.correct,
      percentage: s.verifiedMasteryPct,
      averageScore: s.estimatedPoints,
      uniqueAttempted: s.uniqueAttempted,
      uniqueMastered: s.uniqueMastered,
      bankTotal: s.bankTotal,
      rawAccuracy: s.rawAccuracy,
      estimatedPct: s.estimatedPct,
      marginPct: s.marginPct,
      estimatedPoints: s.estimatedPoints,
      maxPoints: s.maxPoints,
      confidence: s.confidence,
      verifiedMasteryPct: s.verifiedMasteryPct,
      status: s.status,
      medianTimeSec: s.medianTimeSec,
      targetTimeSec: s.targetTimeSec,
      pacingStatus: s.pacingStatus,
    };
  }
  return out;
}
