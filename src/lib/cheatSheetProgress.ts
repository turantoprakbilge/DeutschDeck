import type { CheatTopicId, ExplainLang } from "../data/cheatSheet/types.ts";
import { scheduleCloudSync } from "./deckAccountSync.ts";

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
    scheduleCloudSync("deutschdeck");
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

/* ---------------------------------------------------------------------- */
/* Neural German TTS Player (replaces robotic Windows SAPI5 voices!)      */
/* ---------------------------------------------------------------------- */
const DEFAULT_NEURAL_VOICE = "de-DE-FlorianMultilingualNeural";
const blobUrlCache = new Map<string, string>();
let activeAudioEl: HTMLAudioElement | null = null;
let activeAbort: AbortController | null = null;
let speakSeq = 0;

export function stopGermanAudio(): void {
  speakSeq += 1;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
}

function cleanGermanText(raw: string): string {
  return raw
    .replace(/___+\d*___+/g, " ")
    .replace(/[✗✓★⚠⟷→↔]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function playBlobUrl(url: string, rate: number): Promise<void> {
  return new Promise((resolve) => {
    const audio = new Audio(url);
    audio.playbackRate = Math.max(0.75, Math.min(1.25, rate));
    activeAudioEl = audio;
    audio.onended = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      resolve();
    };
    audio.onerror = () => {
      if (activeAudioEl === audio) activeAudioEl = null;
      resolve();
    };
    void audio.play().catch(() => {
      if (activeAudioEl === audio) activeAudioEl = null;
      resolve();
    });
  });
}

function pickNaturalBrowserVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const deVoices = voices.filter((v) => v.lang.toLowerCase().startsWith("de"));
  // STRICTLY prefer real Neural/Online/Natural voices — NEVER ancient robotic SAPI5!
  const neural = deVoices.find((v) =>
    /natural|neural|online|florian|seraphina|conrad|katja|google deutsch/i.test(v.name),
  );
  return neural ?? null;
}

/**
 * Speaks German text using DeutschDeck's real Neural TTS backend (/api/audio/speak),
 * caching generated MP3 blobs in memory for instant replay.
 * Only falls back to browser speechSynthesis if a real Natural/Neural German voice is installed —
 * never plays ancient robotic Windows SAPI5 voices!
 */
export function speakGerman(text: string, rate = 0.96, voice = DEFAULT_NEURAL_VOICE): void {
  if (typeof window === "undefined") return;
  const clean = cleanGermanText(text);
  if (!clean) return;

  stopGermanAudio();
  const mySeq = speakSeq;
  const cacheKey = `${voice}::${clean}`;

  const cached = blobUrlCache.get(cacheKey);
  if (cached) {
    void playBlobUrl(cached, rate);
    return;
  }

  const run = async () => {
    const isLocalHost = ["localhost", "127.0.0.1", "[::1]"].includes(window.location.hostname);
    if (isLocalHost) {
      const controller = new AbortController();
      activeAbort = controller;
      try {
        const res = await fetch("/api/audio/speak", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: clean, voice }),
          signal: controller.signal,
        });
        const ct = (res.headers.get("content-type") ?? "").toLowerCase();
        if (res.ok && ct.startsWith("audio/")) {
          const blob = await res.blob();
          if (mySeq !== speakSeq) return;
          const url = URL.createObjectURL(blob);
          if (blobUrlCache.size > 160) {
            const oldestKey = blobUrlCache.keys().next().value;
            if (oldestKey) {
              const oldUrl = blobUrlCache.get(oldestKey);
              if (oldUrl) URL.revokeObjectURL(oldUrl);
              blobUrlCache.delete(oldestKey);
            }
          }
          blobUrlCache.set(cacheKey, url);
          await playBlobUrl(url, rate);
          return;
        }
      } catch {
        if (controller.signal.aborted || mySeq !== speakSeq) return;
      } finally {
        if (activeAbort === controller) activeAbort = null;
      }
    }

    // Strict natural-voice fallback (never falls back to robotic SAPI5 Hedda/Stefan)
    if (mySeq !== speakSeq) return;
    const naturalVoice = pickNaturalBrowserVoice();
    if (naturalVoice && "speechSynthesis" in window) {
      try {
        const utter = new SpeechSynthesisUtterance(clean);
        utter.voice = naturalVoice;
        utter.lang = naturalVoice.lang || "de-DE";
        utter.rate = Math.max(0.85, Math.min(1.05, rate));
        window.speechSynthesis.speak(utter);
      } catch {
        // ignore
      }
    }
  };

  void run();
}
