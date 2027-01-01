import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import type { Request, Response } from "express";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";
import type {
  AudioClip,
  AudioMeta,
  EdgeVoiceTier,
  ElevenLabsTtsModel,
  FishTtsModel,
  GeminiTtsModel,
  GermanNeuralVoice,
  MistralTtsModel,
  MistralTtsRegion,
  QwenTtsModel,
  QwenTtsRegion,
  TtsProvider,
} from "../../shared/types.ts";
import type { AppSettings } from "../db.ts";
import { recordGeminiUsage } from "./quota.ts";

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
  geminiTtsModel?: GeminiTtsModel;
  mistralApiKey?: string;
  mistralTtsModel?: MistralTtsModel;
  mistralRegion?: MistralTtsRegion;
  mistralMaleVoiceId?: string;
  mistralFemaleVoiceId?: string;
  qwenApiKey?: string;
  qwenTtsModel?: QwenTtsModel;
  qwenRegion?: QwenTtsRegion;
  qwenMaleVoice?: string;
  qwenFemaleVoice?: string;
  fishApiKey?: string;
  fishTtsModel?: FishTtsModel;
  fishMaleVoiceId?: string;
  fishFemaleVoiceId?: string;
  elevenlabsApiKey?: string;
  elevenlabsTtsModel?: ElevenLabsTtsModel;
  openaiApiKey?: string;
  customTtsUrl?: string;
  customTtsModel?: string;
  customTtsVoice?: string;
  customTtsVoiceFemale?: string;
}

const DEFAULT_AUDIO_CACHE_DIR = path.resolve(process.cwd(), "data", "audio-cache");
const CACHE_KEY_PREFIX = "v3-natural";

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
  "de-DE-ChristophNeural",
  "de-AT-JonasNeural",
  "de-CH-JanNeural",
]);

interface EdgePersona {
  voice: GermanNeuralVoice;
  pitch?: string;
  rate?: string;
}

// Avoid SSML pitch shifting (which creates robotic/metallic artifacts in Edge Neural).
// In `multilingual_hd`, keep Florian/Seraphina for DE voices with subtle cadence tweaks only.
const MULTILINGUAL_HD_PERSONA_MAP: Partial<Record<GermanNeuralVoice, EdgePersona>> = {
  "de-DE-FlorianMultilingualNeural": {
    voice: "de-DE-FlorianMultilingualNeural",
  },
  "de-DE-ConradNeural": {
    voice: "de-DE-ConradNeural",
  },
  "de-DE-KillianNeural": {
    voice: "de-DE-KillianNeural",
  },
  "de-DE-ChristophNeural": {
    voice: "de-DE-ChristophNeural",
  },
  "de-DE-SeraphinaMultilingualNeural": {
    voice: "de-DE-SeraphinaMultilingualNeural",
  },
  "de-DE-KatjaNeural": {
    voice: "de-DE-KatjaNeural",
  },
  "de-DE-AmalaNeural": {
    voice: "de-DE-AmalaNeural",
  },
  "de-DE-TanjaNeural": {
    voice: "de-DE-TanjaNeural",
  },
};

const MULTILINGUAL_DUO_MAP: Partial<Record<GermanNeuralVoice, EdgePersona>> = {
  "de-DE-FlorianMultilingualNeural": {
    voice: "de-DE-FlorianMultilingualNeural",
    rate: "-2%",
  },
  "de-DE-ConradNeural": {
    voice: "de-DE-FlorianMultilingualNeural",
    rate: "-4%",
  },
  "de-DE-KillianNeural": {
    voice: "de-DE-FlorianMultilingualNeural",
    rate: "+1%",
  },
  "de-DE-ChristophNeural": {
    voice: "de-DE-FlorianMultilingualNeural",
    rate: "-3%",
  },
  "de-DE-SeraphinaMultilingualNeural": {
    voice: "de-DE-SeraphinaMultilingualNeural",
    rate: "-2%",
  },
  "de-DE-KatjaNeural": {
    voice: "de-DE-SeraphinaMultilingualNeural",
    rate: "+0%",
  },
  "de-DE-AmalaNeural": {
    voice: "de-DE-SeraphinaMultilingualNeural",
    rate: "+2%",
  },
  "de-DE-TanjaNeural": {
    voice: "de-DE-SeraphinaMultilingualNeural",
    rate: "-1%",
  },
};

const GEMINI_VOICE_MAP: Record<GermanNeuralVoice, string> = {
  "de-DE-FlorianMultilingualNeural": "Charon",
  "de-DE-ConradNeural": "Orus",
  "de-DE-KillianNeural": "Puck",
  "de-DE-ChristophNeural": "Achird",
  "de-AT-JonasNeural": "Umbriel",
  "de-CH-JanNeural": "Schedar",
  "de-DE-SeraphinaMultilingualNeural": "Sulafat",
  "de-DE-KatjaNeural": "Aoede",
  "de-DE-AmalaNeural": "Leda",
  "de-DE-TanjaNeural": "Callirrhoe",
  "de-AT-IngridNeural": "Despina",
  "de-CH-LeniNeural": "Kore",
};

const GEMINI_MALE_POOL = ["Charon", "Orus", "Puck", "Umbriel", "Achird", "Schedar", "Iapetus"];
const GEMINI_FEMALE_POOL = ["Sulafat", "Aoede", "Kore", "Leda", "Despina", "Callirrhoe", "Erinome"];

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
  "de-DE-ChristophNeural": ELEVENLABS_VOICE_IDS.Adam,
  "de-AT-JonasNeural": ELEVENLABS_VOICE_IDS.Adam,
  "de-CH-JanNeural": ELEVENLABS_VOICE_IDS.Antoni,
  "de-DE-SeraphinaMultilingualNeural": ELEVENLABS_VOICE_IDS.Rachel,
  "de-DE-KatjaNeural": ELEVENLABS_VOICE_IDS.Bella,
  "de-DE-AmalaNeural": ELEVENLABS_VOICE_IDS.Domi,
  "de-DE-TanjaNeural": ELEVENLABS_VOICE_IDS.Bella,
  "de-AT-IngridNeural": ELEVENLABS_VOICE_IDS.Bella,
  "de-CH-LeniNeural": ELEVENLABS_VOICE_IDS.Rachel,
};

const OPENAI_VOICE_MAP: Record<GermanNeuralVoice, string> = {
  "de-DE-FlorianMultilingualNeural": "onyx",
  "de-DE-ConradNeural": "ash",
  "de-DE-KillianNeural": "echo",
  "de-DE-ChristophNeural": "ash",
  "de-AT-JonasNeural": "echo",
  "de-CH-JanNeural": "onyx",
  "de-DE-SeraphinaMultilingualNeural": "coral",
  "de-DE-KatjaNeural": "nova",
  "de-DE-AmalaNeural": "sage",
  "de-DE-TanjaNeural": "nova",
  "de-AT-IngridNeural": "sage",
  "de-CH-LeniNeural": "coral",
};

const OPENAI_MALE_POOL = ["onyx", "ash", "echo"];
const OPENAI_FEMALE_POOL = ["coral", "nova", "sage"];

const OPENAI_INSTRUCTIONS_DE =
  "Sprich natürliches, authentisches Hochdeutsch auf B1-Niveau mit realistischer Betonung wie in einem echten deutschen Radio- oder Alltagsgespräch.";

