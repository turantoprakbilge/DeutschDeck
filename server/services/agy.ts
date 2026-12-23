import { spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";
import type { AgyHealthStatus, ChatAttachment } from "../../shared/types.ts";

export interface AgyModelOption {
  id: string;
  label: string;
}

export const CHAT_MEDIA_DIR = path.resolve(process.cwd(), "data", "chat-media");
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
const ALLOWED_CHAT_EXTS = new Set([
  ".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp",
  ".pdf", ".txt", ".md", ".csv", ".json", ".log", ".xml", ".yaml", ".yml",
  ".docx", ".xlsx", ".pptx", ".doc", ".xls", ".ppt",
  ".mp3", ".wav", ".m4a", ".ogg", ".mp4", ".webm",
]);
const IMAGE_EXTS = new Set([".png", ".jpg", ".jpeg", ".webp", ".gif", ".bmp"]);
const MIME_TO_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/bmp": ".bmp",
  "application/pdf": ".pdf",
  "text/plain": ".txt",
  "text/markdown": ".md",
  "text/csv": ".csv",
  "application/json": ".json",
  "audio/mpeg": ".mp3",
  "audio/wav": ".wav",
  "audio/mp4": ".m4a",
  "audio/ogg": ".ogg",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};
export const EXT_TO_MIME: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".bmp": "image/bmp",
  ".pdf": "application/pdf",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".log": "text/plain; charset=utf-8",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".ogg": "audio/ogg",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
};

let activeChatChild: ReturnType<typeof spawn> | null = null;
let chatCancelled = false;

export function ensureChatMediaDir(): string {
  if (!fs.existsSync(CHAT_MEDIA_DIR)) {
    fs.mkdirSync(CHAT_MEDIA_DIR, { recursive: true });
  }
  return CHAT_MEDIA_DIR;
}

export function getSafeMediaPath(filename: string): string | null {
  const base = path.basename(String(filename || ""));
  if (!base || base !== filename || base.includes("..") || !/^[a-zA-Z0-9._-]+$/.test(base)) {
    return null;
  }
  const full = path.resolve(ensureChatMediaDir(), base);
  const root = path.resolve(CHAT_MEDIA_DIR) + path.sep;
  return full.startsWith(root) ? full : null;
}

export function saveChatAttachment(opts: {
  name?: string;
  mimeType?: string;
  dataBase64?: string;
  dataUrl?: string;
}): ChatAttachment {
  let b64 = String(opts.dataBase64 || "").trim();
  let detectedMime = String(opts.mimeType || "").trim().toLowerCase();
  if (!b64 && opts.dataUrl) {
    const m = /^data:([^;,]+)?(?:;charset=[^;,]+)?;base64,(.+)$/i.exec(String(opts.dataUrl));
    if (!m) throw new Error("Invalid attachment data URL.");
    if (m[1]) detectedMime = m[1].toLowerCase();
    b64 = m[2];
  }
  if (!b64) throw new Error("Empty attachment payload.");
  const buf = Buffer.from(b64, "base64");
  if (!buf.length) throw new Error("Attachment is empty.");
  if (buf.length > MAX_UPLOAD_BYTES) {
    throw new Error(`Attachment too large (max 15 MB).`);
  }

  const rawName = path.basename(String(opts.name || "file"));
  let ext = path.extname(rawName).toLowerCase();
  if (!ext || !ALLOWED_CHAT_EXTS.has(ext)) {
    ext = MIME_TO_EXT[detectedMime] || "";
  }
  if (!ext || !ALLOWED_CHAT_EXTS.has(ext)) {
    throw new Error(`Unsupported file type: ${rawName}`);
  }

  const stem =
    rawName
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-zA-Z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32) || "file";
  const filename = `${Date.now().toString(36)}-${crypto.randomBytes(5).toString("hex")}-${stem}${ext}`;
  fs.writeFileSync(path.join(ensureChatMediaDir(), filename), buf);

  return {
    id: filename,
    name: rawName,
    filename,
    mimeType: detectedMime || EXT_TO_MIME[ext] || "application/octet-stream",
    size: buf.length,
    isImage: IMAGE_EXTS.has(ext),
    url: `/api/ai/media/${encodeURIComponent(filename)}`,
  };
}

