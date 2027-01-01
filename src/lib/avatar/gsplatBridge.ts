/**
 * Real-time photorealistic 3D Gaussian Splatting Avatar Bridge
 * powered by `@myned-ai/gsplat-flame-avatar-renderer` (MIT, zero API key, unlimited free).
 *
 * Features:
 *  - Real human 3D Gaussian Splatting heads (Jane, Jack, Sasha, John) — NOT cartoon GLBs!
 *  - Transparent WebGL2 canvas layered over a crisp blurred studio backdrop.
 *  - Camera bust crop that hides soft bottom splat edges cleanly at viewport bottom.
 *  - Natural blinking, micro eye-gaze drift, warm Duchenne smile, Listening/Thinking/Speaking
 *    FACS expressions, and gentle speech-synced head nods/sway.
 *  - Dual-mode German lip-sync:
 *      1. Turn-by-turn TTS (`speakBlob`): German grapheme→viseme timeline + Web Audio FFT RMS
 *      2. Gemini Live 1 streaming (`updateLiveSpectrum`): real-time formant-driven ARKit shapes
 *  - CacheStorage caching for optional remote avatar ZIP bundles (keeps Web OTA < 80 MB).
 */

import { AVATAR_PERSONAS } from "../../../shared/constants.ts";
import type { AvatarPersonaId } from "../../../shared/types.ts";
import { assetUrl } from "../assets.ts";
import {
  ARKIT_NAMES,
  SMOOTHED_SPEECH_KEYS,
  type ArkitFrame,
  type ArkitName,
  buildGermanVisemeTimeline,
  createNeutralArkitFrame,
  estimateArkitFromSpectrum,
  sampleVisemeArkit,
  stepArkitSmoothing,
} from "./germanArkitLipsync.ts";
import {
  NeuralLiveLipsyncQueue,
  inferNeuralArkitFromAudioBuffer,
  isNeuralLipsyncAvailable,
  type NeuralArkitSequence,
} from "./wav2arkitClient.ts";

export type GsplatStatus = "idle" | "loading" | "ready" | "error";
export type GsplatMood = "neutral" | "happy" | "listening" | "thinking" | "speaking";

interface PerspectiveCameraLike {
  isPerspectiveCamera?: boolean;
  aspect: number;
  setViewOffset: (
    fullWidth: number,
    fullHeight: number,
    x: number,
    y: number,
    width: number,
    height: number,
  ) => void;
}

interface GsplatRendererInstance {
  viewer?: {
    camera?: PerspectiveCameraLike;
  };
  dispose?: () => void;
  _getOverridableBones?: () => Record<string, unknown> | null;
}

const BUST_FRAME = { centerY: 0.455, height: 0.45 };
const DEG = Math.PI / 180;
const BLINK_PATTERNS = [
  [0.1, 0.32, 0.72, 1.0, 0.72, 0.32, 0.1],
  [0.15, 0.42, 0.85, 1.0, 0.65, 0.28, 0.1],
  [0.12, 0.36, 0.78, 1.0, 0.78, 0.36, 0.12],
  [0.2, 0.52, 0.92, 1.0, 0.72, 0.32, 0.06],
];

const MOOD_OFFSETS: Record<GsplatMood, ArkitFrame> = {
  neutral: {
    mouthSmileLeft: 0.16,
    mouthSmileRight: 0.16,
    cheekSquintLeft: 0.18,
    cheekSquintRight: 0.18,
  },
  happy: {
    mouthSmileLeft: 0.32,
    mouthSmileRight: 0.32,
    cheekSquintLeft: 0.46,
    cheekSquintRight: 0.46,
    eyeSquintLeft: 0.28,
    eyeSquintRight: 0.28,
  },
  listening: {
    mouthSmileLeft: 0.22,
    mouthSmileRight: 0.22,
    cheekSquintLeft: 0.24,
    cheekSquintRight: 0.24,
    browInnerUp: 0.14,
    browOuterUpLeft: 0.10,
    browOuterUpRight: 0.10,
  },
  thinking: {
    browDownLeft: 0.34,
    browOuterUpRight: 0.36,
    browInnerUp: 0.16,
    eyeSquintLeft: 0.22,
    mouthPressLeft: 0.24,
    mouthPressRight: 0.24,
    mouthLeft: 0.16,
    eyeLookUpLeft: 0.28,
    eyeLookUpRight: 0.28,
    eyeLookOutLeft: 0.22,
    eyeLookInRight: 0.22,
  },
  speaking: {
    mouthSmileLeft: 0.16,
    mouthSmileRight: 0.16,
    cheekSquintLeft: 0.22,
    cheekSquintRight: 0.22,
  },
};

