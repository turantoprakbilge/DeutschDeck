/**
 * Pure browser/Capacitor live 8-app Gemini API Quota & AI Studio credits tracker.
 * Zero Node built-ins; syncs with deck-ai-vault using getSharedVaultBundle()?.vaultToken.
 */
import { DECK_VAULT_URL, getSharedVaultBundle } from "./deckAiVault.ts";

export const QUOTA_STORAGE_KEY = "deck_quota_ledger_v1";
export const QUOTA_PENDING_KEY = "deck_quota_pending_v1";
export const QUOTA_CLOUD_CACHE_KEY = "deck_quota_cloud_cache_v1";
export const QUOTA_CHANGED_EVENT = "deck-quota-changed";

export const CANONICAL_APPS = Object.freeze([
  "careerdeck",
  "schnappdeck",
  "voyagedeck",
  "deutschdeck",
  "findeck",
  "vitaldeck",
  "signaldeck",
  "navdeck",
] as const);

export type DeckAppSlug = (typeof CANONICAL_APPS)[number];

export const DEFAULT_CREDIT_PLAN = "ai_ultra_5x";
export const DEFAULT_CREDIT_BUDGET_USD = 40;

export const CREDIT_PLAN_PRESETS = Object.freeze({
  ai_ultra_5x: Object.freeze({
    id: "ai_ultra_5x",
    label: "Google AI Ultra (5x) · $40/ay",
    labelEn: "Google AI Ultra (5x) · $40/mo",
    monthlyUsd: 40,
  }),
  ai_pro: Object.freeze({
    id: "ai_pro",
    label: "Google AI Pro · $10/ay",
    labelEn: "Google AI Pro · $10/mo",
    monthlyUsd: 10,
  }),
  ai_ultra_20x: Object.freeze({
    id: "ai_ultra_20x",
    label: "Google AI Ultra (20x) · $100/ay",
    labelEn: "Google AI Ultra (20x) · $100/mo",
    monthlyUsd: 100,
  }),
  custom: Object.freeze({
    id: "custom",
    label: "Özel Aylık Limit",
    labelEn: "Custom Monthly Credit",
    monthlyUsd: 40,
  }),
});

export const QUOTA_CONSOLE_URLS = Object.freeze({
  aiStudio: "https://aistudio.google.com/usage",
  aiStudioUsage: "https://aistudio.google.com/usage",
  aiStudioBilling: "https://aistudio.google.com/billing",
  aiStudioSpend: "https://aistudio.google.com/spend",
});

export const TIER_PRESETS = Object.freeze({
  free: Object.freeze({ rpm: 15, tpm: 250_000, rpd: 1_500, groundingRpd: 500 }),
  tier1: Object.freeze({ rpm: 150, tpm: 1_000_000, rpd: 10_000, groundingRpd: 1_500 }),
});

export const PRICING_TABLE: Readonly<Record<string, { inputPer1M: number; outputPer1M: number }>> =
  Object.freeze({
    "gemini-4-carbon": Object.freeze({ inputPer1M: 4.0, outputPer1M: 20.0 }),
    "gemini-4-argon": Object.freeze({ inputPer1M: 4.0, outputPer1M: 20.0 }),
    "gemini-4-neon": Object.freeze({ inputPer1M: 3.0, outputPer1M: 15.0 }),
    "gemini-4-hydrogen": Object.freeze({ inputPer1M: 1.5, outputPer1M: 7.5 }),
    "gemini-4-helium": Object.freeze({ inputPer1M: 1.5, outputPer1M: 7.5 }),
    "gemini-3.8-flash-tts": Object.freeze({ inputPer1M: 0.75, outputPer1M: 18.0 }),
    "gemini-3.8-flash": Object.freeze({ inputPer1M: 0.75, outputPer1M: 3.75 }),
    "gemini-3.6-flash": Object.freeze({ inputPer1M: 0.5, outputPer1M: 2.5 }),
    "gemini-3.5-flash-lite": Object.freeze({ inputPer1M: 0.15, outputPer1M: 0.6 }),
    "gemini-2.5-pro": Object.freeze({ inputPer1M: 1.25, outputPer1M: 10.0 }),
    "gemini-2.5-flash": Object.freeze({ inputPer1M: 0.3, outputPer1M: 2.5 }),
    "gemini-2.5-flash-lite": Object.freeze({ inputPer1M: 0.1, outputPer1M: 0.4 }),
    "gemini-2.0-flash": Object.freeze({ inputPer1M: 0.1, outputPer1M: 0.4 }),
    default: Object.freeze({ inputPer1M: 1.5, outputPer1M: 7.5 }),
  });

const GROUNDING_EST_USD = 0.014;
const MINUTE_WINDOW_MS = 60_000;
const MAX_MINUTE_EVENTS = 500;
const MAX_RECENT_CALLS = 15;
const MAX_PENDING_QUEUE = 200;
const MAX_SEEN_IDS = 1_000;
const CLOUD_CACHE_TTL_MS = 15_000;
const CLOUD_TIMEOUT_MS = 6_000;

const PRICING_NOTE =
  "Shared 8-app Google AI Studio monthly credit tracker (default $40/mo — Google AI Ultra 5x; Pro $10/mo, Ultra 20x $100/mo, or custom). " +
  "Estimated from recorded usageMetadata / interactions usage tokens (gemini-4-helium $1.50/$7.50, gemini-3.8-flash-tts $0.75/$18.00 per 1M; " +
  "Grounding $0.014/query on 2xx/3xx). Sync exact remaining credit anytime from aistudio.google.com/billing.";

export interface QuotaLimits {
  rpm: number;
  tpm: number;
  rpd: number;
  groundingRpd: number;
}

export interface QuotaAppStats {
  calls: number;
  callsTotal: number;
  callsToday: number;
  rateLimited: number;
  tokens: number;
  tokensToday: number;
  promptTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  groundingRequests: number;
  groundingToday: number;
  spendUsd: number;
  spendTotalUsd: number;
  spendTodayUsd: number;
  lastCallAt: string | null;
}

export interface QuotaRecentCall {
  ts: string;
  app: string;
  model: string;
  endpoint: string;
  promptTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  totalTokens: number;
  searchGrounded: boolean;
  mapsGrounded: boolean;
  spendUsd: number;
  costUsd?: number;
  status: number;
  rateLimited: boolean;
  serviceTier?: string | null;
  durationMs: number;
  callId?: string;
}

export interface QuotaSnapshot {
  configured: boolean;
  serviceTier: string;
  tierSetting: string;
  observedServiceTier?: string | null;
  limits: QuotaLimits;
  used: {
    rpm: number;
    tpm: number;
    rpd: number;
    groundingRpd: number;
    tokensToday: number;
    promptTokensToday: number;
    outputTokensToday: number;
    thoughtsTokensToday: number;
    spendTodayUsd: number;
    spendMonthRawUsd: number;
    spendMonthUsd: number;
    callsMonth: number;
    tokensMonth: number;
    spendTotalUsd: number;
    rawSpendTotalUsd: number;
    callsTotal: number;
  };
  remaining: {
    rpm: number;
    tpm: number;
    rpd: number;
    groundingRpd: number;
    rpmPct: number;
    tpmPct: number;
    rpdPct: number;
    groundingRpdPct: number;
    creditUsd: number;
    creditPct: number;
  };
  resetInSec: {
    minute: number;
    day: number;
    month: number;
  };
  creditPlan: string;
  creditPlanLabel?: string;
  creditPlanLabelEn?: string;
  creditPlans?: typeof CREDIT_PLAN_PRESETS;
  billingPeriod: string;
  billingMonth: string;
  creditBudgetUsd: number;
  manualSpentOffsetUsd: number;
  byApp: Record<string, QuotaAppStats>;
  recentCalls: QuotaRecentCall[];
  pricingNote: string;
  consoleUrls: typeof QUOTA_CONSOLE_URLS;
  updatedAt: string;
  cloudSynced?: boolean;
  syncSource?: string;
  cloudError?: string | null;
  pendingCount?: number;
}

