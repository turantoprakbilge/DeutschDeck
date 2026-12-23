import fs from "node:fs";
import path from "node:path";
import { ALL_AUDIO_CLIPS } from "../data/bank/index.ts";
import type { AudioClip } from "../shared/types.ts";
import {
  getCachedAudioPath,
  resolveEffectiveProvider,
  resolveTtsOptionsFromEnv,
  synthesizeClip,
} from "../server/services/tts.ts";
import type { TtsProvider } from "../shared/types.ts";

const providerArg = process.argv.find((a) => a.startsWith("--provider="));
const overrideProvider = providerArg
  ? (providerArg.slice("--provider=".length).trim() as TtsProvider)
  : undefined;
const TTS_OPTIONS = resolveTtsOptionsFromEnv(overrideProvider);
const EFFECTIVE_PROVIDER = resolveEffectiveProvider(TTS_OPTIONS);
// Respect free-tier rate limits gently when generating with Gemini or Fish Audio
const CONCURRENCY = EFFECTIVE_PROVIDER === "gemini" || EFFECTIVE_PROVIDER === "fish" ? 1 : 3;
const RETRY_DELAYS_MS = [2000, 5000, 12000];
const PUBLIC_AUDIO_DIR = path.resolve(process.cwd(), "public", "audio");

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function synthesizeWithRetry(clip: AudioClip): Promise<void> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
    try {
      await synthesizeClip(clip, TTS_OPTIONS);
      return;
    } catch (err) {
      lastError = err;
      if (attempt < RETRY_DELAYS_MS.length) {
        const delay = RETRY_DELAYS_MS[attempt];
        console.warn(
          `[retry ${attempt + 1}/${RETRY_DELAYS_MS.length}] ${clip.id} failed, waiting ${delay}ms: ${
            err instanceof Error ? err.message : String(err)
          }`,
        );
        await sleep(delay);
      }
    }
  }
  throw lastError;
}

async function processClip(clip: AudioClip, index: number, total: number): Promise<void> {
  const prefix = `[${String(index + 1).padStart(String(total).length, " ")}/${total}]`;
  await synthesizeWithRetry(clip);

  const cached = getCachedAudioPath(clip.id);
  if (!cached) {
    throw new Error(`Cache files missing after synthesis for clip ${clip.id}`);
  }

  const destExt = cached.format === "wav" ? ".wav" : ".mp3";
  const destAudio = path.join(PUBLIC_AUDIO_DIR, `${clip.id}${destExt}`);
  const destJson = path.join(PUBLIC_AUDIO_DIR, `${clip.id}.json`);

  fs.copyFileSync(cached.audioPath, destAudio);
  fs.copyFileSync(cached.metaPath, destJson);

  const audioStat = fs.statSync(destAudio);
  const jsonStat = fs.statSync(destJson);
  if (audioStat.size <= 0 || jsonStat.size <= 0) {
    throw new Error(`Copied static audio files are empty for clip ${clip.id}`);
  }

  console.log(
    `${prefix} OK  ${clip.id} [${cached.format}] (${(audioStat.size / 1024).toFixed(1)} KB, ${jsonStat.size} B json)`,
  );
}

async function main(): Promise<void> {
  fs.mkdirSync(PUBLIC_AUDIO_DIR, { recursive: true });

  const total = ALL_AUDIO_CLIPS.length;
  console.log(
    `Building static audio bundle for ${total} clips (provider=${EFFECTIVE_PROVIDER}, concurrency=${CONCURRENCY})...`,
  );

  let nextIndex = 0;
  const failures: Array<{ id: string; error: string }> = [];

  async function worker(): Promise<void> {
    while (true) {
      const current = nextIndex;
      nextIndex += 1;
      if (current >= total) return;

      const clip = ALL_AUDIO_CLIPS[current];
      try {
        await processClip(clip, current, total);
      } catch (err) {
        const message = err instanceof Error ? err.message : String(err);
        failures.push({ id: clip.id, error: message });
        console.error(`[FAIL] ${clip.id}: ${message}`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(CONCURRENCY, total) }, () => worker()));

  // Verify every clip in ALL_AUDIO_CLIPS has non-empty <clip.id>.mp3 and <clip.id>.json
  let totalBytes = 0;
  const missing: string[] = [];

  for (const clip of ALL_AUDIO_CLIPS) {
    const mp3Path = path.join(PUBLIC_AUDIO_DIR, `${clip.id}.mp3`);
    const wavPath = path.join(PUBLIC_AUDIO_DIR, `${clip.id}.wav`);
    const audioPath = fs.existsSync(wavPath) ? wavPath : mp3Path;
    const jsonPath = path.join(PUBLIC_AUDIO_DIR, `${clip.id}.json`);
    const audioOk = fs.existsSync(audioPath) && fs.statSync(audioPath).size > 0;
    const jsonOk = fs.existsSync(jsonPath) && fs.statSync(jsonPath).size > 0;
    if (!audioOk || !jsonOk) {
      missing.push(clip.id);
      continue;
    }
    totalBytes += fs.statSync(audioPath).size + fs.statSync(jsonPath).size;
  }

  const totalMb = totalBytes / (1024 * 1024);
  console.log(
    `\nStatic audio summary: ${total - missing.length}/${total} clips verified in public/audio/ (${totalMb.toFixed(2)} MB total).`,
  );

  if (failures.length > 0 || missing.length > 0) {
    if (failures.length > 0) {
      console.error(`Synthesis/copy failures (${failures.length}):`, failures);
    }
    if (missing.length > 0) {
      console.error(`Missing/empty outputs (${missing.length}):`, missing);
    }
    process.exit(1);
  }
}

main().catch((err) => {
  console.error("Fatal error in build-static-audio:", err);
  process.exit(1);
});