// Verified Mistral Voxtral documented preset defaults:
// - voice_481 = Heidi (German, Female)
// - en_paul_neutral = Paul (fallback when catalog lookup for a German male preset is unavailable)
const MISTRAL_FEMALE_VOICE_DEFAULT = "voice_481";
const MISTRAL_MALE_VOICE_FALLBACK = "en_paul_neutral";
const MISTRAL_VOICE_CACHE_TTL_MS = 10 * 60 * 1000;
const mistralMaleVoiceCache = new Map<string, { voiceId: string; ts: number }>();

const QWEN_MALE_VOICE_DEFAULT = "xunanchuan_v4";
const QWEN_FEMALE_VOICE_DEFAULT = "longanhuan_v4";

export function clearMistralVoiceCache(): void {
  mistralMaleVoiceCache.clear();
}

export function resolveMistralBaseUrl(region: MistralTtsRegion = "eu"): string {
  return region === "global" ? "https://api.mistral.ai" : "https://api.eu.mistral.ai";
}

export function resolveQwenSpeechUrl(region: QwenTtsRegion = "intl"): string {
  return region === "cn"
    ? "https://dashscope.aliyuncs.com/compatible-mode/v1/audio/speech"
    : "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/audio/speech";
}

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

export function resolveTtsOptionsFromEnv(
  overrideProvider?: TtsProvider,
): TtsSynthesisOptions {
  const geminiApiKey = process.env.GEMINI_API_KEY?.trim() || undefined;
  const mistralApiKey = process.env.MISTRAL_API_KEY?.trim() || undefined;
  const qwenApiKey = process.env.DASHSCOPE_API_KEY?.trim() || process.env.QWEN_API_KEY?.trim() || undefined;
  const fishApiKey = process.env.FISH_API_KEY?.trim() || undefined;
  const elevenlabsApiKey = process.env.ELEVENLABS_API_KEY?.trim() || undefined;
  const openaiApiKey = process.env.OPENAI_API_KEY?.trim() || undefined;
  const customTtsUrl = process.env.CUSTOM_TTS_URL?.trim() || undefined;
  const provider: TtsProvider =
    overrideProvider ??
    (geminiApiKey
      ? "gemini"
      : mistralApiKey
        ? "mistral"
        : elevenlabsApiKey
          ? "elevenlabs"
          : qwenApiKey
            ? "qwen"
            : fishApiKey
              ? "fish"
              : customTtsUrl
                ? "custom"
                : openaiApiKey
                  ? "openai"
                  : "edge");

  const geminiTtsModel: GeminiTtsModel =
    process.env.GEMINI_TTS_MODEL?.trim() === "gemini-3.8-flash-lite-tts"
      ? "gemini-3.8-flash-lite-tts"
      : "gemini-3.8-flash-tts";
  const mistralRegion: MistralTtsRegion =
    process.env.MISTRAL_TTS_REGION?.trim() === "global" ? "global" : "eu";
  const qwenRegion: QwenTtsRegion =
    process.env.QWEN_TTS_REGION?.trim() === "cn" ? "cn" : "intl";
  const rawFishModel = process.env.FISH_TTS_MODEL?.trim();
  const fishTtsModel: FishTtsModel =
    rawFishModel === "s3-pro" || rawFishModel === "drama-3" ? rawFishModel : "s3-pro-free";
  const rawElModel = process.env.ELEVENLABS_TTS_MODEL?.trim();
  const elevenlabsTtsModel: ElevenLabsTtsModel =
    rawElModel === "eleven_v4_turbo" || rawElModel === "eleven_multilingual_v2"
      ? rawElModel
      : "eleven_v4";

  return {
    provider,
    edgeVoiceTier: "natural_distinct",
    geminiApiKey,
    geminiTtsModel,
    mistralApiKey,
    mistralTtsModel: "voxtral-mini-tts-3-1",
    mistralRegion,
    mistralMaleVoiceId: process.env.MISTRAL_MALE_VOICE_ID?.trim() || undefined,
    mistralFemaleVoiceId: process.env.MISTRAL_FEMALE_VOICE_ID?.trim() || undefined,
    qwenApiKey,
    qwenTtsModel: "qwen-audio-3.1-tts-plus",
    qwenRegion,
    qwenMaleVoice: process.env.QWEN_MALE_VOICE?.trim() || QWEN_MALE_VOICE_DEFAULT,
    qwenFemaleVoice: process.env.QWEN_FEMALE_VOICE?.trim() || QWEN_FEMALE_VOICE_DEFAULT,
    fishApiKey,
    fishTtsModel,
    fishMaleVoiceId: process.env.FISH_MALE_VOICE_ID?.trim() || undefined,
    fishFemaleVoiceId: process.env.FISH_FEMALE_VOICE_ID?.trim() || undefined,
    elevenlabsApiKey,
    elevenlabsTtsModel,
    openaiApiKey,
    customTtsUrl,
    customTtsModel: process.env.CUSTOM_TTS_MODEL?.trim() || "kokoro",
    customTtsVoice: process.env.CUSTOM_TTS_VOICE?.trim() || "dm_bernd",
    customTtsVoiceFemale: process.env.CUSTOM_TTS_VOICE_FEMALE?.trim() || "df_eva",
  };
}