function isAllowedImageHarvestSource(absPath: string): boolean {
  const resolved = path.resolve(absPath).toLowerCase();
  const home = os.homedir();
  const roots = [
    CHAT_MEDIA_DIR,
    path.join(home, ".gemini", "antigravity-cli", "brain"),
    path.join(home, ".gemini", "antigravity", "brain"),
  ].map((r) => path.resolve(r).toLowerCase() + path.sep);
  return roots.some((r) => resolved.startsWith(r));
}

function captureLocalImage(rawTarget: string): { filename: string; url: string } | null {
  try {
    let target = String(rawTarget || "").trim();
    if (!target || /^https?:\/\//i.test(target) || /^\/api\/ai\/media\//i.test(target) || /^data:/i.test(target)) {
      return null;
    }
    if (/^file:\/\//i.test(target)) {
      target = decodeURIComponent(target.replace(/^file:\/\/\//i, "").replace(/^file:\/\//i, ""));
      if (/^\/[a-zA-Z]:/.test(target)) target = target.slice(1);
      target = target.replace(/\//g, path.sep);
    } else if (/^\/?[a-zA-Z]:[\\/]/.test(target)) {
      if (target.startsWith("/")) target = target.slice(1);
      target = target.replace(/\//g, path.sep);
    } else {
      const cand = path.join(ensureChatMediaDir(), path.basename(target));
      if (!fs.existsSync(cand)) return null;
      target = cand;
    }
    const ext = path.extname(target).toLowerCase();
    if (!IMAGE_EXTS.has(ext) || !fs.existsSync(target) || !isAllowedImageHarvestSource(target)) {
      return null;
    }
    const mediaRoot = path.resolve(ensureChatMediaDir()).toLowerCase() + path.sep;
    let filename: string;
    if (path.resolve(target).toLowerCase().startsWith(mediaRoot)) {
      filename = path.basename(target);
    } else {
      const stem = path.basename(target, ext).replace(/[^a-zA-Z0-9_-]+/g, "-").slice(0, 32) || "img";
      filename = `gen-${Date.now().toString(36)}-${crypto.randomBytes(4).toString("hex")}-${stem}${ext}`;
      fs.copyFileSync(target, path.join(ensureChatMediaDir(), filename));
    }
    return { filename, url: `/api/ai/media/${encodeURIComponent(filename)}` };
  } catch {
    return null;
  }
}

export function harvestMediaAndSources(text: string): {
  text: string;
  images: Array<{ url: string; alt: string; filename?: string }>;
  sources: Array<{ title: string; url: string }>;
} {
  let md = String(text || "");
  const images: Array<{ url: string; alt: string; filename?: string }> = [];
  const seenImg = new Set<string>();
  const sources: Array<{ title: string; url: string }> = [];
  const seenSrc = new Set<string>();

  md = md.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g, (full, alt: string, target: string) => {
    const clean = target.replace(/^<|>$/g, "");
    if (/^https?:\/\//i.test(clean) || /^\/api\/ai\/media\//i.test(clean)) {
      if (!seenImg.has(clean)) {
        seenImg.add(clean);
        images.push({ alt: alt || "Image", url: clean });
      }
      return full;
    }
    const cap = captureLocalImage(clean);
    if (cap) {
      if (!seenImg.has(cap.url)) {
        seenImg.add(cap.url);
        images.push({ alt: alt || cap.filename, url: cap.url, filename: cap.filename });
      }
      return `![${alt || cap.filename}](${cap.url})`;
    }
    return full;
  });

  md = md.replace(/(?<!!)\[([^\]]*)\]\((file:\/\/\/[^)\s]+|[a-zA-Z]:[\\/][^)\s]+)\)/g, (full, label: string, target: string) => {
    const cap = captureLocalImage(target);
    if (cap) {
      if (!seenImg.has(cap.url)) {
        seenImg.add(cap.url);
        images.push({ alt: label || cap.filename, url: cap.url, filename: cap.filename });
      }
      return `![${label || cap.filename}](${cap.url})`;
    }
    return full;
  });

  const re = /(?<!!)\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md)) !== null && sources.length < 12) {
    if (!seenSrc.has(m[2])) {
      seenSrc.add(m[2]);
      sources.push({ title: m[1].slice(0, 80), url: m[2] });
    }
  }
  return { text: md, images, sources };
}

