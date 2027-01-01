import type { WordLookupResult } from "../../shared/types.ts";
import {
  buildWordLookupCacheKey,
  isValidLookupText,
  parseWiktionaryDefinitions,
  sanitizeLookupText,
} from "../../shared/wordLookup.ts";
import { ApiError, api, speakGermanInBrowser } from "./api.ts";

export const WORD_LOOKUP_ENABLED_KEY = "deutschdeck-word-lookup-enabled";
export const WORD_LOOKUP_PREF_EVENT = "deutschdeck-word-lookup-pref";
const WORD_LOOKUP_CACHE_KEY = "deutschdeck-word-lookup-cache-v1";
const MAX_PERSISTED_CACHE = 300;
const MAX_SESSION_CACHE = 150;
const WIKTIONARY_TIMEOUT_MS = 4500;

interface CacheEnvelope {
  version: 1;
  entries: Array<[string, WordLookupResult]>;
}

const memoryAiCache = new Map<string, WordLookupResult>();
const memoryWikiCache = new Map<string, WordLookupResult>();
let persistedLoaded = false;
let activeAudioEl: HTMLAudioElement | null = null;
let activeAudioUrl: string | null = null;

export function readWordLookupEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const raw = window.localStorage.getItem(WORD_LOOKUP_ENABLED_KEY);
    if (raw === "false" || raw === "0") return false;
    return true;
  } catch {
    return true;
  }
}

export function setWordLookupEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(WORD_LOOKUP_ENABLED_KEY, enabled ? "true" : "false");
    window.dispatchEvent(
      new CustomEvent(WORD_LOOKUP_PREF_EVENT, { detail: { enabled } }),
    );
  } catch {
    // ignore storage errors
  }
}