export interface QuotaConfigPatch {
  tier?: string;
  tierSetting?: string;
  creditPlan?: string;
  creditBudgetUsd?: number | string;
  manualSpentOffsetUsd?: number | string;
  observedRemainingUsd?: number | string | null;
  customLimits?: Partial<QuotaLimits>;
  limits?: Partial<QuotaLimits>;
  rpmLimit?: number | string;
  tpmLimit?: number | string;
  rpdLimit?: number | string;
  groundingRpdLimit?: number | string;
}

export interface QuotaUsageRecordInput {
  app?: string;
  model?: string;
  endpoint?: string;
  usageMetadata?: Record<string, unknown> | null;
  usage?: Record<string, unknown> | null;
  serviceTier?: string | null;
  searchGrounded?: boolean;
  mapsGrounded?: boolean;
  status?: number;
  rateLimited?: boolean;
  durationMs?: number;
  callId?: string;
}

interface LocalLedger {
  version: number;
  dayKey: string;
  monthKey: string;
  config: {
    tierSetting: string;
    creditPlan: string;
    creditBudgetUsd: number;
    billingPeriod: "monthly";
    manualSpentOffsetUsd: number;
    manualSpentOffsetMonth: string;
    customLimits: QuotaLimits;
  };
  observedServiceTier: string;
  minuteEvents: Array<{ ts: number; tokens: number }>;
  today: {
    rpd: number;
    groundingRpd: number;
    tokensToday: number;
    promptTokensToday: number;
    outputTokensToday: number;
    thoughtsTokensToday: number;
    spendTodayUsd: number;
  };
  month: {
    monthKey: string;
    callsMonth: number;
    tokensMonth: number;
    spendMonthUsd: number;
  };
  totals: {
    spendTotalUsd: number;
    callsTotal: number;
  };
  byApp: Record<string, QuotaAppStats>;
  recentCalls: QuotaRecentCall[];
  seenCallIds: string[];
}

interface PendingQuotaItem {
  callId: string;
  ts: number;
  app: string;
  model: string;
  endpoint: string;
  usageMetadata: Record<string, unknown> | null;
  serviceTier: string | null;
  searchGrounded: boolean;
  mapsGrounded: boolean;
  status: number;
  rateLimited: boolean;
  durationMs: number;
}

let memoryLedgerFallback: LocalLedger | null = null;
let memoryPendingFallback: PendingQuotaItem[] = [];
let memoryCloudCache: { ts: number; snapshot: QuotaSnapshot } | null = null;
let flushingPending = false;

function roundNum(value: unknown, decimals = 6): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  const factor = 10 ** decimals;
  return Math.round(n * factor) / factor;
}

function nonNegNum(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function nonNegInt(value: unknown, fallback = 0): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

function positiveInt(value: unknown, fallback = 1): number {
  const n = Math.floor(Number(value));
  return Number.isFinite(n) && n >= 1 ? n : fallback;
}

function pctRemaining(used: number, limit: number): number {
  if (!Number.isFinite(limit) || limit <= 0) return 0;
  const rem = Math.max(0, limit - nonNegNum(used, 0));
  return Math.max(0, Math.min(100, Math.round((rem / limit) * 100)));
}

function utcDayKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

function utcMonthKey(nowMs = Date.now()): string {
  return new Date(nowMs).toISOString().slice(0, 7);
}

function secondsUntilNextUtcMonth(nowMs = Date.now()): number {
  const d = new Date(nowMs);
  const nextMonth = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 0, 0, 0, 0);
  return Math.max(0, Math.ceil((nextMonth - nowMs) / 1000));
}

function secondsUntilNextUtcMidnight(nowMs = Date.now()): number {
  const d = new Date(nowMs);
  const nextMidnight = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
  return Math.max(0, Math.ceil((nextMidnight - nowMs) / 1000));
}

export function normalizeDeckApp(app?: unknown): DeckAppSlug {
  const slug = String(app || "deutschdeck").trim().toLowerCase();
  if ((CANONICAL_APPS as readonly string[]).includes(slug)) return slug as DeckAppSlug;
  if (slug.includes("schnapp") || slug.includes("firsat")) return "schnappdeck";
  if (slug.includes("career")) return "careerdeck";
  if (slug.includes("voyage")) return "voyagedeck";
  if (slug.includes("deutsch") || slug.includes("mellon")) return "deutschdeck";
  if (slug.includes("fin")) return "findeck";
  if (slug.includes("vital")) return "vitaldeck";
  if (slug.includes("signal")) return "signaldeck";
  if (slug.includes("nav")) return "navdeck";
  return "deutschdeck";
}

function normalizeCreditPlan(plan: unknown): keyof typeof CREDIT_PLAN_PRESETS {
  const t = String(plan || "").trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(CREDIT_PLAN_PRESETS, t)) {
    return t as keyof typeof CREDIT_PLAN_PRESETS;
  }
  if (t === "pro" || t === "ai-pro") return "ai_pro";
  if (t === "ultra" || t === "ultra5x" || t === "ai_ultra") return "ai_ultra_5x";
  if (t === "ultra20x") return "ai_ultra_20x";
  return DEFAULT_CREDIT_PLAN;
}

function normalizeTierSetting(tier: unknown): string {
  const t = String(tier || "auto").trim().toLowerCase();
  if (t === "free" || t === "tier1" || t === "custom" || t === "auto") return t;
  if (t === "standard" || t === "paid" || t === "payg") return "tier1";
  return "auto";
}

function normalizeServiceTier(tier: unknown): string {
  if (tier === null || tier === undefined) return "";
  const t = String(tier).trim().toLowerCase();
  if (!t) return "";
  if (t.includes("free")) return "free";
  if (
    t.includes("standard") ||
    t.includes("paid") ||
    t.includes("tier1") ||
    t.includes("tier_1") ||
    t.includes("flex") ||
    t.includes("priority")
  ) {
    return "standard";
  }
  return t;
}

