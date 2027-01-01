/**
 * Real-time German ARKit (52 blendshape) lip-sync engine for 3D Gaussian Splatting heads.
 *
 * Works with ZERO external model downloads (0 ms startup, 100% offline/free):
 *  - Turn-by-turn TTS (`buildGermanVisemeTimeline`): converts German orthography
 *    (sch, ch, ei/ai, eu/äu, au, ie, ä/ö/ü, bilabials p/b/m, labiodentals f/v/w,
 *    sibilants s/z/ß, vowels) into timed ARKit targets modulated by real audio RMS.
 *  - Live Streaming Audio (`estimateArkitFromSpectrum`): extracts formant-like
 *    spectral cues (F1 jaw openness, F2 rounding vs spreading, fricative band energy)
 *    directly from a Web Audio AnalyserNode at 60 fps during Gemini Live 1 calls.
 *
 * All mouth weights respect the Gaussian-splat stability ceiling (MOUTH_MAX ≈ 0.40)
 * so soft lower-lip tissue never blurs or smears during fast German speech.
 */

export const ARKIT_NAMES = [
  "browDownLeft", "browDownRight", "browInnerUp", "browOuterUpLeft", "browOuterUpRight",
  "cheekPuff", "cheekSquintLeft", "cheekSquintRight", "eyeBlinkLeft", "eyeBlinkRight",
  "eyeLookDownLeft", "eyeLookDownRight", "eyeLookInLeft", "eyeLookInRight",
  "eyeLookOutLeft", "eyeLookOutRight", "eyeLookUpLeft", "eyeLookUpRight",
  "eyeSquintLeft", "eyeSquintRight", "eyeWideLeft", "eyeWideRight",
  "jawForward", "jawLeft", "jawOpen", "jawRight",
  "mouthClose", "mouthDimpleLeft", "mouthDimpleRight", "mouthFrownLeft", "mouthFrownRight",
  "mouthFunnel", "mouthLeft", "mouthLowerDownLeft", "mouthLowerDownRight",
  "mouthPressLeft", "mouthPressRight", "mouthPucker", "mouthRight",
  "mouthRollLower", "mouthRollUpper", "mouthShrugLower", "mouthShrugUpper",
  "mouthSmileLeft", "mouthSmileRight", "mouthStretchLeft", "mouthStretchRight",
  "mouthUpperUpLeft", "mouthUpperUpRight", "noseSneerLeft", "noseSneerRight", "tongueOut",
] as const;

export type ArkitName = (typeof ARKIT_NAMES)[number];
export type ArkitFrame = Partial<Record<ArkitName, number>>;

export function createNeutralArkitFrame(): Record<string, number> {
  const out: Record<string, number> = {};
  for (const name of ARKIT_NAMES) out[name] = 0;
  return out;
}

/**
 * Per-shape soft ceiling matching FLAME Gaussian splat deformation limits
 * (keeps teeth crisp and avoids lower-lip smearing at peak volume).
 */
const SHAPE_MAX: Partial<Record<ArkitName, number>> = {
  jawOpen: 0.42,
  mouthFunnel: 0.34,
  mouthPucker: 0.34,
  mouthClose: 0.36,
  mouthPressLeft: 0.32,
  mouthPressRight: 0.32,
  mouthStretchLeft: 0.28,
  mouthStretchRight: 0.28,
  mouthSmileLeft: 0.38,
  mouthSmileRight: 0.38,
  mouthLowerDownLeft: 0.16,
  mouthLowerDownRight: 0.16,
  mouthUpperUpLeft: 0.20,
  mouthUpperUpRight: 0.20,
  mouthRollLower: 0.24,
  mouthRollUpper: 0.22,
  mouthShrugLower: 0.24,
  mouthShrugUpper: 0.22,
  browInnerUp: 0.34,
  browOuterUpLeft: 0.28,
  browOuterUpRight: 0.28,
};

export function clampArkitShape(name: ArkitName, val: number): number {
  const cap = SHAPE_MAX[name] ?? 0.9;
  if (!Number.isFinite(val) || val <= 0) return 0;
  return val >= cap ? cap : val;
}

export type GermanViseme =
  | "sil"
  | "aa" // a, ah
  | "E"  // e, ä, eh, ei-open
  | "I"  // i, ie, ih, y
  | "O"  // o, oh, ö
  | "U"  // u, uh, ü
  | "PP" // p, b, m
  | "FF" // f, v, w
  | "SS" // s, z, ß, sch
  | "DD" // t, d, n, l
  | "KK"; // k, g, ch, r, j

