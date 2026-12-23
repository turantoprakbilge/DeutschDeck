import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Request, Response } from "express";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import { GoogleGenAI } from "@google/genai";
import type {
  AudioClip,
  AudioMeta,
  EdgeVoiceTier,
  GermanNeuralVoice,
  TtsProvider,
} from "../../shared/types.ts";
import type { AppSettings } from "../db.ts";

export interface SegmentTiming {
  speaker: string;
  voice: GermanNeuralVoice;
  startSec: number;
  endSec: number;
  text: string;
}

export interface AudioMetaWithTimings extends AudioMeta {
  segmentTimings: SegmentTiming[];
}

export interface TtsSynthesisOptions {
  rate?: string;
  provider?: TtsProvider;
  edgeVoiceTier?: EdgeVoiceTier;
  geminiApiKey?: string;
  elevenlabsApiKey?: string;
  openaiApiKey?: string;
  customTtsUrl?: string;
  customTtsModel?: string;
  customTtsVoice?: string;
}

const DEFAULT_AUDIO_CACHE_DIR = path.resolve(process.cwd(), "data", "audio-cache");
const CACHE_KEY_PREFIX = "v2-96k";

function getAudioCacheDir(): string {
  const envDir =
    process.env.DEUTSCHDECK_AUDIO_CACHE_DIR?.trim() ||
    process.env.MELLON_AUDIO_CACHE_DIR?.trim();
  return envDir ? path.resolve(envDir) : DEFAULT_AUDIO_CACHE_DIR;
}

// Edge Neural 96 kbps HD: MPEG-2 Layer III, 24 kHz, 96 kbps CBR mono
const MP3_FRAME_BYTES = 288;
const MP3_FRAME_MS = 24;
const MP3_BYTES_PER_SEC = 12000; // 96 kbps = 12000 bytes/sec
const MP3_SILENT_HEADER = Buffer.from([0xff, 0xf3, 0xa4, 0xc4]);

// ElevenLabs mp3_44100_128: MPEG-1 Layer III, 44.1 kHz, 128 kbps CBR
const EL_MP3_FRAME_BYTES = 417;
const EL_MP3_FRAME_MS = 26.122;
const EL_MP3_BYTES_PER_SEC = 16000; // 128 kbps = 16000 bytes/sec
const EL_MP3_SILENT_HEADER = Buffer.from([0xff, 0xfb, 0x90, 0xc4]);

// Lazy cache for quiet silence pause buffers keyed by frame count
const quietPauseCache = new Map<number, Buffer>();
const inFlightClips = new Map<string, Promise<AudioMetaWithTimings>>();
const inFlightAdHoc = new Map<string, Promise<{ filePath: string; mimeType: string }>>();
const SEGMENT_SYNTHESIS_CONCURRENCY = 3;
let audioCacheVersion = 0;

export function getAudioCacheVersion(): number {
  return audioCacheVersion;
}

async function writeFileAtomic(
  filePath: string,
  data: Buffer | string,
  encoding?: BufferEncoding,
): Promise<void> {
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  try {
    if (typeof data === "string") {
      await fs.promises.writeFile(tmpPath, data, encoding ?? "utf8");
    } else {
      await fs.promises.writeFile(tmpPath, data);
    }
    await fs.promises.rename(tmpPath, filePath);
  } catch (err) {
    try {
      await fs.promises.unlink(tmpPath);
    } catch {
      // ignore temp cleanup failure
    }
    throw err;
  }
}

async function mapWithConcurrency<T, R>(
  items: readonly T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>,
): Promise<R[]> {
  if (items.length === 0) return [];
  const results = new Array<R>(items.length);
  let nextIndex = 0;
  const workerCount = Math.min(Math.max(1, concurrency), items.length);

  async function run(): Promise<void> {
    while (true) {
      const idx = nextIndex;
      nextIndex += 1;
      if (idx >= items.length) return;
      results[idx] = await worker(items[idx], idx);
    }
  }

  await Promise.all(Array.from({ length: workerCount }, () => run()));
  return results;
}

const MALE_VOICES = new Set<GermanNeuralVoice>([
  "de-DE-FlorianMultilingualNeural",
  "de-DE-ConradNeural",
  "de-DE-KillianNeural",
  "de-AT-JonasNeural",
  "de-CH-JanNeural",
]);

interface EdgePersona {
  voice: GermanNeuralVoice;
  pitch?: string;
  rate?: string;
}

const MULTILINGUAL_HD_PERSONA_MAP: Partial<Record<GermanNeuralVoice, EdgePersona>> = {
  "de-DE-FlorianMultilingualNeural": {
    voice: "de-DE-FlorianMultilingualNeural",
    pitch: "+0Hz",
    rate: "-2%",
  },
  "de-DE-ConradNeural": {
    voice: "de-DE-FlorianMultilingualNeural",
    pitch: "-3Hz",
    rate: "-3%",
  },
  "de-DE-KillianNeural": {
    voice: "de-DE-FlorianMultilingualNeural",
    pitch: "+3Hz",
    rate: "+0%",
  },
  "de-DE-SeraphinaMultilingualNeural": {
    voice: "de-DE-SeraphinaMultilingualNeural",
    pitch: "+0Hz",
    rate: "-2%",
  },
  "de-DE-KatjaNeural": {
    voice: "de-DE-SeraphinaMultilingualNeural",
    pitch: "-2Hz",
    rate: "-1%",
  },
  "de-DE-AmalaNeural": {
    voice: "de-DE-SeraphinaMultilingualNeural",
    pitch: "+3Hz",
    rate: "+0%",
  },
};

const GEMINI_VOICE_MAP: Record<GermanNeuralVoice, string> = {
  "de-DE-FlorianMultilingualNeural": "Puck",
  "de-DE-ConradNeural": "Charon",
  "de-DE-KillianNeural": "Fenrir",
  "de-AT-JonasNeural": "Puck",
  "de-CH-JanNeural": "Charon",
  "de-DE-SeraphinaMultilingualNeural": "Kore",
  "de-DE-KatjaNeural": "Aoede",
  "de-DE-AmalaNeural": "Leda",
  "de-AT-IngridNeural": "Aoede",
  "de-CH-LeniNeural": "Leda",
};

const GEMINI_MALE_POOL = ["Puck", "Charon", "Fenrir"];
const GEMINI_FEMALE_POOL = ["Kore", "Aoede", "Leda"];

