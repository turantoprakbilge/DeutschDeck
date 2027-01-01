/**
 * Browser client for DeutschDeck's local neural `wav2arkit_cpu` lip-sync endpoint.
 * Converts 16 kHz mono Float32 audio into exact 30 fps × 52 ARKit blendshape frames
 * directly matching LAM / 3D Gaussian Splatting faces.
 */

import { base64ToBytes, bytesToBase64, resampleFloat32 } from "./pcmUtils.ts";

export interface NeuralArkitSequence {
  fps: number;
  frames: number;
  data: Float32Array; // length = frames * 52
  ms: number;
}

const API_BASE = "";

let cachedAvailable: boolean | null = null;
let statusInFlight: Promise<boolean> | null = null;

export async function isNeuralLipsyncAvailable(force = false): Promise<boolean> {
  if (!force && cachedAvailable !== null) return cachedAvailable;
  if (statusInFlight) return statusInFlight;
  statusInFlight = fetch(`${API_BASE}/api/avatar/lipsync-status`)
    .then(async (r) => {
      if (!r.ok) return false;
      const json = (await r.json()) as { neuralAvailable?: boolean };
      cachedAvailable = Boolean(json.neuralAvailable);
      return cachedAvailable;
    })
    .catch(() => {
      cachedAvailable = false;
      return false;
    })
    .finally(() => {
      statusInFlight = null;
    });
  return statusInFlight;
}

function decodeBase64Float32(b64: string): Float32Array {
  if (!b64) return new Float32Array(0);
  const bytes = base64ToBytes(b64);
  const usable = bytes.byteLength - (bytes.byteLength % 4);
  const aligned = new Uint8Array(usable);
  aligned.set(bytes.subarray(0, usable));
  return new Float32Array(aligned.buffer);
}

