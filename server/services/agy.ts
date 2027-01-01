import { execFileSync, spawn } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { AgyHealthStatus, ChatAttachment, MentorToolCallItem } from "../../shared/types.ts";
import {
  parseAppActionBlocks,
  stripAppActionBlocks,
  toGeminiFunctionDeclarations,
  validateAgentToolCall,
} from "../../shared/agent-tools.ts";
import {
  AGY_MODELS_CATALOG,
  ALL_MODELS_CATALOG,
  DEFAULT_AGY_MODEL_ID as SHARED_DEFAULT_AGY_MODEL_ID,
  DEFAULT_API_EFFORT,
  DEFAULT_API_ENDPOINT_MODEL,
  DEFAULT_API_MODEL_ID,
  GEMINI_API_MODELS_CATALOG,
  isGeminiApiModelId,
  mergeLiveAgyModels,
  parseGeminiApiModelSpec,
  parseModelSpec,
  resolveGeminiThinkingConfig,
  type ModelCatalogEntry,
} from "../../shared/ai-models.ts";
import { recordGeminiUsage } from "./quota.ts";

export interface AgyModelOption {
  id: string;
  label: string;
  provider?: "agy" | "gemini-api" | "ollama";
  family?: string;
  familyLabel?: string;
  effort?: string | null;
  supportedEfforts?: string[];
  endpointModel?: string;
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
let activeChatAbort: AbortController | null = null;
let chatCancelled = false;

export const API_MODEL_ID = DEFAULT_API_MODEL_ID;
export const API_ENDPOINT_MODEL = DEFAULT_API_ENDPOINT_MODEL;
export const API_THINKING_LEVEL = DEFAULT_API_EFFORT;

let cachedAgyBin: string | null = null;
function resolveAgyBin(): string {
  if (cachedAgyBin) return cachedAgyBin;
  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    const wingetPkgs = path.join(localAppData, "Microsoft", "WinGet", "Packages");
    try {
      if (fs.existsSync(wingetPkgs)) {
        for (const entry of fs.readdirSync(wingetPkgs)) {
          if (entry.startsWith("Google.AntigravityCLI")) {
            const candidate = path.join(wingetPkgs, entry, "agy.exe");
            if (fs.existsSync(candidate)) {
              cachedAgyBin = candidate;
              return cachedAgyBin;
            }
          }
        }
      }
    } catch {
      // fall through to PATH lookup
    }
  } else {
    const posixCandidates = [
      path.join(os.homedir(), ".local", "bin", "agy"),
      "/opt/homebrew/bin/agy",
      "/usr/local/bin/agy",
    ];
    for (const candidate of posixCandidates) {
      if (fs.existsSync(candidate)) {
        cachedAgyBin = candidate;
        return cachedAgyBin;
      }
    }
  }
  cachedAgyBin = "agy";
  return cachedAgyBin;
}

function makeHttpError(message: string, status: number): Error & { status: number } {
  return Object.assign(new Error(message), { status });
}

const GEMINI_KEY_CACHE_TTL_MS = 30_000;
let cachedRegGeminiKey = "";
let cachedRegGeminiCheckedAt = 0;
let cachedVaultGeminiKey = "";
let cachedVaultGeminiCheckedAt = 0;

function getSharedDesktopVaultPath(): string {
  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    return path.join(localAppData, "DeckApps", "ai-vault.json");
  }
  return path.join(os.homedir(), ".deckapps", "ai-vault.json");
}

function readSharedDesktopVaultGeminiKey(): string {
  const now = Date.now();
  if (cachedVaultGeminiKey && now - cachedVaultGeminiCheckedAt < GEMINI_KEY_CACHE_TTL_MS) {
    return cachedVaultGeminiKey;
  }
  cachedVaultGeminiCheckedAt = now;
  try {
    const vaultPath = getSharedDesktopVaultPath();
    if (!fs.existsSync(vaultPath)) {
      cachedVaultGeminiKey = "";
      return "";
    }
    const parsed = JSON.parse(fs.readFileSync(vaultPath, "utf8")) as { geminiApiKey?: unknown };
    cachedVaultGeminiKey = String(parsed?.geminiApiKey || "").trim();
    return cachedVaultGeminiKey;
  } catch {
    cachedVaultGeminiKey = "";
    return "";
  }
}

export function resolveGeminiApiKey(): string {
  const envVal = process.env.GEMINI_API_KEY?.trim();
  if (envVal) return envVal;
  const now = Date.now();
  if (
    process.platform === "win32" &&
    (!cachedRegGeminiKey || now - cachedRegGeminiCheckedAt >= GEMINI_KEY_CACHE_TTL_MS)
  ) {
    cachedRegGeminiCheckedAt = now;
    try {
      const out = execFileSync("reg.exe", ["query", "HKCU\\Environment", "/v", "GEMINI_API_KEY"], {
        encoding: "utf8",
        windowsHide: true,
        timeout: 2500,
      });
      const m = /GEMINI_API_KEY\s+REG_(?:EXPAND_)?SZ\s+(.+)/i.exec(out);
      cachedRegGeminiKey = m && m[1] ? m[1].trim() : "";
    } catch {
      cachedRegGeminiKey = "";
    }
  }
  if (cachedRegGeminiKey) return cachedRegGeminiKey;
  return readSharedDesktopVaultGeminiKey();
}

export function hasGeminiApiKey(): boolean {
  return Boolean(resolveGeminiApiKey());
}

export const ALLOWED_LOCAL_MODELS = new Set<string>(AGY_MODELS_CATALOG.map((m) => m.id));

export function normalizeModel(id?: string): string {
  return parseModelSpec(id, { fallback: SHARED_DEFAULT_AGY_MODEL_ID }).id;
}

export function isApiModel(id?: string): boolean {
  return isGeminiApiModelId(id);
}

function isUserCancelError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err || "");
  return /Request cancelled|aborted/i.test(msg);
}

interface ChatWorker {
  child: ReturnType<typeof spawn>;
  stdoutBuf: string;
  initDone: boolean;
  initError: string | null;
  convId: string;
  model: string;
  webEnabled: boolean;
  mediaDir: string;
  turnCount: number;
  busy: boolean;
  pendingLines: string[];
  onLine: ((line: string | null, err?: Error) => void) | null;
  waitInit: Promise<void>;
  resolveInit: () => void;
}
let chatWorker: ChatWorker | null = null;

function killProcessTree(child: ReturnType<typeof spawn>): void {
  if (!child?.pid) return;
  if (process.platform === "win32") {
    try {
      const tk = spawn("taskkill", ["/T", "/F", "/PID", String(child.pid)], {
        shell: false,
        windowsHide: true,
        stdio: "ignore",
      });
      tk.on("error", () => {
        try { child.kill("SIGTERM"); } catch { /* ignore */ }
      });
      return;
    } catch { /* fall through */ }
  }
  try { child.kill("SIGTERM"); } catch { /* ignore */ }
}