const ELEVENLABS_VOICE_IDS: Record<string, string> = {
  Adam: "pNInz6obpgDQGcFmaJgB",
  Antoni: "ErXwobaYiN019PkySvjV",
  Bella: "EXAVITQu4vr4xnSDxMaL",
  Rachel: "21m00Tcm4TlvDq8ikWAM",
  Domi: "AZnzlk1XvdvUeBnXmlld",
};

const ELEVENLABS_VOICE_MAP: Record<GermanNeuralVoice, string> = {
  "de-DE-FlorianMultilingualNeural": ELEVENLABS_VOICE_IDS.Adam,
  "de-DE-ConradNeural": ELEVENLABS_VOICE_IDS.Antoni,
  "de-DE-KillianNeural": ELEVENLABS_VOICE_IDS.Antoni,
  "de-AT-JonasNeural": ELEVENLABS_VOICE_IDS.Adam,
  "de-CH-JanNeural": ELEVENLABS_VOICE_IDS.Antoni,
  "de-DE-SeraphinaMultilingualNeural": ELEVENLABS_VOICE_IDS.Rachel,
  "de-DE-KatjaNeural": ELEVENLABS_VOICE_IDS.Bella,
  "de-DE-AmalaNeural": ELEVENLABS_VOICE_IDS.Domi,
  "de-AT-IngridNeural": ELEVENLABS_VOICE_IDS.Bella,
  "de-CH-LeniNeural": ELEVENLABS_VOICE_IDS.Rachel,
};

const OPENAI_VOICE_MAP: Record<GermanNeuralVoice, string> = {
  "de-DE-FlorianMultilingualNeural": "onyx",
  "de-DE-ConradNeural": "ash",
  "de-DE-KillianNeural": "echo",
  "de-AT-JonasNeural": "echo",
  "de-CH-JanNeural": "onyx",
  "de-DE-SeraphinaMultilingualNeural": "coral",
  "de-DE-KatjaNeural": "nova",
  "de-DE-AmalaNeural": "sage",
  "de-AT-IngridNeural": "sage",
  "de-CH-LeniNeural": "coral",
};

const OPENAI_MALE_POOL = ["onyx", "ash", "echo"];
const OPENAI_FEMALE_POOL = ["coral", "nova", "sage"];

const OPENAI_INSTRUCTIONS_DE =
  "Sprich natürliches, authentisches Hochdeutsch auf B1-Niveau mit realistischer Betonung wie in einem echten deutschen Radio- oder Alltagsgespräch.";

