import { spawn, type ChildProcessWithoutNullStreams } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import readline from "node:readline";

export interface PromptRecord {
  key: string;
  category: string;
  outputPath: string; // relative to public/
  width: number;
  height: number;
  aspectRatio: "16:9" | "3:2";
  model: "gemini-nano-banana-2.1" | "gemini-3.1-flash-lite-image";
  prompt: string;
  captionDe: string;
  captionEn: string;
  alt: string;
}

const STYLE_PREFIX =
  "Modern European editorial textbook illustration in warm gouache and clean vector-ink style (Apple Books x Duolingo aesthetic), authentic contemporary German/Austrian/Swiss everyday life, warm natural lighting, harmonious teal, amber, terracotta, and sage palette that looks crisp on both light and dark UI cards, clear focal composition, NO text, NO letters, NO words, NO numbers, NO speech bubbles, NO watermarks, NO borders.";

const API_URL = "https://generativelanguage.googleapis.com/v1beta/interactions";
const API_KEY = process.env.GEMINI_API_KEY || "";

if (!API_KEY) {
  console.error("ERROR: GEMINI_API_KEY environment variable is not set.");
  process.exit(1);
}

// CLI args
const args = process.argv.slice(2);
const isSmoke = args.includes("--smoke");
const forceOverwrite = args.includes("--force");
const keysArgIdx = args.indexOf("--keys");
const onlyKeys =
  keysArgIdx >= 0 && args[keysArgIdx + 1]
    ? new Set(args[keysArgIdx + 1].split(",").map((s) => s.trim()).filter(Boolean))
    : null;
const shardArgIdx = args.indexOf("--shard");
let shardIndex = 0;
let shardTotal = 1;
if (shardArgIdx >= 0 && args[shardArgIdx + 1]) {
  const m = /^(\d+)\/(\d+)$/.exec(args[shardArgIdx + 1]);
  if (!m) {
    console.error("Invalid --shard format. Use e.g. --shard 0/6");
    process.exit(1);
  }
  shardIndex = Number(m[1]);
  shardTotal = Number(m[2]);
}
const concIdx = args.indexOf("--concurrency");
const concurrency = concIdx >= 0 ? Math.max(1, Math.min(10, Number(args[concIdx + 1]) || 4)) : 4;
const qualityIdx = args.indexOf("--quality");
const webpQuality = qualityIdx >= 0 ? Math.max(55, Math.min(92, Number(args[qualityIdx + 1]) || 80)) : 80;

function loadAllPromptRecords(): PromptRecord[] {
  const dir = path.resolve("scripts/visual-prompts");
  const files = fs
    .readdirSync(dir)
    .filter((f) => /^slice-\d+\.json$/.test(f))
    .sort();
  const out: PromptRecord[] = [];
  for (const f of files) {
    const raw = fs.readFileSync(path.join(dir, f), "utf8");
    const parsed = JSON.parse(raw) as PromptRecord[];
    out.push(...parsed);
  }
  return out;
}

class WebpConverterDaemon {
  private proc: ChildProcessWithoutNullStreams;
  private rl: readline.Interface;
  private queue: Array<{ resolve: (v: { ok: boolean; size?: number; error?: string }) => void }> = [];

  constructor() {
    this.proc = spawn(
      "uv",
      ["run", "--quiet", "--with", "pillow", "python", path.resolve("scripts/convert-to-webp.py"), "--daemon"],
      { stdio: ["pipe", "pipe", "pipe"] },
    );
    this.rl = readline.createInterface({ input: this.proc.stdout });
    this.rl.on("line", (line) => {
      const next = this.queue.shift();
      if (!next) return;
      try {
        next.resolve(JSON.parse(line));
      } catch {
        next.resolve({ ok: false, error: `Bad converter output: ${line}` });
      }
    });
    this.proc.stderr.on("data", (d) => {
      const msg = String(d).trim();
      if (msg && !msg.includes("Installed")) {
        console.error(`[webp-daemon stderr] ${msg}`);
      }
    });
    this.proc.on("close", (code) => {
      while (this.queue.length > 0) {
        const next = this.queue.shift();
        next?.resolve({ ok: false, error: `Converter exited with code ${code}` });
      }
    });
  }