function formatToolPhase(toolName?: string): string {
  const t = String(toolName || "").toLowerCase();
  if (!t) return "Running tool…";
  if (t.includes("search_web") || t.includes("firecrawl_search")) return "Searching the web…";
  if (t.includes("firecrawl_scrape") || t.includes("read_url")) return "Reading web page…";
  if (t.includes("read_file") || t.includes("view_file")) return "Reading file…";
  if (t.includes("write_file") || t.includes("edit_file")) return "Writing file…";
  if (t.includes("invoke_subagent") || t.includes("image")) return "Generating / delegating…";
  if (t.includes("run_command")) return "Running command…";
  return `Running ${toolName}…`;
}

function killChatWorker(): void {
  if (!chatWorker) return;
  const w = chatWorker;
  chatWorker = null;
  killProcessTree(w.child);
  w.onLine = null;
  w.resolveInit();
}

function isChatWorkerAlive(w: ChatWorker | null): w is ChatWorker {
  return Boolean(w && w.child && !w.child.killed && w.child.exitCode === null);
}

function needsWorkerRestart(opts: {
  model: string;
  webEnabled: boolean;
  conversationId: string;
  mediaDir: string;
}): boolean {
  if (!isChatWorkerAlive(chatWorker)) return true;
  if (chatWorker.model !== opts.model) return true;
  if (chatWorker.webEnabled !== opts.webEnabled) return true;
  if (chatWorker.mediaDir !== opts.mediaDir) return true;
  if (!opts.conversationId) return chatWorker.turnCount > 0;
  return chatWorker.convId !== opts.conversationId;
}

function startChatWorker(opts: {
  model: string;
  webEnabled: boolean;
  conversationId: string;
  mediaDir: string;
}): ChatWorker {
  killChatWorker();
  const args: string[] = ["--model", opts.model];
  if (opts.webEnabled) args.push("--mode", "auto");
  args.push(
    "--input-format", "stream-json",
    "--output-format", "stream-json",
    "--disable-slash-commands",
    "--add-dir", opts.mediaDir,
  );
  if (opts.conversationId && /^[a-zA-Z0-9-]{8,64}$/.test(opts.conversationId)) {
    args.push("--conversation", opts.conversationId);
  }
  const child = spawn(resolveAgyBin(), args, {
    shell: false,
    windowsHide: true,
    stdio: ["pipe", "pipe", "pipe"],
  });
  let resolveInit = () => {};
  const waitInit = new Promise<void>((res) => { resolveInit = res; });
  const w: ChatWorker = {
    child,
    stdoutBuf: "",
    initDone: false,
    initError: null,
    convId: opts.conversationId,
    model: opts.model,
    webEnabled: opts.webEnabled,
    mediaDir: opts.mediaDir,
    turnCount: 0,
    busy: false,
    pendingLines: [],
    onLine: null,
    waitInit,
    resolveInit,
  };

  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    if (!w.initDone) {
      try {
        const obj = JSON.parse(trimmed) as { event?: string; conversation_id?: string };
        if (obj.event === "init") {
          if (obj.conversation_id) w.convId = obj.conversation_id;
          w.initDone = true;
          w.resolveInit();
          return;
        }
      } catch {
        // ignore
      }
    }
    if (w.onLine) w.onLine(trimmed);
    else w.pendingLines.push(trimmed);
  };

  child.stdout?.on("data", (chunk: Buffer) => {
    w.stdoutBuf += chunk.toString("utf8");
    let nl: number;
    while ((nl = w.stdoutBuf.indexOf("\n")) >= 0) {
      const line = w.stdoutBuf.slice(0, nl);
      w.stdoutBuf = w.stdoutBuf.slice(nl + 1);
      handleLine(line);
    }
  });
  child.stderr?.on("data", () => { /* drain stderr */ });
  child.on("error", (err: Error) => {
    w.initError = err.message;
    w.initDone = true;
    w.resolveInit();
    if (w.onLine) w.onLine(null, err);
    if (chatWorker === w) chatWorker = null;
  });
  child.on("close", () => {
    if (!w.initDone) {
      w.initError = "agy exited before initializing.";
      w.initDone = true;
      w.resolveInit();
    }
    if (w.onLine) w.onLine(null);
    if (chatWorker === w) chatWorker = null;
  });
  chatWorker = w;
  return w;
}

export function warmChatWorker(opts: {
  model?: string;
  webEnabled?: boolean;
  conversationId?: string;
} = {}): { ok: boolean; status: string; conversationId?: string } {
  const model = normalizeModel(opts.model);
  if (isApiModel(model)) {
    return { ok: true, status: hasGeminiApiKey() ? "api" : "unavailable" };
  }
  const webEnabled = opts.webEnabled !== false;
  const conversationId =
    opts.conversationId && /^[a-zA-Z0-9-]{8,64}$/.test(opts.conversationId) ? opts.conversationId : "";
  const mediaDir = ensureChatMediaDir();
  if (chatWorker?.busy) return { ok: true, status: "busy" };
  if (!needsWorkerRestart({ model, webEnabled, conversationId, mediaDir })) {
    return { ok: true, status: chatWorker?.initDone ? "warm" : "warming", conversationId: chatWorker?.convId };
  }
  startChatWorker({ model, webEnabled, conversationId, mediaDir });
  return { ok: true, status: "warming" };
}

export function shutdownChatWorker(): void {
  cancelActiveChat();
  killChatWorker();
}
process.once("exit", () => {
  try { shutdownChatWorker(); } catch { /* ignore */ }
});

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
    if (!m) throw makeHttpError("Invalid attachment data URL.", 400);
    if (m[1]) detectedMime = m[1].toLowerCase();
    b64 = m[2];
  }
  if (!b64) throw makeHttpError("Empty attachment payload.", 400);
  const buf = Buffer.from(b64, "base64");
  if (!buf.length) throw makeHttpError("Attachment is empty.", 400);
  if (buf.length > MAX_UPLOAD_BYTES) {
    throw makeHttpError("Attachment too large (max 15 MB).", 400);
  }

  const rawName = path.basename(String(opts.name || "file"));
  let ext = path.extname(rawName).toLowerCase();
  if (!ext || !ALLOWED_CHAT_EXTS.has(ext)) {
    ext = MIME_TO_EXT[detectedMime] || "";
  }
  if (!ext || !ALLOWED_CHAT_EXTS.has(ext)) {
    throw makeHttpError(`Unsupported file type: ${rawName}`, 400);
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
  let cancelled = false;
  if (activeChatAbort) {
    chatCancelled = true;
    try { activeChatAbort.abort(); } catch { /* ignore */ }
    activeChatAbort = null;
    cancelled = true;
  }
  if (chatWorker?.busy) {
    chatCancelled = true;
    killChatWorker();
    cancelled = true;
  }
  if (activeChatChild?.pid) {
    chatCancelled = true;
    killProcessTree(activeChatChild);
    activeChatChild = null;
    cancelled = true;
  }
  return cancelled;
}