function ensureCacheDir(): string {
  const dir = getAudioCacheDir();
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function sanitizeFileStem(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
}

function isMaleVoice(voice: GermanNeuralVoice): boolean {
  return MALE_VOICES.has(voice);
}

export function resolveTtsOptionsFromSettings(
  settings: AppSettings,
  provider: TtsProvider,
): TtsSynthesisOptions {
  return {
    rate: settings.speechRate,
    provider,
    edgeVoiceTier: settings.edgeVoiceTier,
    geminiApiKey: settings.geminiApiKey || undefined,
    elevenlabsApiKey: settings.elevenlabsApiKey || undefined,
    openaiApiKey: settings.openaiApiKey || undefined,
    customTtsUrl: settings.customTtsUrl.trim() || undefined,
    customTtsModel: settings.customTtsModel.trim() || "tts-1",
    customTtsVoice: settings.customTtsVoice.trim() || "alloy",
  };
}

export function clearAudioCache(): { deletedFiles: number } {
  const cacheDir = ensureCacheDir();
  let deletedFiles = 0;
  for (const entry of fs.readdirSync(cacheDir, { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    if (
      entry.name.endsWith(".mp3") ||
      entry.name.endsWith(".wav") ||
      entry.name.endsWith(".ogg") ||
      entry.name.endsWith(".meta.json")
    ) {
      fs.unlinkSync(path.join(cacheDir, entry.name));
      deletedFiles += 1;
    }
  }
  quietPauseCache.clear();
  audioCacheVersion += 1;
  return { deletedFiles };
}

/**
 * Strips an ID3v2 header if present at the start of an MP3 buffer.
 */
export function stripId3v2(buf: Buffer): Buffer {
  if (buf.length < 10) return buf;
  if (buf[0] !== 0x49 || buf[1] !== 0x44 || buf[2] !== 0x33) {
    return buf;
  }
  const size =
    ((buf[6] & 0x7f) << 21) |
    ((buf[7] & 0x7f) << 14) |
    ((buf[8] & 0x7f) << 7) |
    (buf[9] & 0x7f);
  const totalHeader = 10 + size;
  return totalHeader < buf.length ? buf.subarray(totalHeader) : Buffer.alloc(0);
}

/**
 * Builds valid silent MPEG-2 Layer III CBR 96kbps 24kHz mono frames
 * (288 bytes per 24ms frame, header FF F3 A4 C4).
 * Zeroed side-info decodes to exact PCM digital silence with no clicks.
 */
export function makeSilentMp3Frames(pauseMs: number): Buffer {
  const frameCount = Math.max(0, Math.round(pauseMs / MP3_FRAME_MS));
  if (frameCount === 0) return Buffer.alloc(0);

  const singleFrame = Buffer.alloc(MP3_FRAME_BYTES);
  MP3_SILENT_HEADER.copy(singleFrame, 0);

  const out = Buffer.allocUnsafe(frameCount * MP3_FRAME_BYTES);
  for (let i = 0; i < frameCount; i += 1) {
    singleFrame.copy(out, i * MP3_FRAME_BYTES);
  }
  return out;
}

/**
 * Lazy-cached silence buffer for smooth, click-free multi-speaker joins at 96 kbps HD.
 */
export function getQuietPauseBuffer(pauseMs: number): Buffer {
  const frameCount = Math.max(0, Math.round(pauseMs / MP3_FRAME_MS));
  if (frameCount === 0) return Buffer.alloc(0);
  const cached = quietPauseCache.get(frameCount);
  if (cached) return cached;
  const buf = makeSilentMp3Frames(frameCount * MP3_FRAME_MS);
  if (quietPauseCache.size < 64) {
    quietPauseCache.set(frameCount, buf);
  }
  return buf;
}

function makeSilentMp3Frames44k128(pauseMs: number): Buffer {
  const frameCount = Math.max(0, Math.round(pauseMs / EL_MP3_FRAME_MS));
  if (frameCount === 0) return Buffer.alloc(0);
  const singleFrame = Buffer.alloc(EL_MP3_FRAME_BYTES);
  EL_MP3_SILENT_HEADER.copy(singleFrame, 0);
  const out = Buffer.allocUnsafe(frameCount * EL_MP3_FRAME_BYTES);
  for (let i = 0; i < frameCount; i += 1) {
    singleFrame.copy(out, i * EL_MP3_FRAME_BYTES);
  }
  return out;
}

interface ResolvedCachedAudio {
  audioPath: string;
  metaPath: string;
  mimeType: string;
  format: "mp3" | "wav";
  meta: AudioMetaWithTimings | null;
}

function resolveCachedAudio(clipId: string): ResolvedCachedAudio | null {
  const cacheDir = ensureCacheDir();
  const stem = sanitizeFileStem(clipId);
  const metaPath = path.join(cacheDir, `${stem}.meta.json`);
  const mp3Path = path.join(cacheDir, `${stem}.mp3`);
  const wavPath = path.join(cacheDir, `${stem}.wav`);

  if (!fs.existsSync(metaPath)) return null;

  let parsedMeta: AudioMetaWithTimings | null = null;
  try {
    parsedMeta = JSON.parse(fs.readFileSync(metaPath, "utf8")) as AudioMetaWithTimings;
    if (parsedMeta.format === "wav" && fs.existsSync(wavPath)) {
      return { audioPath: wavPath, metaPath, mimeType: "audio/wav", format: "wav", meta: parsedMeta };
    }
    if (parsedMeta.format === "mp3" && fs.existsSync(mp3Path)) {
      return { audioPath: mp3Path, metaPath, mimeType: "audio/mpeg", format: "mp3", meta: parsedMeta };
    }
  } catch {
    // fall through to extension probe
  }

  if (fs.existsSync(mp3Path)) {
    return { audioPath: mp3Path, metaPath, mimeType: "audio/mpeg", format: "mp3", meta: parsedMeta };
  }
  if (fs.existsSync(wavPath)) {
    return { audioPath: wavPath, metaPath, mimeType: "audio/wav", format: "wav", meta: parsedMeta };
  }
  return null;
}

export function getCachedAudioPath(
  clipId: string,
): { audioPath: string; metaPath: string; mimeType: string; format: "mp3" | "wav" } | null {
  const resolved = resolveCachedAudio(clipId);
  if (!resolved) return null;
  return {
    audioPath: resolved.audioPath,
    metaPath: resolved.metaPath,
    mimeType: resolved.mimeType,
    format: resolved.format,
  };
}

export function readCachedAudioMeta(clipId: string): AudioMetaWithTimings | null {
  return resolveCachedAudio(clipId)?.meta ?? null;
}

async function removeOtherAudioFormatAsync(stem: string, keepExt: ".mp3" | ".wav"): Promise<void> {
  const other = keepExt === ".mp3" ? ".wav" : ".mp3";
  const otherPath = path.join(getAudioCacheDir(), `${stem}${other}`);
  try {
    await fs.promises.unlink(otherPath);
  } catch {
    // ignore ENOENT / cleanup failures
  }
}

function normalizeRateOption(rate?: string): string | undefined {
  if (!rate) return undefined;
  const trimmed = rate.trim();
  if (
    trimmed === "" ||
    trimmed === "+0%" ||
    trimmed === "0%" ||
    trimmed === "1" ||
    trimmed === "1.0"
  ) {
    return undefined;
  }
  return trimmed;
}

function parsePercentOffset(rate?: string): number | null {
  if (!rate) return null;
  const match = /^([+-]?\d+(?:\.\d+)?)%$/.exec(rate.trim());
  if (!match) return null;
  const val = Number.parseFloat(match[1]);
  return Number.isFinite(val) ? val : null;
}

function combineRates(personaRate?: string, requestedRate?: string): string | undefined {
  const normReq = normalizeRateOption(requestedRate);
  const normPersona = normalizeRateOption(personaRate);
  if (!normReq) return normPersona;
  if (!normPersona) return normReq;

  const reqVal = parsePercentOffset(normReq);
  const perVal = parsePercentOffset(normPersona);
  if (reqVal === null || perVal === null) {
    return normReq;
  }
  const combined = Math.max(-35, Math.min(50, Math.round(reqVal + perVal)));
  if (combined === 0) return undefined;
  return combined > 0 ? `+${combined}%` : `${combined}%`;
}

function resolveEdgePersona(
  voice: GermanNeuralVoice,
  edgeVoiceTier: EdgeVoiceTier,
): EdgePersona {
  if (edgeVoiceTier === "dach_regional") {
    return { voice };
  }
  return MULTILINGUAL_HD_PERSONA_MAP[voice] ?? { voice };
}

function normalizePitchOption(pitch?: string): string | undefined {
  if (!pitch) return undefined;
  const trimmed = pitch.trim();
  if (trimmed === "" || trimmed === "+0Hz" || trimmed === "0Hz") return undefined;
  return trimmed;
}

async function synthesizeEdgeSegment(
  text: string,
  voice: GermanNeuralVoice,
  rate?: string,
  edgeVoiceTier: EdgeVoiceTier = "multilingual_hd",
): Promise<Buffer> {
  const persona = resolveEdgePersona(voice, edgeVoiceTier);
  const effectiveRate = combineRates(persona.rate, rate);
  const effectivePitch = normalizePitchOption(persona.pitch);

  const tts = new MsEdgeTTS({ connectionTimeoutMs: 12000, synthesisTimeoutMs: 30000 });
  try {
    await tts.setMetadata(persona.voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
    const prosody: { rate?: string; pitch?: string } = {};
    if (effectiveRate) prosody.rate = effectiveRate;
    if (effectivePitch) prosody.pitch = effectivePitch;
    const { audioStream } = tts.toStream(
      text,
      Object.keys(prosody).length > 0 ? prosody : undefined,
    );
    const chunks: Buffer[] = [];
    for await (const chunk of audioStream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    const raw = Buffer.concat(chunks);
    return stripId3v2(raw);
  } finally {
    try {
      tts.close();
    } catch {
      // ignore close errors
    }
  }
}

export function mapGeminiVoice(voice: GermanNeuralVoice): string {
  return GEMINI_VOICE_MAP[voice] ?? "Kore";
}

interface GeminiInteractionResult {
  output_audio?: {
    data?: string;
    mime_type?: string;
  };
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      data?: string;
    }>;
  }>;
}

function extractGeminiAudioBase64(result: GeminiInteractionResult): string | null {
  if (result.output_audio?.data) return result.output_audio.data;
  if (Array.isArray(result.steps)) {
    for (let i = result.steps.length - 1; i >= 0; i -= 1) {
      const step = result.steps[i];
      if (step.type === "model_output" && Array.isArray(step.content)) {
        for (let j = step.content.length - 1; j >= 0; j -= 1) {
          const item = step.content[j];
          if (item.type === "audio" && typeof item.data === "string" && item.data.length > 0) {
            return item.data;
          }
        }
      }
    }
  }
  return null;
}

function estimateWavDurationSeconds(wavBuf: Buffer): number {
  if (wavBuf.length <= 44) return 0;
  const byteRate = wavBuf.readUInt32LE(28);
  const dataBytes = wavBuf.length - 44;
  if (byteRate > 0) {
    return Math.round((dataBytes / byteRate) * 100) / 100;
  }
  return Math.round((dataBytes / 48000) * 100) / 100;
}

async function callGeminiInteractions(
  apiKey: string,
  payload: Record<string, unknown>,
): Promise<Buffer> {
  let interaction: GeminiInteractionResult | null = null;
  const client = new GoogleGenAI({ apiKey, httpOptions: { apiVersion: "v1beta" } });
  const maybeInteractions = Reflect.get(client, "interactions") as unknown as
    | { create?: (req: Record<string, unknown>) => Promise<GeminiInteractionResult> }
    | undefined;

  if (maybeInteractions && typeof maybeInteractions.create === "function") {
    interaction = await maybeInteractions.create(payload);
  } else {
    const res = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/interactions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(payload),
      },
    );
    if (!res.ok) {
      throw new Error(`Gemini TTS failed (${res.status}): ${await res.text()}`);
    }
    interaction = (await res.json()) as GeminiInteractionResult;
  }

  const audioBase64 = extractGeminiAudioBase64(interaction);
  if (!audioBase64) {
    throw new Error("Gemini TTS response contained no audio payload.");
  }
  return Buffer.from(audioBase64, "base64");
}

function buildProportionalTimings(
  segments: AudioClip["segments"],
  durationSeconds: number,
): SegmentTiming[] {
  const totalChars = segments.reduce((acc, s) => acc + Math.max(1, s.text.length), 0);
  let cursor = 0;
  return segments.map((seg) => {
    const share = Math.max(1, seg.text.length) / Math.max(1, totalChars);
    const startSec = Math.round(cursor * 100) / 100;
    cursor += durationSeconds * share;
    const endSec = Math.round(cursor * 100) / 100;
    return {
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    };
  });
}

async function synthesizeGeminiClip(
  clip: AudioClip,
  apiKey: string,
): Promise<{ wavBuffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const uniqueSpeakers: Array<{ speaker: string; voice: GermanNeuralVoice }> = [];
  const seenSpeakers = new Set<string>();
  for (const seg of clip.segments) {
    if (!seenSpeakers.has(seg.speaker)) {
      seenSpeakers.add(seg.speaker);
      uniqueSpeakers.push({ speaker: seg.speaker, voice: seg.voice });
    }
  }

  const baseStyle =
    "natürliches, klares Hochdeutsch wie in einer echten telc-B1-Hörprüfungsaufnahme, lebendige und authentische Betonung";

  let payload: Record<string, unknown>;
  if (uniqueSpeakers.length <= 1) {
    const primaryVoice = mapGeminiVoice(uniqueSpeakers[0]?.voice ?? "de-DE-SeraphinaMultilingualNeural");
    payload = {
      model: "gemini-3.8-flash-tts",
      input: [
        {
          type: "user_input",
          content: clip.segments.map((seg) => ({
            type: "text",
            text: seg.text,
            annotations: [
              {
                type: "speech_metadata",
                style: baseStyle,
              },
            ],
          })),
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [{ voice: primaryVoice }],
      },
    };
  } else {
    // Gemini 3.8 Flash TTS supports up to 2 speakers in speech_config.speakers
    const primaryPair = uniqueSpeakers.slice(0, 2);
    const usedVoices = new Set<string>();
    const configuredSpeakers = primaryPair.map((entry) => {
      let chosen = mapGeminiVoice(entry.voice);
      if (usedVoices.has(chosen)) {
        const pool = isMaleVoice(entry.voice) ? GEMINI_MALE_POOL : GEMINI_FEMALE_POOL;
        chosen =
          pool.find((v) => !usedVoices.has(v)) ??
          [...GEMINI_FEMALE_POOL, ...GEMINI_MALE_POOL].find((v) => !usedVoices.has(v)) ??
          "Puck";
      }
      usedVoices.add(chosen);
      return {
        speaker: entry.speaker,
        voice: chosen,
        male: isMaleVoice(entry.voice),
      };
    });

    const speakerLookup = new Map<string, string>();
    for (let i = 0; i < uniqueSpeakers.length; i += 1) {
      const entry = uniqueSpeakers[i];
      if (i < 2) {
        speakerLookup.set(entry.speaker, configuredSpeakers[i].speaker);
      } else {
        const sameGender = configuredSpeakers.find((c) => c.male === isMaleVoice(entry.voice));
        speakerLookup.set(
          entry.speaker,
          sameGender?.speaker ?? configuredSpeakers[i % configuredSpeakers.length].speaker,
        );
      }
    }

    payload = {
      model: "gemini-3.8-flash-tts",
      input: [
        {
          type: "user_input",
          content: clip.segments.map((seg) => ({
            type: "text",
            text: seg.text,
            annotations: [
              {
                type: "speech_metadata",
                speaker: speakerLookup.get(seg.speaker) ?? configuredSpeakers[0].speaker,
                style: baseStyle,
              },
            ],
          })),
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: {
          speakers: configuredSpeakers.map(({ speaker, voice }) => ({ speaker, voice })),
        },
      },
    };
  }

  const wavBuffer = await callGeminiInteractions(apiKey, payload);
  const durationSeconds = estimateWavDurationSeconds(wavBuffer);
  const segmentTimings = buildProportionalTimings(clip.segments, durationSeconds);
  return { wavBuffer, durationSeconds, segmentTimings };
}

async function synthesizeGeminiAdHoc(
  text: string,
  voice: GermanNeuralVoice,
  apiKey: string,
): Promise<Buffer> {
  const payload = {
    model: "gemini-3.8-flash-tts",
    input: [
      {
        type: "user_input",
        content: [
          {
            type: "text",
            text,
            annotations: [
              {
                type: "speech_metadata",
                style: "natürliches, klares Hochdeutsch auf B1-Niveau, freundlich und verständlich",
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: "audio" },
    generation_config: {
      speech_config: [{ voice: mapGeminiVoice(voice) }],
    },
  };
  return callGeminiInteractions(apiKey, payload);
}

async function synthesizeElevenLabsSegment(
  text: string,
  voiceId: string,
  apiKey: string,
): Promise<Buffer> {
  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
        "xi-api-key": apiKey,
      },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.45,
          similarity_boost: 0.78,
          style: 0.25,
        },
      }),
    },
  );
  if (!res.ok) {
    throw new Error(`ElevenLabs TTS failed (${res.status}): ${await res.text()}`);
  }
  const arrayBuf = await res.arrayBuffer();
  return stripId3v2(Buffer.from(arrayBuf));
}

async function synthesizeElevenLabsClip(
  clip: AudioClip,
  apiKey: string,
): Promise<{ mp3Buffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const speakerVoiceIds = new Map<string, string>();
  const usedMale = new Set<string>();
  const usedFemale = new Set<string>();
  const maleIds = [ELEVENLABS_VOICE_IDS.Adam, ELEVENLABS_VOICE_IDS.Antoni];
  const femaleIds = [
    ELEVENLABS_VOICE_IDS.Rachel,
    ELEVENLABS_VOICE_IDS.Bella,
    ELEVENLABS_VOICE_IDS.Domi,
  ];

  for (const seg of clip.segments) {
    if (speakerVoiceIds.has(seg.speaker)) continue;
    const preferred = ELEVENLABS_VOICE_MAP[seg.voice] ?? ELEVENLABS_VOICE_IDS.Rachel;
    if (isMaleVoice(seg.voice)) {
      const chosen = !usedMale.has(preferred)
        ? preferred
        : maleIds.find((id) => !usedMale.has(id)) ?? preferred;
      usedMale.add(chosen);
      speakerVoiceIds.set(seg.speaker, chosen);
    } else {
      const chosen = !usedFemale.has(preferred)
        ? preferred
        : femaleIds.find((id) => !usedFemale.has(id)) ?? preferred;
      usedFemale.add(chosen);
      speakerVoiceIds.set(seg.speaker, chosen);
    }
  }

  const segAudios = await mapWithConcurrency(
    clip.segments,
    SEGMENT_SYNTHESIS_CONCURRENCY,
    async (seg) => {
      const voiceId = speakerVoiceIds.get(seg.speaker) ?? ELEVENLABS_VOICE_IDS.Rachel;
      return synthesizeElevenLabsSegment(seg.text, voiceId, apiKey);
    },
  );

  const parts: Buffer[] = [];
  const segmentTimings: SegmentTiming[] = [];
  let cumulativeBytes = 0;

  for (let i = 0; i < clip.segments.length; i += 1) {
    const seg = clip.segments[i];
    const segAudio = segAudios[i];

    const startSec = Math.round((cumulativeBytes / EL_MP3_BYTES_PER_SEC) * 100) / 100;
    parts.push(segAudio);
    cumulativeBytes += segAudio.length;
    const endSec = Math.round((cumulativeBytes / EL_MP3_BYTES_PER_SEC) * 100) / 100;

    segmentTimings.push({
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    });

    const isLast = i === clip.segments.length - 1;
    const pauseMs = seg.pauseAfterMs ?? (isLast ? 0 : 480);
    if (pauseMs > 0) {
      const silence = makeSilentMp3Frames44k128(pauseMs);
      if (silence.length > 0) {
        parts.push(silence);
        cumulativeBytes += silence.length;
      }
    }
  }

  const mp3Buffer = Buffer.concat(parts);
  const durationSeconds = Math.round((mp3Buffer.length / EL_MP3_BYTES_PER_SEC) * 100) / 100;
  return { mp3Buffer, durationSeconds, segmentTimings };
}

async function synthesizeOpenAiSegment(
  text: string,
  voice: string,
  apiKey: string,
): Promise<Buffer> {
  const res = await fetch("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: "gpt-4o-mini-tts",
      voice,
      input: text,
      instructions: OPENAI_INSTRUCTIONS_DE,
      response_format: "mp3",
    }),
  });
  if (!res.ok) {
    throw new Error(`OpenAI TTS failed (${res.status}): ${await res.text()}`);
  }
  const arrayBuf = await res.arrayBuffer();
  return stripId3v2(Buffer.from(arrayBuf));
}