export function cancelActiveChat(): boolean {
  if (activeChatChild?.pid) {
    chatCancelled = true;
    try {
      spawn("taskkill", ["/T", "/F", "/PID", String(activeChatChild.pid)], {
        shell: false,
        windowsHide: true,
        stdio: "ignore",
      });
    } catch {
      try {
        activeChatChild.kill("SIGTERM");
      } catch {
        // ignore
      }
    }
    activeChatChild = null;
    return true;
  }
  return false;
}

export const AGY_MODELS: AgyModelOption[] = [
  { id: "gemini-helium-low", label: "Gemini Helium Low (Local Default)" },
  { id: "gemini-helium-medium", label: "Gemini Helium Medium (Balanced)" },
  { id: "gemini-helium-high", label: "Gemini Helium High (Deep Grading)" },
  { id: "gemini-4-hydrogen-low", label: "Gemini 4 Hydrogen Low (Fast)" },
  { id: "gemini-4-hydrogen-medium", label: "Gemini 4 Hydrogen Medium" },
  { id: "gemini-4-neon-medium", label: "Gemini 4 Neon Medium" },
  { id: "gemini-4-carbon-medium", label: "Gemini 4 Carbon Medium" },
  { id: "gemini-pro-orchestrator-neon", label: "Orchestrator (Neon)" },
  { id: "gemini-pro-orchestrator", label: "Orchestrator (Carbon)" },
  { id: "claude-sonnet-5-5-medium", label: "Claude Sonnet 5.5 (Medium)" },
  { id: "claude-opus-5-5-high", label: "Claude Opus 5.5 (High)" },
];

export const CLOUD_GEMINI_MODELS: AgyModelOption[] = [
  { id: "gemini-2.5-flash", label: "Gemini 2.5 Flash (Cloud Default)" },
  { id: "gemini-2.5-flash-lite", label: "Gemini 2.5 Flash-Lite (Fast)" },
  { id: "gemini-flash-latest", label: "Gemini Flash Latest" },
  { id: "gemini-2.5-pro", label: "Gemini 2.5 Pro (Deep Grading)" },
];

const VALID_CLOUD_GEMINI_MODEL_IDS = new Set(CLOUD_GEMINI_MODELS.map((m) => m.id));
export const DEFAULT_CLOUD_GEMINI_MODEL = "gemini-2.5-flash";

export function resolveCloudGeminiModel(requested?: string): string {
  const trimmed = requested?.trim() ?? "";
  if (!trimmed) return DEFAULT_CLOUD_GEMINI_MODEL;
  if (trimmed.startsWith("gemini-helium-") || trimmed.startsWith("gemini-4-")) {
    return DEFAULT_CLOUD_GEMINI_MODEL;
  }
  if (VALID_CLOUD_GEMINI_MODEL_IDS.has(trimmed)) {
    return trimmed;
  }
  return DEFAULT_CLOUD_GEMINI_MODEL;
}

function parseJsonFromModelText(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Gemini API returned empty text response.");
  }

  const fenceMatch = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(trimmed);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  try {
    return JSON.parse(candidate);
  } catch {
    const start = candidate.indexOf("{");
    const end = candidate.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(candidate.slice(start, end + 1));
    }
    throw new Error(`Could not parse JSON response from Gemini API: ${trimmed.slice(0, 240)}`);
  }
}

function isAgyUnavailableError(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: unknown }).code;
  if (code === "ENOENT") return true;
  const msg = err instanceof Error ? err.message : String(err);
  return /ENOENT|Failed to launch agy CLI|not found/i.test(msg);
}

