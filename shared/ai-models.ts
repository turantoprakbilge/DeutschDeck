// Shared verified AI model catalog (PC Antigravity CLI v1.6.7 + Gemini REST API /v1beta/models)
export type ApiEffortLevel = "minimal" | "low" | "medium" | "high" | "xhigh";

export interface ModelCatalogEntry {
  id: string;
  endpointModel: string;
  label: string;
  family: string;
  familyLabel: string;
  effort: ApiEffortLevel | null;
  supportedEfforts: ApiEffortLevel[];
  provider: "agy" | "gemini-api" | "ollama";
  usesThinkingBudget?: boolean;
}

export const DEFAULT_AGY_MODEL_ID = "gemini-helium-low";
export const DEFAULT_API_ENDPOINT_MODEL = "gemini-4-helium";
export const DEFAULT_API_EFFORT: ApiEffortLevel = "medium";
export const DEFAULT_API_MODEL_ID = `gemini-api:${DEFAULT_API_ENDPOINT_MODEL}@${DEFAULT_API_EFFORT}`;
export const LEGACY_API_MODEL_ID = "gemini-api:gemini-4-helium-medium";

export const API_EFFORT_LEVELS: readonly ApiEffortLevel[] = [
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
];

export const THINKING_BUDGET_MAP: Record<ApiEffortLevel, number> = {
  minimal: 128,
  low: 1024,
  medium: 4096,
  high: 16384,
  xhigh: 24576,
};