export const AGY_MODELS: AgyModelOption[] = ALL_MODELS_CATALOG;

export const CLOUD_GEMINI_MODELS: AgyModelOption[] = GEMINI_API_MODELS_CATALOG;

export const DEFAULT_CLOUD_GEMINI_MODEL = API_MODEL_ID;

export function resolveCloudGeminiModel(requested?: string): string {
  return parseGeminiApiModelSpec(requested || API_MODEL_ID).endpointModel;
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

function decodeJsonStringPrefix(raw: string): { text: string; closed: boolean } {
  let out = "";
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '"') return { text: out, closed: true };
    if (ch !== "\\") {
      out += ch;
      continue;
    }
    if (i + 1 >= raw.length) return { text: out, closed: false };
    const nx = raw[++i];
    if (nx === "n") out += "\n";
    else if (nx === "r") out += "\r";
    else if (nx === "t") out += "\t";
    else if (nx === "b") out += "\b";
    else if (nx === "f") out += "\f";
    else if (nx === '"' || nx === "\\" || nx === "/") out += nx;
    else if (nx === "u") {
      const hex = raw.slice(i + 1, i + 5);
      if (hex.length < 4) return { text: out, closed: false };
      if (/^[0-9a-fA-F]{4}$/.test(hex)) out += String.fromCharCode(parseInt(hex, 16));
      i += 4;
    } else {
      out += nx;
    }
  }
  return { text: out, closed: false };
}

export function extractPartialJsonPreview(raw: string, fields: string[]): string {
  const s = String(raw || "").trim();
  if (!s) return "";
  const cleaned = s.replace(/^```(?:json)?\s*/i, "");
  if (!cleaned.startsWith("{") && !cleaned.startsWith("[")) return raw;
  const parts: string[] = [];
  for (const field of fields) {
    const re = new RegExp(`"${field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"\\s*:\\s*"`);
    const m = re.exec(cleaned);
    if (!m) continue;
    const dec = decodeJsonStringPrefix(cleaned.slice(m.index + m[0].length));
    if (dec.text.trim()) parts.push(dec.text);
  }
  return parts.join("\n\n");
}

export type AgyStreamCallback = (evt: {
  event: "status" | "delta" | "replace" | "tool_call";
  phase?: string;
  tool?: string;
  text?: string;
  conversationId?: string;
  firstTokenMs?: number;
  calls?: MentorToolCallItem[];
  transport?: "gemini_native" | "app_action_fence";
  pendingModelContent?: Record<string, unknown>;
}) => void;

