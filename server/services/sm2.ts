import type {
  BaseQuestion,
  GrammarTag,
  MistakeEntry,
  MistakeSource,
  SubtestId,
} from "../../shared/types.ts";

export interface QuestionMetaForSm2 {
  questionId: string;
  subtest: SubtestId;
  grammarTags: GrammarTag[];
  topicTags: string[];
  correctAnswer: string;
  source?: MistakeSource;
  customNote?: string;
}

export interface DailyQuestSeedItem {
  questionId: string;
  source: "mistake" | "weak_tag" | "fresh";
}

export interface BuildDailyQuestParams {
  dailyGoalMinutes: number;
  allQuestions: BaseQuestion[];
  mistakes: MistakeEntry[];
  seenQuestionIds: Set<string>;
  weakGrammarTags: GrammarTag[];
  weakSubtests?: SubtestId[];
  uncoveredGrammarTags?: GrammarTag[];
  priorityTopicKeywords?: string[];
  today: string;
  seedOffset?: number;
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function addDaysIso(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days, 12, 0, 0));
  const year = dt.getUTCFullYear();
  const month = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const day = String(dt.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function diffDaysIso(fromIso: string, toIso: string): number {
  const [y1, m1, d1] = fromIso.split("-").map(Number);
  const [y2, m2, d2] = toIso.split("-").map(Number);
  const t1 = Date.UTC(y1, m1 - 1, d1, 12, 0, 0);
  const t2 = Date.UTC(y2, m2 - 1, d2, 12, 0, 0);
  return Math.round((t2 - t1) / 86_400_000);
}

export function applySm2Wrong(
  existing: MistakeEntry | null,
  questionMeta: QuestionMetaForSm2,
  userAnswer: string,
  today: string,
): MistakeEntry {
  const prevEase = existing?.easeFactor ?? 2.5;
  const nextEase = Math.max(1.3, round2(prevEase - 0.2));

  return {
    questionId: questionMeta.questionId,
    subtest: questionMeta.subtest,
    grammarTags: questionMeta.grammarTags,
    topicTags: questionMeta.topicTags,
    wrongCount: (existing?.wrongCount ?? 0) + 1,
    consecutiveCorrect: 0,
    easeFactor: nextEase,
    intervalDays: 0,
    nextReviewDate: today,
    lastUserAnswer: userAnswer.trim().toLowerCase(),
    correctAnswer: questionMeta.correctAnswer.trim().toLowerCase(),
    status: "active",
    source: existing?.source ?? questionMeta.source ?? "bank",
    customNote: existing?.customNote ?? questionMeta.customNote ?? "",
    updatedAt: new Date().toISOString(),
  };
}

export function applySm2Correct(existing: MistakeEntry, today: string): MistakeEntry {
  const consecutiveCorrect = existing.consecutiveCorrect + 1;
  const nextEase = Math.min(3.0, round2(existing.easeFactor + 0.1));

  let intervalDays: number;
  if (consecutiveCorrect === 1) {
    intervalDays = 1;
  } else if (consecutiveCorrect === 2) {
    intervalDays = 3;
  } else if (consecutiveCorrect === 3) {
    intervalDays = 7;
  } else {
    intervalDays = Math.max(7, Math.round(existing.intervalDays * existing.easeFactor));
  }

  return {
    ...existing,
    consecutiveCorrect,
    easeFactor: nextEase,
    intervalDays,
    nextReviewDate: addDaysIso(today, intervalDays),
    status: consecutiveCorrect >= 3 ? "mastered" : "improving",
    updatedAt: new Date().toISOString(),
  };
}

export function getDailyQuestTargetCount(dailyGoalMinutes: number): number {
  if (dailyGoalMinutes <= 5) return 6;
  if (dailyGoalMinutes <= 10) return 10;
  return 14;
}

function isListeningSubtest(subtest: SubtestId): boolean {
  return subtest === "hoeren_t1" || subtest === "hoeren_t2" || subtest === "hoeren_t3";
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function buildDailyQuestItems(params: BuildDailyQuestParams): DailyQuestSeedItem[] {
  const target = getDailyQuestTargetCount(params.dailyGoalMinutes);
  const questionById = new Map<string, BaseQuestion>();
  for (const q of params.allQuestions) {
    questionById.set(q.id, q);
  }

  const picked = new Map<string, DailyQuestSeedItem>();
  const addItem = (qId: string, source: DailyQuestSeedItem["source"]): boolean => {
    if (picked.size >= target) return false;
    if (picked.has(qId) || !questionById.has(qId)) return false;
    picked.set(qId, { questionId: qId, source });
    return true;
  };

  // 1. Up to 40% due mistakes
  const maxMistakes = Math.floor(target * 0.4);
  const dueMistakes = params.mistakes
    .filter(
      (m) =>
        m.status !== "mastered" &&
        m.nextReviewDate <= params.today &&
        questionById.has(m.questionId),
    )
    .sort((a, b) => {
      if (a.nextReviewDate !== b.nextReviewDate) {
        return a.nextReviewDate.localeCompare(b.nextReviewDate);
      }
      return b.wrongCount - a.wrongCount;
    });

  let mistakeCount = 0;
  for (const m of dueMistakes) {
    if (mistakeCount >= maxMistakes) break;
    if (addItem(m.questionId, "mistake")) {
      mistakeCount += 1;
    }
  }

  // Deterministic daily rotation so today's quest is stable across reloads
  const dayKey = `${params.today}:${params.seedOffset ?? 0}`;
  const sortDeterministic = (list: BaseQuestion[]): BaseQuestion[] =>
    [...list].sort(
      (a, b) => hashString(`${dayKey}:${a.id}`) - hashString(`${dayKey}:${b.id}`),
    );

  // 2. Up to 35% unseen items matching weakest grammar tags / weak subtests
  const maxWeak = Math.floor(target * 0.35);
  const weakTagSet = new Set<GrammarTag>(params.weakGrammarTags);
  const weakSubtestSet = new Set<SubtestId>(params.weakSubtests ?? []);

  const unseen = params.allQuestions.filter((q) => !params.seenQuestionIds.has(q.id));
  const weakCandidates = sortDeterministic(
    unseen.filter(
      (q) =>
        !picked.has(q.id) &&
        (q.grammarTags.some((t) => weakTagSet.has(t)) || weakSubtestSet.has(q.subtest)),
    ),
  );

  let weakCount = 0;
  for (const q of weakCandidates) {
    if (weakCount >= maxWeak) break;
    if (addItem(q.id, "weak_tag")) {
      weakCount += 1;
    }
  }

  // 3. Ensure at least 1 listening item if available
  const hasListening = Array.from(picked.keys()).some((id) => {
    const q = questionById.get(id);
    return q ? isListeningSubtest(q.subtest) : false;
  });

  if (!hasListening && picked.size < target) {
    const unseenListening = sortDeterministic(
      unseen.filter((q) => isListeningSubtest(q.subtest) && !picked.has(q.id)),
    );
    const anyListening = sortDeterministic(
      params.allQuestions.filter((q) => isListeningSubtest(q.subtest) && !picked.has(q.id)),
    );
    const candidate = unseenListening[0] ?? anyListening[0];
    if (candidate) {
      addItem(candidate.id, "fresh");
    }
  }

  // 4. Fill remainder with fresh unseen items (prioritizing uncovered B1 grammar & topics + subtest diversity)
  const remainingUnseen = sortDeterministic(unseen.filter((q) => !picked.has(q.id)));
  const subtestCounts = new Map<SubtestId, number>();
  for (const id of picked.keys()) {
    const q = questionById.get(id);
    if (q) subtestCounts.set(q.subtest, (subtestCounts.get(q.subtest) ?? 0) + 1);
  }
  const uncoveredSet = new Set<GrammarTag>(params.uncoveredGrammarTags ?? []);
  const topicKeywordSet = new Set<string>(
    (params.priorityTopicKeywords ?? []).map((k) => k.toLowerCase()),
  );
  const coverageBonus = (q: BaseQuestion): number => {
    let bonus = 0;
    if (uncoveredSet.size > 0 && q.grammarTags.some((t) => uncoveredSet.has(t))) {
      bonus += 2;
    }
    if (topicKeywordSet.size > 0 && q.topicTags.some((t) => topicKeywordSet.has(t.toLowerCase()))) {
      bonus += 1;
    }
    return bonus;
  };

  const prioritizedUnseen = [...remainingUnseen].sort((a, b) => {
    const ca = subtestCounts.get(a.subtest) ?? 0;
    const cb = subtestCounts.get(b.subtest) ?? 0;
    if (ca !== cb) return ca - cb;
    const ba = coverageBonus(a);
    const bb = coverageBonus(b);
    if (ba !== bb) return bb - ba;
    return hashString(`${dayKey}:${a.id}`) - hashString(`${dayKey}:${b.id}`);
  });

  for (const q of prioritizedUnseen) {
    if (picked.size >= target) break;
    if (addItem(q.id, "fresh")) {
      subtestCounts.set(q.subtest, (subtestCounts.get(q.subtest) ?? 0) + 1);
    }
  }

  if (picked.size < target) {
    const fallbackPool = sortDeterministic(
      params.allQuestions.filter((q) => !picked.has(q.id)),
    );
    for (const q of fallbackPool) {
      if (picked.size >= target) break;
      addItem(q.id, "fresh");
    }
  }

  return Array.from(picked.values());
}

/**
 * Computes consecutive active streak ending at `today`, allowing at most 1 grace day (Rasttag).
 */
export function computeStreak(activityDates: string[], today: string): number {
  const uniqueDesc = Array.from(new Set(activityDates))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= today)
    .sort((a, b) => b.localeCompare(a));

  if (uniqueDesc.length === 0) return 0;

  let graceRemaining = 1;
  let streak = 0;

  const initialGap = diffDaysIso(uniqueDesc[0], today);
  if (initialGap === 0) {
    streak = 1;
  } else if (initialGap === 1) {
    // Still today — yesterday was active, streak is alive without consuming grace day
    streak = 1;
  } else if (initialGap === 2 && graceRemaining > 0) {
    // Missed yesterday (1 grace day consumed)
    graceRemaining -= 1;
    streak = 1;
  } else {
    return 0;
  }

  for (let i = 1; i < uniqueDesc.length; i += 1) {
    const gap = diffDaysIso(uniqueDesc[i], uniqueDesc[i - 1]);
    if (gap === 1) {
      streak += 1;
    } else if (gap === 2 && graceRemaining > 0) {
      graceRemaining -= 1;
      streak += 1;
    } else {
      break;
    }
  }

  return streak;
}