export async function runGeminiApiStructured<T>(opts: {
  prompt: string;
  schema: Record<string, unknown>;
  model?: string;
  timeoutMs?: number;
}): Promise<{ data: T; conversationId: string; durationMs: number }> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }

  const startedAt = Date.now();
  const model = resolveCloudGeminiModel(opts.model);
  const ai = new GoogleGenAI({ apiKey });

  const response = await ai.models.generateContent({
    model,
    contents: opts.prompt,
    config: {
      responseMimeType: "application/json",
      responseJsonSchema: opts.schema,
    },
  });

  const text = typeof response.text === "string" ? response.text : "";
  const data = parseJsonFromModelText(text);
  if (data === undefined || data === null) {
    throw new Error("Gemini API returned empty structured JSON output.");
  }

  return {
    data: data as T,
    conversationId: "",
    durationMs: Date.now() - startedAt,
  };
}

export const DEFAULT_AGY_MODEL = "gemini-helium-low";
const MAX_CONCURRENCY = 2;
const DEFAULT_TIMEOUT_MS = 90_000;
const HEALTH_CACHE_TTL_MS = 60_000;

interface AgyRawJsonOutput {
  structured_output?: unknown;
  response?: string;
  conversation_id?: string;
  duration_seconds?: number;
  error?: string;
}

let activeCount = 0;
const waitQueue: Array<() => void> = [];

function acquireSlot(): Promise<void> {
  if (activeCount < MAX_CONCURRENCY) {
    activeCount += 1;
    return Promise.resolve();
  }
  return new Promise<void>((resolve) => {
    waitQueue.push(() => {
      activeCount += 1;
      resolve();
    });
  });
}

function releaseSlot(): void {
  activeCount = Math.max(0, activeCount - 1);
  const next = waitQueue.shift();
  if (next) next();
}

function parseAgyStdout(stdout: string): AgyRawJsonOutput {
  const trimmed = stdout.trim();
  if (!trimmed) {
    throw new Error("Local agy CLI returned empty stdout.");
  }

  try {
    return JSON.parse(trimmed) as AgyRawJsonOutput;
  } catch {
    // Handle rare cases where leading/trailing log lines appear around JSON
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(trimmed.slice(firstBrace, lastBrace + 1)) as AgyRawJsonOutput;
    }
    throw new Error(`Could not parse agy JSON output: ${trimmed.slice(0, 240)}`);
  }
}

async function execAgy(opts: {
  prompt: string;
  schema?: Record<string, unknown>;
  model?: string;
  conversationId?: string;
  timeoutMs?: number;
}): Promise<{ parsed: AgyRawJsonOutput; durationMs: number }> {
  await acquireSlot();
  const startedAt = Date.now();
  const model = opts.model?.trim() || DEFAULT_AGY_MODEL;
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;

  // CRITICAL: Put -p and its prompt argument LAST! Never pass --effort none.
  const args: string[] = [
    "--model",
    model,
    "--output-format",
    "json",
    "--disable-slash-commands",
    ...(opts.schema ? ["--json-schema", JSON.stringify(opts.schema)] : []),
    ...(opts.conversationId ? ["--conversation", opts.conversationId] : []),
    "-p",
    opts.prompt,
  ];

  try {
    const stdout = await new Promise<string>((resolve, reject) => {
      const child = spawn("agy", args, {
        shell: false,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });

      const stdoutChunks: Buffer[] = [];
      const stderrChunks: Buffer[] = [];
      let settled = false;

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        try {
          child.kill("SIGTERM");
        } catch {
          // ignore
        }
        reject(new Error(`agy CLI timed out after ${Math.round(timeoutMs / 1000)}s.`));
      }, timeoutMs);

      child.stdout.on("data", (chunk: Buffer) => stdoutChunks.push(chunk));
      child.stderr.on("data", (chunk: Buffer) => stderrChunks.push(chunk));

      child.on("error", (err: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(new Error(`Failed to launch agy CLI: ${err.message}`));
      });

      child.on("close", (code: number | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const out = Buffer.concat(stdoutChunks).toString("utf8");
        const errText = Buffer.concat(stderrChunks).toString("utf8").trim();
        if (code !== 0) {
          reject(
            new Error(
              `agy CLI exited with code ${code ?? "null"}: ${errText || out.slice(0, 240)}`,
            ),
          );
          return;
        }
        resolve(out);
      });
    });

    const parsed = parseAgyStdout(stdout);
    if (parsed.error) {
      throw new Error(parsed.error);
    }
    const durationMs =
      typeof parsed.duration_seconds === "number"
        ? Math.round(parsed.duration_seconds * 1000)
        : Date.now() - startedAt;

    return { parsed, durationMs };
  } finally {
    releaseSlot();
  }
}