function normalizeModelPricingKey(model?: unknown): string {
  const m = String(model || "")
    .trim()
    .toLowerCase()
    .replace(/^gemini-api:/, "")
    .replace(/^models\//, "");
  if (Object.prototype.hasOwnProperty.call(PRICING_TABLE, m)) return m;
  if (m.startsWith("gemini-4-carbon")) return "gemini-4-carbon";
  if (m.startsWith("gemini-4-argon")) return "gemini-4-argon";
  if (m.startsWith("gemini-4-neon")) return "gemini-4-neon";
  if (m.startsWith("gemini-4-hydrogen") || m.startsWith("gemini-hydrogen")) return "gemini-4-hydrogen";
  if (m.startsWith("gemini-4-helium") || m.startsWith("gemini-helium")) return "gemini-4-helium";
  if (m.startsWith("gemini-3.8-flash-tts") || m.startsWith("gemini-3.8-flash-lite-tts")) {
    return "gemini-3.8-flash-tts";
  }
  if (m.startsWith("gemini-3.8-flash")) return "gemini-3.8-flash";
  if (m.startsWith("gemini-3.6-flash")) return "gemini-3.6-flash";
  if (m.startsWith("gemini-3.5-flash-lite")) return "gemini-3.5-flash-lite";
  if (m.startsWith("gemini-2.5-pro")) return "gemini-2.5-pro";
  if (m.startsWith("gemini-2.5-flash-lite")) return "gemini-2.5-flash-lite";
  if (m.startsWith("gemini-2.5-flash")) return "gemini-2.5-flash";
  if (m.startsWith("gemini-2.0-flash")) return "gemini-2.0-flash";
  return "default";
}

export function extractUsageTokens(usageMetadata: unknown): {
  promptTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  totalTokens: number;
} {
  if (!usageMetadata || typeof usageMetadata !== "object") {
    return { promptTokens: 0, outputTokens: 0, thoughtsTokens: 0, totalTokens: 0 };
  }
  const u = usageMetadata as Record<string, unknown>;
  const hasGenerateContent =
    u.promptTokenCount !== undefined ||
    u.prompt_token_count !== undefined ||
    u.toolUsePromptTokenCount !== undefined ||
    u.tool_use_prompt_token_count !== undefined ||
    u.candidatesTokenCount !== undefined ||
    u.candidates_token_count !== undefined ||
    u.thoughtsTokenCount !== undefined ||
    u.thoughts_token_count !== undefined ||
    u.totalTokenCount !== undefined ||
    u.total_token_count !== undefined;
  const hasInteractions =
    u.total_input_tokens !== undefined ||
    u.input_tokens !== undefined ||
    u.total_output_tokens !== undefined ||
    u.output_tokens !== undefined ||
    u.total_thought_tokens !== undefined ||
    u.total_tokens !== undefined;

  let promptTokens = 0;
  let outputTokens = 0;
  let thoughtsTokens = 0;
  let reportedTotal = 0;

  if (hasGenerateContent) {
    promptTokens =
      nonNegInt(u.promptTokenCount ?? u.prompt_token_count, 0) +
      nonNegInt(u.toolUsePromptTokenCount ?? u.tool_use_prompt_token_count, 0);
    outputTokens = nonNegInt(u.candidatesTokenCount ?? u.candidates_token_count, 0);
    thoughtsTokens = nonNegInt(u.thoughtsTokenCount ?? u.thoughts_token_count, 0);
    reportedTotal = nonNegInt(u.totalTokenCount ?? u.total_token_count, 0);
  } else if (hasInteractions) {
    promptTokens = nonNegInt(u.total_input_tokens ?? u.input_tokens, 0);
    outputTokens = nonNegInt(u.total_output_tokens ?? u.output_tokens, 0);
    thoughtsTokens = nonNegInt(u.total_thought_tokens, 0);
    reportedTotal = nonNegInt(u.total_tokens, 0);
  }

  const totalTokens = Math.max(reportedTotal, promptTokens + outputTokens + thoughtsTokens);
  return { promptTokens, outputTokens, thoughtsTokens, totalTokens };
}

export function estimateCallCostUsd(params: {
  model: string;
  promptTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  searchGrounded?: boolean;
  mapsGrounded?: boolean;
  status?: number;
  rateLimited?: boolean;
}): number {
  const key = normalizeModelPricingKey(params.model);
  const rates = PRICING_TABLE[key] || PRICING_TABLE.default;
  const inputCost = (nonNegNum(params.promptTokens, 0) / 1_000_000) * rates.inputPer1M;
  const outputCost =
    ((nonNegNum(params.outputTokens, 0) + nonNegNum(params.thoughtsTokens, 0)) / 1_000_000) *
    rates.outputPer1M;
  const status = nonNegInt(params.status, 200);
  const okStatus = !params.rateLimited && status >= 200 && status < 400;
  const groundingCost = okStatus
    ? (params.searchGrounded ? GROUNDING_EST_USD : 0) +
      (params.mapsGrounded ? GROUNDING_EST_USD : 0)
    : 0;
  return roundNum(inputCost + outputCost + groundingCost, 6);
}

function createEmptyAppStats(): QuotaAppStats {
  return {
    calls: 0,
    callsTotal: 0,
    callsToday: 0,
    rateLimited: 0,
    tokens: 0,
    tokensToday: 0,
    promptTokens: 0,
    outputTokens: 0,
    thoughtsTokens: 0,
    groundingRequests: 0,
    groundingToday: 0,
    spendUsd: 0,
    spendTotalUsd: 0,
    spendTodayUsd: 0,
    lastCallAt: null,
  };
}

function createEmptyByApp(): Record<string, QuotaAppStats> {
  const out: Record<string, QuotaAppStats> = {};
  for (const app of CANONICAL_APPS) {
    out[app] = createEmptyAppStats();
  }
  return out;
}

function normalizeByApp(raw: unknown): Record<string, QuotaAppStats> {
  const out = createEmptyByApp();
  if (raw && typeof raw === "object") {
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
      if (!v || typeof v !== "object") continue;
      const app = normalizeDeckApp(k);
      const e = v as Record<string, unknown>;
      const calls = nonNegInt(e.calls ?? e.callsTotal, 0);
      const spend = roundNum(nonNegNum(e.spendUsd ?? e.spendTotalUsd, 0), 6);
      out[app] = {
        calls,
        callsTotal: calls,
        callsToday: nonNegInt(e.callsToday, 0),
        rateLimited: nonNegInt(e.rateLimited, 0),
        tokens: nonNegInt(e.tokens, 0),
        tokensToday: nonNegInt(e.tokensToday, 0),
        promptTokens: nonNegInt(e.promptTokens, 0),
        outputTokens: nonNegInt(e.outputTokens, 0),
        thoughtsTokens: nonNegInt(e.thoughtsTokens, 0),
        groundingRequests: nonNegInt(e.groundingRequests, 0),
        groundingToday: nonNegInt(e.groundingToday, 0),
        spendUsd: spend,
        spendTotalUsd: spend,
        spendTodayUsd: roundNum(nonNegNum(e.spendTodayUsd, 0), 6),
        lastCallAt: typeof e.lastCallAt === "string" ? e.lastCallAt : null,
      };
    }
  }
  return out;
}

function createDefaultLedger(nowMs = Date.now()): LocalLedger {
  const monthKey = utcMonthKey(nowMs);
  return {
    version: 2,
    dayKey: utcDayKey(nowMs),
    monthKey,
    config: {
      tierSetting: "auto",
      creditPlan: DEFAULT_CREDIT_PLAN,
      creditBudgetUsd: DEFAULT_CREDIT_BUDGET_USD,
      billingPeriod: "monthly",
      manualSpentOffsetUsd: 0,
      manualSpentOffsetMonth: monthKey,
      customLimits: { ...TIER_PRESETS.tier1 },
    },
    observedServiceTier: "unknown",
    minuteEvents: [],
    today: {
      rpd: 0,
      groundingRpd: 0,
      tokensToday: 0,
      promptTokensToday: 0,
      outputTokensToday: 0,
      thoughtsTokensToday: 0,
      spendTodayUsd: 0,
    },
    month: {
      monthKey,
      callsMonth: 0,
      tokensMonth: 0,
      spendMonthUsd: 0,
    },
    totals: {
      spendTotalUsd: 0,
      callsTotal: 0,
    },
    byApp: createEmptyByApp(),
    recentCalls: [],
    seenCallIds: [],
  };
}