export function resolveTtsOptionsFromSettings(
  settings: AppSettings,
  provider: TtsProvider,
): TtsSynthesisOptions {
  return {
    rate: settings.speechRate,
    provider,
    edgeVoiceTier: settings.edgeVoiceTier,
    geminiApiKey: settings.geminiApiKey || process.env.GEMINI_API_KEY?.trim() || undefined,
    geminiTtsModel: settings.geminiTtsModel || "gemini-3.8-flash-tts",
    mistralApiKey: settings.mistralApiKey || process.env.MISTRAL_API_KEY?.trim() || undefined,
    mistralTtsModel: settings.mistralTtsModel || "voxtral-mini-tts-3-1",
    mistralRegion: settings.mistralRegion || "eu",
    mistralMaleVoiceId:
      settings.mistralMaleVoiceId.trim() || process.env.MISTRAL_MALE_VOICE_ID?.trim() || undefined,
    mistralFemaleVoiceId:
      settings.mistralFemaleVoiceId.trim() ||
      process.env.MISTRAL_FEMALE_VOICE_ID?.trim() ||
      undefined,
    qwenApiKey:
      settings.qwenApiKey ||
      process.env.DASHSCOPE_API_KEY?.trim() ||
      process.env.QWEN_API_KEY?.trim() ||
      undefined,
    qwenTtsModel: settings.qwenTtsModel || "qwen-audio-3.1-tts-plus",
    qwenRegion: settings.qwenRegion || "intl",
    qwenMaleVoice:
      settings.qwenMaleVoice.trim() ||
      process.env.QWEN_MALE_VOICE?.trim() ||
      QWEN_MALE_VOICE_DEFAULT,
    qwenFemaleVoice:
      settings.qwenFemaleVoice.trim() ||
      process.env.QWEN_FEMALE_VOICE?.trim() ||
      QWEN_FEMALE_VOICE_DEFAULT,
    fishApiKey: settings.fishApiKey || process.env.FISH_API_KEY?.trim() || undefined,
    fishTtsModel: settings.fishTtsModel || "s3-pro-free",
    fishMaleVoiceId: settings.fishMaleVoiceId.trim() || undefined,
    fishFemaleVoiceId: settings.fishFemaleVoiceId.trim() || undefined,
    elevenlabsApiKey:
      settings.elevenlabsApiKey || process.env.ELEVENLABS_API_KEY?.trim() || undefined,
    elevenlabsTtsModel: settings.elevenlabsTtsModel || "eleven_v4",
    openaiApiKey: settings.openaiApiKey || process.env.OPENAI_API_KEY?.trim() || undefined,
    customTtsUrl: settings.customTtsUrl.trim() || process.env.CUSTOM_TTS_URL?.trim() || undefined,
    customTtsModel: settings.customTtsModel.trim() || "kokoro",
    customTtsVoice: settings.customTtsVoice.trim() || "dm_bernd",
    customTtsVoiceFemale: settings.customTtsVoiceFemale.trim() || "df_eva",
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

function getBundledAudioDirs(): string[] {
  return [
    path.resolve(process.cwd(), "public", "audio"),
    path.resolve(process.cwd(), "dist", "audio"),
  ];
}

function resolveBundledAudio(clipId: string): ResolvedCachedAudio | null {
  const stem = sanitizeFileStem(clipId);
  for (const dir of getBundledAudioDirs()) {
    const metaPath = path.join(dir, `${stem}.json`);
    const mp3Path = path.join(dir, `${stem}.mp3`);
    const wavPath = path.join(dir, `${stem}.wav`);
    if (!fs.existsSync(metaPath)) continue;

    let parsedMeta: AudioMetaWithTimings | null = null;
    try {
      parsedMeta = JSON.parse(fs.readFileSync(metaPath, "utf8")) as AudioMetaWithTimings;
      if (parsedMeta.format === "mp3" && fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 0) {
        return { audioPath: mp3Path, metaPath, mimeType: "audio/mpeg", format: "mp3", meta: parsedMeta };
      }
      if (parsedMeta.format === "wav" && fs.existsSync(wavPath) && fs.statSync(wavPath).size > 0) {
        return { audioPath: wavPath, metaPath, mimeType: "audio/wav", format: "wav", meta: parsedMeta };
      }
    } catch {
      // fall through to extension probe
    }

    if (fs.existsSync(mp3Path) && fs.statSync(mp3Path).size > 0) {
      return { audioPath: mp3Path, metaPath, mimeType: "audio/mpeg", format: "mp3", meta: parsedMeta };
    }
    if (fs.existsSync(wavPath) && fs.statSync(wavPath).size > 0) {
      return { audioPath: wavPath, metaPath, mimeType: "audio/wav", format: "wav", meta: parsedMeta };
    }
  }
  return null;
}

function resolveCacheOnlyAudio(clipId: string): ResolvedCachedAudio | null {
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

function resolveCachedAudio(clipId: string): ResolvedCachedAudio | null {
  const cached = resolveCacheOnlyAudio(clipId);
  if (cached) {
    // If cache holds an older edge fallback while a pre-bundled Gemini 3.8 MP3 exists, prefer studio audio.
    if (cached.meta?.provider === "edge") {
      const bundled = resolveBundledAudio(clipId);
      if (bundled?.meta?.provider === "gemini") return bundled;
    }
    return cached;
  }
  return resolveBundledAudio(clipId);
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
  if (edgeVoiceTier === "multilingual_hd") {
    return MULTILINGUAL_DUO_MAP[voice] ?? { voice };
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
  edgeVoiceTier: EdgeVoiceTier = "natural_distinct",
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
  usage?: Record<string, unknown>;
  usageMetadata?: Record<string, unknown>;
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

function wrapPcmAsWav(pcm: Buffer, sampleRate = 24000, channels = 1, bitsPerSample = 16): Buffer {
  const header = Buffer.alloc(44);
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  header.write("RIFF", 0, "ascii");
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8, "ascii");
  header.write("fmt ", 12, "ascii");
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write("data", 36, "ascii");
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

function ensureWavContainer(audioBuf: Buffer): Buffer {
  if (
    audioBuf.length >= 12 &&
    audioBuf.subarray(0, 4).toString("ascii") === "RIFF" &&
    audioBuf.subarray(8, 12).toString("ascii") === "WAVE"
  ) {
    return audioBuf;
  }
  return wrapPcmAsWav(audioBuf, 24000, 1, 16);
}

/**
 * Estimates duration of an MP3 buffer by walking MPEG audio frame headers,
 * falling back to CBR byte rate if headers cannot be parsed.
 */
export function getMp3DurationSeconds(rawBuf: Buffer, fallbackBytesPerSec = EL_MP3_BYTES_PER_SEC): number {
  const buf = stripId3v2(rawBuf);
  const mpeg1L3Bitrates = [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0];
  const mpeg2L3Bitrates = [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0];
  const mpeg1Rates = [44100, 48000, 32000, 0];
  const mpeg2Rates = [22050, 24000, 16000, 0];
  const mpeg25Rates = [11025, 12000, 8000, 0];

  let offset = 0;
  let totalSec = 0;
  let frames = 0;
  while (offset + 4 <= buf.length) {
    if (buf[offset] !== 0xff || (buf[offset + 1] & 0xe0) !== 0xe0) {
      offset += 1;
      continue;
    }
    const versionBits = (buf[offset + 1] >> 3) & 0x03;
    const layerBits = (buf[offset + 1] >> 1) & 0x03;
    const bitrateIdx = (buf[offset + 2] >> 4) & 0x0f;
    const sampleRateIdx = (buf[offset + 2] >> 2) & 0x03;
    const padding = (buf[offset + 2] >> 1) & 0x01;

    if (versionBits === 1 || layerBits !== 1 || bitrateIdx === 0 || bitrateIdx === 15 || sampleRateIdx === 3) {
      offset += 1;
      continue;
    }

    const isMpeg1 = versionBits === 3;
    const bitrateKbps = isMpeg1 ? mpeg1L3Bitrates[bitrateIdx] : mpeg2L3Bitrates[bitrateIdx];
    const sampleRate = isMpeg1
      ? mpeg1Rates[sampleRateIdx]
      : versionBits === 2
        ? mpeg2Rates[sampleRateIdx]
        : mpeg25Rates[sampleRateIdx];
    if (!bitrateKbps || !sampleRate) {
      offset += 1;
      continue;
    }
    const samplesPerFrame = isMpeg1 ? 1152 : 576;
    const frameLength = Math.floor(((samplesPerFrame / 8) * bitrateKbps * 1000) / sampleRate) + padding;
    if (frameLength <= 0 || offset + frameLength > buf.length) break;

    totalSec += samplesPerFrame / sampleRate;
    offset += frameLength;
    frames += 1;
  }

  if (frames > 0 && totalSec > 0) {
    return Math.round(totalSec * 100) / 100;
  }
  return Math.round((buf.length / fallbackBytesPerSec) * 100) / 100;
}

export function buildGeminiClipStyle(clip: AudioClip): string {
  const ctx = `${clip.title} ${clip.contextLabel}`.toLowerCase();
  const regionHint =
    clip.region === "AT"
      ? "mit dezentem, natürlichem österreichischem Hochdeutsch-Klang"
      : clip.region === "CH"
        ? "mit klarem, natürlichem Schweizer Hochdeutsch-Klang"
        : "in natürlichem, authentischem Hochdeutsch";

  if (/durchsage|bahnhof|flughafen|gleis|kaufhaus|supermarkt|verkehr|ansage/.test(ctx)) {
    return `ruhige, deutliche öffentliche Durchsage ${regionHint}, klares Tempo ohne übertriebene Dramatik`;
  }
  if (/anrufbeantworter|mailbox|telefon|nachricht|praxis|termin|hotline|service/.test(ctx)) {
    return `natürliche, freundliche Telefon- oder Sprachnachricht ${regionHint}, lebendige Alltagsbetonung mit kurzen Atempausen`;
  }
  if (/interview|radio|podcast|magazin|gespräch|talk|diskussion|sendung/.test(ctx)) {
    return `lebendiges, authentisches Radiogespräch ${regionHint}, warmer natürlicher Sprachfluss wie in einer echten Sendung`;
  }
  if (/wetter|nachrichten|meldung|bericht/.test(ctx)) {
    return `seriöse, gut verständliche Radiomoderation ${regionHint}, natürlicher Sprechrhythmus`;
  }
  return `natürliches, flüssiges Alltagsdeutsch ${regionHint}, warm und authentisch wie ein echter Muttersprachler, nicht robotisch`;
}

async function callGeminiInteractions(
  apiKey: string,
  payload: Record<string, unknown>,
  model: string = "gemini-3.8-flash-tts",
): Promise<Buffer> {
  // Use the v1beta REST Interactions endpoint directly so Gemini 3.8 TTS works
  // consistently regardless of the installed @google/genai SDK minor version.
  const startedAt = Date.now();
  let httpStatus = 0;
  let serviceTier: string | null = null;
  let usagePayload: Record<string, unknown> | null = null;
  let quotaRecorded = false;
  const flushQuota = (statusOverride?: number) => {
    if (quotaRecorded) return;
    quotaRecorded = true;
    const status = statusOverride ?? httpStatus;
    try {
      recordGeminiUsage({
        app: "deutschdeck",
        model,
        endpoint: "tts_interactions",
        usageMetadata: usagePayload,
        serviceTier,
        status,
        rateLimited: status === 429,
        durationMs: Date.now() - startedAt,
      });
    } catch {
      // Never break TTS synthesis if quota persistence fails
    }
  };

  try {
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
    httpStatus = res.status;
    serviceTier = res.headers?.get?.("x-gemini-service-tier") || null;

    if (!res.ok) {
      flushQuota(res.status);
      throw new Error(`Gemini TTS failed (${res.status}): ${await res.text()}`);
    }
    const interaction = (await res.json()) as GeminiInteractionResult;
    usagePayload = interaction.usage ?? interaction.usageMetadata ?? null;
    flushQuota(res.status);

    const audioBase64 = extractGeminiAudioBase64(interaction);
    if (!audioBase64) {
      throw new Error("Gemini TTS response contained no audio payload.");
    }
    return ensureWavContainer(Buffer.from(audioBase64, "base64"));
  } catch (err) {
    flushQuota(httpStatus);
    throw err;
  }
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

export async function synthesizeGeminiClip(
  clip: AudioClip,
  apiKey: string,
  model: GeminiTtsModel = "gemini-3.8-flash-tts",
): Promise<{ wavBuffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const uniqueSpeakers: Array<{ speaker: string; voice: GermanNeuralVoice }> = [];
  const seenSpeakers = new Set<string>();
  for (const seg of clip.segments) {
    if (!seenSpeakers.has(seg.speaker)) {
      seenSpeakers.add(seg.speaker);
      uniqueSpeakers.push({ speaker: seg.speaker, voice: seg.voice });
    }
  }

  const baseStyle = buildGeminiClipStyle(clip);

  let payload: Record<string, unknown>;
  if (uniqueSpeakers.length <= 1) {
    const primaryVoice = mapGeminiVoice(uniqueSpeakers[0]?.voice ?? "de-DE-SeraphinaMultilingualNeural");
    payload = {
      model,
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
      response_format: { type: "audio", mime_type: "audio/wav" },
      generation_config: {
        speech_config: [{ voice: primaryVoice }],
      },
    };
  } else {
    // Gemini 3.8 TTS supports up to 2 speakers in speech_config.speakers in one natural pass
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
      model,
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
      response_format: { type: "audio", mime_type: "audio/wav" },
      generation_config: {
        speech_config: {
          speakers: configuredSpeakers.map(({ speaker, voice }) => ({ speaker, voice })),
        },
      },
    };
  }

  const wavBuffer = await callGeminiInteractions(apiKey, payload, model);
  const durationSeconds = estimateWavDurationSeconds(wavBuffer);
  const segmentTimings = buildProportionalTimings(clip.segments, durationSeconds);
  return { wavBuffer, durationSeconds, segmentTimings };
}

async function synthesizeGeminiAdHoc(
  text: string,
  voice: GermanNeuralVoice,
  apiKey: string,
  model: GeminiTtsModel = "gemini-3.8-flash-tts",
): Promise<Buffer> {
  const payload = {
    model,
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
                style: "natürliches, flüssiges Hochdeutsch auf B1-Niveau, freundlich, klar und authentisch ohne robotischen Klang",
              },
            ],
          },
        ],
      },
    ],
    response_format: { type: "audio", mime_type: "audio/wav" },
    generation_config: {
      speech_config: [{ voice: mapGeminiVoice(voice) }],
    },
  };
  return callGeminiInteractions(apiKey, payload, model);
}