export async function runAgyStructured<T>(opts: {
  prompt: string;
  schema: Record<string, unknown>;
  model?: string;
  conversationId?: string;
  timeoutMs?: number;
}): Promise<{ data: T; conversationId: string; durationMs: number }> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  if (process.env.AI_PROVIDER === "gemini" && geminiKey) {
    return runGeminiApiStructured<T>({
      prompt: opts.prompt,
      schema: opts.schema,
      model: opts.model,
      timeoutMs: opts.timeoutMs,
    });
  }

  let execResult: { parsed: AgyRawJsonOutput; durationMs: number };
  try {
    execResult = await execAgy(opts);
  } catch (err) {
    if (geminiKey && isAgyUnavailableError(err)) {
      return runGeminiApiStructured<T>({
        prompt: opts.prompt,
        schema: opts.schema,
        model: opts.model,
        timeoutMs: opts.timeoutMs,
      });
    }
    throw err;
  }

  const { parsed, durationMs } = execResult;

  let data: unknown = parsed.structured_output;
  if (data === undefined && typeof parsed.response === "string") {
    const resp = parsed.response.trim();
    try {
      data = JSON.parse(resp);
    } catch {
      const start = resp.indexOf("{");
      const end = resp.lastIndexOf("}");
      if (start >= 0 && end > start) {
        data = JSON.parse(resp.slice(start, end + 1));
      } else {
        throw new Error("agy CLI returned no valid structured_output JSON.");
      }
    }
  }

  if (data === undefined || data === null) {
    throw new Error("agy CLI returned empty structured_output.");
  }

  return {
    data: data as T,
    conversationId: parsed.conversation_id ?? opts.conversationId ?? "",
    durationMs,
  };
}