async function callGeminiApiRest(opts: {
  prompt: string;
  model?: string;
  systemInstruction?: string;
  contents?: Array<Record<string, unknown>>;
  schema?: Record<string, unknown>;
  webEnabled?: boolean;
  enableAppTools?: boolean;
  thinkingLevel?: string;
  disableThinking?: boolean;
  timeoutMs?: number;
  onEvent?: AgyStreamCallback;
  signal?: AbortSignal;
  previewFields?: string[];
  isFallback?: boolean;
}): Promise<{
  text: string;
  model: string;
  sources: Array<{ title: string; url: string }>;
  durationMs: number;
  firstTokenMs: number | null;
  functionCalls: MentorToolCallItem[];
  rawModelContent: Record<string, unknown> | null;
  usedContents: Array<Record<string, unknown>>;
}> {
  const apiSpec = parseGeminiApiModelSpec(opts.model || API_MODEL_ID, opts.thinkingLevel);
  const endpointModel = apiSpec.endpointModel;
  const reportedModelId = apiSpec.id;
  const apiKey = resolveGeminiApiKey();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set.");
  }

  const startedAt = Date.now();
  let firstTokenMs: number | null = null;
  const timeoutMs = opts.timeoutMs ?? 120_000;
  const ac = new AbortController();
  const onParentAbort = () => ac.abort();
  if (opts.signal) {
    if (opts.signal.aborted) throw new Error("Request cancelled.");
    opts.signal.addEventListener("abort", onParentAbort, { once: true });
  }
  const timer = setTimeout(() => ac.abort(), timeoutMs);

  const mapsMode = !opts.contents && /^\s*\/maps\s+/i.test(opts.prompt);
  const fnDeclarations = opts.enableAppTools && !opts.schema && !mapsMode
    ? toGeminiFunctionDeclarations()
    : null;

  const buildTools = (includeGrounding: boolean): Array<Record<string, unknown>> | undefined => {
    const list: Array<Record<string, unknown>> = [];
    if (opts.webEnabled !== false && includeGrounding) {
      if (mapsMode) {
        list.push({ google_maps: {} });
      } else {
        list.push({ google_search: {} }, { url_context: {} }, { code_execution: {} });
      }
    }
    if (fnDeclarations && fnDeclarations.length > 0 && !mapsMode) {
      list.push({ functionDeclarations: fnDeclarations });
    }
    return list.length > 0 ? list : undefined;
  };

  const sysText =
    opts.systemInstruction ||
    (mapsMode
      ? "You have Google Maps grounding enabled. Provide accurate real-world places, addresses, hours, and directions concisely in Markdown."
      : "You are DeutschDeck's AI Tutor with live Google Search, URL Context (can read pasted links), and Python Code Execution enabled. Answer cleanly in Markdown and cite sources.");

  const generationConfig: Record<string, unknown> = opts.disableThinking
    ? {}
    : { thinkingConfig: resolveGeminiThinkingConfig(endpointModel, apiSpec.effort) };
  if (opts.schema) {
    generationConfig.responseMimeType = "application/json";
    generationConfig.responseJsonSchema = opts.schema;
  }

  const usedContents: Array<Record<string, unknown>> =
    opts.contents && opts.contents.length > 0
      ? opts.contents
      : [{ role: "user", parts: [{ text: opts.prompt }] }];

  const useStream = typeof opts.onEvent === "function";
  const endpoint = useStream
    ? `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(endpointModel)}:streamGenerateContent?alt=sse`
    : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(endpointModel)}:generateContent`;
  const endpointName = useStream ? "streamGenerateContent" : "generateContent";
  let httpStatus = 0;
  let serviceTier: string | null = null;
  let lastUsageMetadata: Record<string, unknown> | null = null;
  let searchGrounded = false;
  let mapsGrounded = false;
  let quotaRecorded = false;
  const flushQuota = (statusOverride?: number) => {
    if (quotaRecorded) return;
    quotaRecorded = true;
    const status = statusOverride ?? httpStatus;
    try {
      recordGeminiUsage({
        app: "deutschdeck",
        model: endpointModel,
        endpoint: endpointName,
        usageMetadata: lastUsageMetadata,
        serviceTier,
        searchGrounded,
        mapsGrounded,
        status,
        rateLimited: status === 429,
        durationMs: Date.now() - startedAt,
      });
    } catch {
      // Never break AI responses if quota persistence fails
    }
  };

  try {
    opts.onEvent?.({
      event: "status",
      phase: opts.isFallback
        ? `Falling back to Gemini API (${endpointModel} · ${apiSpec.effort})…`
        : `Calling Gemini API (${endpointModel} · ${apiSpec.effort})…`,
    });

    const sendGeminiRequest = async (includeGrounding: boolean) => {
      const reqBody: Record<string, unknown> = {
        contents: usedContents,
        generationConfig,
      };
      if (!opts.schema) {
        reqBody.systemInstruction = { parts: [{ text: sysText }] };
      }
      const tools = buildTools(includeGrounding);
      if (tools) reqBody.tools = tools;

      return fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify(reqBody),
        signal: ac.signal,
      });
    };

    let res = await sendGeminiRequest(true);
    // If Gemini rejects combining functionDeclarations with grounding/code tools (HTTP 400),
    // automatically retry with functionDeclarations only!
    if (res.status === 400 && fnDeclarations && opts.webEnabled !== false && !mapsMode) {
      res = await sendGeminiRequest(false);
    }

    httpStatus = res.status;
    serviceTier = res.headers?.get?.("x-gemini-service-tier") || null;

    if (!res.ok) {
      let msg = `Gemini API HTTP ${res.status}`;
      try {
        const rawErr = await res.text();
        const parsed = JSON.parse(rawErr) as { error?: { message?: string } };
        msg = parsed?.error?.message ? `Gemini API: ${parsed.error.message}` : rawErr.slice(0, 320);
      } catch {
        // ignore parse error
      }
      flushQuota(res.status);
      throw new Error(msg);
    }

    let text = "";
    let lastPreview = "";
    let lastQuery = "";
    const sources: Array<{ title: string; url: string }> = [];
    const seenUrls = new Set<string>();
    const functionCalls: MentorToolCallItem[] = [];
    const verbatimModelParts: Array<Record<string, unknown>> = [];
    let callSeq = 0;

    const consume = (obj: {
      usageMetadata?: Record<string, unknown>;
      candidates?: Array<{
        groundingMetadata?: {
          webSearchQueries?: string[];
          groundingChunks?: Array<{ web?: { uri?: string; title?: string }; maps?: { uri?: string; title?: string } }>;
        };
        content?: {
          role?: string;
          parts?: Array<Record<string, unknown>>;
        };
      }>;
    }) => {
      if (obj?.usageMetadata && typeof obj.usageMetadata === "object") {
        lastUsageMetadata = obj.usageMetadata;
      }
      const cand = obj?.candidates?.[0];
      const gm = cand?.groundingMetadata;
      if (gm) {
        if ((gm.webSearchQueries?.length ?? 0) > 0) searchGrounded = true;
        const q0 = gm.webSearchQueries?.[0];
        if (q0 && q0 !== lastQuery && useStream && opts.onEvent) {
          lastQuery = q0;
          opts.onEvent({ event: "status", phase: `Searching Google: ${q0.slice(0, 42)}` });
        }
        for (const ch of gm.groundingChunks ?? []) {
          if (ch?.web) searchGrounded = true;
          if (ch?.maps) mapsGrounded = true;
          if (sources.length >= 12) break;
          const src = ch?.web || ch?.maps;
          const uri = String(src?.uri || "").trim();
          if (!/^https?:\/\//i.test(uri) || seenUrls.has(uri)) continue;
          seenUrls.add(uri);
          sources.push({ title: String(src?.title || uri).slice(0, 80), url: uri });
        }
      }
      const parts = cand?.content?.parts ?? [];
      for (const p of parts) {
        // Preserve EVERY part verbatim (including thoughtSignature and thought parts!)
        verbatimModelParts.push(p);

        const fc = p.functionCall as { id?: string; name?: string; args?: Record<string, unknown> } | undefined;
        if (fc && typeof fc.name === "string") {
          const validated = validateAgentToolCall(fc.name, fc.args ?? {});
          if (validated.ok) {
            callSeq += 1;
            functionCalls.push({
              id: fc.id || `gfc-${Date.now().toString(36)}-${callSeq}`,
              name: validated.tool.name,
              args: validated.args,
            });
          }
          continue;
        }

        if (p?.thought === true) continue;
        let piece = typeof p?.text === "string" ? p.text : "";
        if (!piece && !opts.schema) {
          const ec = p?.executableCode as { code?: string } | undefined;
          const cr = p?.codeExecutionResult as { output?: string } | undefined;
          if (ec?.code) piece = `\n\`\`\`python\n${ec.code.trim()}\n\`\`\`\n`;
          else if (cr?.output) piece = `\n\`\`\`text\n# Output\n${cr.output.trim()}\n\`\`\`\n`;
        }
        if (!piece) continue;
        if (firstTokenMs === null) firstTokenMs = Date.now() - startedAt;
        text += piece;
        if (useStream && opts.onEvent) {
          if (opts.schema && opts.previewFields?.length) {
            const preview = extractPartialJsonPreview(text, opts.previewFields);
            if (preview && preview !== lastPreview) {
              if (preview.startsWith(lastPreview)) {
                opts.onEvent({ event: "delta", text: preview.slice(lastPreview.length), firstTokenMs });
              } else {
                opts.onEvent({ event: "replace", text: preview, firstTokenMs });
              }
              lastPreview = preview;
            }
          } else {
            opts.onEvent({ event: "delta", text: piece, firstTokenMs });
          }
        }
      }
    };

    if (!useStream) {
      consume((await res.json()) as Parameters<typeof consume>[0]);
    } else if (res.body) {
      const reader = res.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buf = "";
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line.startsWith("data:")) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr || jsonStr === "[DONE]") continue;
          try { consume(JSON.parse(jsonStr) as Parameters<typeof consume>[0]); } catch { /* ignore */ }
        }
      }
    }

    flushQuota(httpStatus || 200);
    const rawModelContent: Record<string, unknown> | null =
      verbatimModelParts.length > 0 ? { role: "model", parts: verbatimModelParts } : null;
    if (functionCalls.length > 0 && opts.onEvent) {
      opts.onEvent({
        event: "tool_call",
        calls: functionCalls,
        transport: "gemini_native",
        pendingModelContent: rawModelContent ?? undefined,
      });
    }
    return {
      text: text.trim(),
      model: reportedModelId,
      sources,
      durationMs: Date.now() - startedAt,
      firstTokenMs,
      functionCalls,
      rawModelContent,
      usedContents,
    };
  } catch (err) {
    flushQuota(httpStatus);
    if (opts.signal?.aborted) throw new Error("Request cancelled.");
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`Gemini API timed out after ${Math.round(timeoutMs / 1000)}s.`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
    if (opts.signal) opts.signal.removeEventListener("abort", onParentAbort);
  }
}

