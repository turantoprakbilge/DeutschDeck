/**
 * Fast pure-TypeScript PCM16 & Web Audio utilities for real-time German voice
 * streaming (Gemini Live 1, Simli Trinity-2 WebRTC, TalkingHead 3D).
 */

export function float32ToInt16(input: Float32Array): Int16Array {
  const out = new Int16Array(input.length);
  for (let i = 0; i < input.length; i += 1) {
    const s = Math.max(-1, Math.min(1, input[i]));
    out[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }
  return out;
}

export function int16ToFloat32(input: Int16Array): Float32Array {
  const out = new Float32Array(input.length);
  for (let i = 0; i < input.length; i += 1) {
    out[i] = input[i] / (input[i] < 0 ? 0x8000 : 0x7fff);
  }
  return out;
}

export function resampleFloat32(
  input: Float32Array,
  inputSampleRate: number,
  outputSampleRate: number,
): Float32Array {
  if (inputSampleRate === outputSampleRate || input.length === 0) {
    return input;
  }
  const ratio = inputSampleRate / outputSampleRate;
  const outLength = Math.max(1, Math.round(input.length / ratio));
  const out = new Float32Array(outLength);
  for (let i = 0; i < outLength; i += 1) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const s0 = input[Math.min(idx, input.length - 1)];
    const s1 = input[Math.min(idx + 1, input.length - 1)];
    out[i] = s0 + (s1 - s0) * frac;
  }
  return out;
}

export function downsampleInt16(
  input: Int16Array,
  inputSampleRate: number,
  outputSampleRate: number,
): Int16Array {
  if (inputSampleRate === outputSampleRate || input.length === 0) {
    return input;
  }
  const floatIn = int16ToFloat32(input);
  const resampled = resampleFloat32(floatIn, inputSampleRate, outputSampleRate);
  return float32ToInt16(resampled);
}

export function int16ToBytes(samples: Int16Array): Uint8Array {
  return new Uint8Array(samples.buffer, samples.byteOffset, samples.byteLength);
}

export function bytesToBase64(bytes: Uint8Array): string {
  const chunkSize = 0x8000;
  let binary = "";
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const sub = bytes.subarray(i, Math.min(i + chunkSize, bytes.length));
    binary += String.fromCharCode(...sub);
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export function computeRmsLevel(samples: Float32Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i += 1) {
    sum += samples[i] * samples[i];
  }
  return Math.min(1, Math.sqrt(sum / samples.length) * 3.4);
}

export function computeInt16RmsLevel(samples: Int16Array): number {
  if (samples.length === 0) return 0;
  let sum = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const n = samples[i] / 0x8000;
    sum += n * n;
  }
  return Math.min(1, Math.sqrt(sum / samples.length) * 3.4);
}

export function isLeadingZeroPcmChunk(bytes: Uint8Array): boolean {
  if (bytes.length === 0) return true;
  if (bytes.length <= 4) {
    for (let i = 0; i < bytes.length; i += 1) {
      if (bytes[i] !== 0) return false;
    }
    return true;
  }
  return false;
}

/**
 * Decodes an MP3 / WAV audio Blob into raw 16 kHz mono PCM16 bytes for Simli & Anam WebRTC.
 */
export async function decodeAudioBlobToPcm16k(blob: Blob): Promise<Uint8Array> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const channelCount = audioBuffer.numberOfChannels;
    const len = audioBuffer.length;
    const mono = new Float32Array(len);
    for (let ch = 0; ch < channelCount; ch += 1) {
      const data = audioBuffer.getChannelData(ch);
      for (let i = 0; i < len; i += 1) {
        mono[i] += data[i] / channelCount;
      }
    }
    const resampled = resampleFloat32(mono, audioBuffer.sampleRate, 16000);
    return int16ToBytes(float32ToInt16(resampled));
  } finally {
    ctx.close().catch(() => {});
  }
}

/**
 * Decodes an MP3 / WAV audio Blob into raw 24 kHz mono PCM16 bytes for HeyGen LiveAvatar LITE mode.
 */
export async function decodeAudioBlobToPcm24k(blob: Blob): Promise<Uint8Array> {
  const arrayBuffer = await blob.arrayBuffer();
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const audioBuffer = await ctx.decodeAudioData(arrayBuffer.slice(0));
    const channelCount = audioBuffer.numberOfChannels;
    const len = audioBuffer.length;
    const mono = new Float32Array(len);
    for (let ch = 0; ch < channelCount; ch += 1) {
      const data = audioBuffer.getChannelData(ch);
      for (let i = 0; i < len; i += 1) {
        mono[i] += data[i] / channelCount;
      }
    }
    const resampled = resampleFloat32(mono, audioBuffer.sampleRate, 24000);
    return int16ToBytes(float32ToInt16(resampled));
  } finally {
    ctx.close().catch(() => {});
  }
}

/**
 * Builds approximate word timings for TalkingHead German lip-sync from text + audio duration.
 * Works across ANY TTS engine (Gemini 3.8 TTS, Edge Neural, Fish Audio) with zero extra API calls.
 */