export async function runAgyChat(opts: {
  prompt: string;
  model?: string;
  conversationId?: string;
  webEnabled?: boolean;
  timeoutMs?: number;
}): Promise<{
  text: string;
  images: Array<{ url: string; alt: string; filename?: string }>;
  sources: Array<{ title: string; url: string }>;
  conversationId: string;
  durationMs: number;
  model: string;
}> {
  await acquireSlot();
  const startedAt = Date.now();
  const model = opts.model?.trim() || DEFAULT_AGY_MODEL;
  const timeoutMs = opts.timeoutMs ?? 180_000;
  const webEnabled = opts.webEnabled !== false;
  const mediaDir = ensureChatMediaDir();

  const args: string[] = ["--model", model];
  if (webEnabled) args.push("--mode", "auto");
  args.push(
    "--output-format",
    "json",
    "--disable-slash-commands",
    "--add-dir",
    mediaDir,
    "--print-timeout",
    `${Math.max(30, Math.round(timeoutMs / 1000))}s`,
  );
  if (opts.conversationId && /^[a-zA-Z0-9-]{8,64}$/.test(opts.conversationId)) {
    args.push("--conversation", opts.conversationId);
  }
  // CRITICAL: Put -p and its prompt argument LAST!
  args.push("-p", opts.prompt);

  chatCancelled = false;
  try {
    const stdout = await new Promise<string>((resolve, reject) => {
      const child = spawn("agy", args, {
        shell: false,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });
      activeChatChild = child;
      const stdoutChunks: Buffer[] = [];
      const stderrChunks: Buffer[] = [];
      let settled = false;

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        if (activeChatChild === child) activeChatChild = null;
        try {
          child.kill("SIGTERM");
        } catch {
          // ignore
        }
        reject(new Error(`agy CLI timed out after ${Math.round(timeoutMs / 1000)}s.`));
      }, timeoutMs + 15_000);

      child.stdout.on("data", (chunk: Buffer) => stdoutChunks.push(chunk));
      child.stderr.on("data", (chunk: Buffer) => stderrChunks.push(chunk));
      child.on("error", (err: Error) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (activeChatChild === child) activeChatChild = null;
        reject(new Error(`Failed to launch agy CLI: ${err.message}`));
      });
      child.on("close", (code: number | null) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        if (activeChatChild === child) activeChatChild = null;
        if (chatCancelled) {
          reject(new Error("Request cancelled."));
          return;
        }
        const out = Buffer.concat(stdoutChunks).toString("utf8");
        const errText = Buffer.concat(stderrChunks).toString("utf8").trim();
        if (code !== 0 && !out.trim()) {
          reject(new Error(`agy CLI exited with code ${code ?? "null"}: ${errText || out.slice(0, 240)}`));
          return;
        }
        resolve(out);
      });
    });

    let parsed: AgyRawJsonOutput;
    try {
      parsed = parseAgyStdout(stdout);
    } catch {
      parsed = { response: stdout.trim(), conversation_id: opts.conversationId ?? "" };
    }
    if (parsed.error) throw new Error(parsed.error);

    const harvested = harvestMediaAndSources(typeof parsed.response === "string" ? parsed.response : "");
    const durationMs =
      typeof parsed.duration_seconds === "number"
        ? Math.round(parsed.duration_seconds * 1000)
        : Date.now() - startedAt;

    return {
      text: harvested.text.trim(),
      images: harvested.images,
      sources: harvested.sources,
      conversationId: parsed.conversation_id ?? opts.conversationId ?? "",
      durationMs,
      model,
    };
  } finally {
    releaseSlot();
  }
}

export async function runAgyText(opts: {
  prompt: string;
  model?: string;
  conversationId?: string;
  timeoutMs?: number;
}): Promise<{ text: string; conversationId: string; durationMs: number }> {
  const { parsed, durationMs } = await execAgy(opts);
  const text = typeof parsed.response === "string" ? parsed.response.trim() : "";
  return {
    text,
    conversationId: parsed.conversation_id ?? opts.conversationId ?? "",
    durationMs,
  };
}

let cachedHealth: (AgyHealthStatus & { models: AgyModelOption[] }) | null = null;
let cachedHealthAt = 0;
let inFlightHealthCheck: Promise<{ ok: boolean; version?: string; error?: string }> | null = null;

function probeAgyVersion(): Promise<{ ok: boolean; version?: string; error?: string }> {
  if (inFlightHealthCheck) return inFlightHealthCheck;
  inFlightHealthCheck = new Promise<{ ok: boolean; version?: string; error?: string }>(
    (resolve) => {
      const child = spawn("agy", ["--version"], {
        shell: false,
        windowsHide: true,
        stdio: ["ignore", "pipe", "pipe"],
      });
      const outChunks: Buffer[] = [];
      const errChunks: Buffer[] = [];
      const timer = setTimeout(() => {
        try {
          child.kill("SIGTERM");
        } catch {
          // ignore
        }
        resolve({ ok: false, error: "agy --version timed out" });
      }, 5000);

      child.stdout.on("data", (c: Buffer) => outChunks.push(c));
      child.stderr.on("data", (c: Buffer) => errChunks.push(c));
      child.on("error", (err: Error) => {
        clearTimeout(timer);
        resolve({ ok: false, error: err.message });
      });
      child.on("close", (code: number | null) => {
        clearTimeout(timer);
        if (code === 0) {
          resolve({ ok: true, version: Buffer.concat(outChunks).toString("utf8").trim() });
        } else {
          resolve({
            ok: false,
            error: Buffer.concat(errChunks).toString("utf8").trim() || `exit code ${code}`,
          });
        }
      });
    },
  ).finally(() => {
    inFlightHealthCheck = null;
  });
  return inFlightHealthCheck;
}