function hydrateLedger(raw: unknown, nowMs = Date.now()): LocalLedger {
  const base = createDefaultLedger(nowMs);
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  const rawVersion = Number(r.version || 1);
  const currentMonth = utcMonthKey(nowMs);
  const cfg = r.config && typeof r.config === "object" ? (r.config as Record<string, unknown>) : {};
  const cl = cfg.customLimits && typeof cfg.customLimits === "object" ? (cfg.customLimits as Record<string, unknown>) : {};
  const isUntouchedV1 =
    rawVersion < 2 &&
    !cfg.creditPlan &&
    Number(cfg.creditBudgetUsd) === 300 &&
    Number(cfg.manualSpentOffsetUsd || 0) === 0;
  const resolvedOffsetMonth =
    typeof cfg.manualSpentOffsetMonth === "string" && /^\d{4}-\d{2}$/.test(cfg.manualSpentOffsetMonth)
      ? cfg.manualSpentOffsetMonth
      : currentMonth;

  base.dayKey =
    typeof r.dayKey === "string" && /^\d{4}-\d{2}-\d{2}$/.test(r.dayKey) ? r.dayKey : utcDayKey(nowMs);
  base.monthKey =
    typeof r.monthKey === "string" && /^\d{4}-\d{2}$/.test(r.monthKey) ? r.monthKey : currentMonth;
  base.config = {
    tierSetting: normalizeTierSetting(cfg.tierSetting ?? cfg.tier),
    creditPlan: isUntouchedV1 ? DEFAULT_CREDIT_PLAN : normalizeCreditPlan(cfg.creditPlan),
    creditBudgetUsd: isUntouchedV1
      ? DEFAULT_CREDIT_BUDGET_USD
      : roundNum(nonNegNum(cfg.creditBudgetUsd, DEFAULT_CREDIT_BUDGET_USD), 4),
    billingPeriod: "monthly",
    manualSpentOffsetUsd: roundNum(nonNegNum(cfg.manualSpentOffsetUsd, 0), 4),
    manualSpentOffsetMonth: resolvedOffsetMonth,
    customLimits: {
      rpm: positiveInt(cl.rpm ?? cfg.rpmLimit, TIER_PRESETS.tier1.rpm),
      tpm: positiveInt(cl.tpm ?? cfg.tpmLimit, TIER_PRESETS.tier1.tpm),
      rpd: positiveInt(cl.rpd ?? cfg.rpdLimit, TIER_PRESETS.tier1.rpd),
      groundingRpd: positiveInt(cl.groundingRpd ?? cfg.groundingRpdLimit, TIER_PRESETS.tier1.groundingRpd),
    },
  };
  base.observedServiceTier = normalizeServiceTier(r.observedServiceTier) || "unknown";

  if (Array.isArray(r.minuteEvents)) {
    const cutoff = nowMs - MINUTE_WINDOW_MS;
    base.minuteEvents = r.minuteEvents
      .map((e) => {
        const o = e as Record<string, unknown>;
        return { ts: nonNegInt(o?.ts, 0), tokens: nonNegInt(o?.tokens, 0) };
      })
      .filter((e) => e.ts > cutoff && e.ts <= nowMs + 5_000)
      .slice(-MAX_MINUTE_EVENTS);
  }

  const t = r.today && typeof r.today === "object" ? (r.today as Record<string, unknown>) : {};
  base.today = {
    rpd: nonNegInt(t.rpd, 0),
    groundingRpd: nonNegInt(t.groundingRpd, 0),
    tokensToday: nonNegInt(t.tokensToday, 0),
    promptTokensToday: nonNegInt(t.promptTokensToday, 0),
    outputTokensToday: nonNegInt(t.outputTokensToday, 0),
    thoughtsTokensToday: nonNegInt(t.thoughtsTokensToday, 0),
    spendTodayUsd: roundNum(nonNegNum(t.spendTodayUsd, 0), 6),
  };

  const m = r.month && typeof r.month === "object" ? (r.month as Record<string, unknown>) : {};
  base.month = {
    monthKey: typeof m.monthKey === "string" ? m.monthKey : currentMonth,
    callsMonth: nonNegInt(m.callsMonth, 0),
    tokensMonth: nonNegInt(m.tokensMonth, 0),
    spendMonthUsd: roundNum(nonNegNum(m.spendMonthUsd, 0), 6),
  };

  const tot = r.totals && typeof r.totals === "object" ? (r.totals as Record<string, unknown>) : {};
  base.totals = {
    spendTotalUsd: roundNum(nonNegNum(tot.spendTotalUsd, 0), 6),
    callsTotal: nonNegInt(tot.callsTotal, 0),
  };

  base.byApp = normalizeByApp(r.byApp);

  if (Array.isArray(r.recentCalls)) {
    base.recentCalls = r.recentCalls
      .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object"))
      .slice(0, MAX_RECENT_CALLS)
      .map((c) => ({
        ts: typeof c.ts === "string" && c.ts ? c.ts : new Date(nowMs).toISOString(),
        app: normalizeDeckApp(c.app),
        model: String(c.model || "gemini-4-helium"),
        endpoint: String(c.endpoint || "generateContent"),
        promptTokens: nonNegInt(c.promptTokens, 0),
        outputTokens: nonNegInt(c.outputTokens, 0),
        thoughtsTokens: nonNegInt(c.thoughtsTokens, 0),
        totalTokens: nonNegInt(c.totalTokens, 0),
        searchGrounded: Boolean(c.searchGrounded),
        mapsGrounded: Boolean(c.mapsGrounded),
        spendUsd: roundNum(nonNegNum(c.spendUsd ?? c.costUsd, 0), 6),
        status: nonNegInt(c.status, 200),
        rateLimited: Boolean(c.rateLimited),
        durationMs: nonNegInt(c.durationMs, 0),
        ...(typeof c.callId === "string" && c.callId ? { callId: c.callId } : {}),
      }));
  }

  if (Array.isArray(r.seenCallIds)) {
    base.seenCallIds = r.seenCallIds
      .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
      .slice(-MAX_SEEN_IDS);
  }

  return base;
}

function rolloverIfNeeded(ledger: LocalLedger, nowMs = Date.now()): boolean {
  let dirty = false;
  const currentDay = utcDayKey(nowMs);
  const currentMonth = utcMonthKey(nowMs);
  if (ledger.dayKey !== currentDay) {
    ledger.dayKey = currentDay;
    ledger.today = {
      rpd: 0,
      groundingRpd: 0,
      tokensToday: 0,
      promptTokensToday: 0,
      outputTokensToday: 0,
      thoughtsTokensToday: 0,
      spendTodayUsd: 0,
    };
    for (const app of CANONICAL_APPS) {
      ledger.byApp[app].callsToday = 0;
      ledger.byApp[app].tokensToday = 0;
      ledger.byApp[app].groundingToday = 0;
      ledger.byApp[app].spendTodayUsd = 0;
    }
    dirty = true;
  }
  if (!ledger.month || ledger.monthKey !== currentMonth || ledger.month.monthKey !== currentMonth) {
    ledger.monthKey = currentMonth;
    ledger.month = {
      monthKey: currentMonth,
      callsMonth: 0,
      tokensMonth: 0,
      spendMonthUsd: 0,
    };
    if (ledger.config.manualSpentOffsetMonth && ledger.config.manualSpentOffsetMonth !== currentMonth) {
      ledger.config.manualSpentOffsetUsd = 0;
      ledger.config.manualSpentOffsetMonth = currentMonth;
    }
    dirty = true;
  }
  const cutoff = nowMs - MINUTE_WINDOW_MS;
  const prevLen = ledger.minuteEvents.length;
  if (prevLen > 0) {
    ledger.minuteEvents = ledger.minuteEvents.filter((e) => e.ts > cutoff && e.ts <= nowMs + 5_000);
    if (ledger.minuteEvents.length !== prevLen) dirty = true;
  }
  return dirty;
}