export const AGY_MODELS_CATALOG: ModelCatalogEntry[] = [
  // Gemini Helium (default)
  { id: "gemini-helium-low", endpointModel: "gemini-helium-low", label: "Gemini Helium (Low) · Default", family: "gemini-helium", familyLabel: "Gemini Helium", effort: "low", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-helium-medium", endpointModel: "gemini-helium-medium", label: "Gemini Helium (Medium)", family: "gemini-helium", familyLabel: "Gemini Helium", effort: "medium", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-helium-high", endpointModel: "gemini-helium-high", label: "Gemini Helium (High)", family: "gemini-helium", familyLabel: "Gemini Helium", effort: "high", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-helium-xhigh", endpointModel: "gemini-helium-xhigh", label: "Gemini Helium (XHigh)", family: "gemini-helium", familyLabel: "Gemini Helium", effort: "xhigh", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  // Gemini Neon
  { id: "gemini-4-neon-low", endpointModel: "gemini-4-neon-low", label: "Gemini Neon (Low)", family: "gemini-4-neon", familyLabel: "Gemini Neon", effort: "low", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-4-neon-medium", endpointModel: "gemini-4-neon-medium", label: "Gemini Neon (Medium)", family: "gemini-4-neon", familyLabel: "Gemini Neon", effort: "medium", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-4-neon-high", endpointModel: "gemini-4-neon-high", label: "Gemini Neon (High)", family: "gemini-4-neon", familyLabel: "Gemini Neon", effort: "high", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-4-neon-xhigh", endpointModel: "gemini-4-neon-xhigh", label: "Gemini Neon (XHigh)", family: "gemini-4-neon", familyLabel: "Gemini Neon", effort: "xhigh", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  // Gemini Carbon
  { id: "gemini-4-carbon-low", endpointModel: "gemini-4-carbon-low", label: "Gemini Carbon (Low)", family: "gemini-4-carbon", familyLabel: "Gemini Carbon", effort: "low", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
  { id: "gemini-4-carbon-medium", endpointModel: "gemini-4-carbon-medium", label: "Gemini Carbon (Medium)", family: "gemini-4-carbon", familyLabel: "Gemini Carbon", effort: "medium", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
  { id: "gemini-4-carbon-high", endpointModel: "gemini-4-carbon-high", label: "Gemini Carbon (High)", family: "gemini-4-carbon", familyLabel: "Gemini Carbon", effort: "high", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
  // Gemini Hydrogen
  { id: "gemini-4-hydrogen-low", endpointModel: "gemini-4-hydrogen-low", label: "Gemini Hydrogen (Low)", family: "gemini-4-hydrogen", familyLabel: "Gemini Hydrogen", effort: "low", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-4-hydrogen-medium", endpointModel: "gemini-4-hydrogen-medium", label: "Gemini Hydrogen (Medium)", family: "gemini-4-hydrogen", familyLabel: "Gemini Hydrogen", effort: "medium", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-4-hydrogen-high", endpointModel: "gemini-4-hydrogen-high", label: "Gemini Hydrogen (High)", family: "gemini-4-hydrogen", familyLabel: "Gemini Hydrogen", effort: "high", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  { id: "gemini-4-hydrogen-xhigh", endpointModel: "gemini-4-hydrogen-xhigh", label: "Gemini Hydrogen (XHigh)", family: "gemini-4-hydrogen", familyLabel: "Gemini Hydrogen", effort: "xhigh", supportedEfforts: ["low", "medium", "high", "xhigh"], provider: "agy" },
  // Orchestrator
  { id: "gemini-pro-orchestrator-neon", endpointModel: "gemini-pro-orchestrator-neon", label: "Orchestrator Neon", family: "orchestrator-neon", familyLabel: "Orchestrator Neon", effort: null, supportedEfforts: [], provider: "agy" },
  { id: "gemini-pro-orchestrator", endpointModel: "gemini-pro-orchestrator", label: "Orchestrator Carbon", family: "orchestrator-carbon", familyLabel: "Orchestrator Carbon", effort: null, supportedEfforts: [], provider: "agy" },
  // Claude Opus 5.5
  { id: "claude-opus-5-5-low", endpointModel: "claude-opus-5-5-low", label: "Claude Opus 5.5 (Low)", family: "claude-opus-5-5", familyLabel: "Claude Opus 5.5", effort: "low", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
  { id: "claude-opus-5-5-medium", endpointModel: "claude-opus-5-5-medium", label: "Claude Opus 5.5 (Medium)", family: "claude-opus-5-5", familyLabel: "Claude Opus 5.5", effort: "medium", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
  { id: "claude-opus-5-5-high", endpointModel: "claude-opus-5-5-high", label: "Claude Opus 5.5 (High)", family: "claude-opus-5-5", familyLabel: "Claude Opus 5.5", effort: "high", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
  // Claude Sonnet 5.5
  { id: "claude-sonnet-5-5-low", endpointModel: "claude-sonnet-5-5-low", label: "Claude Sonnet 5.5 (Low)", family: "claude-sonnet-5-5", familyLabel: "Claude Sonnet 5.5", effort: "low", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
  { id: "claude-sonnet-5-5-medium", endpointModel: "claude-sonnet-5-5-medium", label: "Claude Sonnet 5.5 (Medium)", family: "claude-sonnet-5-5", familyLabel: "Claude Sonnet 5.5", effort: "medium", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
  { id: "claude-sonnet-5-5-high", endpointModel: "claude-sonnet-5-5-high", label: "Claude Sonnet 5.5 (High)", family: "claude-sonnet-5-5", familyLabel: "Claude Sonnet 5.5", effort: "high", supportedEfforts: ["low", "medium", "high"], provider: "agy" },
];

const RAW_GEMINI_API_MODELS: Array<[string, string]> = [
  ["gemini-4-helium", "Gemini 4 Helium (Default API)"],
  ["gemini-helium", "Gemini Helium"],
  ["gemini-4-neon", "Gemini 4 Neon"],
  ["gemini-4-carbon", "Gemini 4 Carbon"],
  ["gemini-4-hydrogen", "Gemini 4 Hydrogen"],
  ["gemini-4-argon", "Gemini 4 Argon"],
  ["gemini-3.8-flash", "Gemini 3.8 Flash"],
  ["gemini-3.7-flash", "Gemini 3.7 Flash"],
  ["gemini-3.6-flash", "Gemini 3.6 Flash"],
  ["gemini-3.5-flash", "Gemini 3.5 Flash"],
  ["gemini-3.5-flash-lite", "Gemini 3.5 Flash Lite"],
  ["gemini-3.1-pro-preview", "Gemini 3.1 Pro (Preview)"],
  ["gemini-3.1-pro-preview-customtools", "Gemini 3.1 Pro Custom Tools (Preview)"],
  ["gemini-3.1-flash-lite", "Gemini 3.1 Flash Lite"],
  ["gemini-3.1-flash-lite-preview", "Gemini 3.1 Flash Lite (Preview)"],
  ["gemini-3-flash-preview", "Gemini 3 Flash (Preview)"],
  ["gemini-omni-1.2-flash", "Gemini Omni 1.2 Flash"],
  ["gemini-omni-1.1-flash", "Gemini Omni 1.1 Flash"],
  ["gemini-omni-flash-preview", "Gemini Omni Flash (Preview)"],
  ["gemini-pro-latest", "Gemini Pro (Latest)"],
  ["gemini-flash-latest", "Gemini Flash (Latest)"],
  ["gemini-flash-lite-latest", "Gemini Flash Lite (Latest)"],
  ["gemini-2.5-pro", "Gemini 2.5 Pro"],
  ["gemini-2.5-flash", "Gemini 2.5 Flash"],
  ["gemini-2.5-flash-lite", "Gemini 2.5 Flash Lite"],
  ["gemma-4-31b-it", "Gemma 4 31B IT"],
  ["gemma-4-26b-a4b-it", "Gemma 4 26B A4B IT"],
];

export const GEMINI_API_MODELS_CATALOG: ModelCatalogEntry[] = RAW_GEMINI_API_MODELS.map(([endpointModel, label]) => ({
  id: `gemini-api:${endpointModel}`,
  endpointModel,
  label: `${label} · API`,
  family: `gemini-api:${endpointModel}`,
  familyLabel: label,
  effort: DEFAULT_API_EFFORT,
  supportedEfforts: [...API_EFFORT_LEVELS],
  provider: "gemini-api",
  usesThinkingBudget: endpointModel.startsWith("gemini-2.5-"),
}));

export const ALL_MODELS_CATALOG: ModelCatalogEntry[] = [
  ...AGY_MODELS_CATALOG,
  ...GEMINI_API_MODELS_CATALOG,
];

export const AGY_MODEL_SET = new Set(AGY_MODELS_CATALOG.map((m) => m.id));
export const GEMINI_API_MODEL_SET = new Set(GEMINI_API_MODELS_CATALOG.map((m) => m.endpointModel));
const TIER_SUFFIX_RX = /-(minimal|low|medium|high|xhigh)$/i;

export function normalizeEffort(effort?: string | null, fallback: ApiEffortLevel = DEFAULT_API_EFFORT): ApiEffortLevel {
  const e = String(effort || "").trim().toLowerCase();
  if ((API_EFFORT_LEVELS as readonly string[]).includes(e)) return e as ApiEffortLevel;
  return fallback;
}

export function isGeminiApiModelId(id?: string | null): boolean {
  return String(id || "").trim().toLowerCase().startsWith("gemini-api:");
}

export function parseGeminiApiModelSpec(rawId?: string | null, explicitEffort?: string | null): {
  provider: "gemini-api";
  endpointModel: string;
  effort: ApiEffortLevel;
  id: string;
  usesThinkingBudget: boolean;
} {
  let body = String(rawId || "").trim().toLowerCase();
  if (body.startsWith("gemini-api:")) body = body.slice("gemini-api:".length);
  let effort = "";
  const atIdx = body.indexOf("@");
  if (atIdx >= 0) {
    effort = body.slice(atIdx + 1).trim();
    body = body.slice(0, atIdx).trim();
  }
  if (!GEMINI_API_MODEL_SET.has(body)) {
    const legacy = TIER_SUFFIX_RX.exec(body);
    if (legacy) {
      const base = body.slice(0, -legacy[0].length);
      if (GEMINI_API_MODEL_SET.has(base)) {
        body = base;
        if (!effort) effort = legacy[1];
      }
    }
  }
  if (!body || !/^(gemini|gemma)-[\w.-]+$/i.test(body)) {
    body = DEFAULT_API_ENDPOINT_MODEL;
  }
  const finalEffort = normalizeEffort(explicitEffort || effort || DEFAULT_API_EFFORT, DEFAULT_API_EFFORT);
  return {
    provider: "gemini-api",
    endpointModel: body,
    effort: finalEffort,
    id: `gemini-api:${body}@${finalEffort}`,
    usesThinkingBudget: body.startsWith("gemini-2.5-"),
  };
}

export interface ParsedModelSpec {
  provider: "agy" | "gemini-api";
  id: string;
  endpointModel: string;
  effort: ApiEffortLevel | null;
  family?: string;
  supportedEfforts: ApiEffortLevel[];
  hasEffortSuffix: boolean;
  usesThinkingBudget?: boolean;
}

export function parseModelSpec(
  rawId?: string | null,
  options?: { effort?: string | null; fallback?: string },
): ParsedModelSpec {
  const fallback = options?.fallback || DEFAULT_AGY_MODEL_ID;
  const raw = String(rawId || "").trim().toLowerCase();
  if (!raw) return parseModelSpec(fallback, { effort: options?.effort, fallback: DEFAULT_AGY_MODEL_ID });
  if (raw.startsWith("gemini-api:")) {
    const g = parseGeminiApiModelSpec(raw, options?.effort);
    return {
      provider: "gemini-api",
      id: g.id,
      endpointModel: g.endpointModel,
      effort: g.effort,
      family: `gemini-api:${g.endpointModel}`,
      supportedEfforts: [...API_EFFORT_LEVELS],
      hasEffortSuffix: false,
      usesThinkingBudget: g.usesThinkingBudget,
    };
  }
  const stripped = raw.startsWith("agy/") ? raw.slice("agy/".length) : raw;
  const known = AGY_MODELS_CATALOG.find((m) => m.id === stripped);
  if (known) {
    return {
      provider: "agy",
      id: known.id,
      endpointModel: known.endpointModel,
      effort: known.effort,
      family: known.family,
      supportedEfforts: [...known.supportedEfforts],
      hasEffortSuffix: Boolean(known.effort && TIER_SUFFIX_RX.test(known.endpointModel)),
    };
  }
  if (
    raw.startsWith("agy/") ||
    stripped.startsWith("claude-") ||
    stripped.startsWith("gemini-pro-orchestrator") ||
    (TIER_SUFFIX_RX.test(stripped) && stripped.startsWith("gemini-"))
  ) {
    const m = TIER_SUFFIX_RX.exec(stripped);
    return {
      provider: "agy",
      id: stripped,
      endpointModel: stripped,
      effort: m ? (m[1].toLowerCase() as ApiEffortLevel) : null,
      family: m ? stripped.slice(0, -m[0].length) : stripped,
      supportedEfforts: m ? ["low", "medium", "high", "xhigh"] : [],
      hasEffortSuffix: Boolean(m),
    };
  }
  if (GEMINI_API_MODEL_SET.has(raw) && isGeminiApiModelId(fallback)) {
    const g = parseGeminiApiModelSpec(`gemini-api:${raw}`, options?.effort);
    return {
      provider: "gemini-api",
      id: g.id,
      endpointModel: g.endpointModel,
      effort: g.effort,
      family: `gemini-api:${g.endpointModel}`,
      supportedEfforts: [...API_EFFORT_LEVELS],
      hasEffortSuffix: false,
      usesThinkingBudget: g.usesThinkingBudget,
    };
  }
  return parseModelSpec(fallback, { effort: options?.effort, fallback: DEFAULT_AGY_MODEL_ID });
}

export function resolveGeminiThinkingConfig(
  endpointModel: string,
  effort: string | null | undefined = DEFAULT_API_EFFORT,
): { thinkingBudget: number } | { thinkingLevel: ApiEffortLevel } {
  const safe = normalizeEffort(effort, DEFAULT_API_EFFORT);
  if (String(endpointModel || "").toLowerCase().startsWith("gemini-2.5-")) {
    return { thinkingBudget: THINKING_BUDGET_MAP[safe] ?? THINKING_BUDGET_MAP.medium };
  }
  return { thinkingLevel: safe };
}

export function getSupportedEffortsForModel(
  modelId: string,
  models: Array<{ id: string; supportedEfforts?: ApiEffortLevel[] }> = ALL_MODELS_CATALOG,
): ApiEffortLevel[] {
  const spec = parseModelSpec(modelId);
  if (spec.provider === "gemini-api") return [...API_EFFORT_LEVELS];
  const entry = models.find((m) => m.id === spec.id);
  if (entry?.supportedEfforts) return [...entry.supportedEfforts];
  return [...spec.supportedEfforts];
}

export function applyEffortToModelId(
  currentModelId: string,
  nextEffort: ApiEffortLevel,
  models: Array<{ id: string }> = ALL_MODELS_CATALOG,
): string {
  const spec = parseModelSpec(currentModelId);
  if (spec.provider === "gemini-api") {
    return `gemini-api:${spec.endpointModel}@${normalizeEffort(nextEffort, DEFAULT_API_EFFORT)}`;
  }
  if (spec.family) {
    const candidate = `${spec.family}-${nextEffort}`.toLowerCase();
    if (models.some((m) => m.id.toLowerCase() === candidate)) return candidate;
    const alt = AGY_MODELS_CATALOG.find((m) => m.family === spec.family && m.effort === nextEffort);
    if (alt) return alt.id;
  }
  return currentModelId;
}

export function mergeLiveAgyModels(
  liveLines: string[],
  baseAgyModels: ModelCatalogEntry[] = AGY_MODELS_CATALOG,
): ModelCatalogEntry[] {
  const byId = new Map(baseAgyModels.map((m) => [m.id, m]));
  for (const raw of liveLines) {
    const line = String(raw || "").trim();
    if (!line || /^model\b|^id\b|^---/i.test(line)) continue;
    const tok = line.split(/\s+/)[0].replace(/^[*•-]\s*/, "").trim();
    if (!tok || !/^[a-z0-9][a-z0-9._-]{2,80}$/i.test(tok)) continue;
    const id = tok.toLowerCase();
    if (byId.has(id)) continue;
    const m = TIER_SUFFIX_RX.exec(id);
    const family = m ? id.slice(0, -m[0].length) : id;
    byId.set(id, {
      id,
      endpointModel: id,
      label: line.length > tok.length ? line.slice(0, 80) : id,
      family,
      familyLabel: family,
      effort: m ? (m[1].toLowerCase() as ApiEffortLevel) : null,
      supportedEfforts: m ? ["low", "medium", "high", "xhigh"] : [],
      provider: "agy",
    });
  }
  return Array.from(byId.values());
}