  convert(src: string, dst: string, width: number, height: number, quality: number) {
    return new Promise<{ ok: boolean; size?: number; error?: string }>((resolve) => {
      this.queue.push({ resolve });
      this.proc.stdin.write(JSON.stringify({ src, dst, width, height, quality }) + "\n");
    });
  }

  close() {
    try {
      this.proc.stdin.end();
    } catch {
      // ignore
    }
  }
}

function extractBase64Image(payload: Record<string, unknown>): { data: string; mimeType: string } | null {
  const outImg = payload.output_image as { data?: string; mime_type?: string } | undefined;
  if (outImg?.data && typeof outImg.data === "string") {
    return { data: outImg.data, mimeType: outImg.mime_type || "image/png" };
  }
  const steps = payload.steps as Array<{ type?: string; content?: Array<{ type?: string; data?: string; mime_type?: string }> }> | undefined;
  if (Array.isArray(steps)) {
    for (let i = steps.length - 1; i >= 0; i -= 1) {
      const step = steps[i];
      if (step?.type !== "model_output" || !Array.isArray(step.content)) continue;
      for (let j = step.content.length - 1; j >= 0; j -= 1) {
        const item = step.content[j];
        if (item?.type === "image" && typeof item.data === "string" && item.data.length > 100) {
          return { data: item.data, mimeType: item.mime_type || "image/png" };
        }
      }
    }
  }
  const outputs = payload.outputs as Array<{ type?: string; data?: string; mime_type?: string }> | undefined;
  if (Array.isArray(outputs)) {
    for (const o of outputs) {
      if (o?.type === "image" && typeof o.data === "string" && o.data.length > 100) {
        return { data: o.data, mimeType: o.mime_type || "image/png" };
      }
    }
  }
  return null;
}

async function generateImageBase64(
  prompt: string,
  aspectRatio: "16:9" | "3:2",
  preferredModel: "gemini-nano-banana-2.1" | "gemini-3.1-flash-lite-image",
  strictModel = false,
): Promise<{ data: string; mimeType: string; usedModel: string }> {
  const fallbackModel =
    preferredModel === "gemini-nano-banana-2.1"
      ? "gemini-3.1-flash-lite-image"
      : "gemini-nano-banana-2.1";
  const models = strictModel ? [preferredModel] : [preferredModel, fallbackModel];
  const fullPrompt = `${STYLE_PREFIX} Scene: ${prompt.trim()}`;

  let lastErr: unknown;
  for (const model of models) {
    for (let attempt = 0; attempt < 4; attempt += 1) {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 90_000);
      try {
        const res = await fetch(API_URL, {
          method: "POST",
          headers: {
            "x-goog-api-key": API_KEY,
            "Content-Type": "application/json",
            "Api-Revision": "2026-05-20",
          },
          body: JSON.stringify({
            model,
            input: fullPrompt,
            response_format: {
              type: "image",
              aspect_ratio: aspectRatio,
              image_size: "1K",
            },
          }),
          signal: controller.signal,
        });
        clearTimeout(timeout);

        if (!res.ok) {
          const text = await res.text().catch(() => "");
          const err = new Error(`HTTP ${res.status} (${model}): ${text.slice(0, 320)}`);
          lastErr = err;
          if (res.status === 429 || res.status === 500 || res.status === 503 || res.status === 504) {
            const backoff = 1500 * Math.pow(2, attempt) + Math.floor(Math.random() * 1200);
            console.warn(`  retry ${attempt + 1} for ${model} after ${backoff}ms (${res.status})`);
            await new Promise((r) => setTimeout(r, backoff));
            continue;
          }
          // Non-retryable for this model (e.g. 400/404/403) — try fallback model if allowed
          break;
        }

        const json = (await res.json()) as Record<string, unknown>;
        const img = extractBase64Image(json);
        if (!img) {
          lastErr = new Error(`No image returned from ${model}: keys=${Object.keys(json).join(",")}`);
          await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
          continue;
        }
        return { ...img, usedModel: model };
      } catch (err) {
        clearTimeout(timeout);
        lastErr = err;
        const backoff = 1500 * Math.pow(2, attempt) + Math.floor(Math.random() * 900);
        await new Promise((r) => setTimeout(r, backoff));
      }
    }
  }
  throw lastErr ?? new Error("Unknown image generation error");
}