function readLedger(nowMs = Date.now()): LocalLedger {
  let parsed: unknown = null;
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(QUOTA_STORAGE_KEY);
      if (raw) parsed = JSON.parse(raw);
    }
  } catch {
    parsed = memoryLedgerFallback;
  }
  if (!parsed && memoryLedgerFallback) parsed = memoryLedgerFallback;
  const ledger = hydrateLedger(parsed, nowMs);
  if (rolloverIfNeeded(ledger, nowMs)) saveLedger(ledger, false);
  return ledger;
}

function emitQuotaChanged(snapshot?: QuotaSnapshot, source = "local"): void {
  if (typeof window === "undefined" || typeof window.dispatchEvent !== "function") return;
  try {
    window.dispatchEvent(
      new CustomEvent(QUOTA_CHANGED_EVENT, {
        detail: { updatedAt: new Date().toISOString(), snapshot, source },
      }),
    );
  } catch {
    // ignore dispatch failure
  }
}

function saveLedger(ledger: LocalLedger, emit = true, snapshot?: QuotaSnapshot): void {
  memoryLedgerFallback = ledger;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(QUOTA_STORAGE_KEY, JSON.stringify(ledger));
    }
  } catch {
    // fallback stays in memory
  }
  if (emit) emitQuotaChanged(snapshot, "local");
}

function readPendingQueue(): PendingQuotaItem[] {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(QUOTA_PENDING_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return parsed.slice(-MAX_PENDING_QUEUE) as PendingQuotaItem[];
        }
      }
    }
  } catch {
    return memoryPendingFallback;
  }
  return memoryPendingFallback;
}

function savePendingQueue(queue: PendingQuotaItem[]): void {
  const trimmed = queue.slice(-MAX_PENDING_QUEUE);
  memoryPendingFallback = trimmed;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(QUOTA_PENDING_KEY, JSON.stringify(trimmed));
    }
  } catch {
    // keep in memory
  }
}

function readCloudCache(): { ts: number; snapshot: QuotaSnapshot } | null {
  try {
    if (typeof localStorage !== "undefined") {
      const raw = localStorage.getItem(QUOTA_CLOUD_CACHE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { ts?: number; snapshot?: QuotaSnapshot };
        if (parsed?.ts && parsed?.snapshot && typeof parsed.snapshot === "object") {
          return { ts: Number(parsed.ts), snapshot: parsed.snapshot };
        }
      }
    }
  } catch {
    // fallback
  }
  return memoryCloudCache;
}

function saveCloudCache(snapshot: QuotaSnapshot): void {
  const entry = { ts: Date.now(), snapshot };
  memoryCloudCache = entry;
  try {
    if (typeof localStorage !== "undefined") {
      localStorage.setItem(QUOTA_CLOUD_CACHE_KEY, JSON.stringify(entry));
    }
  } catch {
    // keep in memory
  }
}

function getVaultToken(): string {
  try {
    return String(getSharedVaultBundle()?.vaultToken || "").trim();
  } catch {
    return "";
  }
}

function detectGeminiConfigured(): boolean {
  try {
    const b = getSharedVaultBundle();
    if (b?.geminiApiKey) return true;
  } catch {
    // ignore
  }
  try {
    if (typeof localStorage !== "undefined") {
      const stateRaw = localStorage.getItem("deutschdeck-static-state-v1");
      if (stateRaw) {
        const st = JSON.parse(stateRaw) as { settings?: { geminiApiKey?: string; aiProxyUrl?: string } };
        if (st?.settings?.geminiApiKey?.trim() || st?.settings?.aiProxyUrl?.trim()) return true;
      }
    }
  } catch {
    // ignore
  }
  return false;
}