async function synthesizeFishSegment(
  text: string,
  apiKey: string,
  model: FishTtsModel = "s3-pro-free",
  referenceId?: string,
): Promise<Buffer> {
  const body: Record<string, unknown> = {
    text,
    format: "mp3",
    latency: "balanced",
  };
  if (referenceId?.trim()) {
    body.reference_id = referenceId.trim();
  }
  const res = await fetch("https://api.fish.audio/v1/tts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      model,
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Fish Audio TTS failed (${res.status}): ${await res.text()}`);
  }
  const arrayBuf = await res.arrayBuffer();
  return stripId3v2(Buffer.from(arrayBuf));
}

async function synthesizeFishClip(
  clip: AudioClip,
  options: {
    apiKey: string;
    model: FishTtsModel;
    maleVoiceId?: string;
    femaleVoiceId?: string;
  },
): Promise<{ mp3Buffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const segAudios = await mapWithConcurrency(
    clip.segments,
    SEGMENT_SYNTHESIS_CONCURRENCY,
    async (seg) => {
      const refId = isMaleVoice(seg.voice) ? options.maleVoiceId : options.femaleVoiceId;
      return synthesizeFishSegment(seg.text, options.apiKey, options.model, refId);
    },
  );

  const parts: Buffer[] = [];
  const segmentTimings: SegmentTiming[] = [];
  let cursorSec = 0;
  for (let i = 0; i < clip.segments.length; i += 1) {
    const seg = clip.segments[i];
    const segAudio = segAudios[i];
    const segDuration = getMp3DurationSeconds(segAudio);
    const startSec = Math.round(cursorSec * 100) / 100;
    cursorSec += segDuration;
    const endSec = Math.round(cursorSec * 100) / 100;
    parts.push(segAudio);
    segmentTimings.push({
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    });

    const isLast = i === clip.segments.length - 1;
    const pauseMs = seg.pauseAfterMs ?? (isLast ? 0 : 420);
    if (pauseMs > 0) {
      const silence = makeSilentMp3Frames44k128(pauseMs);
      if (silence.length > 0) {
        parts.push(silence);
        cursorSec += getMp3DurationSeconds(silence);
      }
    }
  }

  const mp3Buffer = Buffer.concat(parts);
  return {
    mp3Buffer,
    durationSeconds: Math.round(cursorSec * 100) / 100,
    segmentTimings,
  };
}

async function synthesizeElevenLabsSegment(
  text: string,
  voiceId: string,
  apiKey: string,
  modelId: ElevenLabsTtsModel = "eleven_v4",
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
        model_id: modelId,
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
  modelId: ElevenLabsTtsModel = "eleven_v4",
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
      return synthesizeElevenLabsSegment(seg.text, voiceId, apiKey, modelId);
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

function rateToSpeedFloat(rate?: string): number {
  const pct = parsePercentOffset(rate);
  if (pct === null) return 1.0;
  return Math.max(0.75, Math.min(1.25, Math.round((1 + pct / 100) * 100) / 100));
}

async function synthesizeCustomSegment(
  text: string,
  options: { url: string; model: string; voice: string; rate?: string },
): Promise<Buffer> {
  const speed = rateToSpeedFloat(options.rate);
  const res = await fetch(options.url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options.model || "kokoro",
      voice: options.voice || "dm_bernd",
      input: text,
      speed,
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
  options: { url: string; model: string; maleVoice: string; femaleVoice: string; rate?: string },
): Promise<{ mp3Buffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const segAudios = await mapWithConcurrency(
    clip.segments,
    SEGMENT_SYNTHESIS_CONCURRENCY,
    async (seg) => {
      const chosenVoice = isMaleVoice(seg.voice) ? options.maleVoice : options.femaleVoice;
      return synthesizeCustomSegment(seg.text, {
        url: options.url,
        model: options.model,
        voice: chosenVoice,
        rate: seg.rate ?? options.rate,
      });
    },
  );

  const parts: Buffer[] = [];
  const segmentTimings: SegmentTiming[] = [];
  let cursorSec = 0;

  for (let i = 0; i < clip.segments.length; i += 1) {
    const seg = clip.segments[i];
    const segAudio = segAudios[i];
    const segDuration = getMp3DurationSeconds(segAudio);
    const startSec = Math.round(cursorSec * 100) / 100;
    cursorSec += segDuration;
    const endSec = Math.round(cursorSec * 100) / 100;
    parts.push(segAudio);

    segmentTimings.push({
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    });

    const isLast = i === clip.segments.length - 1;
    const pauseMs = seg.pauseAfterMs ?? (isLast ? 0 : 420);
    if (pauseMs > 0) {
      const silence = makeSilentMp3Frames44k128(pauseMs);
      if (silence.length > 0) {
        parts.push(silence);
        cursorSec += getMp3DurationSeconds(silence);
      }
    }
  }

  const mp3Buffer = Buffer.concat(parts);
  return {
    mp3Buffer,
    durationSeconds: Math.round(cursorSec * 100) / 100,
    segmentTimings,
  };
}

async function resolveMistralMaleVoiceId(
  apiKey: string,
  baseUrl: string,
  explicitVoiceId?: string,
): Promise<string> {
  if (explicitVoiceId?.trim()) return explicitVoiceId.trim();
  const cached = mistralMaleVoiceCache.get(baseUrl);
  if (cached && Date.now() - cached.ts < MISTRAL_VOICE_CACHE_TTL_MS) {
    return cached.voiceId;
  }
  try {
    const res = await fetch(`${baseUrl}/v1/audio/voices`, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (res.ok) {
      const json = (await res.json()) as {
        data?: Array<{
          id?: string;
          voice_id?: string;
          slug?: string;
          name?: string;
          gender?: string;
          languages?: string[];
          language?: string;
        }>;
      };
      const items = Array.isArray(json.data)
        ? json.data
        : Array.isArray(json)
          ? (json as unknown as NonNullable<typeof json.data>)
          : [];
      const pick = (v: (typeof items)[number]) => v.id || v.voice_id || v.slug || "";
      const isDe = (v: (typeof items)[number]) => {
        const langs = [
          ...(Array.isArray(v.languages) ? v.languages : []),
          v.language || "",
        ]
          .join(" ")
          .toLowerCase();
        return /\b(de|de-de|de_de|german|deutsch)\b/.test(langs);
      };
      const isMale = (v: (typeof items)[number]) =>
        (v.gender || "").toLowerCase() === "male" ||
        /\bmale\b/i.test(v.name || "");
      const deMale = items.find((v) => isDe(v) && isMale(v) && pick(v) && pick(v) !== MISTRAL_FEMALE_VOICE_DEFAULT);
      const anyMale = items.find((v) => isMale(v) && pick(v));
      const chosen = pick(deMale ?? anyMale ?? {}) || MISTRAL_MALE_VOICE_FALLBACK;
      mistralMaleVoiceCache.set(baseUrl, { voiceId: chosen, ts: Date.now() });
      return chosen;
    }
  } catch {
    // Fall through to documented fallback preset
  }
  return MISTRAL_MALE_VOICE_FALLBACK;
}

async function decodeSpeechResponseToMp3(res: globalThis.Response, label: string): Promise<Buffer> {
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  if (ct.includes("application/json")) {
    const json = (await res.json()) as {
      audio_data?: string;
      audio_base64?: string;
      audio?: string;
      output?: { audio?: { data?: string; url?: string } };
    };
    const b64 =
      json.audio_data ||
      json.audio_base64 ||
      json.audio ||
      json.output?.audio?.data;
    if (typeof b64 === "string" && b64.length > 0) {
      return stripId3v2(Buffer.from(b64, "base64"));
    }
    const audioUrl = json.output?.audio?.url;
    if (typeof audioUrl === "string" && /^https?:\/\//i.test(audioUrl)) {
      const dl = await fetch(audioUrl);
      if (!dl.ok) {
        throw new Error(`${label} audio download failed (${dl.status})`);
      }
      return stripId3v2(Buffer.from(await dl.arrayBuffer()));
    }
    throw new Error(`${label} JSON response contained no audio payload.`);
  }
  return stripId3v2(Buffer.from(await res.arrayBuffer()));
}

export async function synthesizeMistralSegment(
  text: string,
  options: {
    apiKey: string;
    model?: MistralTtsModel;
    region?: MistralTtsRegion;
    maleVoiceId?: string;
    femaleVoiceId?: string;
    isMale?: boolean;
    language?: string;
  },
): Promise<Buffer> {
  const baseUrl = resolveMistralBaseUrl(options.region ?? "eu");
  const voiceId = options.isMale
    ? await resolveMistralMaleVoiceId(options.apiKey, baseUrl, options.maleVoiceId)
    : options.femaleVoiceId?.trim() || MISTRAL_FEMALE_VOICE_DEFAULT;

  const res = await fetch(`${baseUrl}/v1/audio/speech`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${options.apiKey}`,
    },
    body: JSON.stringify({
      model: options.model ?? "voxtral-mini-tts-3-1",
      input: text,
      voice_id: voiceId,
      response_format: "mp3",
      language: options.language ?? "de",
    }),
  });
  if (!res.ok) {
    throw new Error(`Mistral Voxtral TTS failed (${res.status}): ${await res.text()}`);
  }
  return decodeSpeechResponseToMp3(res, "Mistral Voxtral TTS");
}