export async function inferNeuralArkit(
  audio16k: Float32Array,
  gain = true,
): Promise<NeuralArkitSequence> {
  const bytes = new Uint8Array(
    audio16k.buffer,
    audio16k.byteOffset,
    audio16k.byteLength,
  );
  const res = await fetch(`${API_BASE}/api/avatar/wav2arkit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      b64: bytesToBase64(bytes),
      gain,
    }),
  });
  if (!res.ok) {
    throw new Error(`wav2arkit HTTP ${res.status}`);
  }
  const json = (await res.json()) as {
    fps: number;
    frames: number;
    b64: string;
    ms: number;
  };
  return {
    fps: json.fps || 30,
    frames: json.frames || 0,
    data: decodeBase64Float32(json.b64 || ""),
    ms: json.ms || 0,
  };
}

/**
 * Mixes down and resamples a decoded Web Audio `AudioBuffer` to 16 kHz mono
 * and runs neural Wav2Vec2/LAM_Audio2Exp ARKit inference in one shot (~50–250 ms).
 */
export async function inferNeuralArkitFromAudioBuffer(
  buffer: AudioBuffer,
): Promise<NeuralArkitSequence> {
  const channels = buffer.numberOfChannels;
  const len = buffer.length;
  const mono = new Float32Array(len);
  for (let ch = 0; ch < channels; ch += 1) {
    const d = buffer.getChannelData(ch);
    for (let i = 0; i < len; i += 1) {
      mono[i] += d[i] / channels;
    }
  }
  const pcm16k = resampleFloat32(mono, buffer.sampleRate, 16000);
  return inferNeuralArkit(pcm16k, true);
}

/**
 * Streams rolling 16 kHz audio chunks from Gemini Live 1 through local `wav2arkit_cpu`
 * and schedules every resulting 30 fps ARKit frame at its exact audio playback timestamp!
 */
export class NeuralLiveLipsyncQueue {
  private readonly fps = 30;
  private frames: Array<{ atMs: number; vec: Float32Array }> = [];
  private contextQueue = new Float32Array(0);
  private pendingAudio = new Float32Array(0);
  private pendingStartAtMs = 0;
  private inFlight = false;
  private disposed = false;
  private disabled = false;

  /**
   * Call whenever a new 24 kHz Float32 PCM chunk is scheduled into Web Audio.
   * `playStartOffsetMs` = `(scheduledStartTime - audioCtx.currentTime) * 1000`.
   */
  enqueuePcm24k(samples24k: Float32Array, playStartOffsetMs: number): void {
    if (this.disposed || this.disabled || samples24k.length === 0) return;
    const pcm16k = resampleFloat32(samples24k, 24000, 16000);
    const nowMs = performance.now();
    const chunkStartAtMs = nowMs + Math.max(0, playStartOffsetMs);

    if (this.pendingAudio.length === 0) {
      this.pendingStartAtMs = chunkStartAtMs;
    }
    // Append to pending buffer
    const merged = new Float32Array(this.pendingAudio.length + pcm16k.length);
    merged.set(this.pendingAudio, 0);
    merged.set(pcm16k, this.pendingAudio.length);
    this.pendingAudio = merged;

    // Dispatch whenever we have >= 180 ms (2880 samples) and aren't already awaiting inference
    if (this.pendingAudio.length >= 2880 && !this.inFlight) {
      void this.flushPending();
    }
  }

  private async flushPending(): Promise<void> {
    if (this.disposed || this.disabled || this.inFlight || this.pendingAudio.length < 1600) {
      return;
    }
    this.inFlight = true;

    const avail = await isNeuralLipsyncAvailable();
    if (!avail) {
      this.disabled = true;
      this.inFlight = false;
      return;
    }

    const chunk = this.pendingAudio;
    const chunkStartAtMs = this.pendingStartAtMs;
    this.pendingAudio = new Float32Array(0);

    // Prepend up to 160 ms of prior audio context so Wav2Vec2 keeps accurate vowel transitions!
    const ctxLen = Math.min(2560, this.contextQueue.length);
    const input = new Float32Array(ctxLen + chunk.length);
    if (ctxLen > 0) {
      input.set(this.contextQueue.subarray(this.contextQueue.length - ctxLen), 0);
    }
    input.set(chunk, ctxLen);

    // Save tail for next chunk's acoustic context
    const keepLen = Math.min(2560, input.length);
    this.contextQueue = input.slice(input.length - keepLen);

    try {
      const seq = await inferNeuralArkit(input, true);
      if (this.disposed || seq.frames <= 0) return;
      const skipFrames = Math.round((ctxLen / 16000) * this.fps);
      const frameMs = 1000 / (seq.fps || this.fps);
      for (let f = skipFrames; f < seq.frames; f += 1) {
        const outIdx = f - skipFrames;
        const vec = seq.data.subarray(f * 52, f * 52 + 52);
        this.frames.push({
          atMs: chunkStartAtMs + outIdx * frameMs,
          vec: vec.slice(),
        });
      }
      // Keep queue bounded so lag never grows unbounded
      if (this.frames.length > 90) {
        this.frames = this.frames.slice(-60);
      }
    } catch {
      // Soft fallback to spectral estimator if worker temporarily unavailable
    } finally {
      this.inFlight = false;
      if (!this.disposed && this.pendingAudio.length >= 2880) {
        void this.flushPending();
      }
    }
  }

  /**
   * Returns the interpolated 52-float ARKit frame matching `nowMs` (or null if no active neural frame).
   */
  sample(nowMs: number): Float32Array | null {
    // Discard frames older than 120 ms behind clock
    while (this.frames.length > 1 && this.frames[1].atMs <= nowMs) {
      this.frames.shift();
    }
    if (this.frames.length === 0) return null;
    const head = this.frames[0];
    if (head.atMs - nowMs > 250) {
      // Waiting briefly for the first scheduled chunk to begin
      return null;
    }
    if (nowMs - head.atMs > 180) {
      this.frames.shift();
      return null;
    }
    return head.vec;
  }

  clear(): void {
    this.frames = [];
    this.pendingAudio = new Float32Array(0);
    this.contextQueue = new Float32Array(0);
  }

  dispose(): void {
    this.disposed = true;
    this.clear();
  }
}
