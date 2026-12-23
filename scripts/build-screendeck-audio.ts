import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

/**
 * Synthesizes crystal-clear Edge Neural HD German MP3 clips for the
 * Lively Wallpaper / Ambient Screen-Deck so playback is instant, offline,
 * and 100% free of robotic Windows SAPI5 voices.
 */
const deckDir = path.resolve(process.cwd(), "wallpaper", "deutschdeck-b1-screendeck");
const dataPath = path.join(deckDir, "data.js");
const audioDir = path.join(deckDir, "audio");
const VOICE = "de-DE-FlorianMultilingualNeural";
const CONCURRENCY = 5;

if (!fs.existsSync(dataPath)) {
  throw new Error(`Missing ${dataPath}. Run npm run build:wallpaper first.`);
}

fs.mkdirSync(audioDir, { recursive: true });

const sandbox: { window: { DD_SCREENDECK?: { slides: Array<Record<string, unknown>> } } } = {
  window: {},
};
vm.runInNewContext(fs.readFileSync(dataPath, "utf8"), sandbox);
const slides = sandbox.window.DD_SCREENDECK?.slides ?? [];

function clean(raw: unknown): string {
  return String(raw ?? "")
    .replace(/___+\d*___+/g, " ")
    .replace(/[✗✓★⚠⟷→↔]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getAuxWord(aux: unknown, exampleDe: unknown): string {
  if (aux === "sein") return "ist";
  if (aux === "h/s" && /\bist\b/i.test(String(exampleDe ?? ""))) return "ist";
  return "hat";
}

function getSpeechText(slide: Record<string, unknown>): string {
  if (slide.kind === "trap") return clean(slide.rightSentence);
  if (slide.kind === "verb") {
    const aux = getAuxWord(slide.aux, slide.exampleDe);
    return clean(`${slide.infinitiv}, ${slide.praesens}, ${slide.praeteritum}, ${aux} ${slide.partizipII}. ${slide.exampleDe}`);
  }
  if (slide.kind === "quiz") return clean(slide.filledDe || slide.sentence);
  if (slide.kind === "flash") return clean(`${slide.answer}. ${slide.exampleDe}`);
  return clean(slide.exampleDe);
}

// Optional limit flag for quick smoke builds: --limit=50
const limitArg = process.argv.find((a) => a.startsWith("--limit="));
const targetSlides = limitArg ? slides.slice(0, Number(limitArg.split("=")[1]) || slides.length) : slides;

let done = 0;
let skipped = 0;
let failed = 0;

async function synthOne(slide: Record<string, unknown>): Promise<void> {
  const id = String(slide.id ?? "").replace(/[^a-zA-Z0-9_-]/g, "");
  if (!id) return;
  const outFile = path.join(audioDir, `${id}.mp3`);
  if (fs.existsSync(outFile) && fs.statSync(outFile).size > 2048) {
    skipped += 1;
    return;
  }
  const text = getSpeechText(slide);
  if (!text || text.length < 3) return;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const tts = new MsEdgeTTS();
    try {
      await tts.setMetadata(VOICE, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
      const { audioStream } = tts.toStream(text);
      const chunks: Buffer[] = [];
      for await (const c of audioStream) {
        chunks.push(Buffer.isBuffer(c) ? c : Buffer.from(c));
      }
      const buf = Buffer.concat(chunks);
      if (buf.length > 1024) {
        fs.writeFileSync(outFile, buf);
        done += 1;
        return;
      }
    } catch {
      if (attempt === 2) failed += 1;
    } finally {
      try {
        tts.close();
      } catch {
        // ignore
      }
    }
  }
}

async function run(): Promise<void> {
  const t0 = Date.now();
  let nextIdx = 0;
  const workers = Array.from({ length: Math.min(CONCURRENCY, targetSlides.length) }, async () => {
    while (true) {
      const i = nextIdx;
      nextIdx += 1;
      if (i >= targetSlides.length) return;
      await synthOne(targetSlides[i]);
      if ((done + skipped + failed) % 25 === 0) {
        console.log(`Progress: ${done + skipped + failed}/${targetSlides.length} (new=${done}, cached=${skipped}, fail=${failed})`);
      }
    }
  });
  await Promise.all(workers);

  const files = fs.readdirSync(audioDir).filter((f) => f.endsWith(".mp3"));
  const totalMb = files.reduce((s, f) => s + fs.statSync(path.join(audioDir, f)).size, 0) / (1024 * 1024);
  console.log(
    `[OK] Screen-Deck Neural Audio done in ${((Date.now() - t0) / 1000).toFixed(1)}s — ` +
      `new=${done}, cached=${skipped}, fail=${failed}, total=${files.length} MP3s (${totalMb.toFixed(1)} MB).`,
  );
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
