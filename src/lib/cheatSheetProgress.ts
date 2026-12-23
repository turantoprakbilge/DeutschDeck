import type { CheatTopicId, ExplainLang } from "../data/cheatSheet/types.ts";

export interface CheatSheetTopicStat {
  attempted: number;
  correct: number;
}

export interface CheatSheetProgress {
  lang: ExplainLang;
  xp: number;
  streak: number;
  bestStreak: number;
  lastStudyDate: string | null;
  solvedIds: string[];
  wrongIds: string[];
  bookmarkedRuleIds: string[];
  masteredFlashcardIds: string[];
  topicStats: Partial<Record<CheatTopicId, CheatSheetTopicStat>>;
  gridBest: Record<string, number>;
  matchBestMs: Record<string, number>;
  customExamDate: string | null;
}

const STORAGE_KEY = "deutschdeck-cheatsheet-v1";

function todayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function createDefaultProgress(): CheatSheetProgress {
  return {
    lang: "tr",
    xp: 0,
    streak: 0,
    bestStreak: 0,
    lastStudyDate: null,
    solvedIds: [],
    wrongIds: [],
    bookmarkedRuleIds: [],
    masteredFlashcardIds: [],
    topicStats: {},
    gridBest: {},
    matchBestMs: {},
    customExamDate: null,
  };
}

export function loadCheatSheetProgress(): CheatSheetProgress {
  if (typeof window === "undefined") return createDefaultProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<CheatSheetProgress>;
    const def = createDefaultProgress();
    return {
      ...def,
      ...parsed,
      lang: parsed.lang === "en" || parsed.lang === "de" ? parsed.lang : "tr",
      solvedIds: Array.isArray(parsed.solvedIds) ? parsed.solvedIds : [],
      wrongIds: Array.isArray(parsed.wrongIds) ? parsed.wrongIds : [],
      bookmarkedRuleIds: Array.isArray(parsed.bookmarkedRuleIds) ? parsed.bookmarkedRuleIds : [],
      masteredFlashcardIds: Array.isArray(parsed.masteredFlashcardIds) ? parsed.masteredFlashcardIds : [],
      topicStats: parsed.topicStats && typeof parsed.topicStats === "object" ? parsed.topicStats : {},
      gridBest: parsed.gridBest && typeof parsed.gridBest === "object" ? parsed.gridBest : {},
      matchBestMs: parsed.matchBestMs && typeof parsed.matchBestMs === "object" ? parsed.matchBestMs : {},
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveCheatSheetProgress(progress: CheatSheetProgress): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function recordExerciseResult(
  prev: CheatSheetProgress,
  itemId: string,
  topicId: CheatTopicId,
  isCorrect: boolean,
  xpGain = 10,
): CheatSheetProgress {
  const solved = new Set(prev.solvedIds);
  const wrong = new Set(prev.wrongIds);
  if (isCorrect) {
    solved.add(itemId);
    wrong.delete(itemId);
  } else {
    wrong.add(itemId);
  }

  const prevStat = prev.topicStats[topicId] ?? { attempted: 0, correct: 0 };
  const nextStat = {
    attempted: prevStat.attempted + 1,
    correct: prevStat.correct + (isCorrect ? 1 : 0),
  };

  const nextStreak = isCorrect ? prev.streak + 1 : 0;
  return {
    ...prev,
    xp: prev.xp + (isCorrect ? xpGain : 2),
    streak: nextStreak,
    bestStreak: Math.max(prev.bestStreak, nextStreak),
    lastStudyDate: todayIso(),
    solvedIds: Array.from(solved),
    wrongIds: Array.from(wrong),
    topicStats: {
      ...prev.topicStats,
      [topicId]: nextStat,
    },
  };
}

export function toggleBookmark(prev: CheatSheetProgress, ruleId: string): CheatSheetProgress {
  const set = new Set(prev.bookmarkedRuleIds);
  if (set.has(ruleId)) set.delete(ruleId);
  else set.add(ruleId);
  return { ...prev, bookmarkedRuleIds: Array.from(set) };
}

export function markFlashcard(
  prev: CheatSheetProgress,
  cardId: string,
  mastered: boolean,
): CheatSheetProgress {
  const set = new Set(prev.masteredFlashcardIds);
  if (mastered) set.add(cardId);
  else set.delete(cardId);
  return {
    ...prev,
    xp: prev.xp + (mastered ? 5 : 1),
    lastStudyDate: todayIso(),
    masteredFlashcardIds: Array.from(set),
  };
}

export function recordGridScore(
  prev: CheatSheetProgress,
  gridId: string,
  pct: number,
): CheatSheetProgress {
  const best = Math.max(prev.gridBest[gridId] ?? 0, pct);
  return {
    ...prev,
    xp: prev.xp + (pct >= 80 ? 25 : 10),
    lastStudyDate: todayIso(),
    gridBest: { ...prev.gridBest, [gridId]: best },
  };
}

export function recordMatchTime(
  prev: CheatSheetProgress,
  deckId: string,
  ms: number,
): CheatSheetProgress {
  const currentBest = prev.matchBestMs[deckId];
  const nextBest = currentBest ? Math.min(currentBest, ms) : ms;
  return {
    ...prev,
    xp: prev.xp + 20,
    lastStudyDate: todayIso(),
    matchBestMs: { ...prev.matchBestMs, [deckId]: nextBest },
  };
}

export function computeDaysUntil(examDateIso: string | null | undefined, fallbackDays = 30): number {
  if (!examDateIso) return fallbackDays;
  const target = new Date(`${examDateIso}T00:00:00`);
  if (Number.isNaN(target.getTime())) return fallbackDays;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.ceil((target.getTime() - now.getTime()) / 86_400_000);
}

/** Instant client-side German TTS using browser speechSynthesis (works offline & in Lively). */
export function speakGerman(text: string, rate = 0.92): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    const clean = text.replace(/___+\d*___+/g, " ... ").replace(/\s+/g, " ").trim();
    if (!clean) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = "de-DE";
    utter.rate = rate;
    const voices = window.speechSynthesis.getVoices();
    const deVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith("de-de")) ??
      voices.find((v) => v.lang.toLowerCase().startsWith("de"));
    if (deVoice) utter.voice = deVoice;
    window.speechSynthesis.speak(utter);
  } catch {
    // Graceful silent fallback if speechSynthesis is restricted
  }
}