export function buildApproxWordTimings(
  text: string,
  durationMs: number,
): { words: string[]; wtimes: number[]; wdurations: number[] } {
  const cleaned = text
    .replace(/[*_`#>~]+/g, "")
    .replace(/\s+/g, " ")
    .trim();
  const words = cleaned.split(" ").filter(Boolean);
  if (words.length === 0 || durationMs <= 0) {
    return { words: [], wtimes: [], wdurations: [] };
  }

  // Weight each word by phonetic length + brief pauses for punctuation
  const weights = words.map((w) => {
    const alphaLen = Math.max(2, w.replace(/[^a-zA-ZäöüÄÖÜß0-9]/g, "").length);
    let pause = 0.25;
    if (/[.!?…]$/.test(w)) pause = 2.6;
    else if (/[,;:—–]$/.test(w)) pause = 1.4;
    return { speech: Math.pow(alphaLen, 0.78), pause };
  });

  const totalWeight = weights.reduce((acc, item) => acc + item.speech + item.pause, 0) || 1;
  const usableMs = Math.max(120, durationMs - 80);
  const wtimes: number[] = [];
  const wdurations: number[] = [];
  let cursorMs = 30;

  for (let i = 0; i < words.length; i += 1) {
    const speechMs = Math.max(60, (weights[i].speech / totalWeight) * usableMs);
    const pauseMs = (weights[i].pause / totalWeight) * usableMs;
    wtimes.push(Math.round(cursorMs));
    wdurations.push(Math.round(speechMs));
    cursorMs += speechMs + pauseMs;
  }

  return { words, wtimes, wdurations };
}

/**
 * Gapless streaming PCM16 (24 kHz mono) Web Audio player with live audio level metering
 * and instant flush() for Gemini Live barge-in / interruption.
 */
export class StreamingPcm24kPlayer {
  private ctx: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private activeSources = new Set<AudioBufferSourceNode>();
  private nextStartTime = 0;
  private rafId: number | null = null;
  private muted = false;
  private onLevel?: (level: number) => void;
  private onSpectrum?: (freqBins: Uint8Array, sampleRate: number, level: number) => void;
  private onPcmChunk?: (samples24k: Float32Array, playStartOffsetMs: number) => void;
  private onSpeakingChange?: (speaking: boolean) => void;
  private wasSpeaking = false;

  constructor(opts?: {
    onLevel?: (level: number) => void;
    onSpectrum?: (freqBins: Uint8Array, sampleRate: number, level: number) => void;
    onPcmChunk?: (samples24k: Float32Array, playStartOffsetMs: number) => void;
    onSpeakingChange?: (speaking: boolean) => void;
  }) {
    this.onLevel = opts?.onLevel;
    this.onSpectrum = opts?.onSpectrum;
    this.onPcmChunk = opts?.onPcmChunk;
    this.onSpeakingChange = opts?.onSpeakingChange;
  }

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === "closed") {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx({ sampleRate: 24000 });
      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 512;
      this.analyser.smoothingTimeConstant = 0.52;
      this.analyser.connect(this.ctx.destination);
      this.nextStartTime = this.ctx.currentTime + 0.04;
      this.startMeter();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.flush();
  }

  enqueue(pcm24kBytes: Uint8Array): void {
    if (this.muted || pcm24kBytes.byteLength < 2) return;
    const ctx = this.ensureContext();
    const usableBytes = pcm24kBytes.byteLength - (pcm24kBytes.byteLength % 2);
    const view = new DataView(
      pcm24kBytes.buffer,
      pcm24kBytes.byteOffset,
      usableBytes,
    );
    const frameCount = usableBytes / 2;
    const float32 = new Float32Array(frameCount);
    for (let i = 0; i < frameCount; i += 1) {
      const s = view.getInt16(i * 2, true);
      float32[i] = s / (s < 0 ? 0x8000 : 0x7fff);
    }

    const buffer = ctx.createBuffer(1, frameCount, 24000);
    buffer.copyToChannel(float32, 0);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    if (this.analyser) {
      src.connect(this.analyser);
    } else {
      src.connect(ctx.destination);
    }

    const now = ctx.currentTime;
    const startAt = Math.max(now + 0.015, this.nextStartTime);
    this.nextStartTime = startAt + buffer.duration;
    this.activeSources.add(src);
    this.notifySpeaking(true);

    if (this.onPcmChunk) {
      this.onPcmChunk(float32, (startAt - now) * 1000);
    }

    src.onended = () => {
      this.activeSources.delete(src);
      if (this.activeSources.size === 0) {
        this.notifySpeaking(false);
        this.onLevel?.(0);
      }
    };
    src.start(startAt);
  }

  flush(): void {
    for (const src of this.activeSources) {
      try {
        src.stop();
        src.disconnect();
      } catch {
        // ignore already-stopped sources
      }
    }
    this.activeSources.clear();
    if (this.ctx && this.ctx.state !== "closed") {
      this.nextStartTime = this.ctx.currentTime + 0.02;
    }
    this.notifySpeaking(false);
    this.onLevel?.(0);
  }

  private notifySpeaking(speaking: boolean): void {
    if (this.wasSpeaking !== speaking) {
      this.wasSpeaking = speaking;
      this.onSpeakingChange?.(speaking);
    }
  }

  private startMeter(): void {
    if (this.rafId !== null) return;
    const bins = new Uint8Array(512);
    const freqBins = new Uint8Array(256);
    const tick = () => {
      if (!this.ctx || this.ctx.state === "closed") {
        this.rafId = null;
        return;
      }
      if (this.activeSources.size > 0 && this.analyser) {
        this.analyser.getByteTimeDomainData(bins);
        let sum = 0;
        for (let i = 0; i < bins.length; i += 1) {
          const n = (bins[i] - 128) / 128;
          sum += n * n;
        }
        const level = Math.min(1, Math.sqrt(sum / bins.length) * 4.2);
        this.onLevel?.(level);
        if (this.onSpectrum) {
          this.analyser.getByteFrequencyData(freqBins);
          this.onSpectrum(freqBins, this.ctx.sampleRate, level);
        }
      }
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  dispose(): void {
    this.flush();
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.ctx && this.ctx.state !== "closed") {
      this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.analyser = null;
  }
}
