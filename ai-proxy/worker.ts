export interface Env {
  GEMINI_API_KEY?: string;
  ALLOWED_ORIGINS?: string;
}

const DEFAULT_ALLOWED_ORIGINS =
  "https://turantoprakbilge.github.io,http://localhost:5173,http://127.0.0.1:3847";

const ALLOWED_MODELS = new Set<string>([
  "gemini-4-helium",
]);

const DEFAULT_MODEL = "gemini-4-helium";
const API_THINKING_LEVEL = "medium";
const MAX_BODY_BYTES = 64 * 1024;
const MAX_PROMPT_LENGTH = 24_000;
const RATE_LIMIT_MAX = 30;
const RATE_LIMIT_WINDOW_MS = 60_000;

interface RateEntry {
  count: number;
  resetAt: number;
}

const rateBuckets = new Map<string, RateEntry>();

function parseAllowedOrigins(raw?: string): Set<string> {
  const source = raw?.trim() || DEFAULT_ALLOWED_ORIGINS;
  return new Set(
    source
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  );
}

function buildCorsHeaders(origin: string | null, allowed: Set<string>): Headers {
  const headers = new Headers();
  headers.set("Vary", "Origin");
  if (origin && allowed.has(origin)) {
    headers.set("Access-Control-Allow-Origin", origin);
  }
  headers.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  headers.set("Access-Control-Allow-Headers", "Content-Type");
  headers.set("Access-Control-Max-Age", "86400");
  return headers;
}

function jsonResponse(
  payload: unknown,
  status: number,
  origin: string | null,
  allowed: Set<string>,
  extraHeaders?: Record<string, string>,
): Response {
  const headers = buildCorsHeaders(origin, allowed);
  headers.set("Content-Type", "application/json; charset=utf-8");
  if (extraHeaders) {
    for (const [key, value] of Object.entries(extraHeaders)) {
      headers.set(key, value);
    }
  }
  return new Response(JSON.stringify(payload), { status, headers });
}

function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  if (rateBuckets.size > 1000) {
    for (const [key, entry] of rateBuckets) {
      if (entry.resetAt <= now) rateBuckets.delete(key);
    }
  }

  const existing = rateBuckets.get(ip);
  if (!existing || existing.resetAt <= now) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return { allowed: true, retryAfterSec: 0 };
  }

  if (existing.count >= RATE_LIMIT_MAX) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSec };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSec: 0 };
}

function parseJsonFromCandidateText(raw: string): unknown {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new Error("Gemini returned empty response text.");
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
    throw new Error("Gemini returned invalid JSON.");
  }
}

