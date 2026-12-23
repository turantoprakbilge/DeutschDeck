import { ALL_AUDIO_CLIPS } from "../data/bank/index.ts";
import {
  resolveEffectiveProvider,
  resolveTtsOptionsFromEnv,
  synthesizeClip,
} from "../server/services/tts.ts";

async function main(): Promise<void> {
  const ttsOptions = resolveTtsOptionsFromEnv();
  const effectiveProvider = resolveEffectiveProvider(ttsOptions);
  const total = ALL_AUDIO_CLIPS.length;
  console.log(`Prefetching ${total} audio clips via ${effectiveProvider}...`);

  let succeeded = 0;
  let failed = 0;

  for (let i = 0; i < total; i += 1) {
    const clip = ALL_AUDIO_CLIPS[i];
    const prefix = `[${String(i + 1).padStart(String(total).length, " ")}/${total}]`;
    try {
      const meta = await synthesizeClip(clip, ttsOptions);
      succeeded += 1;
      console.log(
        `${prefix} OK  ${clip.id} (${meta.provider}, ${meta.durationSeconds.toFixed(1)}s, ${meta.byteSize} bytes)`
      );
    } catch (error) {
      failed += 1;
      const msg = error instanceof Error ? error.message : String(error);
      console.error(`${prefix} ERR ${clip.id}: ${msg}`);
    }
  }

  console.log(`\nDone. Succeeded: ${succeeded}, Failed: ${failed}, Total: ${total}`);
  if (failed > 0) {
    process.exit(1);
  }
}

main().catch((error) => {
  console.error("Fatal error in prefetch-audio:", error);
  process.exit(1);
});