async function synthesizeMistralClip(
  clip: AudioClip,
  options: {
    apiKey: string;
    model: MistralTtsModel;
    region: MistralTtsRegion;
    maleVoiceId?: string;
    femaleVoiceId?: string;
  },
): Promise<{ mp3Buffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const segAudios = await mapWithConcurrency(
    clip.segments,
    SEGMENT_SYNTHESIS_CONCURRENCY,
    async (seg) =>
      synthesizeMistralSegment(seg.text, {
        apiKey: options.apiKey,
        model: options.model,
        region: options.region,
        maleVoiceId: options.maleVoiceId,
        femaleVoiceId: options.femaleVoiceId,
        isMale: isMaleVoice(seg.voice),
        language: "de",
      }),
  );

  const parts: Buffer[] = [];
  const segmentTimings: SegmentTiming[] = [];
  let cursorSec = 0;
  for (let i = 0; i < clip.segments.length; i += 1) {
    const seg = clip.segments[i];
    const segAudio = segAudios[i];
    const segDuration = getMp3DurationSeconds(segAudio);
    const startSec = Math.round(cursorSec * 100) / 100;
    cursorSec += segDuration;
    const endSec = Math.round(cursorSec * 100) / 100;
    parts.push(segAudio);
    segmentTimings.push({
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    });

    const isLast = i === clip.segments.length - 1;
    const pauseMs = seg.pauseAfterMs ?? (isLast ? 0 : 420);
    if (pauseMs > 0) {
      const silence = makeSilentMp3Frames44k128(pauseMs);
      if (silence.length > 0) {
        parts.push(silence);
        cursorSec += getMp3DurationSeconds(silence);
      }
    }
  }

  const mp3Buffer = Buffer.concat(parts);
  return {
    mp3Buffer,
    durationSeconds: Math.round(cursorSec * 100) / 100,
    segmentTimings,
  };
}