async function synthesizeOpenAiClip(
  clip: AudioClip,
  apiKey: string,
): Promise<{ mp3Buffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const speakerVoices = new Map<string, string>();
  const usedVoices = new Set<string>();
  for (const seg of clip.segments) {
    if (speakerVoices.has(seg.speaker)) continue;
    const preferred = OPENAI_VOICE_MAP[seg.voice] ?? "coral";
    const pool = isMaleVoice(seg.voice) ? OPENAI_MALE_POOL : OPENAI_FEMALE_POOL;
    const chosen = !usedVoices.has(preferred)
      ? preferred
      : pool.find((v) => !usedVoices.has(v)) ?? preferred;
    usedVoices.add(chosen);
    speakerVoices.set(seg.speaker, chosen);
  }

  const segAudios = await mapWithConcurrency(
    clip.segments,
    SEGMENT_SYNTHESIS_CONCURRENCY,
    async (seg) => {
      const voice = speakerVoices.get(seg.speaker) ?? "coral";
      return synthesizeOpenAiSegment(seg.text, voice, apiKey);
    },
  );

  const parts: Buffer[] = [];
  const segmentTimings: SegmentTiming[] = [];
  let cumulativeBytes = 0;

  for (let i = 0; i < clip.segments.length; i += 1) {
    const seg = clip.segments[i];
    const segAudio = segAudios[i];
    const startSec = Math.round((cumulativeBytes / EL_MP3_BYTES_PER_SEC) * 100) / 100;
    parts.push(segAudio);
    cumulativeBytes += segAudio.length;
    const endSec = Math.round((cumulativeBytes / EL_MP3_BYTES_PER_SEC) * 100) / 100;

    segmentTimings.push({
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    });
  }

  const mp3Buffer = Buffer.concat(parts);
  const durationSeconds = Math.round((mp3Buffer.length / EL_MP3_BYTES_PER_SEC) * 100) / 100;
  return { mp3Buffer, durationSeconds, segmentTimings };
}