function buildLocalSnapshot(ledger: LocalLedger, nowMs = Date.now()): QuotaSnapshot {
  const { tierSetting, customLimits } = ledger.config;
  const observed = normalizeServiceTier(ledger.observedServiceTier);
  let effectiveTier = observed || "unknown";
  let limits: QuotaLimits = { ...TIER_PRESETS.free };
  if (tierSetting === "custom") {
    effectiveTier = observed || "custom";
    limits = {
      rpm: positiveInt(customLimits.rpm, TIER_PRESETS.tier1.rpm),
      tpm: positiveInt(customLimits.tpm, TIER_PRESETS.tier1.tpm),
      rpd: positiveInt(customLimits.rpd, TIER_PRESETS.tier1.rpd),
      groundingRpd: positiveInt(customLimits.groundingRpd, TIER_PRESETS.tier1.groundingRpd),
    };
  } else if (tierSetting === "free") {
    effectiveTier = "free";
    limits = { ...TIER_PRESETS.free };
  } else if (tierSetting === "tier1") {
    effectiveTier = observed === "free" ? "standard" : observed || "standard";
    limits = { ...TIER_PRESETS.tier1 };
  } else if (observed === "standard") {
    effectiveTier = "standard";
    limits = { ...TIER_PRESETS.tier1 };
  }

  const usedRpm = ledger.minuteEvents.length;
  const usedTpm = ledger.minuteEvents.reduce((sum, e) => sum + nonNegInt(e.tokens, 0), 0);
  const usedRpd = ledger.today.rpd;
  const usedGrounding = ledger.today.groundingRpd;

  const currentMonth = utcMonthKey(nowMs);
  const creditPlan = normalizeCreditPlan(ledger.config.creditPlan);
  const creditPlanMeta = CREDIT_PLAN_PRESETS[creditPlan] || CREDIT_PLAN_PRESETS.ai_ultra_5x;
  const creditBudgetUsd = roundNum(nonNegNum(ledger.config.creditBudgetUsd, DEFAULT_CREDIT_BUDGET_USD), 4);
  const activeMonthlyOffsetUsd =
    ledger.config.manualSpentOffsetMonth === currentMonth
      ? roundNum(nonNegNum(ledger.config.manualSpentOffsetUsd, 0), 4)
      : 0;
  const spendMonthRawUsd = roundNum(nonNegNum(ledger.month?.spendMonthUsd, 0), 6);
  const spendMonthUsd = roundNum(spendMonthRawUsd + activeMonthlyOffsetUsd, 6);
  const rawSpendTotalUsd = roundNum(nonNegNum(ledger.totals.spendTotalUsd, 0), 6);
  const spendTotalUsd = roundNum(rawSpendTotalUsd + activeMonthlyOffsetUsd, 6);
  const remainingCreditUsd = roundNum(Math.max(0, creditBudgetUsd - spendMonthUsd), 4);
  const creditPct =
    creditBudgetUsd > 0
      ? Math.max(0, Math.min(100, Math.round((remainingCreditUsd / creditBudgetUsd) * 100)))
      : 0;

  let minuteResetSec = 0;
  if (ledger.minuteEvents.length > 0) {
    const oldestTs = ledger.minuteEvents.reduce((min, e) => (e.ts < min ? e.ts : min), ledger.minuteEvents[0].ts);
    minuteResetSec = Math.max(1, Math.min(60, Math.ceil((oldestTs + MINUTE_WINDOW_MS - nowMs) / 1000)));
  }

  return {
    configured: detectGeminiConfigured(),
    serviceTier: effectiveTier,
    tierSetting,
    observedServiceTier: observed || null,
    limits,
    used: {
      rpm: usedRpm,
      tpm: usedTpm,
      rpd: usedRpd,
      groundingRpd: usedGrounding,
      tokensToday: ledger.today.tokensToday,
      promptTokensToday: ledger.today.promptTokensToday,
      outputTokensToday: ledger.today.outputTokensToday,
      thoughtsTokensToday: ledger.today.thoughtsTokensToday,
      spendTodayUsd: roundNum(ledger.today.spendTodayUsd, 6),
      spendMonthRawUsd,
      spendMonthUsd,
      callsMonth: nonNegInt(ledger.month?.callsMonth, 0),
      tokensMonth: nonNegInt(ledger.month?.tokensMonth, 0),
      spendTotalUsd,
      rawSpendTotalUsd,
      callsTotal: ledger.totals.callsTotal,
    },
    remaining: {
      rpm: Math.max(0, limits.rpm - usedRpm),
      tpm: Math.max(0, limits.tpm - usedTpm),
      rpd: Math.max(0, limits.rpd - usedRpd),
      groundingRpd: Math.max(0, limits.groundingRpd - usedGrounding),
      rpmPct: pctRemaining(usedRpm, limits.rpm),
      tpmPct: pctRemaining(usedTpm, limits.tpm),
      rpdPct: pctRemaining(usedRpd, limits.rpd),
      groundingRpdPct: pctRemaining(usedGrounding, limits.groundingRpd),
      creditUsd: remainingCreditUsd,
      creditPct,
    },
    resetInSec: {
      minute: minuteResetSec,
      day: secondsUntilNextUtcMidnight(nowMs),
      month: secondsUntilNextUtcMonth(nowMs),
    },
    creditPlan,
    creditPlanLabel: creditPlanMeta.label,
    creditPlanLabelEn: creditPlanMeta.labelEn,
    creditPlans: CREDIT_PLAN_PRESETS,
    billingPeriod: "monthly",
    billingMonth: currentMonth,
    creditBudgetUsd,
    manualSpentOffsetUsd: activeMonthlyOffsetUsd,
    byApp: normalizeByApp(ledger.byApp),
    recentCalls: ledger.recentCalls.slice(0, MAX_RECENT_CALLS).map((c) => ({ ...c })),
    pricingNote: PRICING_NOTE,
    consoleUrls: { ...QUOTA_CONSOLE_URLS },
    updatedAt: new Date(nowMs).toISOString(),
    cloudSynced: false,
    syncSource: "local",
    cloudError: null,
    pendingCount: readPendingQueue().length,
  };
}

function normalizeCloudSnapshot(
  raw: Record<string, unknown>,
  meta: { cloudSynced: boolean; syncSource: string; cloudError?: string | null },
): QuotaSnapshot {
  const local = buildLocalSnapshot(readLedger());
  const byApp = normalizeByApp(raw.byApp ?? local.byApp);
  const recentRaw = Array.isArray(raw.recentCalls) ? raw.recentCalls : [];
  const recentCalls: QuotaRecentCall[] = recentRaw.slice(0, MAX_RECENT_CALLS).map((item) => {
    const c = item as Record<string, unknown>;
    return {
      ts: typeof c.ts === "string" && c.ts ? c.ts : typeof c.iso === "string" ? c.iso : new Date().toISOString(),
      app: normalizeDeckApp(c.app),
      model: String(c.model || "gemini-4-helium"),
      endpoint: String(c.endpoint || "generateContent"),
      promptTokens: nonNegInt(c.promptTokens, 0),
      outputTokens: nonNegInt(c.outputTokens, 0),
      thoughtsTokens: nonNegInt(c.thoughtsTokens, 0),
      totalTokens: nonNegInt(c.totalTokens, 0),
      searchGrounded: Boolean(c.searchGrounded),
      mapsGrounded: Boolean(c.mapsGrounded),
      spendUsd: roundNum(nonNegNum(c.spendUsd ?? c.costUsd, 0), 6),
      status: nonNegInt(c.status, 200),
      rateLimited: Boolean(c.rateLimited),
      serviceTier: typeof c.serviceTier === "string" ? c.serviceTier : null,
      durationMs: nonNegInt(c.durationMs, 0),
      ...(typeof c.callId === "string" && c.callId ? { callId: c.callId } : {}),
    };
  });

  return {
    ...local,
    ...raw,
    configured: typeof raw.configured === "boolean" ? raw.configured || local.configured : local.configured,
    byApp,
    recentCalls,
    creditPlans: (raw.creditPlans as typeof CREDIT_PLAN_PRESETS) || CREDIT_PLAN_PRESETS,
    consoleUrls: (raw.consoleUrls as typeof QUOTA_CONSOLE_URLS) || { ...QUOTA_CONSOLE_URLS },
    pricingNote: typeof raw.pricingNote === "string" && raw.pricingNote ? raw.pricingNote : PRICING_NOTE,
    cloudSynced: meta.cloudSynced,
    syncSource: meta.syncSource,
    cloudError: meta.cloudError ?? null,
    pendingCount: readPendingQueue().length,
  } as QuotaSnapshot;
}

async function fetchCloudJson(
  pathSuffix: string,
  token: string,
  init: RequestInit = {},
): Promise<Record<string, unknown>> {
  const ac = new AbortController();
  const timer = globalThis.setTimeout(() => ac.abort(), CLOUD_TIMEOUT_MS);
  try {
    const res = await fetch(`${DECK_VAULT_URL}${pathSuffix}`, {
      ...init,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...(init.headers || {}),
      },
      signal: ac.signal,
    });
    if (!res.ok) {
      throw new Error(`Cloud quota HTTP ${res.status}`);
    }
    const json = (await res.json()) as unknown;
    if (!json || typeof json !== "object") {
      throw new Error("Invalid cloud quota response");
    }
    return json as Record<string, unknown>;
  } finally {
    globalThis.clearTimeout(timer);
  }
}

export async function flushPendingQuotaQueue(): Promise<number> {
  if (flushingPending) return 0;
  const token = getVaultToken();
  if (!token) return 0;
  const queue = readPendingQueue();
  if (queue.length === 0) return 0;

  flushingPending = true;
  let flushed = 0;
  const remaining: PendingQuotaItem[] = [];
  try {
    for (let i = 0; i < queue.length; i += 1) {
      const item = queue[i];
      try {
        await fetchCloudJson("/v1/quota/record", token, {
          method: "POST",
          body: JSON.stringify(item),
        });
        flushed += 1;
      } catch {
        remaining.push(...queue.slice(i));
        break;
      }
    }
    savePendingQueue(remaining);
  } finally {
    flushingPending = false;
  }
  return flushed;
}