export async function checkAgyHealth(
  forceRefresh = false,
  options?: {
    model?: string;
    hasGeminiKey?: boolean;
    hasFishKey?: boolean;
    hasElevenlabsKey?: boolean;
    hasOpenaiKey?: boolean;
    hasCustomTtsUrl?: boolean;
  },
): Promise<AgyHealthStatus & { models: AgyModelOption[] }> {
  const now = Date.now();
  const activeModel = options?.model || DEFAULT_AGY_MODEL;
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const forceGemini = process.env.AI_PROVIDER === "gemini" && Boolean(geminiKey);

  if (forceGemini) {
    const cloudModel = resolveCloudGeminiModel(activeModel);
    return {
      available: true,
      provider: "Gemini API (Server GEMINI_API_KEY)",
      model: cloudModel,
      selectedModel: cloudModel,
      latencyMs: 0,
      ttsAvailable: true,
      edgeTtsAvailable: true,
      geminiTtsAvailable: true,
      fishTtsAvailable: Boolean(options?.hasFishKey),
      elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
      openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
      customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
      checkedAt: new Date().toISOString(),
      models: CLOUD_GEMINI_MODELS,
    };
  }

  if (!forceRefresh && cachedHealth && now - cachedHealthAt < HEALTH_CACHE_TTL_MS) {
    if (!cachedHealth.available && geminiKey) {
      const cloudModel = resolveCloudGeminiModel(activeModel);
      return {
        ...cachedHealth,
        available: true,
        provider: "Gemini API (Server GEMINI_API_KEY)",
        model: cloudModel,
        selectedModel: cloudModel,
        geminiTtsAvailable: true,
        fishTtsAvailable: Boolean(options?.hasFishKey),
        elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
        openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
        customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
        error: undefined,
        models: CLOUD_GEMINI_MODELS,
      };
    }
    return {
      ...cachedHealth,
      model: activeModel,
      selectedModel: activeModel,
      geminiTtsAvailable: Boolean(options?.hasGeminiKey),
      fishTtsAvailable: Boolean(options?.hasFishKey),
      elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
      openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
      customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
    };
  }

  const startedAt = Date.now();
  const checkedAt = new Date().toISOString();

  const versionResult = await probeAgyVersion();

  if (!versionResult.ok && geminiKey) {
    const cloudModel = resolveCloudGeminiModel(activeModel);
    const status: AgyHealthStatus & { models: AgyModelOption[] } = {
      available: true,
      provider: "Gemini API (Server GEMINI_API_KEY)",
      model: cloudModel,
      selectedModel: cloudModel,
      latencyMs: Date.now() - startedAt,
      ttsAvailable: true,
      edgeTtsAvailable: true,
      geminiTtsAvailable: true,
      fishTtsAvailable: Boolean(options?.hasFishKey),
      elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
      openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
      customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
      checkedAt,
      models: CLOUD_GEMINI_MODELS,
    };
    cachedHealth = status;
    cachedHealthAt = now;
    return status;
  }

  const status: AgyHealthStatus & { models: AgyModelOption[] } = {
    available: versionResult.ok,
    provider: versionResult.ok ? `Local agy CLI v${versionResult.version}` : "Local agy CLI",
    model: activeModel,
    selectedModel: activeModel,
    latencyMs: Date.now() - startedAt,
    ttsAvailable: true,
    edgeTtsAvailable: true,
    geminiTtsAvailable: Boolean(options?.hasGeminiKey),
    fishTtsAvailable: Boolean(options?.hasFishKey),
    elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
    openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
    customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
    error: versionResult.error,
    checkedAt,
    models: AGY_MODELS,
  };

  cachedHealth = status;
  cachedHealthAt = now;
  return status;
}
