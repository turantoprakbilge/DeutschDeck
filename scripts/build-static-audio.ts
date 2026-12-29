import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { DatabaseSync } from "node:sqlite";
import { Mp3Encoder } from "@breezystack/lamejs";
import { ALL_AUDIO_CLIPS } from "../data/bank/index.ts";
import type { AudioClip, GeminiTtsModel } from "../shared/types.ts";
import {
  buildClipCacheKey,
  getMp3DurationSeconds,
  synthesizeGeminiClip,
  type AudioMetaWithTimings,
} from "../server/services/tts.ts";

const INITIAL_MODEL: GeminiTtsModel =
  process.env.GEMINI_TTS_MODEL?.trim() === "gemini-3.8-flash-lite-tts"
    ? "gemini-3.8-flash-lite-tts"
    : "gemini-3.8-flash-tts";
let activeModel: GeminiTtsModel = INITIAL_MODEL;
const FALLBACK_MODEL: GeminiTtsModel = "gemini-3.8-flash-lite-tts";
const MP3_BITRATE_KBPS = 96;
const CONCURRENCY = Math.max(1, Number(process.env.AUDIO_CONCURRENCY || 2));
const MAX_RETRIES = 6;
const PUBLIC_AUDIO_DIR = path.resolve(process.cwd(), "public", "audio");
const CACHE_AUDIO_DIR = path.resolve(
  process.env.DEUTSCHDECK_AUDIO_CACHE_DIR?.trim() ||
    process.env.MELLON_AUDIO_CACHE_DIR?.trim() ||
    path.join(process.cwd(), "data", "audio-cache"),
);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function sanitizeFileStem(id: string): string {
  return id.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80);
}