const VISEME_TARGETS: Record<GermanViseme, ArkitFrame> = {
  sil: {},
  aa: {
    jawOpen: 0.36,
    mouthLowerDownLeft: 0.12,
    mouthLowerDownRight: 0.12,
    mouthUpperUpLeft: 0.10,
    mouthUpperUpRight: 0.10,
    mouthStretchLeft: 0.08,
    mouthStretchRight: 0.08,
  },
  E: {
    jawOpen: 0.24,
    mouthStretchLeft: 0.19,
    mouthStretchRight: 0.19,
    mouthSmileLeft: 0.12,
    mouthSmileRight: 0.12,
    mouthLowerDownLeft: 0.08,
    mouthLowerDownRight: 0.08,
  },
  I: {
    jawOpen: 0.12,
    mouthStretchLeft: 0.24,
    mouthStretchRight: 0.24,
    mouthSmileLeft: 0.18,
    mouthSmileRight: 0.18,
    mouthUpperUpLeft: 0.08,
    mouthUpperUpRight: 0.08,
  },
  O: {
    jawOpen: 0.24,
    mouthFunnel: 0.28,
    mouthPucker: 0.18,
    jawForward: 0.08,
  },
  U: {
    jawOpen: 0.11,
    mouthFunnel: 0.22,
    mouthPucker: 0.32,
    jawForward: 0.12,
  },
  PP: {
    jawOpen: 0.02,
    mouthClose: 0.28,
    mouthPressLeft: 0.26,
    mouthPressRight: 0.26,
    mouthRollLower: 0.16,
    mouthRollUpper: 0.14,
  },
  FF: {
    jawOpen: 0.07,
    mouthRollLower: 0.20,
    mouthShrugLower: 0.14,
    mouthUpperUpLeft: 0.10,
    mouthUpperUpRight: 0.10,
  },
  SS: {
    jawOpen: 0.09,
    mouthStretchLeft: 0.15,
    mouthStretchRight: 0.15,
    mouthShrugUpper: 0.14,
    mouthUpperUpLeft: 0.10,
    mouthUpperUpRight: 0.10,
    mouthFunnel: 0.08,
  },
  DD: {
    jawOpen: 0.15,
    mouthClose: 0.04,
    mouthStretchLeft: 0.08,
    mouthStretchRight: 0.08,
    mouthLowerDownLeft: 0.06,
    mouthLowerDownRight: 0.06,
  },
  KK: {
    jawOpen: 0.19,
    mouthFunnel: 0.10,
    mouthShrugLower: 0.08,
  },
};

export interface VisemeEvent {
  viseme: GermanViseme;
  startMs: number;
  endMs: number;
}

function tokenizeGermanWordToVisemes(word: string): Array<{ v: GermanViseme; w: number }> {
  const s = word.toLowerCase().replace(/[^a-zäöüß]/g, "");
  if (!s) return [];
  const out: Array<{ v: GermanViseme; w: number }> = [];
  let i = 0;
  while (i < s.length) {
    const tri = s.slice(i, i + 3);
    const di = s.slice(i, i + 2);
    const ch = s[i];
    if (tri === "sch") {
      out.push({ v: "O", w: 0.65 }, { v: "SS", w: 0.75 });
      i += 3;
      continue;
    }
    if (di === "ei" || di === "ai") {
      out.push({ v: "aa", w: 0.85 }, { v: "I", w: 0.75 });
      i += 2;
      continue;
    }
    if (di === "eu" || di === "äu") {
      out.push({ v: "O", w: 0.85 }, { v: "U", w: 0.7 });
      i += 2;
      continue;
    }
    if (di === "au") {
      out.push({ v: "aa", w: 0.85 }, { v: "U", w: 0.75 });
      i += 2;
      continue;
    }
    if (di === "ie") {
      out.push({ v: "I", w: 1.35 });
      i += 2;
      continue;
    }
    if (di === "ch" || di === "ck") {
      out.push({ v: "KK", w: 0.75 });
      i += 2;
      continue;
    }
    if (di === "ng" || di === "qu") {
      out.push({ v: di === "qu" ? "U" : "DD", w: 0.8 });
      i += 2;
      continue;
    }
    if (di === "pf") {
      out.push({ v: "PP", w: 0.45 }, { v: "FF", w: 0.6 });
      i += 2;
      continue;
    }
    if (ch === "a") out.push({ v: "aa", w: 1.1 });
    else if (ch === "e" || ch === "ä") out.push({ v: "E", w: 1.0 });
    else if (ch === "i" || ch === "y") out.push({ v: "I", w: 1.0 });
    else if (ch === "o") out.push({ v: "O", w: 1.15 });
    else if (ch === "ö") out.push({ v: "O", w: 1.15 });
    else if (ch === "u" || ch === "ü") out.push({ v: "U", w: 1.1 });
    else if (ch === "p" || ch === "b" || ch === "m") out.push({ v: "PP", w: 0.72 });
    else if (ch === "f" || ch === "v" || ch === "w") out.push({ v: "FF", w: 0.68 });
    else if (ch === "s" || ch === "z" || ch === "ß") out.push({ v: "SS", w: 0.72 });
    else if (ch === "t" || ch === "d" || ch === "n" || ch === "l") out.push({ v: "DD", w: 0.62 });
    else if (ch === "k" || ch === "g" || ch === "r" || ch === "j" || ch === "h" || ch === "x") {
      out.push({ v: "KK", w: 0.62 });
    }
    i += 1;
  }
  return out;
}