async function synthesizeCustomSegment(
  text: string,
  options: { url: string; model: string; voice: string },
): Promise<Buffer> {
  const res = await fetch(options.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options.model || "tts-1",
      voice: options.voice || "alloy",
      input: text,
      response_format: "mp3",
    }),
  });
  if (!res.ok) {
    throw new Error(`Custom TTS failed (${res.status}): ${await res.text()}`);
  }
  const arrayBuf = await res.arrayBuffer();
  return stripId3v2(Buffer.from(arrayBuf));
}

async function synthesizeCustomClip(
  clip: AudioClip,
  options: { url: string; model: string; voice: string },
): Promise<{ mp3Buffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const segAudios = await mapWithConcurrency(
    clip.segments,
    SEGMENT_SYNTHESIS_CONCURRENCY,
    async (seg) => synthesizeCustomSegment(seg.text, options),
  );

  const parts: Buffer[] = [];
  const segmentTimings: SegmentTiming[] = [];
  let cumulativeBytes = 0;

  for (let i = 0; i < clip.segments.length; i += 1) {
    const seg = clip.segments[i];
    const segAudio = segAudios[i];
    const startSec = Math.round((cumulativeBytes / EL_MP3_BYTES_PER_SEC) * 100) / 100;
    parts.push(segAudio);
    cumulativeBytes += segAudio.length;
    const endSec = Math.round((cumulativeBytes / EL_MP3_BYTES_PER_SEC) * 100) / 100;

    segmentTimings.push({
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    });
  }

  const mp3Buffer = Buffer.concat(parts);
  const durationSeconds = Math.round((mp3Buffer.length / EL_MP3_BYTES_PER_SEC) * 100) / 100;
  return { mp3Buffer, durationSeconds, segmentTimings };
}