function isExistingValidWebp(absPath: string): boolean {
  if (!fs.existsSync(absPath)) return false;
  const st = fs.statSync(absPath);
  if (st.size <= 2048) return false;
  const fd = fs.openSync(absPath, "r");
  const header = Buffer.alloc(12);
  fs.readSync(fd, header, 0, 12, 0);
  fs.closeSync(fd);
  return header.toString("ascii", 0, 4) === "RIFF" && header.toString("ascii", 8, 12) === "WEBP";
}

async function main() {
  const all = loadAllPromptRecords();
  if (all.length === 0) {
    console.error("No prompt slices found in scripts/visual-prompts/slice-*.json");
    process.exit(1);
  }

  let targets: PromptRecord[];
  if (isSmoke) {
    const nb21 = all.find((r) => r.model === "gemini-nano-banana-2.1") ?? all[0];
    const lite = all.find((r) => r.model === "gemini-3.1-flash-lite-image") ?? all[1];
    targets = [nb21, lite].filter(Boolean);
    console.log(`[SMOKE] Testing 2 items: ${targets.map((t) => `${t.key} (${t.model})`).join(", ")}`);
  } else if (onlyKeys) {
    targets = all.filter((r) => onlyKeys.has(r.key));
  } else {
    targets = all.filter((_, idx) => idx % shardTotal === shardIndex);
  }

  const publicDir = path.resolve("public");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "dd-visuals-"));
  const converter = new WebpConverterDaemon();

  let done = 0;
  let skipped = 0;
  let failed = 0;
  const failures: Array<{ key: string; error: string }> = [];
  const started = Date.now();

  let cursor = 0;
  async function worker(workerId: number) {
    while (true) {
      const idx = cursor;
      cursor += 1;
      if (idx >= targets.length) break;
      const item = targets[idx];
      const absDst = path.join(publicDir, item.outputPath);

      if (!forceOverwrite && !isSmoke && isExistingValidWebp(absDst)) {
        skipped += 1;
        continue;
      }

      try {
        const img = await generateImageBase64(item.prompt, item.aspectRatio, item.model, isSmoke);
        const ext = img.mimeType.includes("jpeg") ? ".jpg" : img.mimeType.includes("webp") ? ".webp" : ".png";
        const tmpFile = path.join(tmpDir, `${workerId}-${Date.now()}-${item.key.replace(/[^a-z0-9_-]/gi, "_")}${ext}`);
        fs.writeFileSync(tmpFile, Buffer.from(img.data, "base64"));

        const conv = await converter.convert(tmpFile, absDst, item.width, item.height, webpQuality);
        if (!conv.ok) {
          throw new Error(`WebP conversion failed: ${conv.error}`);
        }
        done += 1;
        const elapsed = ((Date.now() - started) / 1000).toFixed(1);
        console.log(
          `[shard ${shardIndex}/${shardTotal}] OK (${done + skipped}/${targets.length}) ${item.outputPath} — ${Math.round((conv.size ?? 0) / 1024)} KB via ${img.usedModel} (${elapsed}s)`,
        );
      } catch (err) {
        failed += 1;
        const msg = err instanceof Error ? err.message : String(err);
        failures.push({ key: item.key, error: msg });
        console.error(`[shard ${shardIndex}/${shardTotal}] FAIL ${item.key}: ${msg}`);
      }
    }
  }

  try {
    const workers = Array.from({ length: Math.min(concurrency, targets.length) }, (_, i) => worker(i));
    await Promise.all(workers);
  } finally {
    converter.close();
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  console.log(
    `[shard ${shardIndex}/${shardTotal}] COMPLETE: done=${done}, skipped=${skipped}, failed=${failed}, total=${targets.length}`,
  );
  if (failures.length > 0) {
    const failFile = path.resolve(`scripts/.tmp-failures-shard-${shardIndex}.json`);
    fs.writeFileSync(failFile, JSON.stringify(failures, null, 2), "utf8");
    process.exit(1);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