export async function runGeminiApiStructured<T>(opts: {
  prompt: string;
  schema: Record<string, unknown>;
  model?: string;
  timeoutMs?: number;
  webEnabled?: boolean;
  thinkingLevel?: string;
  disableThinking?: boolean;
  onEvent?: AgyStreamCallback;
  signal?: AbortSignal;
  previewFields?: string[];
  isFallback?: boolean;
}): Promise<{ data: T; conversationId: string; durationMs: number; firstTokenMs: number | null }> {
  const out = await callGeminiApiRest({
    prompt: opts.prompt,
    model: opts.model,
    schema: opts.schema,
    timeoutMs: opts.timeoutMs,
    webEnabled: opts.webEnabled,
    thinkingLevel: opts.thinkingLevel,
    disableThinking: opts.disableThinking,
    onEvent: opts.onEvent,
    signal: opts.signal,
    previewFields: opts.previewFields,
    isFallback: opts.isFallback,
  });
  const data = parseJsonFromModelText(out.text);
  if (data === undefined || data === null) {
    throw new Error("Gemini API returned empty structured JSON output.");
  }
  return {
    data: data as T,
    conversationId: "",
    durationMs: out.durationMs,
    firstTokenMs: out.firstTokenMs,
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
  onEvent?: AgyStreamCallback;
  signal?: AbortSignal;
  previewFields?: string[];
}): Promise<{ parsed: AgyRawJsonOutput; durationMs: number; firstTokenMs: number | null }> {
  await acquireSlot();
  const startedAt = Date.now();
  const normalizedModel = normalizeModel(opts.model);
  const model = isApiModel(normalizedModel) ? DEFAULT_AGY_MODEL : normalizedModel;
  const timeoutMs = opts.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const useStream = typeof opts.onEvent === "function";

  // CRITICAL: Put -p and its prompt argument LAST! Never pass --effort none.
  const args: string[] = [
    "--model",
    model,
    "--output-format",
    useStream ? "stream-json" : "json",
    "--disable-slash-commands",
    ...(opts.schema ? ["--json-schema", JSON.stringify(opts.schema)] : []),
    ...(opts.conversationId ? ["--conversation", opts.conversationId] : []),
    "-p",
    opts.prompt,
  ];

  let firstTokenMs: number | null = null;
  let lastPreviewSent = "";

  try {
    if (opts.signal?.aborted) {
      throw new Error("Request cancelled.");
    }
    const execOut = await new Promise<{ raw?: string; parsed?: AgyRawJsonOutput; streamText: string }>(
      (resolve, reject) => {
        const child = spawn(resolveAgyBin(), args, {
          shell: false,
          windowsHide: true,
          stdio: ["ignore", "pipe", "pipe"],
        });

        const stdoutChunks: Buffer[] = [];
        const stderrChunks: Buffer[] = [];
        let stdoutBuf = "";
        let streamText = "";
        let resultObj: AgyRawJsonOutput | null = null;
        let settled = false;

        const cleanupAbort = () => {
          if (opts.signal && onAbort) opts.signal.removeEventListener("abort", onAbort);
        };
        const onAbort = opts.signal
          ? () => {
              if (settled) return;
              settled = true;
              clearTimeout(timer);
              cleanupAbort();
              killProcessTree(child);
              reject(new Error("Request cancelled."));
            }
          : null;
        if (opts.signal && onAbort) opts.signal.addEventListener("abort", onAbort, { once: true });

        const timer = setTimeout(() => {
          if (settled) return;
          settled = true;
          cleanupAbort();
          killProcessTree(child);
          reject(new Error(`agy CLI timed out after ${Math.round(timeoutMs / 1000)}s.`));
        }, timeoutMs);

        const handleStreamLine = (line: string) => {
          const trimmed = line.trim();
          if (!trimmed || !trimmed.startsWith("{")) return;
          let evt: {
            event?: string;
            conversation_id?: string;
            step_update?: {
              conversation_id?: string;
              step_type?: string;
              state?: string;
              tool_name?: string;
              text_delta?: string;
            };
            result?: AgyRawJsonOutput;
          };
          try {
            evt = JSON.parse(trimmed);
          } catch {
            return;
          }
          if (evt.event === "init") {
            opts.onEvent?.({
              event: "status",
              phase: "Thinking…",
              conversationId: evt.conversation_id || "",
            });
          } else if (evt.event === "step_update" && evt.step_update) {
            const su = evt.step_update;
            if (su.step_type === "tool" && su.state === "ACTIVE") {
              opts.onEvent?.({
                event: "status",
                phase: formatToolPhase(su.tool_name),
                tool: su.tool_name,
                conversationId: su.conversation_id || "",
              });
            } else if (su.step_type === "agent_response" && su.text_delta) {
              if (firstTokenMs === null) firstTokenMs = Date.now() - startedAt;
              streamText += su.text_delta;
              if (opts.schema && opts.previewFields?.length) {
                const st = streamText.trimStart();
                if (st.startsWith("{") || st.startsWith("```")) {
                  const preview = extractPartialJsonPreview(streamText, opts.previewFields);
                  if (preview && preview !== lastPreviewSent) {
                    if (preview.startsWith(lastPreviewSent)) {
                      opts.onEvent?.({
                        event: "delta",
                        text: preview.slice(lastPreviewSent.length),
                        firstTokenMs,
                      });
                    } else {
                      opts.onEvent?.({ event: "replace", text: preview, firstTokenMs });
                    }
                    lastPreviewSent = preview;
                  }
                  return;
                }
              }
              opts.onEvent?.({ event: "delta", text: su.text_delta, firstTokenMs });
            } else if (su.step_type === "thinking" || su.step_type === "reasoning") {
              opts.onEvent?.({ event: "status", phase: "Analyzing…" });
            }
          } else if (evt.event === "result" && evt.result) {
            resultObj = evt.result;
          }
        };

        child.stdout.on("data", (chunk: Buffer) => {
          if (!useStream) {
            stdoutChunks.push(chunk);
            return;
          }
          stdoutBuf += chunk.toString("utf8");
          let nl: number;
          while ((nl = stdoutBuf.indexOf("\n")) >= 0) {
            const line = stdoutBuf.slice(0, nl);
            stdoutBuf = stdoutBuf.slice(nl + 1);
            handleStreamLine(line);
          }
        });
        child.stderr.on("data", (chunk: Buffer) => stderrChunks.push(chunk));

        child.on("error", (err: Error) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanupAbort();
          reject(new Error(`Failed to launch agy CLI: ${err.message}`));
        });

        child.on("close", (code: number | null) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanupAbort();
          if (useStream) {
            if (stdoutBuf.trim()) handleStreamLine(stdoutBuf);
            if (resultObj) {
              resolve({ parsed: resultObj, streamText });
              return;
            }
            const errText = Buffer.concat(stderrChunks).toString("utf8").trim();
            if (code !== 0) {
              reject(
                new Error(
                  `agy CLI exited with code ${code ?? "null"}: ${errText || streamText.slice(0, 240)}`,
                ),
              );
              return;
            }
            resolve({ parsed: { response: streamText, conversation_id: opts.conversationId }, streamText });
            return;
          }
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
          resolve({ raw: out, streamText: "" });
        });
      },
    );

    const parsed = execOut.parsed ?? parseAgyStdout(execOut.raw ?? "");
    if (parsed.error) {
      throw new Error(parsed.error);
    }
    const durationMs =
      typeof parsed.duration_seconds === "number"
        ? Math.round(parsed.duration_seconds * 1000)
        : Date.now() - startedAt;

    return { parsed, durationMs, firstTokenMs };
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
  webEnabled?: boolean;
  thinkingLevel?: "low" | "medium" | "high";
  disableThinking?: boolean;
  onEvent?: AgyStreamCallback;
  signal?: AbortSignal;
  previewFields?: string[];
}): Promise<{ data: T; conversationId: string; durationMs: number; firstTokenMs: number | null }> {
  const chosenModel = normalizeModel(opts.model);
  const geminiAvailable = hasGeminiApiKey();
  if ((isApiModel(chosenModel) || process.env.AI_PROVIDER === "gemini") && geminiAvailable) {
    return runGeminiApiStructured<T>({
      prompt: opts.prompt,
      model: isApiModel(chosenModel) ? chosenModel : API_MODEL_ID,
      schema: opts.schema,
      timeoutMs: opts.timeoutMs,
      webEnabled: opts.webEnabled,
      thinkingLevel: opts.thinkingLevel,
      disableThinking: opts.disableThinking,
      onEvent: opts.onEvent,
      signal: opts.signal,
      previewFields: opts.previewFields,
      isFallback: false,
    });
  }

  let execResult: { parsed: AgyRawJsonOutput; durationMs: number; firstTokenMs: number | null };
  try {
    execResult = await execAgy({ ...opts, model: chosenModel });
  } catch (err) {
    if (geminiAvailable && !isUserCancelError(err)) {
      return runGeminiApiStructured<T>({
        prompt: opts.prompt,
        schema: opts.schema,
        timeoutMs: opts.timeoutMs,
        webEnabled: opts.webEnabled,
        thinkingLevel: opts.thinkingLevel,
        onEvent: opts.onEvent,
        signal: opts.signal,
        previewFields: opts.previewFields,
        isFallback: true,
      });
    }
    throw err;
  }

  const { parsed, durationMs, firstTokenMs } = execResult;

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
    firstTokenMs,
  };
}