const ASSET_CACHE_NAME = "deutschdeck-gsplat-avatars-v1";

// Scoped WebGL transparency interceptor so the studio backdrop renders cleanly behind the head.
const transparentContainers = new Set<HTMLElement>();
let originalGetContext: typeof HTMLCanvasElement.prototype.getContext | null = null;

function isInsideTransparentContainer(canvas: HTMLCanvasElement): boolean {
  for (const el of transparentContainers) {
    if (el.contains(canvas)) return true;
  }
  return false;
}

async function withTransparentCanvas<T>(container: HTMLElement, run: () => Promise<T>): Promise<T> {
  transparentContainers.add(container);
  if (!originalGetContext) {
    const orig = HTMLCanvasElement.prototype.getContext;
    originalGetContext = orig;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      contextId: string,
      attributes?: Record<string, unknown>,
    ) {
      if (!contextId.startsWith("webgl") || !isInsideTransparentContainer(this)) {
        return orig.call(this, contextId, attributes);
      }
      const gl = orig.call(this, contextId, {
        ...attributes,
        alpha: true,
        premultipliedAlpha: true,
      }) as WebGLRenderingContext | WebGL2RenderingContext | null;
      if (gl) {
        const cc = gl.clearColor.bind(gl);
        gl.clearColor = () => cc(0, 0, 0, 0);
      }
      return gl;
    } as typeof HTMLCanvasElement.prototype.getContext;
  }
  try {
    return await run();
  } finally {
    transparentContainers.delete(container);
    if (transparentContainers.size === 0 && originalGetContext) {
      HTMLCanvasElement.prototype.getContext = originalGetContext;
      originalGetContext = null;
    }
  }
}

function supportsWebGL2(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(window.WebGL2RenderingContext && c.getContext("webgl2"));
  } catch {
    return false;
  }
}

async function resolveCachedZipObjectUrl(
  url: string,
  onProgress?: (pct: number) => void,
): Promise<{ url: string; revoke: boolean }> {
  const isRemote = /^https?:\/\//i.test(url);
  if (!isRemote) {
    return { url, revoke: false };
  }

  try {
    if (typeof caches !== "undefined") {
      const cache = await caches.open(ASSET_CACHE_NAME);
      const hit = await cache.match(url);
      if (hit) {
        const blob = await hit.blob();
        return { url: URL.createObjectURL(blob), revoke: true };
      }
    }
  } catch {
    // Cache Storage unavailable — fall through to network fetch
  }

  const res = await fetch(url, { mode: "cors" });
  if (!res.ok) {
    throw new Error(`Avatar asset download failed (${res.status}).`);
  }

  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(ASSET_CACHE_NAME);
      await cache.put(url, res.clone());
    } catch {
      // Non-fatal
    }
  }

  if (res.body && onProgress) {
    const total = Number(res.headers.get("content-length") ?? 0);
    const reader = res.body.getReader();
    const chunks: Uint8Array[] = [];
    let loaded = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      loaded += value.byteLength;
      if (total > 0) onProgress(Math.min(100, Math.round((loaded / total) * 100)));
    }
    const merged = new Uint8Array(loaded);
    let offset = 0;
    for (const chunk of chunks) {
      merged.set(chunk, offset);
      offset += chunk.byteLength;
    }
    return { url: URL.createObjectURL(new Blob([merged], { type: "application/zip" })), revoke: true };
  }

  const blob = await res.blob();
  return { url: URL.createObjectURL(blob), revoke: true };
}

export class GsplatAvatarBridge {
  private renderer: GsplatRendererInstance | null = null;
  private slotEl: HTMLDivElement | null = null;
  private status: GsplatStatus = "idle";
  private loadedPersona: AvatarPersonaId | null = null;
  private loadSeq = 0;
  private objectUrlToRevoke: string | null = null;
  private revealTimer: number | null = null;
  private revealed = false;

  private mood: GsplatMood = "neutral";
  private isSpeaking = false;

  private readonly speechCurrent = createNeutralArkitFrame();
  private speechTarget: ArkitFrame = {};
  private lastSpeechUpdateMs = 0;