export function getMobileQuotaSnapshot(): QuotaSnapshot {
  const cached = readCloudCache();
  if (cached?.snapshot) {
    return {
      ...cached.snapshot,
      byApp: normalizeByApp(cached.snapshot.byApp),
      pendingCount: readPendingQueue().length,
    };
  }
  return buildLocalSnapshot(readLedger());
}

export async function fetchLiveQuotaSnapshot(opts: { refresh?: boolean } = {}): Promise<QuotaSnapshot> {
  const token = getVaultToken();
  const cached = readCloudCache();

  if (!token) {
    if (cached?.snapshot) {
      return {
        ...cached.snapshot,
        byApp: normalizeByApp(cached.snapshot.byApp),
        cloudSynced: false,
        syncSource: "cached-no-vault",
        pendingCount: readPendingQueue().length,
      };
    }
    return {
      ...buildLocalSnapshot(readLedger()),
      cloudSynced: false,
      syncSource: "local-no-vault",
      pendingCount: readPendingQueue().length,
    };
  }

  if (!opts.refresh && cached && Date.now() - cached.ts < CLOUD_CACHE_TTL_MS && readPendingQueue().length === 0) {
    return {
      ...cached.snapshot,
      byApp: normalizeByApp(cached.snapshot.byApp),
      cloudSynced: true,
      syncSource: "cloud-cache",
      pendingCount: 0,
    };
  }

  if (readPendingQueue().length > 0) {
    await flushPendingQuotaQueue();
  }

  try {
    const raw = await fetchCloudJson("/v1/quota", token, { method: "GET", cache: "no-store" });
    const snapshot = normalizeCloudSnapshot(raw, { cloudSynced: true, syncSource: "cloud" });
    saveCloudCache(snapshot);
    emitQuotaChanged(snapshot, "cloud");
    return snapshot;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Cloud sync unavailable";
    if (cached?.snapshot) {
      return {
        ...cached.snapshot,
        byApp: normalizeByApp(cached.snapshot.byApp),
        cloudSynced: false,
        syncSource: "cloud-cache-fallback",
        cloudError: message,
        pendingCount: readPendingQueue().length,
      };
    }
    return {
      ...buildLocalSnapshot(readLedger()),
      cloudSynced: false,
      syncSource: "local-fallback",
      cloudError: message,
      pendingCount: readPendingQueue().length,
    };
  }
}

function generateCallId(ts: number, app: string, model: string, totalTokens: number): string {
  const rand = Math.random().toString(16).slice(2, 8);
  return `${ts}|${app}|${model}|${totalTokens}|${rand}`;
}

export function recordMobileGeminiUsage(input: QuotaUsageRecordInput = {}): QuotaSnapshot {
  const nowMs = Date.now();
  const ledger = readLedger(nowMs);
  const normApp = normalizeDeckApp(input.app ?? "deutschdeck");
  const normModel = String(input.model || "gemini-4-helium").trim();
  const normEndpoint = String(input.endpoint || "generateContent").trim();
  const rawUsage = input.usageMetadata ?? input.usage ?? null;
  const tokens = extractUsageTokens(rawUsage);
  const callId =
    typeof input.callId === "string" && input.callId.trim()
      ? input.callId.trim()
      : generateCallId(nowMs, normApp, normModel, tokens.totalTokens);

  if (ledger.seenCallIds.includes(callId)) {
    return getMobileQuotaSnapshot();
  }
  ledger.seenCallIds.push(callId);
  if (ledger.seenCallIds.length > MAX_SEEN_IDS) {
    ledger.seenCallIds = ledger.seenCallIds.slice(-MAX_SEEN_IDS);
  }

  const normTier = normalizeServiceTier(input.serviceTier);
  if (normTier) ledger.observedServiceTier = normTier;

  const isSearch = Boolean(input.searchGrounded);
  const isMaps = Boolean(input.mapsGrounded);
  const httpStatus = nonNegInt(input.status, 0);
  const isRateLimited = Boolean(input.rateLimited || httpStatus === 429);
  const okStatus = !isRateLimited && httpStatus >= 200 && httpStatus < 400;
  const billedSearch = isSearch && okStatus;
  const billedMaps = isMaps && okStatus;
  const isGrounded = billedSearch || billedMaps;

  const spendUsd = estimateCallCostUsd({
    model: normModel,
    ...tokens,
    searchGrounded: billedSearch,
    mapsGrounded: billedMaps,
    status: httpStatus,
    rateLimited: isRateLimited,
  });

  ledger.minuteEvents.push({ ts: nowMs, tokens: tokens.totalTokens });
  if (ledger.minuteEvents.length > MAX_MINUTE_EVENTS) {
    ledger.minuteEvents = ledger.minuteEvents.slice(-MAX_MINUTE_EVENTS);
  }

  ledger.today.rpd += 1;
  if (isGrounded) ledger.today.groundingRpd += 1;
  ledger.today.promptTokensToday += tokens.promptTokens;
  ledger.today.outputTokensToday += tokens.outputTokens;
  ledger.today.thoughtsTokensToday += tokens.thoughtsTokens;
  ledger.today.tokensToday += tokens.totalTokens;
  ledger.today.spendTodayUsd = roundNum(ledger.today.spendTodayUsd + spendUsd, 6);

  ledger.month.callsMonth += 1;
  ledger.month.tokensMonth += tokens.totalTokens;
  ledger.month.spendMonthUsd = roundNum(ledger.month.spendMonthUsd + spendUsd, 6);

  ledger.totals.callsTotal += 1;
  ledger.totals.spendTotalUsd = roundNum(ledger.totals.spendTotalUsd + spendUsd, 6);

  if (!ledger.byApp[normApp]) ledger.byApp[normApp] = createEmptyAppStats();
  const ab = ledger.byApp[normApp];
  ab.calls += 1;
  ab.callsTotal += 1;
  ab.callsToday += 1;
  if (isRateLimited) ab.rateLimited += 1;
  ab.promptTokens += tokens.promptTokens;
  ab.outputTokens += tokens.outputTokens;
  ab.thoughtsTokens += tokens.thoughtsTokens;
  ab.tokens += tokens.totalTokens;
  ab.tokensToday += tokens.totalTokens;
  if (isGrounded) {
    ab.groundingRequests += 1;
    ab.groundingToday += 1;
  }
  ab.spendUsd = roundNum(ab.spendUsd + spendUsd, 6);
  ab.spendTotalUsd = ab.spendUsd;
  ab.spendTodayUsd = roundNum(ab.spendTodayUsd + spendUsd, 6);
  ab.lastCallAt = new Date(nowMs).toISOString();

  ledger.recentCalls.unshift({
    ts: new Date(nowMs).toISOString(),
    app: normApp,
    model: normModel,
    endpoint: normEndpoint,
    promptTokens: tokens.promptTokens,
    outputTokens: tokens.outputTokens,
    thoughtsTokens: tokens.thoughtsTokens,
    totalTokens: tokens.totalTokens,
    searchGrounded: billedSearch,
    mapsGrounded: billedMaps,
    spendUsd,
    costUsd: spendUsd,
    status: httpStatus,
    rateLimited: isRateLimited,
    serviceTier: normTier || ledger.observedServiceTier || null,
    durationMs: nonNegInt(input.durationMs, 0),
    callId,
  });
  if (ledger.recentCalls.length > MAX_RECENT_CALLS) {
    ledger.recentCalls = ledger.recentCalls.slice(0, MAX_RECENT_CALLS);
  }

  const queueItem: PendingQuotaItem = {
    callId,
    ts: nowMs,
    app: normApp,
    model: normModel,
    endpoint: normEndpoint,
    usageMetadata: rawUsage,
    serviceTier: normTier || null,
    searchGrounded: isSearch,
    mapsGrounded: isMaps,
    status: httpStatus,
    rateLimited: isRateLimited,
    durationMs: nonNegInt(input.durationMs, 0),
  };
  const queue = readPendingQueue();
  queue.push(queueItem);
  savePendingQueue(queue);

  const localSnap = buildLocalSnapshot(ledger, nowMs);
  saveLedger(ledger, true, localSnap);

  const token = getVaultToken();
  if (token) {
    void fetchCloudJson("/v1/quota/record", token, {
      method: "POST",
      body: JSON.stringify(queueItem),
    })
      .then((res) => {
        const currentQueue = readPendingQueue().filter((item) => item.callId !== callId);
        savePendingQueue(currentQueue);
        if (res && typeof res === "object" && "remaining" in res) {
          const snap = normalizeCloudSnapshot(res, { cloudSynced: true, syncSource: "cloud" });
          saveCloudCache(snap);
          emitQuotaChanged(snap, "cloud");
        }
      })
      .catch(() => {
        // Stays in deck_quota_pending_v1 for automatic retry on next sync.
      });
  }

  return localSnap;
}