export function resolveEffectiveProvider(options?: TtsSynthesisOptions): TtsProvider {
  const requested = options?.provider ?? "edge";
  if (requested === "gemini" && options?.geminiApiKey) return "gemini";
  if (requested === "elevenlabs" && options?.elevenlabsApiKey) return "elevenlabs";
  if (requested === "openai" && options?.openaiApiKey) return "openai";
  if (requested === "custom" && options?.customTtsUrl?.trim()) return "custom";
  return "edge";
}

export function buildClipCacheKey(
  clip: AudioClip,
  provider: TtsProvider,
  options?: TtsSynthesisOptions,
): string {
  const edgeVoiceTier: EdgeVoiceTier = options?.edgeVoiceTier ?? "multilingual_hd";
  const hash = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        v: CACHE_KEY_PREFIX,
        id: clip.id,
        provider,
        edgeVoiceTier: provider === "edge" ? edgeVoiceTier : undefined,
        rate: options?.rate ?? "",
        customUrl: provider === "custom" ? options?.customTtsUrl ?? "" : undefined,
        customModel: provider === "custom" ? options?.customTtsModel ?? "" : undefined,
        customVoice: provider === "custom" ? options?.customTtsVoice ?? "" : undefined,
        segments: clip.segments,
      }),
    )
    .digest("hex")
    .slice(0, 16);
  return `${CACHE_KEY_PREFIX}-${sanitizeFileStem(clip.id)}-${hash}`;
}

export function synthesizeClip(
  clip: AudioClip,
  options?: TtsSynthesisOptions,
): Promise<AudioMetaWithTimings> {
  const requestedProvider = resolveEffectiveProvider(options);
  const cacheKey = buildClipCacheKey(clip, requestedProvider, options);
  const cachedMeta = readCachedAudioMeta(clip.id);
  if (cachedMeta && cachedMeta.cacheKey === cacheKey) {
    return Promise.resolve(cachedMeta);
  }

  const inFlightKey = `${clip.id}::${cacheKey}`;
  const existing = inFlightClips.get(inFlightKey);
  if (existing) return existing;

  const task = synthesizeClipInternal(clip, options, requestedProvider, cacheKey, cachedMeta).finally(
    () => {
      inFlightClips.delete(inFlightKey);
    },
  );
  inFlightClips.set(inFlightKey, task);
  return task;
}