  private readonly moodCurrent: Record<string, number> = {};
  private lastMoodTimeMs = 0;

  // Blink state
  private lastBlinkTime = 0;
  private nextBlinkInterval = 2200;
  private blinkFrame = -1;
  private blinkFrameTime = 0;
  private blinkPattern = BLINK_PATTERNS[0];
  private blinkIntensity = 1.0;

  // Head sway state
  private swayAmount = 0;
  private swayMouth = 0;
  private lastSwayTime = 0;
  private swayBone: string | null | undefined = undefined;
  private readonly swayPhase = [Math.random(), Math.random(), Math.random(), Math.random()].map(
    (p) => p * Math.PI * 2,
  );

  // Subtle idle eye gaze micro-drift
  private gazeX = 0;
  private gazeY = 0;
  private gazeTargetX = 0;
  private gazeTargetY = 0;
  private nextGazeShiftMs = 0;

  // Turn-by-turn TTS audio state
  private audioCtx: AudioContext | null = null;
  private audioEl: HTMLAudioElement | null = null;
  private audioBlobUrl: string | null = null;
  private audioRafId: number | null = null;
  private neuralTimeline: NeuralArkitSequence | null = null;
  private liveNeuralQueue = new NeuralLiveLipsyncQueue();
  private lastNeuralFrame: Float32Array | null = null;
  private lastNeuralAtMs = 0;

  private onStatus?: (status: GsplatStatus, message?: string) => void;
  private onSpeakingChange?: (speaking: boolean) => void;
  private onLevel?: (level: number) => void;

  constructor(opts?: {
    onStatus?: (status: GsplatStatus, message?: string) => void;
    onSpeakingChange?: (speaking: boolean) => void;
    onLevel?: (level: number) => void;
  }) {
    this.onStatus = opts?.onStatus;
    this.onSpeakingChange = opts?.onSpeakingChange;
    this.onLevel = opts?.onLevel;
  }

  /** Updates React callbacks safely across persona switches (prevents stale cancelled closures). */
  setCallbacks(opts: {
    onStatus?: (status: GsplatStatus, message?: string) => void;
    onSpeakingChange?: (speaking: boolean) => void;
    onLevel?: (level: number) => void;
  }): void {
    this.onStatus = opts.onStatus;
    this.onSpeakingChange = opts.onSpeakingChange;
    this.onLevel = opts.onLevel;
  }

  getStatus(): GsplatStatus {
    return this.status;
  }

  isRevealed(): boolean {
    return this.revealed;
  }

  private setStatus(status: GsplatStatus, message?: string): void {
    this.status = status;
    this.onStatus?.(status, message);
  }

  async load(container: HTMLElement, personaId: AvatarPersonaId): Promise<void> {
    if (!supportsWebGL2()) {
      const msg = "WebGL2 is unavailable on this device.";
      this.setStatus("error", msg);
      throw new Error(msg);
    }

    if (this.renderer && this.loadedPersona === personaId && this.status === "ready") {
      return;
    }

    const seq = ++this.loadSeq;
    this.destroyRenderer();
    this.revealed = false;
    this.swayBone = undefined;

    const persona = AVATAR_PERSONAS[personaId] ?? AVATAR_PERSONAS.anna;
    this.setStatus("loading", `Loading ${persona.name}…`);

    try {
      const rawUrl = /^https?:\/\//i.test(persona.gsplatUrl)
        ? persona.gsplatUrl
        : assetUrl(persona.gsplatUrl);

      const resolved = await resolveCachedZipObjectUrl(rawUrl, (pct) => {
        if (seq === this.loadSeq) {
          this.setStatus("loading", `Downloading ${persona.name} (${pct}%)…`);
        }
      });

      if (seq !== this.loadSeq) {
        if (resolved.revoke) URL.revokeObjectURL(resolved.url);
        return;
      }

      if (resolved.revoke) this.objectUrlToRevoke = resolved.url;

      const mod = await import("@myned-ai/gsplat-flame-avatar-renderer");
      if (seq !== this.loadSeq) return;

      const RendererClass = mod.GaussianSplatRenderer as unknown as {
        create?: (
          el: HTMLElement,
          path: string,
          opts: Record<string, unknown>,
        ) => Promise<GsplatRendererInstance>;
        getInstance: (
          el: HTMLElement,
          path: string,
          opts: Record<string, unknown>,
        ) => Promise<GsplatRendererInstance>;
      };

      const slot = document.createElement("div");
      slot.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
      container.appendChild(slot);
      this.slotEl = slot;

      const renderer = await withTransparentCanvas(slot, () => {
        const opts = {
          getChatState: () => "Idle",
          getExpressionData: () => this.getExpressionFrame(),
          getNeckPose: () => this.getHeadSway(),
          loadProgress: (p: number) => {
            if (seq === this.loadSeq && typeof p === "number" && p > 0) {
              this.setStatus(
                "loading",
                `Loading ${persona.name} (${Math.min(100, Math.round(p * (p <= 1 ? 100 : 1)))}%)…`,
              );
            }
          },
        };
        if (typeof RendererClass.create === "function") {
          return RendererClass.create(slot, resolved.url, opts);
        }
        return RendererClass.getInstance(slot, resolved.url, opts);
      });

      if (seq !== this.loadSeq) {
        try {
          void Promise.resolve(renderer.dispose?.()).catch(() => {});
        } catch {
          // ignore
        }
        slot.remove();
        return;
      }

      this.renderer = renderer;
      this.loadedPersona = personaId;
      this.frameBust();

      // Let the renderer's gradual splat fade-in finish (~2.3s) behind the crisp matching poster
      // so the user never sees a blurry half-revealed head.
      this.revealTimer = window.setTimeout(() => {
        if (seq !== this.loadSeq) return;
        this.revealed = true;
        this.setStatus("ready");
      }, 2400);
    } catch (err) {
      if (seq !== this.loadSeq) return;
      const msg =
        err instanceof Error ? err.message : "Could not load photorealistic 3D avatar.";
      this.setStatus("error", msg);
      throw err;
    }
  }