export async function updateMobileQuotaConfigLive(patch: QuotaConfigPatch = {}): Promise<QuotaSnapshot> {
  const nowMs = Date.now();
  const currentMonth = utcMonthKey(nowMs);
  const ledger = readLedger(nowMs);
  const p = patch && typeof patch === "object" ? patch : {};

  if (p.tier !== undefined || p.tierSetting !== undefined) {
    ledger.config.tierSetting = normalizeTierSetting(p.tier ?? p.tierSetting);
  }
  if (p.creditPlan !== undefined && p.creditPlan !== "") {
    const nextPlan = normalizeCreditPlan(p.creditPlan);
    ledger.config.creditPlan = nextPlan;
    if (p.creditBudgetUsd === undefined && nextPlan !== "custom") {
      ledger.config.creditBudgetUsd = CREDIT_PLAN_PRESETS[nextPlan].monthlyUsd;
    }
  }
  if (p.creditBudgetUsd !== undefined && p.creditBudgetUsd !== "") {
    ledger.config.creditBudgetUsd = roundNum(nonNegNum(p.creditBudgetUsd, ledger.config.creditBudgetUsd), 4);
  }
  if (
    p.observedRemainingUsd !== undefined &&
    p.observedRemainingUsd !== "" &&
    p.observedRemainingUsd !== null
  ) {
    const obsRem = Number(p.observedRemainingUsd);
    if (Number.isFinite(obsRem) && obsRem >= 0) {
      const spendMonthRawUsd = roundNum(nonNegNum(ledger.month?.spendMonthUsd, 0), 6);
      ledger.config.manualSpentOffsetUsd = roundNum(
        Math.max(0, ledger.config.creditBudgetUsd - obsRem - spendMonthRawUsd),
        4,
      );
      ledger.config.manualSpentOffsetMonth = currentMonth;
    }
  } else if (p.manualSpentOffsetUsd !== undefined && p.manualSpentOffsetUsd !== "") {
    ledger.config.manualSpentOffsetUsd = roundNum(
      nonNegNum(p.manualSpentOffsetUsd, ledger.config.manualSpentOffsetUsd),
      4,
    );
    ledger.config.manualSpentOffsetMonth = currentMonth;
  }

  const cl = p.customLimits || p.limits || {};
  if ((cl.rpm ?? p.rpmLimit) !== undefined) {
    ledger.config.customLimits.rpm = positiveInt(cl.rpm ?? p.rpmLimit, ledger.config.customLimits.rpm);
  }
  if ((cl.tpm ?? p.tpmLimit) !== undefined) {
    ledger.config.customLimits.tpm = positiveInt(cl.tpm ?? p.tpmLimit, ledger.config.customLimits.tpm);
  }
  if ((cl.rpd ?? p.rpdLimit) !== undefined) {
    ledger.config.customLimits.rpd = positiveInt(cl.rpd ?? p.rpdLimit, ledger.config.customLimits.rpd);
  }
  if ((cl.groundingRpd ?? p.groundingRpdLimit) !== undefined) {
    ledger.config.customLimits.groundingRpd = positiveInt(
      cl.groundingRpd ?? p.groundingRpdLimit,
      ledger.config.customLimits.groundingRpd,
    );
  }

  const localSnap = buildLocalSnapshot(ledger, nowMs);
  saveLedger(ledger, false, localSnap);

  const token = getVaultToken();
  if (!token) {
    emitQuotaChanged(localSnap, "local");
    return { ...localSnap, cloudSynced: false, syncSource: "local-no-vault" };
  }

  try {
    const raw = await fetchCloudJson("/v1/quota/config", token, {
      method: "POST",
      body: JSON.stringify(patch),
    });
    const snap = normalizeCloudSnapshot(raw, { cloudSynced: true, syncSource: "cloud" });
    saveCloudCache(snap);
    emitQuotaChanged(snap, "cloud");
    return snap;
  } catch (err) {
    const fallback: QuotaSnapshot = {
      ...localSnap,
      cloudSynced: false,
      syncSource: "local-fallback",
      cloudError: err instanceof Error ? err.message : "Could not sync quota config",
    };
    emitQuotaChanged(fallback, "local");
    return fallback;
  }
}

export async function resetMobileQuotaUsageLive(
  opts: { includeConfig?: boolean; includeManualOffset?: boolean } = {},
): Promise<QuotaSnapshot> {
  const nowMs = Date.now();
  const ledger = readLedger(nowMs);
  const savedConfig = { ...ledger.config };
  const savedTier = ledger.observedServiceTier;
  const fresh = createDefaultLedger(nowMs);
  if (!opts.includeConfig) {
    fresh.config = savedConfig;
    fresh.observedServiceTier = savedTier;
    if (opts.includeManualOffset) {
      fresh.config.manualSpentOffsetUsd = 0;
      fresh.config.manualSpentOffsetMonth = utcMonthKey(nowMs);
    }
  }
  savePendingQueue([]);
  const localSnap = buildLocalSnapshot(fresh, nowMs);
  saveLedger(fresh, false, localSnap);

  const token = getVaultToken();
  if (!token) {
    memoryCloudCache = null;
    try {
      if (typeof localStorage !== "undefined") localStorage.removeItem(QUOTA_CLOUD_CACHE_KEY);
    } catch {
      // ignore
    }
    emitQuotaChanged(localSnap, "local");
    return { ...localSnap, cloudSynced: false, syncSource: "local-no-vault" };
  }

  try {
    const raw = await fetchCloudJson("/v1/quota/reset", token, {
      method: "POST",
      body: JSON.stringify(opts || {}),
    });
    const snap = normalizeCloudSnapshot(raw, { cloudSynced: true, syncSource: "cloud" });
    saveCloudCache(snap);
    emitQuotaChanged(snap, "cloud");
    return snap;
  } catch (err) {
    const fallback: QuotaSnapshot = {
      ...localSnap,
      cloudSynced: false,
      syncSource: "local-fallback",
      cloudError: err instanceof Error ? err.message : "Could not sync quota reset",
    };
    emitQuotaChanged(fallback, "local");
    return fallback;
  }
}