interface GeminiGenerateContentResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
    code?: number;
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const allowedOrigins = parseAllowedOrigins(env.ALLOWED_ORIGINS);

    if (request.method === "OPTIONS") {
      if (origin && !allowedOrigins.has(origin)) {
        return jsonResponse({ error: "Origin not allowed." }, 403, origin, allowedOrigins);
      }
      return new Response(null, {
        status: 204,
        headers: buildCorsHeaders(origin, allowedOrigins),
      });
    }

    if (request.method === "GET" && url.pathname === "/api/health") {
      if (origin && !allowedOrigins.has(origin)) {
        return jsonResponse({ error: "Origin not allowed." }, 403, origin, allowedOrigins);
      }
      return jsonResponse(
        {
          ok: true,
          provider: "Cloudflare Worker + Gemini API",
          hasKey: Boolean(env.GEMINI_API_KEY?.trim()),
        },
        200,
        origin,
        allowedOrigins,
      );
    }

    if (request.method === "POST" && (url.pathname === "/api/gemini/structured" || url.pathname === "/api/gemini/structured-stream")) {
      const wantsStream = url.pathname === "/api/gemini/structured-stream";
      if (origin && !allowedOrigins.has(origin)) {
        return jsonResponse({ error: "Origin not allowed." }, 403, origin, allowedOrigins);
      }

      const clientIp =
        request.headers.get("CF-Connecting-IP")?.trim() ||
        request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
        "unknown";
      const rate = checkRateLimit(clientIp);
      if (!rate.allowed) {
        return jsonResponse(
          { error: "Rate limit exceeded. Maximum 30 requests per minute." },
          429,
          origin,
          allowedOrigins,
          { "Retry-After": String(rate.retryAfterSec) },
        );
      }

      const apiKey = env.GEMINI_API_KEY?.trim();
      if (!apiKey) {
        return jsonResponse(
          { error: "Server GEMINI_API_KEY is not configured." },
          500,
          origin,
          allowedOrigins,
        );
      }

      const contentLengthHeader = request.headers.get("Content-Length");
      if (contentLengthHeader) {
        const declaredLength = Number.parseInt(contentLengthHeader, 10);
        if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
          return jsonResponse(
            { error: "Request body exceeds 64 KB limit." },
            413,
            origin,
            allowedOrigins,
          );
        }
      }

      const rawBody = await request.text();
      if (new TextEncoder().encode(rawBody).byteLength > MAX_BODY_BYTES) {
        return jsonResponse(
          { error: "Request body exceeds 64 KB limit." },
          413,
          origin,
          allowedOrigins,
        );
      }

      let parsedBody: unknown;
      try {
        parsedBody = JSON.parse(rawBody);
      } catch {
        return jsonResponse({ error: "Invalid JSON body." }, 400, origin, allowedOrigins);
      }

      if (typeof parsedBody !== "object" || parsedBody === null || Array.isArray(parsedBody)) {
        return jsonResponse({ error: "Request body must be a JSON object." }, 400, origin, allowedOrigins);
      }

      const { prompt, schema, model: requestedModel } = parsedBody as {
        prompt?: unknown;
        schema?: unknown;
        model?: unknown;
      };

      if (
        typeof prompt !== "string" ||
        prompt.trim().length === 0 ||
        prompt.length > MAX_PROMPT_LENGTH
      ) {
        return jsonResponse(
          { error: `Field 'prompt' must be a string between 1 and ${MAX_PROMPT_LENGTH} characters.` },
          400,
          origin,
          allowedOrigins,
        );
      }

      if (typeof schema !== "object" || schema === null || Array.isArray(schema)) {
        return jsonResponse(
          { error: "Field 'schema' must be a plain JSON object." },
          400,
          origin,
          allowedOrigins,
        );
      }

      const model = DEFAULT_MODEL;

      const startedAt = Date.now();
      if (wantsStream) {
        const upstreamUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
          model,
        )}:streamGenerateContent?alt=sse`;
        let upstreamRes: Response;
        try {
          upstreamRes = await fetch(upstreamUrl, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "x-goog-api-key": apiKey,
            },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              tools: [{ google_search: {} }, { url_context: {} }, { code_execution: {} }],
              generationConfig: {
                thinkingConfig: { thinkingLevel: API_THINKING_LEVEL },
                responseMimeType: "application/json",
                responseJsonSchema: schema,
              },
            }),
          });
        } catch {
          return jsonResponse(
            { error: "Failed to reach Gemini API upstream." },
            502,
            origin,
            allowedOrigins,
          );
        }
        if (!upstreamRes.ok || !upstreamRes.body) {
          const upstreamData = (await upstreamRes.json().catch(() => ({}))) as GeminiGenerateContentResponse;
          const message = upstreamData.error?.message || `Gemini API returned HTTP ${upstreamRes.status}.`;
          return jsonResponse(
            { error: message },
            upstreamRes.status >= 400 && upstreamRes.status < 600 ? upstreamRes.status : 502,
            origin,
            allowedOrigins,
          );
        }
        const headers = buildCorsHeaders(origin, allowedOrigins);
        headers.set("Content-Type", "text/event-stream; charset=utf-8");
        headers.set("Cache-Control", "no-cache, no-store, must-revalidate");
        return new Response(upstreamRes.body, { status: 200, headers });
      }
      const upstreamUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model,
      )}:generateContent`;

      let upstreamRes: Response;
      try {
        upstreamRes = await fetch(upstreamUrl, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            tools: [{ google_search: {} }, { url_context: {} }, { code_execution: {} }],
            generationConfig: {
              thinkingConfig: { thinkingLevel: API_THINKING_LEVEL },
              responseMimeType: "application/json",
              responseJsonSchema: schema,
            },
          }),
        });
      } catch {
        return jsonResponse(
          { error: "Failed to reach Gemini API upstream." },
          502,
          origin,
          allowedOrigins,
        );
      }

      const upstreamData = (await upstreamRes.json().catch(() => ({}))) as GeminiGenerateContentResponse;
      if (!upstreamRes.ok) {
        const message = upstreamData.error?.message || `Gemini API returned HTTP ${upstreamRes.status}.`;
        return jsonResponse(
          { error: message },
          upstreamRes.status >= 400 && upstreamRes.status < 600 ? upstreamRes.status : 502,
          origin,
          allowedOrigins,
        );
      }

      const cand = upstreamData.candidates?.[0];
      const parts = cand?.content?.parts ?? [];
      const text = parts
        .filter((part) => (part as { thought?: boolean }).thought !== true)
        .map((part) => (typeof part.text === "string" ? part.text : ""))
        .join("")
        .trim();
      const gmChunks = (cand as { groundingMetadata?: { groundingChunks?: Array<{ web?: { uri?: string; title?: string } }> } } | undefined)?.groundingMetadata?.groundingChunks ?? [];
      const sources = gmChunks
        .map((ch) => ch?.web)
        .filter((w): w is { uri: string; title?: string } => Boolean(w?.uri && /^https?:\/\//i.test(w.uri)))
        .slice(0, 10)
        .map((w) => ({ title: w.title || w.uri, url: w.uri }));

      try {
        const data = parseJsonFromCandidateText(text);
        return jsonResponse(
          {
            data,
            sources,
            model,
            durationMs: Date.now() - startedAt,
          },
          200,
          origin,
          allowedOrigins,
        );
      } catch (err) {
        return jsonResponse(
          { error: err instanceof Error ? err.message : "Failed to parse Gemini JSON output." },
          502,
          origin,
          allowedOrigins,
        );
      }
    }

    return jsonResponse({ error: `Route not found: ${request.method} ${url.pathname}` }, 404, origin, allowedOrigins);
  },
};