export async function synthesizeQwenSegment(
  text: string,
  options: {
    apiKey: string;
    model?: QwenTtsModel;
    region?: QwenTtsRegion;
    voice: string;
    rate?: string;
    instructions?: string;
  },
): Promise<Buffer> {
  const endpoint = resolveQwenSpeechUrl(options.region ?? "intl");
  const speed = rateToSpeedFloat(options.rate);
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${options.apiKey}`,
    },
    body: JSON.stringify({
      model: options.model ?? "qwen-audio-3.1-tts-plus",
      input: text,
      voice: options.voice,
      response_format: "mp3",
      speed,
      instructions: options.instructions ?? OPENAI_INSTRUCTIONS_DE,
    }),
  });
  if (!res.ok) {
    throw new Error(`Qwen TTS failed (${res.status}): ${await res.text()}`);
  }
  return decodeSpeechResponseToMp3(res, "Qwen TTS");
}

async function synthesizeQwenClip(
  clip: AudioClip,
  options: {
    apiKey: string;
    model: QwenTtsModel;
    region: QwenTtsRegion;
    maleVoice: string;
    femaleVoice: string;
    rate?: string;
  },
): Promise<{ mp3Buffer: Buffer; durationSeconds: number; segmentTimings: SegmentTiming[] }> {
  const segAudios = await mapWithConcurrency(
    clip.segments,
    SEGMENT_SYNTHESIS_CONCURRENCY,
    async (seg) => {
      const voice = isMaleVoice(seg.voice) ? options.maleVoice : options.femaleVoice;
      return synthesizeQwenSegment(seg.text, {
        apiKey: options.apiKey,
        model: options.model,
        region: options.region,
        voice,
        rate: seg.rate ?? options.rate,
        instructions: OPENAI_INSTRUCTIONS_DE,
      });
    },
  );

  const parts: Buffer[] = [];
  const segmentTimings: SegmentTiming[] = [];
  let cursorSec = 0;
  for (let i = 0; i < clip.segments.length; i += 1) {
    const seg = clip.segments[i];
    const segAudio = segAudios[i];
    const segDuration = getMp3DurationSeconds(segAudio);
    const startSec = Math.round(cursorSec * 100) / 100;
    cursorSec += segDuration;
    const endSec = Math.round(cursorSec * 100) / 100;
    parts.push(segAudio);
    segmentTimings.push({
      speaker: seg.speaker,
      voice: seg.voice,
      startSec,
      endSec,
      text: seg.text,
    });

    const isLast = i === clip.segments.length - 1;
    const pauseMs = seg.pauseAfterMs ?? (isLast ? 0 : 420);
    if (pauseMs > 0) {
      const silence = makeSilentMp3Frames44k128(pauseMs);
      if (silence.length > 0) {
        parts.push(silence);
        cursorSec += getMp3DurationSeconds(silence);
      }
    }
  }

  const mp3Buffer = Buffer.concat(parts);
  return {
    mp3Buffer,
    durationSeconds: Math.round(cursorSec * 100) / 100,
    segmentTimings,
  };
}

export function resolveEffectiveProvider(options?: TtsSynthesisOptions): TtsProvider {
  const requested = options?.provider ?? "gemini";
  if (requested === "gemini") {
    if (options?.geminiApiKey) return "gemini";
    if (options?.mistralApiKey) return "mistral";
    if (options?.fishApiKey) return "fish";
    if (options?.customTtsUrl?.trim()) return "custom";
    return "edge";
  }
  if (requested === "mistral" && options?.mistralApiKey) return "mistral";
  if (requested === "qwen" && options?.qwenApiKey) return "qwen";
  if (requested === "fish" && options?.fishApiKey) return "fish";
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
  const edgeVoiceTier: EdgeVoiceTier = options?.edgeVoiceTier ?? "natural_distinct";
  const hash = crypto
    .createHash("sha256")
    .update(
      JSON.stringify({
        v: CACHE_KEY_PREFIX,
        id: clip.id,
        provider,
        edgeVoiceTier: provider === "edge" ? edgeVoiceTier : undefined,
        geminiTtsModel: provider === "gemini" ? options?.geminiTtsModel ?? "gemini-3.8-flash-tts" : undefined,
        mistralTtsModel: provider === "mistral" ? options?.mistralTtsModel ?? "voxtral-mini-tts-3-1" : undefined,
        mistralRegion: provider === "mistral" ? options?.mistralRegion ?? "eu" : undefined,
        mistralMaleVoiceId: provider === "mistral" ? options?.mistralMaleVoiceId ?? "" : undefined,
        mistralFemaleVoiceId: provider === "mistral" ? options?.mistralFemaleVoiceId ?? "" : undefined,
        qwenTtsModel: provider === "qwen" ? options?.qwenTtsModel ?? "qwen-audio-3.1-tts-plus" : undefined,
        qwenRegion: provider === "qwen" ? options?.qwenRegion ?? "intl" : undefined,
        qwenMaleVoice: provider === "qwen" ? options?.qwenMaleVoice ?? QWEN_MALE_VOICE_DEFAULT : undefined,
        qwenFemaleVoice: provider === "qwen" ? options?.qwenFemaleVoice ?? QWEN_FEMALE_VOICE_DEFAULT : undefined,
        fishTtsModel: provider === "fish" ? options?.fishTtsModel ?? "s3-pro-free" : undefined,
        fishMaleVoiceId: provider === "fish" ? options?.fishMaleVoiceId ?? "" : undefined,
        fishFemaleVoiceId: provider === "fish" ? options?.fishFemaleVoiceId ?? "" : undefined,
        elevenlabsTtsModel: provider === "elevenlabs" ? options?.elevenlabsTtsModel ?? "eleven_v4" : undefined,
        rate: options?.rate ?? "",
        customUrl: provider === "custom" ? options?.customTtsUrl ?? "" : undefined,
        customModel: provider === "custom" ? options?.customTtsModel ?? "" : undefined,
        customVoice: provider === "custom" ? options?.customTtsVoice ?? "" : undefined,
        customVoiceFemale: provider === "custom" ? options?.customTtsVoiceFemale ?? "" : undefined,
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
  const cachedMeta = resolveCacheOnlyAudio(clip.id)?.meta ?? null;
  if (cachedMeta && cachedMeta.cacheKey === cacheKey) {
    return Promise.resolve(cachedMeta);
  }

  const bundledMeta = resolveBundledAudio(clip.id)?.meta ?? null;
  if (bundledMeta && bundledMeta.cacheKey === cacheKey) {
    return Promise.resolve(bundledMeta);
  }

  // Serve pre-generated studio Gemini 3.8 TTS MP3s immediately (0 ms) for default requests,
  // even when GEMINI_API_KEY is not configured on this machine (accepts flash or flash-lite).
  const isDefaultGeminiRequest =
    (!options?.provider || options.provider === "gemini") &&
    (!options?.geminiTtsModel ||
      options.geminiTtsModel === "gemini-3.8-flash-tts" ||
      options.geminiTtsModel === "gemini-3.8-flash-lite-tts") &&
    !normalizeRateOption(options?.rate);
  if (isDefaultGeminiRequest) {
    const defaultFlashKey = buildClipCacheKey(clip, "gemini", {
      provider: "gemini",
      geminiTtsModel: "gemini-3.8-flash-tts",
    });
    const defaultLiteKey = buildClipCacheKey(clip, "gemini", {
      provider: "gemini",
      geminiTtsModel: "gemini-3.8-flash-lite-tts",
    });
    const acceptedKeys = new Set([defaultFlashKey, defaultLiteKey]);
    if (cachedMeta && cachedMeta.provider === "gemini" && acceptedKeys.has(cachedMeta.cacheKey)) {
      return Promise.resolve(cachedMeta);
    }
    if (bundledMeta && bundledMeta.provider === "gemini" && acceptedKeys.has(bundledMeta.cacheKey)) {
      return Promise.resolve(bundledMeta);
    }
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
  const edgeVoiceTier: EdgeVoiceTier = options?.edgeVoiceTier ?? "natural_distinct";
  const stem = sanitizeFileStem(clip.id);
  const metaPath = path.join(cacheDir, `${stem}.meta.json`);
  const voiceIds = Array.from(new Set(clip.segments.map((s) => s.voice)));

  if (requestedProvider === "gemini" && options?.geminiApiKey) {
    try {
      const { wavBuffer, durationSeconds, segmentTimings } = await synthesizeGeminiClip(
        clip,
        options.geminiApiKey,
        options.geminiTtsModel ?? "gemini-3.8-flash-tts",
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
  } else if (requestedProvider === "mistral" && options?.mistralApiKey) {
    try {
      const { mp3Buffer, durationSeconds, segmentTimings } = await synthesizeMistralClip(clip, {
        apiKey: options.mistralApiKey,
        model: options.mistralTtsModel ?? "voxtral-mini-tts-3-1",
        region: options.mistralRegion ?? "eu",
        maleVoiceId: options.mistralMaleVoiceId,
        femaleVoiceId: options.mistralFemaleVoiceId,
      });
      await removeOtherAudioFormatAsync(stem, ".mp3");
      await writeFileAtomic(path.join(cacheDir, `${stem}.mp3`), mp3Buffer);

      const meta: AudioMetaWithTimings = {
        clipId: clip.id,
        provider: "mistral",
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
        `[TTS] Mistral Voxtral TTS failed for ${clip.id}, falling back to Edge Neural 96k HD:`,
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (requestedProvider === "qwen" && options?.qwenApiKey) {
    try {
      const { mp3Buffer, durationSeconds, segmentTimings } = await synthesizeQwenClip(clip, {
        apiKey: options.qwenApiKey,
        model: options.qwenTtsModel ?? "qwen-audio-3.1-tts-plus",
        region: options.qwenRegion ?? "intl",
        maleVoice: options.qwenMaleVoice?.trim() || QWEN_MALE_VOICE_DEFAULT,
        femaleVoice: options.qwenFemaleVoice?.trim() || QWEN_FEMALE_VOICE_DEFAULT,
        rate: options.rate,
      });
      await removeOtherAudioFormatAsync(stem, ".mp3");
      await writeFileAtomic(path.join(cacheDir, `${stem}.mp3`), mp3Buffer);

      const meta: AudioMetaWithTimings = {
        clipId: clip.id,
        provider: "qwen",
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
        `[TTS] Qwen TTS failed for ${clip.id}, falling back to Edge Neural 96k HD:`,
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (requestedProvider === "fish" && options?.fishApiKey) {
    try {
      const { mp3Buffer, durationSeconds, segmentTimings } = await synthesizeFishClip(clip, {
        apiKey: options.fishApiKey,
        model: options.fishTtsModel ?? "s3-pro-free",
        maleVoiceId: options.fishMaleVoiceId,
        femaleVoiceId: options.fishFemaleVoiceId,
      });
      await removeOtherAudioFormatAsync(stem, ".mp3");
      await writeFileAtomic(path.join(cacheDir, `${stem}.mp3`), mp3Buffer);

      const meta: AudioMetaWithTimings = {
        clipId: clip.id,
        provider: "fish",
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
        `[TTS] Fish Audio TTS failed for ${clip.id}, falling back to Edge Neural 96k HD:`,
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (requestedProvider === "elevenlabs" && options?.elevenlabsApiKey) {
    try {
      const { mp3Buffer, durationSeconds, segmentTimings } = await synthesizeElevenLabsClip(
        clip,
        options.elevenlabsApiKey,
        options.elevenlabsTtsModel ?? "eleven_v4",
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
        model: options.customTtsModel?.trim() || "kokoro",
        maleVoice: options.customTtsVoice?.trim() || "dm_bernd",
        femaleVoice:
          options.customTtsVoiceFemale?.trim() ||
          options.customTtsVoice?.trim() ||
          "df_eva",
        rate: options.rate,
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
  const edgeVoiceTier: EdgeVoiceTier = options?.edgeVoiceTier ?? "natural_distinct";
  const inFlightKey = JSON.stringify([
    effectiveProvider,
    edgeVoiceTier,
    options?.geminiTtsModel ?? "",
    options?.mistralTtsModel ?? "",
    options?.mistralRegion ?? "",
    options?.mistralMaleVoiceId ?? "",
    options?.mistralFemaleVoiceId ?? "",
    options?.qwenTtsModel ?? "",
    options?.qwenRegion ?? "",
    options?.qwenMaleVoice ?? "",
    options?.qwenFemaleVoice ?? "",
    options?.fishTtsModel ?? "",
    options?.fishMaleVoiceId ?? "",
    options?.fishFemaleVoiceId ?? "",
    options?.elevenlabsTtsModel ?? "",
    text,
    voice,
    rate ?? options?.rate ?? "",
    options?.customTtsUrl ?? "",
    options?.customTtsModel ?? "",
    options?.customTtsVoice ?? "",
    options?.customTtsVoiceFemale ?? "",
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
          geminiTtsModel: provider === "gemini" ? options?.geminiTtsModel ?? "gemini-3.8-flash-tts" : undefined,
          mistralTtsModel: provider === "mistral" ? options?.mistralTtsModel ?? "voxtral-mini-tts-3-1" : undefined,
          mistralRegion: provider === "mistral" ? options?.mistralRegion ?? "eu" : undefined,
          mistralVoiceId:
            provider === "mistral"
              ? (isMaleVoice(voice) ? options?.mistralMaleVoiceId : options?.mistralFemaleVoiceId) ?? ""
              : undefined,
          qwenTtsModel: provider === "qwen" ? options?.qwenTtsModel ?? "qwen-audio-3.1-tts-plus" : undefined,
          qwenRegion: provider === "qwen" ? options?.qwenRegion ?? "intl" : undefined,
          qwenVoice:
            provider === "qwen"
              ? (isMaleVoice(voice) ? options?.qwenMaleVoice : options?.qwenFemaleVoice) ?? ""
              : undefined,
          fishTtsModel: provider === "fish" ? options?.fishTtsModel ?? "s3-pro-free" : undefined,
          fishVoiceId:
            provider === "fish"
              ? (isMaleVoice(voice) ? options?.fishMaleVoiceId : options?.fishFemaleVoiceId) ?? ""
              : undefined,
          elevenlabsTtsModel: provider === "elevenlabs" ? options?.elevenlabsTtsModel ?? "eleven_v4" : undefined,
          text,
          voice,
          rate: rate ?? options?.rate ?? "",
          customUrl: provider === "custom" ? options?.customTtsUrl ?? "" : undefined,
          customModel: provider === "custom" ? options?.customTtsModel ?? "" : undefined,
          customVoice:
            provider === "custom"
              ? (isMaleVoice(voice) ? options?.customTtsVoice : options?.customTtsVoiceFemale) ?? ""
              : undefined,
        }),
      )
      .digest("hex")
      .slice(0, 16);

  if (effectiveProvider === "gemini" && options?.geminiApiKey) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("gemini")}.wav`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/wav" };
    try {
      const wav = await synthesizeGeminiAdHoc(
        text,
        voice,
        options.geminiApiKey,
        options.geminiTtsModel ?? "gemini-3.8-flash-tts",
      );
      await writeFileAtomic(filePath, wav);
      return { filePath, mimeType: "audio/wav" };
    } catch (err) {
      console.warn(
        "[TTS] Ad-hoc Gemini TTS failed, falling back to Edge Neural 96k HD:",
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (effectiveProvider === "mistral" && options?.mistralApiKey) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("mistral")}.mp3`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/mpeg" };
    try {
      const mp3 = await synthesizeMistralSegment(text, {
        apiKey: options.mistralApiKey,
        model: options.mistralTtsModel ?? "voxtral-mini-tts-3-1",
        region: options.mistralRegion ?? "eu",
        maleVoiceId: options.mistralMaleVoiceId,
        femaleVoiceId: options.mistralFemaleVoiceId,
        isMale: isMaleVoice(voice),
        language: "de",
      });
      await writeFileAtomic(filePath, mp3);
      return { filePath, mimeType: "audio/mpeg" };
    } catch (err) {
      console.warn(
        "[TTS] Ad-hoc Mistral Voxtral TTS failed, falling back to Edge Neural 96k HD:",
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (effectiveProvider === "qwen" && options?.qwenApiKey) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("qwen")}.mp3`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/mpeg" };
    try {
      const qwenVoice = isMaleVoice(voice)
        ? options.qwenMaleVoice?.trim() || QWEN_MALE_VOICE_DEFAULT
        : options.qwenFemaleVoice?.trim() || QWEN_FEMALE_VOICE_DEFAULT;
      const mp3 = await synthesizeQwenSegment(text, {
        apiKey: options.qwenApiKey,
        model: options.qwenTtsModel ?? "qwen-audio-3.1-tts-plus",
        region: options.qwenRegion ?? "intl",
        voice: qwenVoice,
        rate: rate ?? options?.rate,
        instructions: OPENAI_INSTRUCTIONS_DE,
      });
      await writeFileAtomic(filePath, mp3);
      return { filePath, mimeType: "audio/mpeg" };
    } catch (err) {
      console.warn(
        "[TTS] Ad-hoc Qwen TTS failed, falling back to Edge Neural 96k HD:",
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (effectiveProvider === "fish" && options?.fishApiKey) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("fish")}.mp3`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/mpeg" };
    try {
      const refId = isMaleVoice(voice) ? options.fishMaleVoiceId : options.fishFemaleVoiceId;
      const mp3 = await synthesizeFishSegment(
        text,
        options.fishApiKey,
        options.fishTtsModel ?? "s3-pro-free",
        refId,
      );
      await writeFileAtomic(filePath, mp3);
      return { filePath, mimeType: "audio/mpeg" };
    } catch (err) {
      console.warn(
        "[TTS] Ad-hoc Fish Audio TTS failed, falling back to Edge Neural 96k HD:",
        err instanceof Error ? err.message : String(err),
      );
    }
  } else if (effectiveProvider === "elevenlabs" && options?.elevenlabsApiKey) {
    const filePath = path.join(cacheDir, `adhoc_${makeHash("elevenlabs")}.mp3`);
    if (fs.existsSync(filePath)) return { filePath, mimeType: "audio/mpeg" };
    try {
      const voiceId = ELEVENLABS_VOICE_MAP[voice] ?? ELEVENLABS_VOICE_IDS.Rachel;
      const mp3 = await synthesizeElevenLabsSegment(
        text,
        voiceId,
        options.elevenlabsApiKey,
        options.elevenlabsTtsModel ?? "eleven_v4",
      );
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
      const chosenVoice = isMaleVoice(voice)
        ? options.customTtsVoice?.trim() || "dm_bernd"
        : options.customTtsVoiceFemale?.trim() || options.customTtsVoice?.trim() || "df_eva";
      const mp3 = await synthesizeCustomSegment(text, {
        url: options.customTtsUrl.trim(),
        model: options.customTtsModel?.trim() || "kokoro",
        voice: chosenVoice,
        rate: rate ?? options?.rate,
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
