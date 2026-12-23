import { spawn } from "node:child_process";
import { GoogleGenAI } from "@google/genai";
import type { AgyHealthStatus } from "../../shared/types.ts";

export interface AgyModelOption {
  id: string;
  label: string;
}

export const AGY_MODELS: AgyModelOption[] = [
  { id: "gemini-helium-low", label: "Gemini Helium Low (Local Default)" },
  { id: "gemini-helium-medium", label: "Gemini Helium Medium (Balanced)" },
  { id: "gemini-helium-high", label: "Gemini Helium High (Deep Grading)" },
  { id: "gemini-4-hydrogen-low", label: "Gemini 4 Hydrogen Low (Fast)" },
  { id: "gemini-4-hydrogen-medium", label: "Gemini 4 Hydrogen Medium" },
  { id: "gemini-4-neon-medium", label: "Gemini 4 Neon Medium" },
  { id: "gemini-4-carbon-medium", label: "Gemini 4 Carbon Medium" },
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