async function synthesizeClipInternal(
  clip: AudioClip,
  options: TtsSynthesisOptions | undefined,
  requestedProvider: TtsProvider,
  cacheKey: string,
  cachedMeta: AudioMetaWithTimings | null,
): Promise<AudioMetaWithTimings> {
  const cacheDir = ensureCacheDir();
  const edgeVoiceTier: EdgeVoiceTier = options?.edgeVoiceTier ?? "multilingual_hd";
  const stem = sanitizeFileStem(clip.id);
  const metaPath = path.join(cacheDir, `${stem}.meta.json`);
  const voiceIds = Array.from(new Set(clip.segments.map((s) => s.voice)));

  if (requestedProvider === "gemini" && options?.geminiApiKey) {
    try {
      const { wavBuffer, durationSeconds, segmentTimings } = await synthesizeGeminiClip(
        clip,
        options.geminiApiKey,
      );
      await removeOtherAudioFormatAsync(stem, ".wav");
      await writeFileAtomic(path.join(cacheDir, `${stem}.wav`), wavBuffer);

      const meta: AudioMetaWithTimings = {
        clipId: clip.id,
        provider: "gemini",
        format: "wav",
        durationSeconds,
        byteSize: wavBuffer.length,
        cacheKey,
        url: `/api/audio/${encodeURIComponent(clip.id)}`,
        voiceIds,
        region: clip.region,
        createdAt: new Date().toISOString(),
        segmentTimings,
      };
      await writeFileAtomic(metaPath, JSON.stringify(meta, null, 2), "utf8");
      audioCacheVersion += 1;
      return meta;
    } catch (err) {
      console.warn(
        `[TTS] Gemini TTS failed for ${clip.id}, falling back to Edge Neural 96k HD:`,
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (requestedProvider === "elevenlabs" && options?.elevenlabsApiKey) {
    try {
      const { mp3Buffer, durationSeconds, segmentTimings } = await synthesizeElevenLabsClip(
        clip,
        options.elevenlabsApiKey,
      );
      await removeOtherAudioFormatAsync(stem, ".mp3");
      await writeFileAtomic(path.join(cacheDir, `${stem}.mp3`), mp3Buffer);

      const meta: AudioMetaWithTimings = {
        clipId: clip.id,
        provider: "elevenlabs",
        format: "mp3",
        durationSeconds,
        byteSize: mp3Buffer.length,
        cacheKey,
        url: `/api/audio/${encodeURIComponent(clip.id)}`,
        voiceIds,
        region: clip.region,
        createdAt: new Date().toISOString(),
        segmentTimings,
      };
      await writeFileAtomic(metaPath, JSON.stringify(meta, null, 2), "utf8");
      audioCacheVersion += 1;
      return meta;
    } catch (err) {
      console.warn(
        `[TTS] ElevenLabs TTS failed for ${clip.id}, falling back to Edge Neural 96k HD:`,
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (requestedProvider === "openai" && options?.openaiApiKey) {
    try {
      const { mp3Buffer, durationSeconds, segmentTimings } = await synthesizeOpenAiClip(
        clip,
        options.openaiApiKey,
      );
      await removeOtherAudioFormatAsync(stem, ".mp3");
      await writeFileAtomic(path.join(cacheDir, `${stem}.mp3`), mp3Buffer);

      const meta: AudioMetaWithTimings = {
        clipId: clip.id,
        provider: "openai",
        format: "mp3",
        durationSeconds,
        byteSize: mp3Buffer.length,
        cacheKey,
        url: `/api/audio/${encodeURIComponent(clip.id)}`,
        voiceIds,
        region: clip.region,
        createdAt: new Date().toISOString(),
        segmentTimings,
      };
      await writeFileAtomic(metaPath, JSON.stringify(meta, null, 2), "utf8");
      audioCacheVersion += 1;
      return meta;
    } catch (err) {
      console.warn(
        `[TTS] OpenAI TTS failed for ${clip.id}, falling back to Edge Neural 96k HD:`,
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (requestedProvider === "custom" && options?.customTtsUrl?.trim()) {
    try {
      const { mp3Buffer, durationSeconds, segmentTimings } = await synthesizeCustomClip(clip, {
        url: options.customTtsUrl.trim(),
        model: options.customTtsModel?.trim() || "tts-1",
        voice: options.customTtsVoice?.trim() || "alloy",
      });
      await removeOtherAudioFormatAsync(stem, ".mp3");
      await writeFileAtomic(path.join(cacheDir, `${stem}.mp3`), mp3Buffer);

      const meta: AudioMetaWithTimings = {
        clipId: clip.id,
        provider: "custom",
        format: "mp3",
        durationSeconds,
        byteSize: mp3Buffer.length,
        cacheKey,
        url: `/api/audio/${encodeURIComponent(clip.id)}`,
        voiceIds,
        region: clip.region,
        createdAt: new Date().toISOString(),
        segmentTimings,
      };
      await writeFileAtomic(metaPath, JSON.stringify(meta, null, 2), "utf8");
      audioCacheVersion += 1;
      return meta;
    } catch (err) {
      console.warn(
        `[TTS] Custom TTS failed for ${clip.id}, falling back to Edge Neural 96k HD:`,
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  // Edge Neural 96 kbps HD (default & universal resilient fallback)
  const edgeCacheKey = buildClipCacheKey(clip, "edge", options);
  if (cachedMeta && cachedMeta.cacheKey === edgeCacheKey) {
    return cachedMeta;
  }

  const segAudios = await mapWithConcurrency(
    clip.segments,
    SEGMENT_SYNTHESIS_CONCURRENCY,
    async (seg) => {
      const effectiveRate = seg.rate ?? options?.rate;
      return synthesizeEdgeSegment(seg.text, seg.voice, effectiveRate, edgeVoiceTier);
    },
  );

  const parts: Buffer[] = [];
  const segmentTimings: SegmentTiming[] = [];
  let cumulativeBytes = 0;

  for (let i = 0; i < clip.segments.length; i += 1) {
    const seg = clip.segments[i];
    const segAudio = segAudios[i];

    const startSec = Math.round((cumulativeBytes / MP3_BYTES_PER_SEC) * 100) / 100;
    parts.push(segAudio);
    cumulativeBytes += segAudio.length;
    const endSec = Math.round((cumulativeBytes / MP3_BYTES_PER_SEC) * 100) / 100;

    segmentTimings.push({
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    });

    const isLast = i === clip.segments.length - 1;
    const pauseMs = seg.pauseAfterMs ?? (isLast ? 0 : 480);
    if (pauseMs > 0) {
      const silence = getQuietPauseBuffer(pauseMs);
      if (silence.length > 0) {
        parts.push(silence);
        cumulativeBytes += silence.length;
      }
    }
  }

  const combined = Buffer.concat(parts);
  await removeOtherAudioFormatAsync(stem, ".mp3");
  await writeFileAtomic(path.join(cacheDir, `${stem}.mp3`), combined);

  const meta: AudioMetaWithTimings = {
    clipId: clip.id,
    provider: "edge",
    format: "mp3",
    durationSeconds: Math.round((combined.length / MP3_BYTES_PER_SEC) * 100) / 100,
    byteSize: combined.length,
    cacheKey: edgeCacheKey,
    url: `/api/audio/${encodeURIComponent(clip.id)}`,
    voiceIds,
    region: clip.region,
    createdAt: new Date().toISOString(),
    segmentTimings,
  };
  await writeFileAtomic(metaPath, JSON.stringify(meta, null, 2), "utf8");
  audioCacheVersion += 1;
  return meta;
}

export function synthesizeAdHocText(
  text: string,
  voice: GermanNeuralVoice,
  rate?: string,
  options?: TtsSynthesisOptions,
): Promise<{ filePath: string; mimeType: string }> {
  const effectiveProvider = resolveEffectiveProvider(options);
  const edgeVoiceTier: EdgeVoiceTier = options?.edgeVoiceTier ?? "multilingual_hd";
  const inFlightKey = JSON.stringify([
    effectiveProvider,
    edgeVoiceTier,
    text,
    voice,
    rate ?? options?.rate ?? "",
    options?.customTtsUrl ?? "",
    options?.customTtsModel ?? "",
    options?.customTtsVoice ?? "",
  ]);
  const existing = inFlightAdHoc.get(inFlightKey);
  if (existing) return existing;

  const task = synthesizeAdHocTextInternal(text, voice, rate, options, effectiveProvider, edgeVoiceTier).finally(
    () => {
      inFlightAdHoc.delete(inFlightKey);
    },
  );
  inFlightAdHoc.set(inFlightKey, task);
  return task;
}

async function synthesizeAdHocTextInternal(
  text: string,
  voice: GermanNeuralVoice,
  rate: string | undefined,
  options: TtsSynthesisOptions | undefined,
  effectiveProvider: TtsProvider,
  edgeVoiceTier: EdgeVoiceTier,
): Promise<{ filePath: string; mimeType: string }> {
  const cacheDir = ensureCacheDir();

  const makeHash = (provider: TtsProvider) =>
    crypto
      .createHash("sha256")
      .update(
        JSON.stringify({
          v: CACHE_KEY_PREFIX,
          provider,
          edgeVoiceTier: provider === "edge" ? edgeVoiceTier : undefined,
          text,
          voice,
          rate: rate ?? options?.rate ?? "",
          customUrl: provider === "custom" ? options?.customTtsUrl ?? "" : undefined,
          customModel: provider === "custom" ? options?.customTtsModel ?? "" : undefined,
          customVoice: provider === "custom" ? options?.customTtsVoice ?? "" : undefined,
        }),
      )
      .digest("hex")
      .slice(0, 16);

  if (effectiveProvider === "gemini" && options?.geminiApiKey) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("gemini")}.wav`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/wav" };
    try {
      const wav = await synthesizeGeminiAdHoc(text, voice, options.geminiApiKey);
      await writeFileAtomic(filePath, wav);
      return { filePath, mimeType: "audio/wav" };
    } catch (err) {
      console.warn(
        "[TTS] Ad-hoc Gemini TTS failed, falling back to Edge Neural 96k HD:",
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (effectiveProvider === "elevenlabs" && options?.elevenlabsApiKey) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("elevenlabs")}.mp3`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/mpeg" };
    try {
      const voiceId = ELEVENLABS_VOICE_MAP[voice] ?? ELEVENLABS_VOICE_IDS.Rachel;
      const mp3 = await synthesizeElevenLabsSegment(text, voiceId, options.elevenlabsApiKey);
      await writeFileAtomic(filePath, mp3);
      return { filePath, mimeType: "audio/mpeg" };
    } catch (err) {
      console.warn(
        "[TTS] Ad-hoc ElevenLabs TTS failed, falling back to Edge Neural 96k HD:",
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (effectiveProvider === "openai" && options?.openaiApiKey) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("openai")}.mp3`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/mpeg" };
    try {
      const oaVoice = OPENAI_VOICE_MAP[voice] ?? "coral";
      const mp3 = await synthesizeOpenAiSegment(text, oaVoice, options.openaiApiKey);
      await writeFileAtomic(filePath, mp3);
      return { filePath, mimeType: "audio/mpeg" };
    } catch (err) {
      console.warn(
        "[TTS] Ad-hoc OpenAI TTS failed, falling back to Edge Neural 96k HD:",
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (effectiveProvider === "custom" && options?.customTtsUrl?.trim()) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("custom")}.mp3`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/mpeg" };
    try {
      const mp3 = await synthesizeCustomSegment(text, {
        url: options.customTtsUrl.trim(),
        model: options.customTtsModel?.trim() || "tts-1",
        voice: options.customTtsVoice?.trim() || "alloy",
      });
      await writeFileAtomic(filePath, mp3);
      return { filePath, mimeType: "audio/mpeg" };
    } catch (err) {
      console.warn(
        "[TTS] Ad-hoc Custom TTS failed, falling back to Edge Neural 96k HD:",
        err instanceof Error ? err.message : String(err),
      );
    }
  }

  const edgeFilePath = path.join(cacheDir, `adhoc_${makeHash("edge")}.mp3`);
  if (fs.existsSync(edgeFilePath)) {
    return { filePath: edgeFilePath, mimeType: "audio/mpeg" };
  }

  const audio = await synthesizeEdgeSegment(
    text,
    voice,
    rate ?? options?.rate,
    edgeVoiceTier,
  );
  await writeFileAtomic(edgeFilePath, audio);
  return { filePath: edgeFilePath, mimeType: "audio/mpeg" };
}

function pipeAudioStream(
  res: Response,
  filePath: string,
  options?: { start: number; end: number },
): void {
  const stream = options
    ? fs.createReadStream(filePath, options)
    : fs.createReadStream(filePath);

  const cleanup = () => {
    if (!stream.destroyed) stream.destroy();
  };

  stream.on("error", () => {
    cleanup();
    if (!res.headersSent) {
      res.status(500).end("Failed to read audio stream.");
    } else if (!res.writableEnded) {
      res.end();
    }
  });

  res.on("close", cleanup);
  stream.pipe(res);
}

export async function streamAudioWithRange(
  req: Request,
  res: Response,
  filePath: string,
  mimeType: string,
): Promise<void> {
  const stat = await fs.promises.stat(filePath);
  const totalSize = stat.size;
  const etag = `W/"${totalSize.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  const lastModified = stat.mtime.toUTCString();
  const rangeHeader = req.headers.range;

  res.setHeader("Accept-Ranges", "bytes");
  res.setHeader("Content-Type", mimeType);
  res.setHeader("Cache-Control", "public, max-age=86400");
  res.setHeader("ETag", etag);
  res.setHeader("Last-Modified", lastModified);

  if (!rangeHeader) {
    const ifNoneMatch = req.headers["if-none-match"];
    const ifModifiedSince = req.headers["if-modified-since"];
    if (
      (typeof ifNoneMatch === "string" && ifNoneMatch.includes(etag)) ||
      (typeof ifModifiedSince === "string" &&
        Date.parse(ifModifiedSince) >= Math.floor(stat.mtimeMs / 1000) * 1000)
    ) {
      res.status(304).end();
      return;
    }

    res.setHeader("Content-Length", totalSize);
    res.status(200);
    pipeAudioStream(res, filePath);
    return;
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
  if (!match) {
    res.status(416).setHeader("Content-Range", `bytes */${totalSize}`).end();
    return;
  }

  const startStr = match[1];
  const endStr = match[2];
  let start = startStr ? Number.parseInt(startStr, 10) : 0;
  let end = endStr ? Number.parseInt(endStr, 10) : totalSize - 1;

  if (!startStr && endStr) {
    const suffixLength = Number.parseInt(endStr, 10);
    start = Math.max(0, totalSize - suffixLength);
    end = totalSize - 1;
  }

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    end >= totalSize ||
    start > end
  ) {
    res.status(416).setHeader("Content-Range", `bytes */${totalSize}`).end();
    return;
  }

  const chunkSize = end - start + 1;
  res.status(206);
  res.setHeader("Content-Range", `bytes ${start}-${end}/${totalSize}`);
  res.setHeader("Content-Length", chunkSize);
  pipeAudioStream(res, filePath, { start, end });
}