/**
 * Generates a timed German viseme sequence covering `durationMs`.
 */
export function buildGermanVisemeTimeline(text: string, durationMs: number): VisemeEvent[] {
  const cleaned = text.replace(/[*_`#>~]+/g, "").replace(/\s+/g, " ").trim();
  const tokens = cleaned.split(" ").filter(Boolean);
  if (tokens.length === 0 || durationMs <= 0) return [];

  const raw: Array<{ v: GermanViseme; w: number }> = [];
  for (const tok of tokens) {
    const segs = tokenizeGermanWordToVisemes(tok);
    raw.push(...segs);
    if (/[.!?…]$/.test(tok)) raw.push({ v: "sil", w: 3.1 });
    else if (/[,;:—–]$/.test(tok)) raw.push({ v: "sil", w: 1.7 });
    else raw.push({ v: "sil", w: 0.35 });
  }

  const totalW = raw.reduce((s, r) => s + r.w, 0) || 1;
  const usableMs = Math.max(80, durationMs - 60);
  const events: VisemeEvent[] = [];
  let cursor = 20;
  for (const r of raw) {
    const len = (r.w / totalW) * usableMs;
    events.push({ viseme: r.v, startMs: cursor, endMs: cursor + len });
    cursor += len;
  }
  return events;
}

/**
 * Looks up the ARKit blendshape target at `timeMs` in a viseme timeline,
 * scaled softly by live audio loudness `rms` so silence always closes the lips.
 */
export function sampleVisemeArkit(
  events: VisemeEvent[],
  timeMs: number,
  rms: number,
): ArkitFrame {
  if (events.length === 0 || rms < 0.03) return {};
  // Binary search active event
  let lo = 0;
  let hi = events.length - 1;
  let ev: VisemeEvent | null = null;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    const cur = events[mid];
    if (timeMs < cur.startMs) hi = mid - 1;
    else if (timeMs > cur.endMs) lo = mid + 1;
    else {
      ev = cur;
      break;
    }
  }
  if (!ev || ev.viseme === "sil") {
    // Soft jaw motion if voice is still clearly sounding during timing drift
    const fallbackJaw = clampArkitShape("jawOpen", rms * 0.22);
    return fallbackJaw > 0.02 ? { jawOpen: fallbackJaw } : {};
  }

  const base = VISEME_TARGETS[ev.viseme];
  // Combine viseme identity with real RMS envelope so loud syllables pop cleanly
  const gain = Math.min(1.18, 0.42 + rms * 1.15);
  const out: ArkitFrame = {};
  for (const [k, v] of Object.entries(base)) {
    const key = k as ArkitName;
    out[key] = clampArkitShape(key, (v ?? 0) * gain);
  }
  return out;
}

/**
 * Real-time formant-inspired spectral estimator for live streaming German PCM
 * (Gemini Live 1 WebSocket where full sentence text isn't known upfront).
 */
export function estimateArkitFromSpectrum(
  freqBins: Uint8Array,
  sampleRate: number,
  rms: number,
  timeSec: number,
): ArkitFrame {
  if (rms < 0.035 || freqBins.length < 32) {
    return {};
  }

  const nyquist = sampleRate / 2;
  const binHz = nyquist / freqBins.length;
  const bandAvg = (loHz: number, hiHz: number): number => {
    const lo = Math.max(0, Math.floor(loHz / binHz));
    const hi = Math.min(freqBins.length - 1, Math.ceil(hiHz / binHz));
    if (hi < lo) return 0;
    let sum = 0;
    for (let i = lo; i <= hi; i += 1) sum += freqBins[i];
    return sum / ((hi - lo + 1) * 255);
  };

  const low = bandAvg(90, 320);       // fundamental / nasals (m, n, ng)
  const f1 = bandAvg(320, 880);       // vowel openness (a, ä, e, o)
  const f2Low = bandAvg(760, 1320);   // rounded back vowels (o, u, au)
  const f2High = bandAvg(1450, 2750); // spread front vowels (i, e, ei)
  const fric = bandAvg(3000, 7400);   // sibilants & fricatives (s, sch, ch, f)

  const energy = Math.min(1, rms * 1.45);
  const vowelBalance = f2High - f2Low;
  const roundness = Math.max(0, Math.min(1, (f2Low - f2High * 0.65) * 3.1));
  const spread = Math.max(0, Math.min(1, (vowelBalance + 0.03) * 3.0));
  const fricative = Math.max(0, Math.min(1, (fric - low * 0.25) * 3.2));

  // Add subtle syllable-rate articulation wobble so sustained tones stay alive
  const cadence = 0.88 + 0.12 * Math.sin(timeSec * 17.3);
  const jawOpenRaw =
    (energy * 0.30 + f1 * 0.42 - fricative * 0.10 - (low > f1 * 1.65 ? 0.10 : 0)) *
    cadence;

  const out: ArkitFrame = {
    jawOpen: clampArkitShape("jawOpen", jawOpenRaw),
    mouthFunnel: clampArkitShape("mouthFunnel", roundness * energy * 0.38 + fricative * 0.08),
    mouthPucker: clampArkitShape("mouthPucker", roundness * energy * 0.30),
    mouthStretchLeft: clampArkitShape("mouthStretchLeft", spread * energy * 0.24 + fricative * 0.10),
    mouthStretchRight: clampArkitShape("mouthStretchRight", spread * energy * 0.24 + fricative * 0.10),
    mouthShrugUpper: clampArkitShape("mouthShrugUpper", fricative * 0.22),
    mouthUpperUpLeft: clampArkitShape("mouthUpperUpLeft", fricative * 0.15 + f1 * 0.06),
    mouthUpperUpRight: clampArkitShape("mouthUpperUpRight", fricative * 0.15 + f1 * 0.06),
    mouthLowerDownLeft: clampArkitShape("mouthLowerDownLeft", Math.max(0, f1 - 0.14) * 0.22),
    mouthLowerDownRight: clampArkitShape("mouthLowerDownRight", Math.max(0, f1 - 0.14) * 0.22),
    // Subtle eyebrow lift tied to vocal emphasis peaks
    browInnerUp: clampArkitShape("browInnerUp", Math.max(0, energy - 0.45) * 0.42),
    browOuterUpLeft: clampArkitShape("browOuterUpLeft", Math.max(0, energy - 0.50) * 0.32),
    browOuterUpRight: clampArkitShape("browOuterUpRight", Math.max(0, energy - 0.50) * 0.32),
  };

  // Bilabial/nasal dip gently presses lips together briefly
  if (low > 0.18 && f1 < 0.12 && rms > 0.04) {
    out.mouthPressLeft = clampArkitShape("mouthPressLeft", 0.24);
    out.mouthPressRight = clampArkitShape("mouthPressRight", 0.24);
    out.mouthClose = clampArkitShape("mouthClose", 0.22);
    out.jawOpen = clampArkitShape("jawOpen", 0.03);
  }

  return out;
}

/**
 * Exponentially smooths current ARKit frame toward `target` (fast attack, smooth release).
 */
export function stepArkitSmoothing(
  current: Record<string, number>,
  target: ArkitFrame,
  dtSec: number,
  mouthKeys: readonly ArkitName[],
): void {
  const clampedDt = Math.min(0.08, Math.max(0.001, dtSec));
  for (const key of mouthKeys) {
    const tgt = target[key] ?? 0;
    const prev = current[key] ?? 0;
    // Fast opening (~22/s), slightly softer closing (~14/s) matches natural speech muscles
    const rate = tgt > prev ? 24 : 15;
    const alpha = 1 - Math.exp(-rate * clampedDt);
    const next = prev + (tgt - prev) * alpha;
    current[key] = next < 0.002 ? 0 : next;
  }
}

export const SMOOTHED_SPEECH_KEYS: readonly ArkitName[] = [
  "jawOpen",
  "jawForward",
  "mouthClose",
  "mouthFunnel",
  "mouthPucker",
  "mouthPressLeft",
  "mouthPressRight",
  "mouthStretchLeft",
  "mouthStretchRight",
  "mouthSmileLeft",
  "mouthSmileRight",
  "mouthLowerDownLeft",
  "mouthLowerDownRight",
  "mouthUpperUpLeft",
  "mouthUpperUpRight",
  "mouthRollLower",
  "mouthRollUpper",
  "mouthShrugLower",
  "mouthShrugUpper",
  "browInnerUp",
  "browOuterUpLeft",
  "browOuterUpRight",
] as const;