function loadPersistedCache(): void {
  if (persistedLoaded || typeof window === "undefined") return;
  persistedLoaded = true;
  try {
    const raw = window.localStorage.getItem(WORD_LOOKUP_CACHE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<CacheEnvelope>;
    if (parsed?.version !== 1 || !Array.isArray(parsed.entries)) return;
    for (const pair of parsed.entries.slice(-MAX_PERSISTED_CACHE)) {
      if (
        Array.isArray(pair) &&
        typeof pair[0] === "string" &&
        pair[1] &&
        typeof pair[1] === "object" &&
        typeof pair[1].translationEn === "string"
      ) {
        memoryAiCache.set(pair[0], pair[1]);
      }
    }
  } catch {
    // ignore corrupt cache
  }
}

function persistAiCache(): void {
  if (typeof window === "undefined") return;
  try {
    const entries = Array.from(memoryAiCache.entries()).slice(-MAX_PERSISTED_CACHE);
    const envelope: CacheEnvelope = { version: 1, entries };
    window.localStorage.setItem(WORD_LOOKUP_CACHE_KEY, JSON.stringify(envelope));
  } catch {
    // storage quota full — keep in-memory cache working
  }
}

function rememberAiCache(key: string, result: WordLookupResult): void {
  loadPersistedCache();
  if (memoryAiCache.has(key)) memoryAiCache.delete(key);
  memoryAiCache.set(key, { ...result, source: "ai" });
  while (memoryAiCache.size > MAX_PERSISTED_CACHE) {
    const oldest = memoryAiCache.keys().next().value;
    if (oldest === undefined) break;
    memoryAiCache.delete(oldest);
  }
  persistAiCache();
}

function rememberWikiCache(key: string, result: WordLookupResult): void {
  if (memoryWikiCache.has(key)) memoryWikiCache.delete(key);
  memoryWikiCache.set(key, result);
  while (memoryWikiCache.size > MAX_SESSION_CACHE) {
    const oldest = memoryWikiCache.keys().next().value;
    if (oldest === undefined) break;
    memoryWikiCache.delete(oldest);
  }
}

export function getCachedWordLookup(
  word: string,
  context?: string,
): WordLookupResult | null {
  loadPersistedCache();
  const key = buildWordLookupCacheKey(word, context);
  const exact = memoryAiCache.get(key);
  if (exact) {
    memoryAiCache.delete(key);
    memoryAiCache.set(key, exact);
    return { ...exact, source: "cache" };
  }
  return null;
}

function isAbortError(err: unknown, signal?: AbortSignal): boolean {
  if (signal?.aborted) return true;
  if (err instanceof DOMException && err.name === "AbortError") return true;
  if (err instanceof Error && err.name === "AbortError") return true;
  return false;
}

async function fetchWiktionaryWord(
  candidate: string,
  parentSignal?: AbortSignal,
): Promise<WordLookupResult | null> {
  const controller = new AbortController();
  const onParentAbort = () => controller.abort();
  if (parentSignal) {
    if (parentSignal.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    parentSignal.addEventListener("abort", onParentAbort, { once: true });
  }
  const timer = window.setTimeout(() => controller.abort(), WIKTIONARY_TIMEOUT_MS);

  try {
    const url = `https://en.wiktionary.org/api/rest_v1/page/definition/${encodeURIComponent(candidate)}`;
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    const json = (await res.json()) as unknown;
    return parseWiktionaryDefinitions(candidate, json);
  } catch (err) {
    if (parentSignal?.aborted) {
      throw new DOMException("Aborted", "AbortError");
    }
    return null;
  } finally {
    window.clearTimeout(timer);
    if (parentSignal) {
      parentSignal.removeEventListener("abort", onParentAbort);
    }
  }
}

async function lookupViaWiktionary(
  cleanWord: string,
  parentSignal?: AbortSignal,
): Promise<WordLookupResult | null> {
  // Wiktionary works best on single words (skip long multi-word clauses)
  const words = cleanWord.split(/\s+/).filter(Boolean);
  if (words.length > 3) return null;

  const wikiKey = cleanWord.toLowerCase();
  const cached = memoryWikiCache.get(wikiKey);
  if (cached) return { ...cached, word: cleanWord, source: "wiktionary" };

  // Preserve exact German casing first (e.g. "Essen" noun vs "essen" verb)
  let result = await fetchWiktionaryWord(cleanWord, parentSignal);
  if (!result && cleanWord !== cleanWord.toLowerCase()) {
    result = await fetchWiktionaryWord(cleanWord.toLowerCase(), parentSignal);
  }
  if (!result && words.length === 1) {
    const capitalized =
      cleanWord.charAt(0).toUpperCase() + cleanWord.slice(1).toLowerCase();
    if (capitalized !== cleanWord) {
      result = await fetchWiktionaryWord(capitalized, parentSignal);
    }
  }

  if (result) {
    rememberWikiCache(wikiKey, result);
    return { ...result, word: cleanWord };
  }
  return null;
}

export async function lookupGermanWord(
  rawWord: string,
  context?: string,
  signal?: AbortSignal,
): Promise<WordLookupResult> {
  const cleanWord = sanitizeLookupText(rawWord);
  if (!isValidLookupText(cleanWord)) {
    throw new Error("Highlight a valid word or short phrase.");
  }

  const cached = getCachedWordLookup(cleanWord, context);
  if (cached) return cached;

  const cacheKey = buildWordLookupCacheKey(cleanWord, context);
  let aiError: unknown = null;

  try {
    const result = await api.lookupWord(
      { word: cleanWord, ...(context ? { context } : {}) },
      signal,
    );
    if (result && result.translationEn) {
      rememberAiCache(cacheKey, result);
      return result;
    }
  } catch (err) {
    if (isAbortError(err, signal)) throw err;
    aiError = err;
  }

  // Fallback to Wiktionary REST API when AI is unavailable/locked/offline
  const wiki = await lookupViaWiktionary(cleanWord, signal);
  if (wiki) return wiki;

  if (aiError instanceof ApiError && aiError.status === 400) {
    throw new Error(
      "AI Vault locked and no dictionary match found. Sign in to Deck AI Vault or ask AI Tutor.",
    );
  }
  if (aiError instanceof Error && aiError.message) {
    throw new Error(aiError.message);
  }
  throw new Error("No English translation found for this selection.");
}

export function stopWordPronunciation(): void {
  try {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // ignore
  }
  if (activeAudioEl) {
    try {
      activeAudioEl.pause();
      activeAudioEl.src = "";
    } catch {
      // ignore
    }
    activeAudioEl = null;
  }
  if (activeAudioUrl) {
    try {
      URL.revokeObjectURL(activeAudioUrl);
    } catch {
      // ignore
    }
    activeAudioUrl = null;
  }
}

function hasGermanBrowserVoice(): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  try {
    const voices = window.speechSynthesis.getVoices();
    return voices.some((v) => v.lang.toLowerCase().startsWith("de"));
  } catch {
    return false;
  }
}

export async function pronounceGermanWord(
  text: string,
  onDone?: () => void,
): Promise<boolean> {
  const clean = sanitizeLookupText(text);
  if (!clean) {
    onDone?.();
    return false;
  }
  stopWordPronunciation();

  // Instant 0ms local German speech synthesis when available
  if (hasGermanBrowserVoice()) {
    const ok = speakGermanInBrowser(clean, { rate: 0.94, onEnd: onDone });
    if (ok) return true;
  }

  // Fallback to neural TTS API (helps Android WebViews without local German voices)
  try {
    const blob = await api.speakText({ text: clean });
    const url = URL.createObjectURL(blob);
    activeAudioUrl = url;
    const audio = new Audio(url);
    activeAudioEl = audio;
    const cleanup = () => {
      if (activeAudioUrl === url) {
        URL.revokeObjectURL(url);
        activeAudioUrl = null;
      }
      if (activeAudioEl === audio) activeAudioEl = null;
      onDone?.();
    };
    audio.onended = cleanup;
    audio.onerror = cleanup;
    await audio.play();
    return true;
  } catch {
    // Final fallback: let browser speechSynthesis try even if voice list wasn't preloaded yet
    const ok = speakGermanInBrowser(clean, { rate: 0.94, onEnd: onDone });
    if (!ok) onDone?.();
    return ok;
  }
}