export async function runAgyChat(opts: {
  prompt: string;
  followUpPrompt?: string;
  systemInstruction?: string;
  history?: Array<{ role: "user" | "assistant"; content: string }>;
  geminiContents?: Array<Record<string, unknown>>;
  enableAppTools?: boolean;
  model?: string;
  conversationId?: string;
  webEnabled?: boolean;
  timeoutMs?: number;
  onEvent?: (evt: {
    event: "status" | "delta" | "replace" | "tool_call";
    phase?: string;
    tool?: string;
    text?: string;
    conversationId?: string;
    calls?: MentorToolCallItem[];
    transport?: "gemini_native" | "app_action_fence";
    pendingModelContent?: Record<string, unknown>;
  }) => void;
}): Promise<{
  text: string;
  images: Array<{ url: string; alt: string; filename?: string }>;
  sources: Array<{ title: string; url: string }>;
  conversationId: string;
  durationMs: number;
  firstTokenMs: number | null;
  warm: boolean;
  model: string;
  toolCalls: MentorToolCallItem[];
  transport?: "gemini_native" | "app_action_fence";
  geminiContents?: Array<Record<string, unknown>>;
  pendingModelContent?: Record<string, unknown>;
}> {
  const startedAt = Date.now();
  const requestedModel = normalizeModel(opts.model);
  const timeoutMs = opts.timeoutMs ?? 180_000;
  const webEnabled = opts.webEnabled !== false;
  const mediaDir = ensureChatMediaDir();
  const normConv =
    opts.conversationId && /^[a-zA-Z0-9-]{8,64}$/.test(opts.conversationId) ? opts.conversationId : "";

  const runApiChat = async (isFallback: boolean) => {
    const ac = new AbortController();
    activeChatAbort = ac;
    try {
      const apiContents =
        opts.geminiContents && opts.geminiContents.length > 0
          ? opts.geminiContents
          : opts.history && opts.history.length > 0
            ? [
                ...opts.history.slice(-16).map((h) => ({
                  role: h.role === "assistant" ? "model" : "user",
                  parts: [{ text: h.content }],
                })),
                { role: "user", parts: [{ text: opts.followUpPrompt || opts.prompt }] },
              ]
            : undefined;
      const apiOut = await callGeminiApiRest({
        prompt: opts.prompt,
        model: isFallback ? API_MODEL_ID : requestedModel,
        systemInstruction: opts.systemInstruction,
        contents: apiContents,
        enableAppTools: opts.enableAppTools,
        webEnabled,
        timeoutMs,
        onEvent: opts.onEvent
          ? (evt) => {
              if (
                evt.event === "status" ||
                evt.event === "delta" ||
                evt.event === "replace" ||
                evt.event === "tool_call"
              ) {
                opts.onEvent?.({
                  event: evt.event,
                  phase: evt.phase,
                  tool: evt.tool,
                  text: evt.text,
                  conversationId: evt.conversationId,
                  calls: evt.calls,
                  transport: evt.transport,
                  pendingModelContent: evt.pendingModelContent,
                });
              }
            }
          : undefined,
        signal: ac.signal,
        isFallback,
      });
      const harvested = harvestMediaAndSources(apiOut.text);
      const mergedSources = [...harvested.sources];
      for (const gs of apiOut.sources) {
        if (mergedSources.length >= 12) break;
        if (!mergedSources.some((x) => x.url === gs.url)) mergedSources.push(gs);
      }
      const cleanProse = stripAppActionBlocks(harvested.text);
      const fenceParsed = apiOut.functionCalls.length === 0 && opts.enableAppTools
        ? parseAppActionBlocks(harvested.text)
        : null;
      const toolCalls =
        apiOut.functionCalls.length > 0
          ? apiOut.functionCalls
          : (fenceParsed?.calls ?? []);
      const transport: "gemini_native" | "app_action_fence" | undefined =
        apiOut.functionCalls.length > 0
          ? "gemini_native"
          : toolCalls.length > 0
            ? "app_action_fence"
            : undefined;
      if (fenceParsed && fenceParsed.calls.length > 0 && opts.onEvent) {
        opts.onEvent({
          event: "tool_call",
          calls: fenceParsed.calls,
          transport: "app_action_fence",
        });
      }
      return {
        text: (fenceParsed ? fenceParsed.cleanText : cleanProse).trim(),
        images: harvested.images,
        sources: mergedSources,
        conversationId: normConv,
        durationMs: apiOut.durationMs,
        firstTokenMs: apiOut.firstTokenMs,
        warm: true,
        model: apiOut.model,
        toolCalls,
        transport,
        geminiContents: apiOut.usedContents,
        pendingModelContent: apiOut.rawModelContent ?? undefined,
      };
    } finally {
      if (activeChatAbort === ac) activeChatAbort = null;
    }
  };

  if (isApiModel(requestedModel)) {
    chatCancelled = false;
    return runApiChat(false);
  }

  const model = requestedModel;
  await acquireSlot();

  if (chatWorker?.busy) {
    releaseSlot();
    throw new Error("Antigravity is already answering a request. Click Stop first.");
  }

  chatCancelled = false;
  let w: ChatWorker;
  if (!chatWorker || needsWorkerRestart({ model, webEnabled, conversationId: normConv, mediaDir })) {
    opts.onEvent?.({ event: "status", phase: "Starting local engine…" });
    w = startChatWorker({ model, webEnabled, conversationId: normConv, mediaDir });
  } else {
    w = chatWorker;
  }
  const wasWarm = Boolean(w.initDone);
  w.busy = true;
  let firstTokenMs: number | null = null;
  let textBuf = "";
  let emittedCleanLen = 0;
  let finalResponse = "";
  let returnedConv = w.convId || normConv;

  try {
    if (!w.initDone) {
      opts.onEvent?.({ event: "status", phase: "Warming Antigravity engine…" });
      await Promise.race([
        w.waitInit,
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error("Timed out initializing local agy worker.")), 20_000),
        ),
      ]);
      if (w.initError) throw new Error(w.initError);
      if (chatCancelled || !isChatWorkerAlive(w)) throw new Error("Request cancelled.");
    }

    const isWarmFollowUp = w.turnCount > 0 && Boolean(w.convId);
    const chosenPrompt = isWarmFollowUp && opts.followUpPrompt ? opts.followUpPrompt : opts.prompt;
    const payload = JSON.stringify({ event: "user", message: { role: "user", content: chosenPrompt } }) + "\n";

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const done = (fn: () => void) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        w!.onLine = null;
        fn();
      };
      const timer = setTimeout(() => {
        killChatWorker();
        done(() => reject(new Error(`agy CLI timed out after ${Math.round(timeoutMs / 1000)}s.`)));
      }, timeoutMs);

      const processLine = (line: string | null, err?: Error) => {
        if (err) {
          done(() => reject(err));
          return;
        }
        if (line === null) {
          if (chatCancelled) done(() => reject(new Error("Request cancelled.")));
          else done(() => reject(new Error("Local agy worker stopped unexpectedly.")));
          return;
        }
        let obj: {
          event?: string;
          step_update?: {
            conversation_id?: string;
            step_type?: string;
            state?: string;
            tool_name?: string;
            text_delta?: string;
          };
          result?: {
            conversation_id?: string;
            status?: string;
            error?: string;
            response?: string;
          };
        };
        try {
          obj = JSON.parse(line);
        } catch {
          return;
        }
        if (obj.event === "step_update" && obj.step_update) {
          const su = obj.step_update;
          if (su.conversation_id) returnedConv = su.conversation_id;
          if (su.step_type === "tool" && su.state === "ACTIVE") {
            opts.onEvent?.({
              event: "status",
              phase: formatToolPhase(su.tool_name),
              tool: su.tool_name,
              conversationId: returnedConv,
            });
          } else if (su.step_type === "agent_response" && su.text_delta) {
            if (firstTokenMs === null) firstTokenMs = Date.now() - startedAt;
            textBuf += su.text_delta;
            if (opts.enableAppTools) {
              const safeText = stripAppActionBlocks(textBuf, true);
              if (safeText.length > emittedCleanLen) {
                opts.onEvent?.({ event: "delta", text: safeText.slice(emittedCleanLen) });
                emittedCleanLen = safeText.length;
              }
            } else {
              opts.onEvent?.({ event: "delta", text: su.text_delta });
            }
          }
        } else if (obj.event === "result" && obj.result) {
          const r = obj.result;
          if (r.conversation_id) returnedConv = r.conversation_id;
          if (String(r.status || "").toUpperCase() === "ERROR" || r.error) {
            done(() => reject(new Error(r.error || "Local Antigravity returned an error.")));
            return;
          }
          finalResponse = r.response || "";
          done(() => resolve());
        }
      };

      w!.onLine = processLine;
      while (w!.pendingLines.length && !settled) {
        processLine(w!.pendingLines.shift() ?? null);
      }
      if (!settled) {
        try {
          w!.child.stdin?.write(payload, "utf8");
        } catch (writeErr) {
          done(() => reject(writeErr instanceof Error ? writeErr : new Error(String(writeErr))));
          return;
        }
        opts.onEvent?.({ event: "status", phase: "Thinking…", conversationId: returnedConv });
      }
    });

    if (chatWorker === w) {
      w.convId = returnedConv;
      w.turnCount += 1;
    }

    const rawText = finalResponse && finalResponse.trim() ? finalResponse : textBuf;
    const harvested = harvestMediaAndSources(rawText);
    const parsedActions = opts.enableAppTools
      ? parseAppActionBlocks(harvested.text)
      : { cleanText: harvested.text, calls: [] };
    if (parsedActions.calls.length > 0 && opts.onEvent) {
      opts.onEvent({
        event: "tool_call",
        calls: parsedActions.calls,
        transport: "app_action_fence",
      });
    }
    return {
      text: parsedActions.cleanText.trim(),
      images: harvested.images,
      sources: harvested.sources,
      conversationId: returnedConv || opts.conversationId || "",
      durationMs: Date.now() - startedAt,
      firstTokenMs,
      warm: wasWarm,
      model,
      toolCalls: parsedActions.calls,
      transport: parsedActions.calls.length > 0 ? "app_action_fence" : undefined,
    };
  } catch (err) {
    if (chatWorker === w) killChatWorker();
    if (!chatCancelled && !isUserCancelError(err) && hasGeminiApiKey()) {
      return runApiChat(true);
    }
    throw err;
  } finally {
    w.busy = false;
    releaseSlot();
  }
}