  private frameBust(): void {
    const cam = this.renderer?.viewer?.camera;
    if (!cam?.isPerspectiveCamera) return;
    const zoom = 1 / BUST_FRAME.height;
    const aspect = cam.aspect || 4 / 3;
    cam.setViewOffset(
      aspect * zoom,
      zoom,
      (aspect * zoom - aspect) / 2,
      BUST_FRAME.centerY * zoom - 0.5,
      aspect,
      1,
    );
  }

  setMood(mood: GsplatMood): void {
    this.mood = mood;
  }

  /**
   * Queues live 24 kHz PCM16-decoded audio from Gemini Live 1 through local `wav2arkit_cpu`
   * neural 52-blendshape inference (aligned strictly to Web Audio playback time).
   */
  enqueueLivePcm24k(samples24k: Float32Array, playStartOffsetMs: number): void {
    this.liveNeuralQueue.enqueuePcm24k(samples24k, playStartOffsetMs);
    this.isSpeaking = true;
    this.lastSpeechUpdateMs = performance.now();
  }

  /**
   * Drives fallback ARKit mouth/lip/brow shapes from Gemini Live 1 Web Audio spectrum
   * whenever neural wav2arkit frames aren't available.
   */
  updateLiveSpectrum(freqBins: Uint8Array, sampleRate: number, rms: number): void {
    const nowSec = performance.now() / 1000;
    this.speechTarget = estimateArkitFromSpectrum(freqBins, sampleRate, rms, nowSec);
    this.lastSpeechUpdateMs = performance.now();
    this.isSpeaking = rms >= 0.03;
  }

  clearLiveSpeech(): void {
    this.speechTarget = {};
    this.lastNeuralFrame = null;
    this.liveNeuralQueue.clear();
    this.isSpeaking = false;
  }