async function writeFileAtomic(filePath: string, data: Buffer | string): Promise<void> {
  const tmpPath = `${filePath}.${process.pid}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  try {
    if (typeof data === "string") {
      await fs.promises.writeFile(tmpPath, data, "utf8");
    } else {
      await fs.promises.writeFile(tmpPath, data);
    }
    await fs.promises.rename(tmpPath, filePath);
  } catch (err) {
    try {
      await fs.promises.unlink(tmpPath);
    } catch {
      // ignore
    }
    throw err;
  }
}

function parseWavPcm(wavBuf: Buffer): { sampleRate: number; channels: number; pcm: Int16Array } {
  if (
    wavBuf.length < 44 ||
    wavBuf.subarray(0, 4).toString("ascii") !== "RIFF" ||
    wavBuf.subarray(8, 12).toString("ascii") !== "WAVE"
  ) {
    throw new Error("Invalid WAV header (expected RIFF/WAVE).");
  }

  let offset = 12;
  let sampleRate = 24000;
  let channels = 1;
  let bitsPerSample = 16;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= wavBuf.length) {
    const chunkId = wavBuf.subarray(offset, offset + 4).toString("ascii");
    const chunkSize = wavBuf.readUInt32LE(offset + 4);
    const payloadStart = offset + 8;

    if (chunkId === "fmt " && chunkSize >= 16 && payloadStart + 16 <= wavBuf.length) {
      channels = wavBuf.readUInt16LE(payloadStart + 2);
      sampleRate = wavBuf.readUInt32LE(payloadStart + 4);
      bitsPerSample = wavBuf.readUInt16LE(payloadStart + 14);
    } else if (chunkId === "data") {
      dataStart = payloadStart;
      dataSize = Math.min(chunkSize, wavBuf.length - payloadStart);
      break;
    }

    offset = payloadStart + chunkSize + (chunkSize % 2);
  }

  if (dataStart < 0 || dataSize <= 0) {
    throw new Error("WAV file missing data chunk.");
  }
  if (bitsPerSample !== 16) {
    throw new Error(`Unsupported WAV bit depth: ${bitsPerSample} (expected 16-bit PCM).`);
  }

  const alignedBytes = dataSize - (dataSize % 2);
  const sampleCount = alignedBytes / 2;
  const pcm = new Int16Array(sampleCount);
  for (let i = 0; i < sampleCount; i += 1) {
    pcm[i] = wavBuf.readInt16LE(dataStart + i * 2);
  }
  return { sampleRate, channels, pcm };
}

function encodeWavToMp3(wavBuf: Buffer, bitrateKbps = MP3_BITRATE_KBPS): Buffer {
  const { sampleRate, channels, pcm } = parseWavPcm(wavBuf);
  const mono =
    channels === 1
      ? pcm
      : (() => {
          const frames = Math.floor(pcm.length / channels);
          const out = new Int16Array(frames);
          for (let i = 0; i < frames; i += 1) {
            let sum = 0;
            for (let c = 0; c < channels; c += 1) {
              sum += pcm[i * channels + c];
            }
            out[i] = Math.round(sum / channels);
          }
          return out;
        })();

  const encoder = new Mp3Encoder(1, sampleRate, bitrateKbps);
  const blockSize = 1152;
  const chunks: Buffer[] = [];
  for (let i = 0; i < mono.length; i += blockSize) {
    const end = Math.min(i + blockSize, mono.length);
    const mp3buf = encoder.encodeBuffer(mono.subarray(i, end));
    if (mp3buf.length > 0) chunks.push(Buffer.from(mp3buf));
  }
  const flushBuf = encoder.flush();
  if (flushBuf.length > 0) chunks.push(Buffer.from(flushBuf));

  const out = Buffer.concat(chunks);
  if (out.length < 512) {
    throw new Error(`Encoded MP3 unexpectedly small (${out.length} bytes).`);
  }
  return out;
}

function isValidMp3Buffer(buf: Buffer): boolean {
  if (buf.length < 512) return false;
  return buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0;
}

function buildProportionalTimings(
  segments: AudioClip["segments"],
  durationSeconds: number,
) {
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

function resolveGeminiApiKey(): string {
  const envKey = process.env.GEMINI_API_KEY?.trim();
  if (envKey) return envKey;

  for (const dbName of ["deutschdeck.sqlite", "mellon-b1.sqlite"]) {
    const dbPath = path.resolve(process.cwd(), "data", dbName);
    if (!fs.existsSync(dbPath)) continue;
    try {
      const db = new DatabaseSync(dbPath, { readOnly: true });
      const row = db
        .prepare("SELECT value FROM app_settings WHERE key = ?")
        .get("gemini_api_key") as { value?: string } | undefined;
      db.close();
      if (row?.value?.trim()) return row.value.trim();
    } catch {
      // continue
    }
  }
  return "";
}

function acceptedKeysForClip(clip: AudioClip): Map<string, GeminiTtsModel> {
  const map = new Map<string, GeminiTtsModel>();
  const flashKey = buildClipCacheKey(clip, "gemini", {
    provider: "gemini",
    geminiTtsModel: "gemini-3.8-flash-tts",
  });
  const liteKey = buildClipCacheKey(clip, "gemini", {
    provider: "gemini",
    geminiTtsModel: "gemini-3.8-flash-lite-tts",
  });
  map.set(flashKey, "gemini-3.8-flash-tts");
  map.set(liteKey, "gemini-3.8-flash-lite-tts");
  return map;
}

async function synthesizeWithRetry(
  clip: AudioClip,
  apiKey: string,
): Promise<{ wavBuffer: Buffer; usedModel: GeminiTtsModel }> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
    const model = activeModel;
    try {
      const { wavBuffer } = await synthesizeGeminiClip(clip, apiKey, model);
      return { wavBuffer, usedModel: model };
    } catch (err) {
      lastError = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isDailyLimit = /requests per day/i.test(msg);
      const isRpmLimit = /requests per minute|rate limit/i.test(msg) || /\(429\)/.test(msg);

      if (isDailyLimit && model !== FALLBACK_MODEL) {
        console.warn(`[fallback] ${model} hit daily cap on ${clip.id}; switching to ${FALLBACK_MODEL}`);
        activeModel = FALLBACK_MODEL;
        continue;
      }

      if (isDailyLimit) {
        // Daily cap on fallback model as well — fail fast rather than hanging for hours
        throw err;
      }

      if (attempt < MAX_RETRIES) {
        let delayMs = Math.min(45_000, 3000 * Math.pow(2, Math.min(attempt, 4)));
        if (isRpmLimit) {
          const retryMatch = /Please retry in\s+(\d+)\s*s/i.exec(msg);
          const sec = retryMatch ? Math.min(120, Math.max(5, Number(retryMatch[1]))) : 15;
          delayMs = (sec + 2) * 1000;
        }
        console.warn(
          `[retry ${attempt + 1}/${MAX_RETRIES}] ${clip.id} (${model}) waiting ${Math.round(delayMs / 1000)}s: ${msg.slice(0, 180)}`,
        );
        await sleep(delayMs);
      }
    }
  }
  throw lastError;
}

async function writeBundlePair(
  stem: string,
  mp3Buffer: Buffer,
  meta: AudioMetaWithTimings,
): Promise<void> {
  const json = JSON.stringify(meta, null, 2);
  await Promise.all([
    writeFileAtomic(path.join(PUBLIC_AUDIO_DIR, `${stem}.mp3`), mp3Buffer),
    writeFileAtomic(path.join(PUBLIC_AUDIO_DIR, `${stem}.json`), json),
    writeFileAtomic(path.join(CACHE_AUDIO_DIR, `${stem}.mp3`), mp3Buffer),
    writeFileAtomic(path.join(CACHE_AUDIO_DIR, `${stem}.meta.json`), json),
  ]);
  for (const stale of [
    path.join(PUBLIC_AUDIO_DIR, `${stem}.wav`),
    path.join(CACHE_AUDIO_DIR, `${stem}.wav`),
  ]) {
    try {
      if (fs.existsSync(stale)) await fs.promises.unlink(stale);
    } catch {
      // ignore
    }
  }
}

async function processClip(
  clip: AudioClip,
  index: number,
  total: number,
  apiKey: string,
): Promise<"skipped" | "reused_wav" | "synthesized"> {
  const stem = sanitizeFileStem(clip.id);
  const acceptedKeys = acceptedKeysForClip(clip);
  const prefix = `[${String(index + 1).padStart(String(total).length, " ")}/${total}]`;

  const pubMp3 = path.join(PUBLIC_AUDIO_DIR, `${stem}.mp3`);
  const pubJson = path.join(PUBLIC_AUDIO_DIR, `${stem}.json`);
  const cacheMp3 = path.join(CACHE_AUDIO_DIR, `${stem}.mp3`);
  const cacheMetaPath = path.join(CACHE_AUDIO_DIR, `${stem}.meta.json`);
  const cacheWav = path.join(CACHE_AUDIO_DIR, `${stem}.wav`);

  // 1. Skip if already generated in public/audio as matching Gemini 3.8 Flash OR Flash-Lite MP3
  if (fs.existsSync(pubMp3) && fs.existsSync(pubJson)) {
    try {
      const existing = JSON.parse(fs.readFileSync(pubJson, "utf8")) as AudioMetaWithTimings;
      const mp3Buf = fs.readFileSync(pubMp3);
      if (
        existing.provider === "gemini" &&
        existing.format === "mp3" &&
        acceptedKeys.has(existing.cacheKey) &&
        isValidMp3Buffer(mp3Buf)
      ) {
        if (!fs.existsSync(cacheMp3) || !fs.existsSync(cacheMetaPath)) {
          await writeBundlePair(stem, mp3Buf, existing);
        }
        return "skipped";
      }
    } catch {
      // regenerate
    }
  }

  // 2. Reuse existing Gemini WAV from data/audio-cache if matching either accepted cacheKey
  let wavBuffer: Buffer | null = null;
  let usedModel: GeminiTtsModel = activeModel;
  let reused = false;
  if (fs.existsSync(cacheWav) && fs.existsSync(cacheMetaPath)) {
    try {
      const existing = JSON.parse(fs.readFileSync(cacheMetaPath, "utf8")) as AudioMetaWithTimings;
      const matchedModel = acceptedKeys.get(existing.cacheKey);
      if (existing.provider === "gemini" && existing.format === "wav" && matchedModel) {
        wavBuffer = fs.readFileSync(cacheWav);
        usedModel = matchedModel;
        reused = true;
      }
    } catch {
      wavBuffer = null;
    }
  }

  if (!wavBuffer) {
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is required to synthesize missing clips.");
    }
    const synth = await synthesizeWithRetry(clip, apiKey);
    wavBuffer = synth.wavBuffer;
    usedModel = synth.usedModel;
  }

  const mp3Buffer = encodeWavToMp3(wavBuffer, MP3_BITRATE_KBPS);
  if (!isValidMp3Buffer(mp3Buffer)) {
    throw new Error(`Invalid MPEG frame header after encoding ${clip.id}`);
  }
  const durationSeconds = getMp3DurationSeconds(mp3Buffer, (MP3_BITRATE_KBPS * 1000) / 8);
  const voiceIds = Array.from(new Set(clip.segments.map((s) => s.voice)));
  const cacheKey = buildClipCacheKey(clip, "gemini", {
    provider: "gemini",
    geminiTtsModel: usedModel,
  });
  const meta: AudioMetaWithTimings = {
    clipId: clip.id,
    provider: "gemini",
    format: "mp3",
    durationSeconds,
    byteSize: mp3Buffer.length,
    cacheKey,
    url: `/api/audio/${encodeURIComponent(clip.id)}`,
    voiceIds,
    region: clip.region,
    createdAt: new Date().toISOString(),
    segmentTimings: buildProportionalTimings(clip.segments, durationSeconds),
  };

  await writeBundlePair(stem, mp3Buffer, meta);
  console.log(
    `${prefix} ${reused ? "CONV" : "OK  "} ${clip.id} [${usedModel}] (${durationSeconds.toFixed(1)}s, ${(mp3Buffer.length / 1024).toFixed(1)} KB mp3)`,
  );
  return reused ? "reused_wav" : "synthesized";
}

async function main(): Promise<void> {
  fs.mkdirSync(PUBLIC_AUDIO_DIR, { recursive: true });
  fs.mkdirSync(CACHE_AUDIO_DIR, { recursive: true });

  const apiKey = resolveGeminiApiKey();
  const total = ALL_AUDIO_CLIPS.length;
  console.log(
    `Building studio static audio bundle for ${total} clips (initialModel=${INITIAL_MODEL}, fallback=${FALLBACK_MODEL}, mp3=${MP3_BITRATE_KBPS}kbps, concurrency=${CONCURRENCY}, hasKey=${Boolean(apiKey)})...`,
  );

  let nextIndex = 0;
  let skipped = 0;
  let reusedWav = 0;
  let synthesized = 0;
  const failures: Array<{ id: string; error: string }> = [];

  async function worker(): Promise<void> {
    while (true) {
      const current = nextIndex;
      nextIndex += 1;
      if (current >= total) return;

      const clip = ALL_AUDIO_CLIPS[current];
      try {
        const result = await processClip(clip, current, total, apiKey);
        if (result === "skipped") skipped += 1;
        else if (result === "reused_wav") reusedWav += 1;
        else synthesized += 1;
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        failures.push({ id: clip.id, error: message });
        console.error(`[FAIL] ${clip.id}: ${message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, total) }, () => worker()));

  // Verify ALL 130 clips in public/audio/
  let totalPublicBytes = 0;
  const missing: string[] = [];
  let nonGemini = 0;
  let flashCount = 0;
  let liteCount = 0;

  for (const clip of ALL_AUDIO_CLIPS) {
    const stem = sanitizeFileStem(clip.id);
    const mp3Path = path.join(PUBLIC_AUDIO_DIR, `${stem}.mp3`);
    const jsonPath = path.join(PUBLIC_AUDIO_DIR, `${stem}.json`);
    if (!fs.existsSync(mp3Path) || !fs.existsSync(jsonPath)) {
      missing.push(clip.id);
      continue;
    }
    const mp3Buf = fs.readFileSync(mp3Path);
    const meta = JSON.parse(fs.readFileSync(jsonPath, "utf8")) as AudioMetaWithTimings;
    if (!isValidMp3Buffer(mp3Buf) || meta.format !== "mp3") {
      missing.push(clip.id);
      continue;
    }
    if (meta.provider !== "gemini") {
      nonGemini += 1;
    } else {
      const accepted = acceptedKeysForClip(clip);
      const m = accepted.get(meta.cacheKey);
      if (m === "gemini-3.8-flash-lite-tts") liteCount += 1;
      else flashCount += 1;
    }
    totalPublicBytes += mp3Buf.length + fs.statSync(jsonPath).size;
  }

  const totalMb = totalPublicBytes / (1024 * 1024);
  console.log(
    `\nStatic audio summary: ${total - missing.length}/${total} valid MP3 clips in public/audio/ ` +
      `(${totalMb.toFixed(2)} MB total | flash=${flashCount}, flashLite=${liteCount}, new=${synthesized}, reusedWav=${reusedWav}, skipped=${skipped}, nonGemini=${nonGemini}).`,
  );

  if (failures.length > 0 || missing.length > 0 || nonGemini > 0) {
    if (failures.length > 0) console.error(`Failures (${failures.length}):`, failures);
    if (missing.length > 0) console.error(`Missing/invalid (${missing.length}):`, missing);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal error in build-static-audio:", err);
  process.exit(1);
});