export async function runAgyText(opts: {
  prompt: string;
  model?: string;
  conversationId?: string;
  timeoutMs?: number;
}): Promise<{ text: string; conversationId: string; durationMs: number }> {
  const chosenModel = normalizeModel(opts.model);
  if (isApiModel(chosenModel) && hasGeminiApiKey()) {
    const out = await callGeminiApiRest({ prompt: opts.prompt, timeoutMs: opts.timeoutMs, isFallback: false });
    return { text: out.text, conversationId: opts.conversationId ?? "", durationMs: out.durationMs };
  }
  try {
    const { parsed, durationMs } = await execAgy({ ...opts, model: chosenModel });
    const text = typeof parsed.response === "string" ? parsed.response.trim() : "";
    return {
      text,
      conversationId: parsed.conversation_id ?? opts.conversationId ?? "",
      durationMs,
    };
  } catch (err) {
    if (!isUserCancelError(err) && hasGeminiApiKey()) {
      const out = await callGeminiApiRest({ prompt: opts.prompt, timeoutMs: opts.timeoutMs, isFallback: true });
      return { text: out.text, conversationId: opts.conversationId ?? "", durationMs: out.durationMs };
    }
    throw err;
  }
}

let cachedHealth: (AgyHealthStatus & { models: AgyModelOption[] }) | null = null;
let cachedHealthAt = 0;
let cachedLiveAgyModels: AgyModelOption[] | null = null;
let cachedLiveAgyAt = 0;
let inFlightHealthCheck: Promise<{ ok: boolean; version?: string; error?: string }> | null = null;