  /**
   * Plays an audio blob (Gemini 3.8 TTS / Edge Neural / Fish Audio) synced frame-for-frame
   * to `wav2arkit_cpu` neural 30 fps 52-blendshape lip-sync (with automatic viseme fallback).
   */
  async speakBlob(blob: Blob, text: string): Promise<void> {
    this.stopSpeaking();

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    this.audioCtx = ctx;

    // Decode & precompute exact neural 30 fps ARKit motion before playback starts (~50–250 ms)
    let timeline = buildGermanVisemeTimeline(text, 2500);
    try {
      const ab = await blob.arrayBuffer();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      timeline = buildGermanVisemeTimeline(text, decoded.duration * 1000);
      if (await isNeuralLipsyncAvailable()) {
        this.neuralTimeline = await inferNeuralArkitFromAudioBuffer(decoded);
      }
    } catch {
      this.neuralTimeline = null;
    }

    // Bail cleanly if another utterance interrupted during neural inference
    if (this.audioCtx !== ctx) {
      ctx.close().catch(() => {});
      return;
    }

    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.crossOrigin = "anonymous";
    this.audioEl = audio;
    this.audioBlobUrl = url;

    let analyser: AnalyserNode | null = null;
    try {
      const src = ctx.createMediaElementSource(audio);
      analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.52;
      src.connect(analyser);
      analyser.connect(ctx.destination);
    } catch {
      analyser = null;
    }

    const timeBins = new Uint8Array(analyser ? analyser.fftSize : 256);
    const freqBins = new Uint8Array(analyser ? analyser.frequencyBinCount : 128);

    audio.onloadedmetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0 && !this.neuralTimeline) {
        timeline = buildGermanVisemeTimeline(text, audio.duration * 1000);
      }
    };

    const tick = () => {
      if (!this.audioEl || this.audioEl !== audio || audio.paused || audio.ended) {
        return;
      }
      let rms = 0;
      if (analyser) {
        analyser.getByteTimeDomainData(timeBins);
        analyser.getByteFrequencyData(freqBins);
        let sum = 0;
        for (let i = 0; i < timeBins.length; i += 1) {
          const n = (timeBins[i] - 128) / 128;
          sum += n * n;
        }
        rms = Math.min(1, Math.sqrt(sum / timeBins.length) * 4.4);
      }
      this.onLevel?.(rms);

      // Prefer exact frame-locked neural wav2arkit 52-blendshape prediction!
      if (this.neuralTimeline && this.neuralTimeline.frames > 0) {
        const fIdx = Math.min(
          this.neuralTimeline.frames - 1,
          Math.max(0, Math.floor(audio.currentTime * this.neuralTimeline.fps)),
        );
        this.lastNeuralFrame = this.neuralTimeline.data.subarray(fIdx * 52, fIdx * 52 + 52);
        this.lastNeuralAtMs = performance.now();
        this.lastSpeechUpdateMs = this.lastNeuralAtMs;
      } else {
        const ms = audio.currentTime * 1000;
        const visemeTarget = sampleVisemeArkit(timeline, ms, rms);
        if (analyser && rms > 0.04) {
          const specTarget = estimateArkitFromSpectrum(
            freqBins,
            ctx.sampleRate,
            rms,
            audio.currentTime,
          );
          const blended: ArkitFrame = { ...visemeTarget };
          for (const key of SMOOTHED_SPEECH_KEYS) {
            const v = visemeTarget[key] ?? 0;
            const s = specTarget[key] ?? 0;
            if (v > 0 || s > 0) blended[key] = v * 0.65 + s * 0.35;
          }
          this.speechTarget = blended;
        } else {
          this.speechTarget = visemeTarget;
        }
        this.lastSpeechUpdateMs = performance.now();
      }
      this.audioRafId = window.requestAnimationFrame(tick);
    };

    await new Promise<void>((resolve) => {
      const finish = () => {
        if (this.audioEl === audio) {
          this.stopSpeaking();
        }
        resolve();
      };
      audio.onplay = () => {
        if (ctx.state === "suspended") ctx.resume().catch(() => {});
        this.isSpeaking = true;
        this.onSpeakingChange?.(true);
        this.audioRafId = window.requestAnimationFrame(tick);
      };
      audio.onended = finish;
      audio.onerror = finish;
      audio.play().catch(finish);
    });
  }

  stopSpeaking(): void {
    if (this.audioRafId !== null) {
      window.cancelAnimationFrame(this.audioRafId);
      this.audioRafId = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
      this.audioEl.src = "";
      this.audioEl = null;
    }
    if (this.audioBlobUrl) {
      URL.revokeObjectURL(this.audioBlobUrl);
      this.audioBlobUrl = null;
    }
    if (this.audioCtx && this.audioCtx.state !== "closed") {
      this.audioCtx.close().catch(() => {});
    }
    this.audioCtx = null;
    this.neuralTimeline = null;
    this.lastNeuralFrame = null;
    this.liveNeuralQueue.clear();
    this.speechTarget = {};
    this.isSpeaking = false;
    this.onLevel?.(0);
    this.onSpeakingChange?.(false);
  }

  private getExpressionFrame(): Record<string, number> {
    const now = performance.now();

    // Check live Gemini Live neural queue first
    const liveVec = this.liveNeuralQueue.sample(now);
    const neuralVec =
      liveVec ||
      (this.lastNeuralFrame && now - this.lastNeuralAtMs <= 220
        ? this.lastNeuralFrame
        : null);

    // Auto-clear stale live speech if stream paused without explicit flush
    if (!neuralVec && now - this.lastSpeechUpdateMs > 260 && Object.keys(this.speechTarget).length > 0) {
      this.speechTarget = {};
      if (!this.audioEl) this.isSpeaking = false;
    }

    const dt = this.lastMoodTimeMs ? Math.min(0.08, (now - this.lastMoodTimeMs) / 1000) : 0.016;
    this.lastMoodTimeMs = now;

    const out: Record<string, number> = {};
    if (neuralVec && neuralVec.length >= 52) {
      // Exact Wav2Vec2 + LAM_Audio2Exp 52-blendshape frame (already saturated via MOUTH_GAIN=10, MOUTH_MAX=0.4)
      for (let i = 0; i < 52; i += 1) {
        out[ARKIT_NAMES[i]] = neuralVec[i];
      }
      // Keep cached jaw value in sync for head-nod coupling
      this.speechCurrent.jawOpen = out.jawOpen ?? 0;
    } else {
      stepArkitSmoothing(this.speechCurrent, this.speechTarget, dt, SMOOTHED_SPEECH_KEYS);
      Object.assign(out, this.speechCurrent);
    }

    // Blend FACS mood offsets cleanly underneath speech
    const activeMood: GsplatMood = this.isSpeaking ? "speaking" : this.mood;
    const moodTarget = MOOD_OFFSETS[activeMood] ?? MOOD_OFFSETS.neutral;
    const ease = 1 - Math.exp(-6.5 * dt);
    const moodKeys = new Set([...Object.keys(this.moodCurrent), ...Object.keys(moodTarget)]);
    for (const k of moodKeys) {
      const targetVal = (moodTarget as Record<string, number>)[k] ?? 0;
      const curVal = (this.moodCurrent[k] ?? 0) + (targetVal - (this.moodCurrent[k] ?? 0)) * ease;
      if (targetVal === 0 && Math.abs(curVal) < 0.002) {
        delete this.moodCurrent[k];
        continue;
      }
      this.moodCurrent[k] = curVal;
      out[k] = Math.max(0, Math.min(1, Math.max(out[k] ?? 0, curVal)));
    }

    // Subtle natural eye micro-saccades (keeps the person feeling present, never staring dead)
    if (activeMood !== "thinking") {
      if (now >= this.nextGazeShiftMs) {
        this.gazeTargetX = (Math.random() - 0.5) * 0.16;
        this.gazeTargetY = (Math.random() - 0.5) * 0.10;
        this.nextGazeShiftMs = now + 1800 + Math.random() * 2400;
      }
      const gEase = 1 - Math.exp(-5 * dt);
      this.gazeX += (this.gazeTargetX - this.gazeX) * gEase;
      this.gazeY += (this.gazeTargetY - this.gazeY) * gEase;
      if (this.gazeX > 0.005) {
        out.eyeLookOutLeft = Math.max(out.eyeLookOutLeft ?? 0, this.gazeX);
        out.eyeLookInRight = Math.max(out.eyeLookInRight ?? 0, this.gazeX);
      } else if (this.gazeX < -0.005) {
        out.eyeLookInLeft = Math.max(out.eyeLookInLeft ?? 0, -this.gazeX);
        out.eyeLookOutRight = Math.max(out.eyeLookOutRight ?? 0, -this.gazeX);
      }
      if (this.gazeY > 0.005) {
        out.eyeLookUpLeft = Math.max(out.eyeLookUpLeft ?? 0, this.gazeY);
        out.eyeLookUpRight = Math.max(out.eyeLookUpRight ?? 0, this.gazeY);
      } else if (this.gazeY < -0.005) {
        out.eyeLookDownLeft = Math.max(out.eyeLookDownLeft ?? 0, -this.gazeY);
        out.eyeLookDownRight = Math.max(out.eyeLookDownRight ?? 0, -this.gazeY);
      }
    }

    // Natural randomized blinking (always active, faster while speaking)
    const minInt = this.isSpeaking ? 1300 : 2100;
    const maxInt = this.isSpeaking ? 3200 : 4100;
    if (this.blinkFrame === -1 && now - this.lastBlinkTime >= this.nextBlinkInterval) {
      this.blinkFrame = 0;
      this.blinkFrameTime = now;
      this.blinkPattern = BLINK_PATTERNS[Math.floor(Math.random() * BLINK_PATTERNS.length)];
      this.blinkIntensity = 0.85 + Math.random() * 0.15;
      this.nextBlinkInterval = minInt + Math.random() * (maxInt - minInt);
    }
    if (this.blinkFrame >= 0 && this.blinkFrame < 7) {
      const val = this.blinkPattern[this.blinkFrame] * this.blinkIntensity;
      out.eyeBlinkLeft = val;
      out.eyeBlinkRight = val;
      if (now - this.blinkFrameTime >= 33) {
        this.blinkFrame += 1;
        this.blinkFrameTime = now;
        if (this.blinkFrame >= 7) {
          this.blinkFrame = -1;
          this.lastBlinkTime = now;
        }
      }
    } else {
      out.eyeBlinkLeft = 0;
      out.eyeBlinkRight = 0;
    }

    return out;
  }

  private getHeadSway(): Record<string, [number, number, number]> | null {
    if (this.swayBone === undefined) {
      const bones = this.renderer?._getOverridableBones?.();
      if (!bones) return null;
      this.swayBone = "neck" in bones ? "neck" : "head" in bones ? "head" : null;
    }
    if (!this.swayBone) return null;

    const now = performance.now();
    const dt = this.lastSwayTime ? Math.min(0.1, (now - this.lastSwayTime) / 1000) : 0;
    this.lastSwayTime = now;

    // Gentle living presence even while listening, fuller natural motion when speaking
    const targetAmt = this.isSpeaking ? 1.0 : this.mood === "listening" ? 0.55 : 0.32;
    this.swayAmount += (targetAmt - this.swayAmount) * (1 - Math.exp(-3.8 * dt));
    const jaw = this.speechCurrent.jawOpen ?? 0;
    this.swayMouth += (jaw - this.swayMouth) * (1 - Math.exp(-10 * dt));

    const t = now / 1000;
    const [p0, p1, p2, p3] = this.swayPhase;
    const a = this.swayAmount;
    const yaw =
      2.1 * DEG * a * (0.62 * Math.sin(2 * Math.PI * 0.29 * t + p0) + 0.38 * Math.sin(2 * Math.PI * 0.51 * t + p1));
    const roll = 1.15 * DEG * a * Math.sin(2 * Math.PI * 0.21 * t + p2);
    const speechNod = (this.isSpeaking ? 1.9 * DEG : 0) * Math.min(1, this.swayMouth / 0.35);
    const listenNod = this.mood === "listening" ? 0.8 * DEG * Math.sin(2 * Math.PI * 0.35 * t) : 0;
    const pitch = 1.1 * DEG * a * Math.sin(2 * Math.PI * 0.37 * t + p3) + speechNod + listenNod;

    return { [this.swayBone]: [pitch, yaw, roll] };
  }

  private destroyRenderer(): void {
    if (this.revealTimer !== null) {
      window.clearTimeout(this.revealTimer);
      this.revealTimer = null;
    }
    const oldRenderer = this.renderer;
    const oldSlot = this.slotEl;
    const oldUrl = this.objectUrlToRevoke;
    this.renderer = null;
    this.slotEl = null;
    this.objectUrlToRevoke = null;
    this.loadedPersona = null;
    this.revealed = false;

    if (oldSlot) {
      // Hide immediately so crossfade looks spotless while async dispose tears down WebGL
      oldSlot.style.visibility = "hidden";
      oldSlot.style.pointerEvents = "none";
    }
    if (oldRenderer) {
      try {
        void Promise.resolve(oldRenderer.dispose?.())
          .catch(() => {})
          .finally(() => {
            oldSlot?.remove();
            if (oldUrl) URL.revokeObjectURL(oldUrl);
          });
      } catch {
        oldSlot?.remove();
        if (oldUrl) URL.revokeObjectURL(oldUrl);
      }
    } else {
      oldSlot?.remove();
      if (oldUrl) URL.revokeObjectURL(oldUrl);
    }
  }

  dispose(): void {
    this.loadSeq += 1;
    this.liveNeuralQueue.dispose();
    this.stopSpeaking();
    this.destroyRenderer();
    this.status = "idle";
  }
}

export type { ArkitName };