async function fetchMergedAgyModels(agyOk: boolean): Promise<AgyModelOption[]> {
  if (!agyOk) return AGY_MODELS;
  if (cachedLiveAgyModels && Date.now() - cachedLiveAgyAt < 300_000) {
    return [...cachedLiveAgyModels, ...GEMINI_API_MODELS_CATALOG];
  }
  const lines = await new Promise<string[]>((resolve) => {
    let out = "";
    let child: ReturnType<typeof spawn>;
    try {
      child = spawn(resolveAgyBin(), ["models"], {
        shell: false,
        windowsHide: true,
        stdio: ["ignore", "pipe", "ignore"],
      });
    } catch {
      resolve([]);
      return;
    }
    const timer = setTimeout(() => {
      try { child.kill("SIGTERM"); } catch { /* ignore */ }
      resolve([]);
    }, 3500);
    child.stdout?.on("data", (c: Buffer) => { out += c.toString("utf8"); });
    child.on("error", () => { clearTimeout(timer); resolve([]); });
    child.on("close", (code: number | null) => {
      clearTimeout(timer);
      resolve(code === 0 ? out.split(/\r?\n/) : []);
    });
  });
  cachedLiveAgyModels = lines.length > 0 ? mergeLiveAgyModels(lines, AGY_MODELS_CATALOG) : AGY_MODELS_CATALOG;
  cachedLiveAgyAt = Date.now();
  return [...cachedLiveAgyModels, ...GEMINI_API_MODELS_CATALOG];
}

function probeAgyVersion(): Promise<{ ok: boolean; version?: string; error?: string }> {
  if (inFlightHealthCheck) return inFlightHealthCheck;
  inFlightHealthCheck = new Promise<{ ok: boolean; version?: string; error?: string }>(
    (resolve) => {
      const child = spawn(resolveAgyBin(), ["--version"], {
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
    hasMistralKey?: boolean;
    hasQwenKey?: boolean;
    hasFishKey?: boolean;
    hasElevenlabsKey?: boolean;
    hasOpenaiKey?: boolean;
    hasCustomTtsUrl?: boolean;
  },
): Promise<AgyHealthStatus & { models: AgyModelOption[] }> {
  const now = Date.now();
  const activeModel = normalizeModel(options?.model);
  const geminiAvailable = hasGeminiApiKey();
  const forceGemini = process.env.AI_PROVIDER === "gemini" && geminiAvailable;

  if (forceGemini) {
    return {
      available: true,
      provider: "Gemini API Backup (Helium Medium)",
      model: API_MODEL_ID,
      selectedModel: API_MODEL_ID,
      latencyMs: 0,
      ttsAvailable: true,
      edgeTtsAvailable: true,
      geminiTtsAvailable: true,
      mistralTtsAvailable: Boolean(options?.hasMistralKey),
      qwenTtsAvailable: Boolean(options?.hasQwenKey),
      fishTtsAvailable: Boolean(options?.hasFishKey),
      elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
      openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
      customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
      checkedAt: new Date().toISOString(),
      models: AGY_MODELS,
    };
  }

  if (!forceRefresh && cachedHealth && now - cachedHealthAt < HEALTH_CACHE_TTL_MS) {
    if (!cachedHealth.available && geminiAvailable) {
      return {
        ...cachedHealth,
        available: true,
        provider: "Gemini API Backup (Helium Medium)",
        model: API_MODEL_ID,
        selectedModel: activeModel,
        geminiTtsAvailable: true,
        mistralTtsAvailable: Boolean(options?.hasMistralKey),
        qwenTtsAvailable: Boolean(options?.hasQwenKey),
        fishTtsAvailable: Boolean(options?.hasFishKey),
        elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
        openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
        customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
        error: undefined,
        models: AGY_MODELS,
      };
    }
    return {
      ...cachedHealth,
      model: activeModel,
      selectedModel: activeModel,
      models: AGY_MODELS,
      geminiTtsAvailable: Boolean(options?.hasGeminiKey),
      mistralTtsAvailable: Boolean(options?.hasMistralKey),
      qwenTtsAvailable: Boolean(options?.hasQwenKey),
      fishTtsAvailable: Boolean(options?.hasFishKey),
      elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
      openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
      customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
    };
  }

  const startedAt = Date.now();
  const checkedAt = new Date().toISOString();

  const versionResult = await probeAgyVersion();
  const mergedModels = await fetchMergedAgyModels(versionResult.ok);

  if (!versionResult.ok && geminiAvailable) {
    const status: AgyHealthStatus & { models: AgyModelOption[] } = {
      available: true,
      provider: "Gemini API Backup",
      model: API_MODEL_ID,
      selectedModel: activeModel,
      latencyMs: Date.now() - startedAt,
      ttsAvailable: true,
      edgeTtsAvailable: true,
      geminiTtsAvailable: true,
      mistralTtsAvailable: Boolean(options?.hasMistralKey),
      qwenTtsAvailable: Boolean(options?.hasQwenKey),
      fishTtsAvailable: Boolean(options?.hasFishKey),
      elevenlabsTtsAvailable: Boolean(options?.hasElevenlabsKey),
      openaiTtsAvailable: Boolean(options?.hasOpenaiKey),
      customTtsAvailable: Boolean(options?.hasCustomTtsUrl),
      checkedAt,
      models: mergedModels,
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
    models: mergedModels,
  };

  cachedHealth = status;
  cachedHealthAt = now;
  return status;
}
