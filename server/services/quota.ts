import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const MODULE_DIR = (() => {
  try {
    if (typeof import.meta?.url === "string" && import.meta.url) {
      return path.dirname(fileURLToPath(import.meta.url));
    }
  } catch {
    // fallback for CJS bundles (esbuild --format=cjs)
  }
  return typeof __dirname === "string" ? __dirname : process.cwd();
})();
const DEFAULT_LEDGER_PATH = path.resolve(MODULE_DIR, "..", "..", "..", ".deck-quota-ledger.json");

export const DECK_VAULT_URL = "https://deck-ai-vault.turantoprakbilge.workers.dev";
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

const MS_PER_MINUTE = 60_000;
const MS_PER_DAY = 86_400_000;
const MAX_CALLS_24H = 50_000;
const MAX_DAILY_BUCKETS = 90;
const MAX_MONTHLY_BUCKETS = 24;
const MAX_RECENT_CALLS = 15;
const MAX_SEEN_CALL_IDS = 5_000;
const CLOUD_CACHE_TTL_MS = 15_000;
const CLOUD_TIMEOUT_MS = 6_000;
const ALLOWED_TIERS = new Set(["auto", "free", "tier1", "custom"]);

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

export const CONSOLE_URLS = Object.freeze({
  aiStudio: "https://aistudio.google.com/usage",
  aiStudioUsage: "https://aistudio.google.com/usage",
  aiStudioBilling: "https://aistudio.google.com/billing",
  aiStudioSpend: "https://aistudio.google.com/spend",
});

export const TIER_PRESETS = Object.freeze({
  free: Object.freeze({ rpm: 15, tpm: 250_000, rpd: 1_500, groundingRpd: 500 }),
  tier1: Object.freeze({ rpm: 150, tpm: 1_000_000, rpd: 10_000, groundingRpd: 1_500 }),
});

export interface ModelPricing {
  inputPer1M: number;
  outputPer1M: number;
  thoughtsPer1M: number;
  estimated: true;
}

// Verified shared USD/1M token pricing table across all 8 Deck apps.
export const PRICING_TABLE: Readonly<Record<string, ModelPricing>> = Object.freeze({
  "gemini-4-carbon": Object.freeze({ inputPer1M: 4.0, outputPer1M: 20.0, thoughtsPer1M: 20.0, estimated: true }),
  "gemini-4-argon": Object.freeze({ inputPer1M: 4.0, outputPer1M: 20.0, thoughtsPer1M: 20.0, estimated: true }),
  "gemini-4-neon": Object.freeze({ inputPer1M: 3.0, outputPer1M: 15.0, thoughtsPer1M: 15.0, estimated: true }),
  "gemini-4-hydrogen": Object.freeze({ inputPer1M: 1.5, outputPer1M: 7.5, thoughtsPer1M: 7.5, estimated: true }),
  "gemini-4-helium": Object.freeze({ inputPer1M: 1.5, outputPer1M: 7.5, thoughtsPer1M: 7.5, estimated: true }),
  "gemini-3.8-flash-tts": Object.freeze({ inputPer1M: 0.75, outputPer1M: 18.0, thoughtsPer1M: 18.0, estimated: true }),
  "gemini-3.8-flash": Object.freeze({ inputPer1M: 0.75, outputPer1M: 3.75, thoughtsPer1M: 3.75, estimated: true }),
  "gemini-3.6-flash": Object.freeze({ inputPer1M: 0.5, outputPer1M: 2.5, thoughtsPer1M: 2.5, estimated: true }),
  "gemini-3.5-flash-lite": Object.freeze({ inputPer1M: 0.15, outputPer1M: 0.6, thoughtsPer1M: 0.6, estimated: true }),
  "gemini-2.5-pro": Object.freeze({ inputPer1M: 1.25, outputPer1M: 10.0, thoughtsPer1M: 10.0, estimated: true }),
  "gemini-2.5-flash": Object.freeze({ inputPer1M: 0.3, outputPer1M: 2.5, thoughtsPer1M: 2.5, estimated: true }),
  "gemini-2.5-flash-lite": Object.freeze({ inputPer1M: 0.1, outputPer1M: 0.4, thoughtsPer1M: 0.4, estimated: true }),
  "gemini-2.0-flash": Object.freeze({ inputPer1M: 0.1, outputPer1M: 0.4, thoughtsPer1M: 0.4, estimated: true }),
  default: Object.freeze({ inputPer1M: 1.5, outputPer1M: 7.5, thoughtsPer1M: 7.5, estimated: true }),
});

export const GROUNDING_EST_USD = Object.freeze({
  search: 0.014,
  maps: 0.014,
});

export const PRICING_NOTE =
  "Shared 8-app Google AI Studio monthly credit tracker (default $40/mo — Google AI Ultra 5x; Pro $10/mo, Ultra 20x $100/mo, or custom). " +
  "Remaining balance is estimated from real usageMetadata / interactions usage tokens across CareerDeck, SchnappDeck, VoyageDeck, " +
  "DeutschDeck, FinDeck, VitalDeck, SignalDeck & NavDeck (gemini-4-helium $1.50/$7.50, gemini-3.8-flash-tts $0.75/$18.00 per 1M; Grounding $0.014/query on 2xx/3xx). " +
  "Sync your exact remaining balance anytime from aistudio.google.com/billing.";

interface QuotaLimits {
  rpm: number;
  tpm: number;
  rpd: number;
  groundingRpd: number;
}

interface AppStats {
  calls: number;
  rateLimited: number;
  promptTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  tokens: number;
  groundingRequests: number;
  searchGrounded: number;
  mapsGrounded: number;
  spendUsd: number;
  lastCallAt: string | null;
}

interface DailyBucket {
  calls: number;
  rateLimited: number;
  promptTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  totalTokens: number;
  groundingRequests: number;
  searchGrounded: number;
  mapsGrounded: number;
  spendUsd: number;
  byApp: Record<string, AppStats>;
}

interface Call24hEntry {
  ts: number;
  app: string;
  model: string;
  promptTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  totalTokens: number;
  searchGrounded: boolean;
  mapsGrounded: boolean;
  costUsd: number;
  status: number;
  rateLimited: boolean;
  callId?: string;
}

interface RecentCallRecord {
  ts: number | string;
  iso?: string;
  app: string;
  model: string;
  endpoint: string;
  status: number;
  rateLimited: boolean;
  serviceTier: string | null;
  promptTokens: number;
  outputTokens: number;
  thoughtsTokens: number;
  totalTokens: number;
  searchGrounded: boolean;
  mapsGrounded: boolean;
  costUsd: number;
  spendUsd?: number;
  durationMs: number;
  callId?: string;
}

interface LedgerData {
  version: number;
  config: {
    tier: string;
    creditPlan: string;
    creditBudgetUsd: number;
    billingPeriod: "monthly";
    manualSpentOffsetUsd: number;
    manualSpentOffsetMonth: string;
    customLimits: QuotaLimits;
    updatedAt?: string;
  };
  observedServiceTier: string | null;
  lastServiceTierAt: number | null;
  calls24h: Call24hEntry[];
  daily: Record<string, DailyBucket>;
  monthly: Record<string, DailyBucket>;
  lifetime: {
    callsTotal: number;
    rateLimitedTotal: number;
    promptTokensTotal: number;
    outputTokensTotal: number;
    thoughtsTokensTotal: number;
    totalTokensTotal: number;
    groundingRequestsTotal: number;
    spendTotalUsd: number;
    byApp: Record<string, AppStats>;
  };
  recentCalls: RecentCallRecord[];
  seenCallIds: string[];
  unsyncedCalls: Array<Record<string, unknown>>;
  updatedAt: string;
}

export interface RecordGeminiUsageInput {
  app?: string;
  model?: string;
  endpoint?: string;
  source?: string;
  usageMetadata?: Record<string, unknown> | null;
  usage?: Record<string, unknown> | null;
  serviceTier?: string | null;
  searchGrounded?: boolean;
  mapsGrounded?: boolean;
  status?: number;
  rateLimited?: boolean;
  is429?: boolean;
  durationMs?: number;
  callId?: string;
  vaultToken?: string;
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

const GEMINI_KEY_CACHE_TTL_MS = 30_000;
let cachedRegKey = "";
let cachedRegCheckedAt = 0;
let cachedVaultKey = "";
let cachedVaultCheckedAt = 0;
let cachedVaultToken = "";
let cachedVaultTokenCheckedAt = 0;
let cloudSnapshotCache: { ts: number; data: Record<string, unknown> } | null = null;

function isCloudDisabled(): boolean {
  if (process.env.DECK_QUOTA_DISABLE_CLOUD === "1") return true;
  if (String(process.env.DECK_QUOTA_LEDGER_PATH || "").trim()) return true;
  return false;
}

function getSharedDesktopVaultPath(): string {
  if (process.platform === "win32") {
    const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local");
    return path.join(localAppData, "DeckApps", "ai-vault.json");
  }
  return path.join(os.homedir(), ".deckapps", "ai-vault.json");
}

function readSharedDesktopVault(): Record<string, unknown> {
  try {
    const vaultPath = getSharedDesktopVaultPath();
    if (!fs.existsSync(vaultPath)) return {};
    const parsed = JSON.parse(fs.readFileSync(vaultPath, "utf8")) as unknown;
    return parsed && typeof parsed === "object" && !Array.isArray(parsed)
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

function readSharedDesktopVaultGeminiKey(): string {
  const now = Date.now();
  if (cachedVaultKey && now - cachedVaultCheckedAt < GEMINI_KEY_CACHE_TTL_MS) return cachedVaultKey;
  cachedVaultCheckedAt = now;
  const vault = readSharedDesktopVault();
  cachedVaultKey = String(vault.geminiApiKey || "").trim();
  return cachedVaultKey;
}

export function resolveDesktopVaultToken(overrideToken?: string): string {
  const direct = String(overrideToken || "").trim();
  if (direct) return direct;
  const envVal = String(process.env.DECK_VAULT_TOKEN || "").trim();
  if (envVal) return envVal;
  const now = Date.now();
  if (cachedVaultToken && now - cachedVaultTokenCheckedAt < GEMINI_KEY_CACHE_TTL_MS) {
    return cachedVaultToken;
  }
  cachedVaultTokenCheckedAt = now;
  const vault = readSharedDesktopVault();
  cachedVaultToken = String(vault.vaultToken || "").trim();
  return cachedVaultToken;
}

export function saveDesktopVaultToken(token?: string | null): boolean {
  const clean = String(token || "").trim();
  if (!clean) return false;
  if (isCloudDisabled()) return false;
  try {
    const vaultPath = getSharedDesktopVaultPath();
    const current = readSharedDesktopVault();
    if (current.vaultToken === clean) {
      cachedVaultToken = clean;
      cachedVaultTokenCheckedAt = Date.now();
      return true;
    }
    const dir = path.dirname(vaultPath);
    fs.mkdirSync(dir, { recursive: true });
    const next = {
      ...current,
      vaultToken: clean,
      updatedAt: new Date().toISOString(),
    };
    const tmpPath = `${vaultPath}.tmp.${process.pid}.${crypto.randomBytes(4).toString("hex")}`;
    fs.writeFileSync(tmpPath, JSON.stringify(next, null, 2), "utf8");
    try {
      fs.renameSync(tmpPath, vaultPath);
    } catch {
      try {
        fs.unlinkSync(tmpPath);
      } catch {
        // ignore cleanup error
      }
      return false;
    }
    cachedVaultToken = clean;
    cachedVaultTokenCheckedAt = Date.now();
    return true;
  } catch {
    return false;
  }
}

function hasConfiguredGeminiKey(): boolean {
  const envVal = String(process.env.GEMINI_API_KEY || "").trim();
  if (envVal) return true;
  const now = Date.now();
  if (
    process.platform === "win32" &&
    (!cachedRegKey || now - cachedRegCheckedAt >= GEMINI_KEY_CACHE_TTL_MS)
  ) {
    cachedRegCheckedAt = now;
    try {
      const out = execFileSync("reg.exe", ["query", "HKCU\\Environment", "/v", "GEMINI_API_KEY"], {
        encoding: "utf8",
        windowsHide: true,
        timeout: 2500,
      });
      const m = /GEMINI_API_KEY\s+REG_(?:EXPAND_)?SZ\s+(.+)/i.exec(out);
      cachedRegKey = m && m[1] ? m[1].trim() : "";
    } catch {
      cachedRegKey = "";
    }
  }
  if (cachedRegKey) return true;
  return Boolean(readSharedDesktopVaultGeminiKey());
}

export function getLedgerPath(): string {
  const override = String(process.env.DECK_QUOTA_LEDGER_PATH || "").trim();
  return override ? path.resolve(override) : DEFAULT_LEDGER_PATH;
}

function toSafeNum(value: unknown, fallback = 0): number {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function toNonNegInt(value: unknown, fallback = 0): number {
  const n = Math.floor(toSafeNum(value, fallback));
  return n >= 0 ? n : fallback;
}

function toPosInt(value: unknown, fallback: number): number {
  const n = Math.floor(toSafeNum(value, fallback));
  return n > 0 ? n : fallback;
}

function round6(value: unknown): number {
  return Math.round(toSafeNum(value, 0) * 1_000_000) / 1_000_000;
}

function round1(value: unknown): number {
  return Math.round(toSafeNum(value, 0) * 10) / 10;
}

function utcDayKey(ts = Date.now()): string {
  return new Date(ts).toISOString().slice(0, 10);
}

function utcMonthKey(ts = Date.now()): string {
  return new Date(ts).toISOString().slice(0, 7);
}

function secondsUntilNextUtcMonth(nowMs = Date.now()): number {
  const d = new Date(nowMs);
  const nextMonthMs = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1, 0, 0, 0, 0);
  return Math.max(1, Math.ceil((nextMonthMs - nowMs) / 1000));
}

function normalizeCreditPlan(plan: unknown): keyof typeof CREDIT_PLAN_PRESETS {
  const clean = String(plan || "").trim().toLowerCase();
  if (Object.prototype.hasOwnProperty.call(CREDIT_PLAN_PRESETS, clean)) {
    return clean as keyof typeof CREDIT_PLAN_PRESETS;
  }
  if (clean === "pro" || clean === "ai-pro") return "ai_pro";
  if (clean === "ultra" || clean === "ultra5x" || clean === "ai_ultra") return "ai_ultra_5x";
  if (clean === "ultra20x") return "ai_ultra_20x";
  return DEFAULT_CREDIT_PLAN;
}

export function normalizeApp(app?: unknown): DeckAppSlug {
  const clean = String(app || "").trim().toLowerCase();
  if ((CANONICAL_APPS as readonly string[]).includes(clean)) return clean as DeckAppSlug;
  if (clean.includes("schnapp") || clean.includes("firsat")) return "schnappdeck";
  if (clean.includes("career")) return "careerdeck";
  if (clean.includes("voyage")) return "voyagedeck";
  if (clean.includes("deutsch") || clean.includes("mellon")) return "deutschdeck";
  if (clean.includes("fin")) return "findeck";
  if (clean.includes("vital")) return "vitaldeck";
  if (clean.includes("signal")) return "signaldeck";
  if (clean.includes("nav")) return "navdeck";
  return "deutschdeck";
}

function normalizeTierSetting(tier: unknown): string {
  const clean = String(tier || "").trim().toLowerCase();
  return ALLOWED_TIERS.has(clean) ? clean : "auto";
}

function normalizeServiceTier(tier: unknown): string | null {
  const clean = String(tier || "").trim().toLowerCase();
  return clean || null;
}

export function normalizeModelPricingKey(model?: unknown): string {
  const clean = String(model || "")
    .trim()
    .toLowerCase()
    .replace(/^gemini-api:/, "")
    .replace(/^models\//, "");
  if (Object.prototype.hasOwnProperty.call(PRICING_TABLE, clean)) return clean;
  if (clean.startsWith("gemini-4-carbon")) return "gemini-4-carbon";
  if (clean.startsWith("gemini-4-argon")) return "gemini-4-argon";
  if (clean.startsWith("gemini-4-neon")) return "gemini-4-neon";
  if (clean.startsWith("gemini-4-hydrogen") || clean.startsWith("gemini-hydrogen")) {
    return "gemini-4-hydrogen";
  }
  if (clean.startsWith("gemini-4-helium") || clean.startsWith("gemini-helium")) {
    return "gemini-4-helium";
  }
  // Check TTS models BEFORE general gemini-3.8-flash prefix!
  if (clean.startsWith("gemini-3.8-flash-tts") || clean.startsWith("gemini-3.8-flash-lite-tts")) {
    return "gemini-3.8-flash-tts";
  }
  if (clean.startsWith("gemini-3.8-flash")) return "gemini-3.8-flash";
  if (clean.startsWith("gemini-3.6-flash")) return "gemini-3.6-flash";
  if (clean.startsWith("gemini-3.5-flash-lite")) return "gemini-3.5-flash-lite";
  if (clean.startsWith("gemini-2.5-pro")) return "gemini-2.5-pro";
  if (clean.startsWith("gemini-2.5-flash-lite")) return "gemini-2.5-flash-lite";
  if (clean.startsWith("gemini-2.5-flash")) return "gemini-2.5-flash";
  if (clean.startsWith("gemini-2.0-flash")) return "gemini-2.0-flash";
  return "default";
}

function createEmptyAppStats(): AppStats {
  return {
    calls: 0,
    rateLimited: 0,
    promptTokens: 0,
    outputTokens: 0,
    thoughtsTokens: 0,
    tokens: 0,
    groundingRequests: 0,
    searchGrounded: 0,
    mapsGrounded: 0,
    spendUsd: 0,
    lastCallAt: null,
  };
}

function createEmptyByApp(): Record<string, AppStats> {
  const out: Record<string, AppStats> = {};
  for (const app of CANONICAL_APPS) {
    out[app] = createEmptyAppStats();
  }
  return out;
}

function createEmptyDailyBucket(): DailyBucket {
  return {
    calls: 0,
    rateLimited: 0,
    promptTokens: 0,
    outputTokens: 0,
    thoughtsTokens: 0,
    totalTokens: 0,
    groundingRequests: 0,
    searchGrounded: 0,
    mapsGrounded: 0,
    spendUsd: 0,
    byApp: createEmptyByApp(),
  };
}

function createDefaultLedger(now = Date.now()): LedgerData {
  return {
    version: 2,
    config: {
      tier: "auto",
      creditPlan: DEFAULT_CREDIT_PLAN,
      creditBudgetUsd: DEFAULT_CREDIT_BUDGET_USD,
      billingPeriod: "monthly",
      manualSpentOffsetUsd: 0,
      manualSpentOffsetMonth: utcMonthKey(now),
      customLimits: { ...TIER_PRESETS.tier1 },
    },
    observedServiceTier: null,
    lastServiceTierAt: null,
    calls24h: [],
    daily: {},
    monthly: {},
    lifetime: {
      callsTotal: 0,
      rateLimitedTotal: 0,
      promptTokensTotal: 0,
      outputTokensTotal: 0,
      thoughtsTokensTotal: 0,
      totalTokensTotal: 0,
      groundingRequestsTotal: 0,
      spendTotalUsd: 0,
      byApp: createEmptyByApp(),
    },
    recentCalls: [],
    seenCallIds: [],
    unsyncedCalls: [],
    updatedAt: new Date(now).toISOString(),
  };
}

function normalizeAppStats(raw: unknown): AppStats {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    calls: toNonNegInt(r.calls ?? r.callsTotal),
    rateLimited: toNonNegInt(r.rateLimited),
    promptTokens: toNonNegInt(r.promptTokens),
    outputTokens: toNonNegInt(r.outputTokens),
    thoughtsTokens: toNonNegInt(r.thoughtsTokens),
    tokens: toNonNegInt(r.tokens),
    groundingRequests: toNonNegInt(r.groundingRequests),
    searchGrounded: toNonNegInt(r.searchGrounded),
    mapsGrounded: toNonNegInt(r.mapsGrounded),
    spendUsd: round6(Math.max(0, toSafeNum(r.spendUsd ?? r.spendTotalUsd))),
    lastCallAt: typeof r.lastCallAt === "string" && r.lastCallAt ? r.lastCallAt : null,
  };
}

function normalizeByAppMap(raw: unknown): Record<string, AppStats> {
  const out = createEmptyByApp();
  if (raw && typeof raw === "object") {
    for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
      const app = normalizeApp(key);
      out[app] = normalizeAppStats(val);
    }
  }
  return out;
}

function normalizeDailyBucket(raw: unknown): DailyBucket {
  const r = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  return {
    calls: toNonNegInt(r.calls),
    rateLimited: toNonNegInt(r.rateLimited),
    promptTokens: toNonNegInt(r.promptTokens),
    outputTokens: toNonNegInt(r.outputTokens),
    thoughtsTokens: toNonNegInt(r.thoughtsTokens),
    totalTokens: toNonNegInt(r.totalTokens),
    groundingRequests: toNonNegInt(r.groundingRequests),
    searchGrounded: toNonNegInt(r.searchGrounded),
    mapsGrounded: toNonNegInt(r.mapsGrounded),
    spendUsd: round6(Math.max(0, toSafeNum(r.spendUsd))),
    byApp: normalizeByAppMap(r.byApp),
  };
}

function normalizeLedger(raw: unknown, now = Date.now()): LedgerData {
  const base = createDefaultLedger(now);
  if (!raw || typeof raw !== "object") return base;
  const r = raw as Record<string, unknown>;
  const rawVersion = Number(r.version || 1);
  const rawCfg = r.config && typeof r.config === "object" ? (r.config as Record<string, unknown>) : {};
  const rawCustom =
    rawCfg.customLimits && typeof rawCfg.customLimits === "object"
      ? (rawCfg.customLimits as Record<string, unknown>)
      : {};
  const isUntouchedV1 =
    rawVersion < 2 &&
    !rawCfg.creditPlan &&
    Number(rawCfg.creditBudgetUsd) === 300 &&
    Number(rawCfg.manualSpentOffsetUsd || 0) === 0;
  const currentMonth = utcMonthKey(now);
  const resolvedPlan = isUntouchedV1 ? DEFAULT_CREDIT_PLAN : normalizeCreditPlan(rawCfg.creditPlan);
  const resolvedBudget = isUntouchedV1
    ? DEFAULT_CREDIT_BUDGET_USD
    : Math.max(0, toSafeNum(rawCfg.creditBudgetUsd, DEFAULT_CREDIT_BUDGET_USD));
  const resolvedOffsetMonth =
    typeof rawCfg.manualSpentOffsetMonth === "string" && /^\d{4}-\d{2}$/.test(rawCfg.manualSpentOffsetMonth)
      ? rawCfg.manualSpentOffsetMonth
      : currentMonth;

  base.config = {
    tier: normalizeTierSetting(rawCfg.tier),
    creditPlan: resolvedPlan,
    creditBudgetUsd: resolvedBudget,
    billingPeriod: "monthly",
    manualSpentOffsetUsd: Math.max(0, toSafeNum(rawCfg.manualSpentOffsetUsd, 0)),
    manualSpentOffsetMonth: resolvedOffsetMonth,
    customLimits: {
      rpm: toPosInt(rawCustom.rpm ?? rawCfg.rpmLimit, TIER_PRESETS.tier1.rpm),
      tpm: toPosInt(rawCustom.tpm ?? rawCfg.tpmLimit, TIER_PRESETS.tier1.tpm),
      rpd: toPosInt(rawCustom.rpd ?? rawCfg.rpdLimit, TIER_PRESETS.tier1.rpd),
      groundingRpd: toNonNegInt(rawCustom.groundingRpd ?? rawCfg.groundingRpdLimit, TIER_PRESETS.tier1.groundingRpd),
    },
    ...(typeof rawCfg.updatedAt === "string" ? { updatedAt: rawCfg.updatedAt } : {}),
  };

  base.observedServiceTier = normalizeServiceTier(r.observedServiceTier);
  base.lastServiceTierAt = Number.isFinite(Number(r.lastServiceTierAt)) ? Number(r.lastServiceTierAt) : null;

  const cutoff24h = now - MS_PER_DAY;
  if (Array.isArray(r.calls24h)) {
    base.calls24h = r.calls24h
      .filter((c): c is Record<string, unknown> => {
        if (!c || typeof c !== "object") return false;
        const ts = Number((c as Record<string, unknown>).ts);
        return Number.isFinite(ts) && ts >= cutoff24h && ts <= now + MS_PER_MINUTE;
      })
      .slice(-MAX_CALLS_24H)
      .map((c) => ({
        ts: Number(c.ts),
        app: normalizeApp(c.app),
        model: String(c.model || "unknown"),
        promptTokens: toNonNegInt(c.promptTokens),
        outputTokens: toNonNegInt(c.outputTokens),
        thoughtsTokens: toNonNegInt(c.thoughtsTokens),
        totalTokens: toNonNegInt(c.totalTokens),
        searchGrounded: Boolean(c.searchGrounded),
        mapsGrounded: Boolean(c.mapsGrounded),
        costUsd: round6(Math.max(0, toSafeNum(c.costUsd))),
        status: toNonNegInt(c.status),
        rateLimited: Boolean(c.rateLimited),
        ...(typeof c.callId === "string" && c.callId ? { callId: c.callId } : {}),
      }));
  }

  if (r.daily && typeof r.daily === "object") {
    const dailyRec = r.daily as Record<string, unknown>;
    const keys = Object.keys(dailyRec).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k)).sort();
    for (const k of keys.slice(-MAX_DAILY_BUCKETS)) {
      base.daily[k] = normalizeDailyBucket(dailyRec[k]);
    }
  }

  if (r.monthly && typeof r.monthly === "object") {
    const monthlyRec = r.monthly as Record<string, unknown>;
    const mKeys = Object.keys(monthlyRec).filter((k) => /^\d{4}-\d{2}$/.test(k)).sort();
    for (const mk of mKeys.slice(-MAX_MONTHLY_BUCKETS)) {
      base.monthly[mk] = normalizeDailyBucket(monthlyRec[mk]);
    }
  } else {
    for (const [dk, db] of Object.entries(base.daily)) {
      const mk = dk.slice(0, 7);
      if (!base.monthly[mk]) base.monthly[mk] = createEmptyDailyBucket();
      const mb = base.monthly[mk];
      mb.calls += db.calls;
      mb.rateLimited += db.rateLimited;
      mb.promptTokens += db.promptTokens;
      mb.outputTokens += db.outputTokens;
      mb.thoughtsTokens += db.thoughtsTokens;
      mb.totalTokens += db.totalTokens;
      mb.groundingRequests += db.groundingRequests;
      mb.searchGrounded += db.searchGrounded;
      mb.mapsGrounded += db.mapsGrounded;
      mb.spendUsd = round6(mb.spendUsd + db.spendUsd);
      for (const [app, st] of Object.entries(db.byApp || {})) {
        if (!mb.byApp[app]) mb.byApp[app] = createEmptyAppStats();
        mb.byApp[app].calls += st.calls;
        mb.byApp[app].rateLimited += st.rateLimited;
        mb.byApp[app].promptTokens += st.promptTokens;
        mb.byApp[app].outputTokens += st.outputTokens;
        mb.byApp[app].thoughtsTokens += st.thoughtsTokens;
        mb.byApp[app].tokens += st.tokens;
        mb.byApp[app].groundingRequests += st.groundingRequests;
        mb.byApp[app].searchGrounded += st.searchGrounded;
        mb.byApp[app].mapsGrounded += st.mapsGrounded;
        mb.byApp[app].spendUsd = round6(mb.byApp[app].spendUsd + st.spendUsd);
        if (st.lastCallAt && (!mb.byApp[app].lastCallAt || st.lastCallAt > mb.byApp[app].lastCallAt)) {
          mb.byApp[app].lastCallAt = st.lastCallAt;
        }
      }
    }
  }

  const rawLife = r.lifetime && typeof r.lifetime === "object" ? (r.lifetime as Record<string, unknown>) : {};
  base.lifetime = {
    callsTotal: toNonNegInt(rawLife.callsTotal),
    rateLimitedTotal: toNonNegInt(rawLife.rateLimitedTotal),
    promptTokensTotal: toNonNegInt(rawLife.promptTokensTotal),
    outputTokensTotal: toNonNegInt(rawLife.outputTokensTotal),
    thoughtsTokensTotal: toNonNegInt(rawLife.thoughtsTokensTotal),
    totalTokensTotal: toNonNegInt(rawLife.totalTokensTotal),
    groundingRequestsTotal: toNonNegInt(rawLife.groundingRequestsTotal),
    spendTotalUsd: round6(Math.max(0, toSafeNum(rawLife.spendTotalUsd))),
    byApp: normalizeByAppMap(rawLife.byApp),
  };

  if (Array.isArray(r.recentCalls)) {
    base.recentCalls = (r.recentCalls as RecentCallRecord[]).slice(0, MAX_RECENT_CALLS);
  }

  if (Array.isArray(r.seenCallIds)) {
    base.seenCallIds = r.seenCallIds
      .filter((id): id is string => typeof id === "string" && id.trim().length > 0)
      .slice(-MAX_SEEN_CALL_IDS);
  }
  if (Array.isArray(r.unsyncedCalls)) {
    base.unsyncedCalls = r.unsyncedCalls
      .filter((c): c is Record<string, unknown> => Boolean(c && typeof c === "object" && String((c as Record<string, unknown>).callId || "").trim()))
      .slice(-500);
  }

  base.updatedAt = typeof r.updatedAt === "string" && r.updatedAt ? r.updatedAt : base.updatedAt;
  return base;
}

function readLedger(now = Date.now()): LedgerData {
  const ledgerPath = getLedgerPath();
  try {
    if (!fs.existsSync(ledgerPath)) return createDefaultLedger(now);
    const rawText = fs.readFileSync(ledgerPath, "utf8");
    if (!rawText.trim()) return createDefaultLedger(now);
    return normalizeLedger(JSON.parse(rawText), now);
  } catch {
    return createDefaultLedger(now);
  }
}

function sleepSync(ms: number): void {
  const sab = new SharedArrayBuffer(4);
  Atomics.wait(new Int32Array(sab), 0, 0, ms);
}

function writeLedgerAtomic(ledger: LedgerData): void {
  const ledgerPath = getLedgerPath();
  const dir = path.dirname(ledgerPath);
  fs.mkdirSync(dir, { recursive: true });

  ledger.updatedAt = new Date().toISOString();
  const payload = JSON.stringify(ledger, null, 2);
  const tmpPath = `${ledgerPath}.tmp.${process.pid}.${crypto.randomBytes(4).toString("hex")}`;
  fs.writeFileSync(tmpPath, payload, "utf8");

  const delays = [15, 30, 50, 80, 120];
  let lastErr: unknown = null;
  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    try {
      fs.renameSync(tmpPath, ledgerPath);
      return;
    } catch (err) {
      lastErr = err;
      const code = (err as NodeJS.ErrnoException | undefined)?.code;
      if ((code === "EPERM" || code === "EBUSY" || code === "EACCES") && attempt < delays.length) {
        sleepSync(delays[attempt]);
        continue;
      }
      break;
    }
  }
  try {
    fs.unlinkSync(tmpPath);
  } catch {
    // ignore cleanup failure
  }
  throw lastErr;
}

/**
 * Dual token parser supporting BOTH:
 *  - generateContent `usageMetadata` (promptTokenCount+toolUsePromptTokenCount, candidatesTokenCount, thoughtsTokenCount, totalTokenCount)
 *  - v1/v1beta/interactions `usage` (total_input_tokens/input_tokens, total_output_tokens/output_tokens, total_thought_tokens, total_tokens)
 */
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
      toNonNegInt(u.promptTokenCount ?? u.prompt_token_count) +
      toNonNegInt(u.toolUsePromptTokenCount ?? u.tool_use_prompt_token_count);
    outputTokens = toNonNegInt(u.candidatesTokenCount ?? u.candidates_token_count);
    thoughtsTokens = toNonNegInt(u.thoughtsTokenCount ?? u.thoughts_token_count);
    reportedTotal = toNonNegInt(u.totalTokenCount ?? u.total_token_count);
  } else if (hasInteractions) {
    promptTokens = toNonNegInt(u.total_input_tokens ?? u.input_tokens);
    outputTokens = toNonNegInt(u.total_output_tokens ?? u.output_tokens);
    thoughtsTokens = toNonNegInt(u.total_thought_tokens);
    reportedTotal = toNonNegInt(u.total_tokens);
  }

  const totalTokens = Math.max(reportedTotal, promptTokens + outputTokens + thoughtsTokens);
  return { promptTokens, outputTokens, thoughtsTokens, totalTokens };
}

export function estimateCostUsd(params: {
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
  const pricing = PRICING_TABLE[key] || PRICING_TABLE.default;
  const tokenCost =
    (params.promptTokens * pricing.inputPer1M +
      params.outputTokens * pricing.outputPer1M +
      params.thoughtsTokens * pricing.thoughtsPer1M) /
    1_000_000;
  const status = toNonNegInt(params.status, 200);
  const okStatus = !params.rateLimited && status >= 200 && status < 400;
  const groundingCost = okStatus
    ? (params.searchGrounded ? GROUNDING_EST_USD.search : 0) +
      (params.mapsGrounded ? GROUNDING_EST_USD.maps : 0)
    : 0;
  return round6(tokenCost + groundingCost);
}

function resolveEffectiveTier(config: LedgerData["config"], observedServiceTier: string | null) {
  const tierSetting = normalizeTierSetting(config?.tier);
  if (tierSetting === "free") {
    return { serviceTier: "free", tierSetting, limits: { ...TIER_PRESETS.free } };
  }
  if (tierSetting === "tier1") {
    return { serviceTier: observedServiceTier || "tier1", tierSetting, limits: { ...TIER_PRESETS.tier1 } };
  }
  if (tierSetting === "custom") {
    const c = config?.customLimits || TIER_PRESETS.tier1;
    return {
      serviceTier: "custom",
      tierSetting,
      limits: {
        rpm: toPosInt(c.rpm, TIER_PRESETS.tier1.rpm),
        tpm: toPosInt(c.tpm, TIER_PRESETS.tier1.tpm),
        rpd: toPosInt(c.rpd, TIER_PRESETS.tier1.rpd),
        groundingRpd: toNonNegInt(c.groundingRpd, TIER_PRESETS.tier1.groundingRpd),
      },
    };
  }
  const isPaidTier =
    observedServiceTier === "standard" ||
    observedServiceTier === "priority" ||
    observedServiceTier === "tier1";
  if (isPaidTier) {
    return {
      serviceTier: observedServiceTier,
      tierSetting: "auto",
      limits: { ...TIER_PRESETS.tier1 },
    };
  }
  return {
    serviceTier: observedServiceTier || "free",
    tierSetting: "auto",
    limits: { ...TIER_PRESETS.free },
  };
}

function calcRemainingPct(limit: number, used: number): number {
  if (!Number.isFinite(limit) || limit <= 0) return 0;
  return round1(Math.max(0, Math.min(100, ((limit - used) / limit) * 100)));
}

function applyStatsDelta(
  target: AppStats,
  delta: {
    promptTokens: number;
    outputTokens: number;
    thoughtsTokens: number;
    totalTokens: number;
    isGrounded: boolean;
    searchGrounded: boolean;
    mapsGrounded: boolean;
    costUsd: number;
    isRateLimited: boolean;
    iso: string;
  },
): void {
  target.calls += 1;
  if (delta.isRateLimited) target.rateLimited += 1;
  target.promptTokens += delta.promptTokens;
  target.outputTokens += delta.outputTokens;
  target.thoughtsTokens += delta.thoughtsTokens;
  target.tokens += delta.totalTokens;
  if (delta.isGrounded) target.groundingRequests += 1;
  if (delta.searchGrounded) target.searchGrounded += 1;
  if (delta.mapsGrounded) target.mapsGrounded += 1;
  target.spendUsd = round6(target.spendUsd + delta.costUsd);
  target.lastCallAt = delta.iso;
}

async function fetchCloudQuotaJson(
  endpoint: string,
  token: string,
  init: RequestInit = {},
): Promise<Record<string, unknown>> {
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), CLOUD_TIMEOUT_MS);
  try {
    const res = await fetch(`${DECK_VAULT_URL}${endpoint}`, {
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
      throw new Error("Cloud quota returned invalid JSON.");
    }
    return json as Record<string, unknown>;
  } finally {
    clearTimeout(timer);
  }
}

function pushRecordToCloudAsync(payload: Record<string, unknown>, overrideToken?: string): void {
  if (isCloudDisabled()) return;
  const token = resolveDesktopVaultToken(overrideToken);
  if (!token) return;
  cloudSnapshotCache = null;
  const sentId = String(payload.callId || "").trim();
  void fetchCloudQuotaJson("/v1/quota/record", token, {
    method: "POST",
    body: JSON.stringify(payload),
  })
    .then(() => {
      if (!sentId) return;
      try {
        const cur = readLedger(Date.now());
        const nextUnsynced = cur.unsyncedCalls.filter((c) => String(c.callId || "") !== sentId);
        if (nextUnsynced.length !== cur.unsyncedCalls.length) {
          cur.unsyncedCalls = nextUnsynced;
          writeLedgerAtomic(cur);
        }
      } catch {}
    })
    .catch(() => {
      // Stays in unsyncedCalls for automatic retry on next sync.
    });
}

function enrichSnapshotWithCanonicalApps(
  raw: Record<string, unknown>,
  meta: {
    configuredFallback: boolean;
    cloudSynced: boolean;
    syncSource: string;
    cloudError?: string | null;
  },
): Record<string, unknown> {
  const rawByApp =
    raw.byApp && typeof raw.byApp === "object" ? (raw.byApp as Record<string, unknown>) : {};
  const byApp: Record<string, Record<string, unknown>> = {};
  for (const app of CANONICAL_APPS) {
    const entry =
      rawByApp[app] && typeof rawByApp[app] === "object"
        ? (rawByApp[app] as Record<string, unknown>)
        : {};
    const calls = toNonNegInt(entry.calls ?? entry.callsTotal);
    const callsToday = toNonNegInt(entry.callsToday);
    const tokens = toNonNegInt(entry.tokens);
    const tokensToday = toNonNegInt(entry.tokensToday);
    const spendUsd = round6(toSafeNum(entry.spendUsd ?? entry.spendTotalUsd));
    const spendTodayUsd = round6(toSafeNum(entry.spendTodayUsd));
    const groundingRequests = toNonNegInt(entry.groundingRequests);
    const groundingToday = toNonNegInt(entry.groundingToday);
    byApp[app] = {
      calls,
      callsTotal: calls,
      callsToday,
      rateLimited: toNonNegInt(entry.rateLimited),
      tokens,
      tokensToday,
      promptTokens: toNonNegInt(entry.promptTokens),
      outputTokens: toNonNegInt(entry.outputTokens),
      thoughtsTokens: toNonNegInt(entry.thoughtsTokens),
      groundingRequests,
      groundingToday,
      spendUsd,
      spendTotalUsd: spendUsd,
      spendTodayUsd,
      lastCallAt: typeof entry.lastCallAt === "string" ? entry.lastCallAt : null,
    };
  }

  return {
    ...raw,
    configured: typeof raw.configured === "boolean" ? raw.configured || meta.configuredFallback : meta.configuredFallback,
    byApp,
    cloudSynced: meta.cloudSynced,
    syncSource: meta.syncSource,
    cloudError: meta.cloudError ?? null,
    creditPlans: raw.creditPlans || CREDIT_PLAN_PRESETS,
    consoleUrls: raw.consoleUrls || { ...CONSOLE_URLS },
    pricingNote: typeof raw.pricingNote === "string" && raw.pricingNote ? raw.pricingNote : PRICING_NOTE,
  };
}

export function recordGeminiUsage(input: RecordGeminiUsageInput = {}): RecentCallRecord | null {
  const now = Date.now();
  const iso = new Date(now).toISOString();
  const day = utcDayKey(now);
  const normApp = normalizeApp(input.app ?? "deutschdeck");
  const normModel = String(input.model || "gemini-4-helium").trim();
  const normEndpoint = String(input.endpoint || input.source || "generateContent").trim();
  const normStatus = toNonNegInt(input.status, 0);
  const isRateLimited = Boolean(input.rateLimited || input.is429 || normStatus === 429);
  const normServiceTier = normalizeServiceTier(input.serviceTier);
  const isSearch = Boolean(input.searchGrounded);
  const isMaps = Boolean(input.mapsGrounded);
  const okStatus = !isRateLimited && normStatus >= 200 && normStatus < 400;
  const billedSearch = isSearch && okStatus;
  const billedMaps = isMaps && okStatus;
  const billedGrounded = billedSearch || billedMaps;
  const safeDurationMs = toNonNegInt(input.durationMs, 0);

  const rawUsage = input.usageMetadata ?? input.usage ?? null;
  const tokens = extractUsageTokens(rawUsage);
  const costUsd = estimateCostUsd({
    model: normModel,
    ...tokens,
    searchGrounded: billedSearch,
    mapsGrounded: billedMaps,
    status: normStatus,
    rateLimited: isRateLimited,
  });

  const callId =
    typeof input.callId === "string" && input.callId.trim()
      ? input.callId.trim()
      : `${now}|${normApp}|${normModel}|${tokens.totalTokens}|${crypto.randomBytes(3).toString("hex")}`;

  const ledger = readLedger(now);
  if (ledger.seenCallIds.includes(callId)) {
    return null;
  }

  ledger.seenCallIds.push(callId);
  if (ledger.seenCallIds.length > MAX_SEEN_CALL_IDS) {
    ledger.seenCallIds = ledger.seenCallIds.slice(-MAX_SEEN_CALL_IDS);
  }

  if (normServiceTier) {
    ledger.observedServiceTier = normServiceTier;
    ledger.lastServiceTierAt = now;
  }

  ledger.calls24h.push({
    ts: now,
    app: normApp,
    model: normModel,
    promptTokens: tokens.promptTokens,
    outputTokens: tokens.outputTokens,
    thoughtsTokens: tokens.thoughtsTokens,
    totalTokens: tokens.totalTokens,
    searchGrounded: billedSearch,
    mapsGrounded: billedMaps,
    costUsd,
    status: normStatus,
    rateLimited: isRateLimited,
    callId,
  });
  if (ledger.calls24h.length > MAX_CALLS_24H) {
    ledger.calls24h = ledger.calls24h.slice(-MAX_CALLS_24H);
  }

  if (!ledger.daily[day]) ledger.daily[day] = createEmptyDailyBucket();
  const dayBucket = ledger.daily[day];
  dayBucket.calls += 1;
  if (isRateLimited) dayBucket.rateLimited += 1;
  dayBucket.promptTokens += tokens.promptTokens;
  dayBucket.outputTokens += tokens.outputTokens;
  dayBucket.thoughtsTokens += tokens.thoughtsTokens;
  dayBucket.totalTokens += tokens.totalTokens;
  if (billedGrounded) dayBucket.groundingRequests += 1;
  if (billedSearch) dayBucket.searchGrounded += 1;
  if (billedMaps) dayBucket.mapsGrounded += 1;
  dayBucket.spendUsd = round6(dayBucket.spendUsd + costUsd);
  if (!dayBucket.byApp[normApp]) dayBucket.byApp[normApp] = createEmptyAppStats();
  applyStatsDelta(dayBucket.byApp[normApp], {
    ...tokens,
    isGrounded: billedGrounded,
    searchGrounded: billedSearch,
    mapsGrounded: billedMaps,
    costUsd,
    isRateLimited,
    iso,
  });

  const life = ledger.lifetime;
  life.callsTotal += 1;
  if (isRateLimited) life.rateLimitedTotal += 1;
  life.promptTokensTotal += tokens.promptTokens;
  life.outputTokensTotal += tokens.outputTokens;
  life.thoughtsTokensTotal += tokens.thoughtsTokens;
  life.totalTokensTotal += tokens.totalTokens;
  if (billedGrounded) life.groundingRequestsTotal += 1;
  life.spendTotalUsd = round6(life.spendTotalUsd + costUsd);
  if (!life.byApp[normApp]) life.byApp[normApp] = createEmptyAppStats();
  applyStatsDelta(life.byApp[normApp], {
    ...tokens,
    isGrounded: billedGrounded,
    searchGrounded: billedSearch,
    mapsGrounded: billedMaps,
    costUsd,
    isRateLimited,
    iso,
  });

  if (!ledger.monthly) ledger.monthly = {};
  const month = utcMonthKey(now);
  if (!ledger.monthly[month]) ledger.monthly[month] = createEmptyDailyBucket();
  const monthBucket = ledger.monthly[month];
  monthBucket.calls += 1;
  if (isRateLimited) monthBucket.rateLimited += 1;
  monthBucket.promptTokens += tokens.promptTokens;
  monthBucket.outputTokens += tokens.outputTokens;
  monthBucket.thoughtsTokens += tokens.thoughtsTokens;
  monthBucket.totalTokens += tokens.totalTokens;
  if (billedGrounded) monthBucket.groundingRequests += 1;
  if (billedSearch) monthBucket.searchGrounded += 1;
  if (billedMaps) monthBucket.mapsGrounded += 1;
  monthBucket.spendUsd = round6(monthBucket.spendUsd + costUsd);
  if (!monthBucket.byApp[normApp]) monthBucket.byApp[normApp] = createEmptyAppStats();
  applyStatsDelta(monthBucket.byApp[normApp], {
    ...tokens,
    isGrounded: billedGrounded,
    searchGrounded: billedSearch,
    mapsGrounded: billedMaps,
    costUsd,
    isRateLimited,
    iso,
  });

  const monthlyKeys = Object.keys(ledger.monthly).sort();
  if (monthlyKeys.length > MAX_MONTHLY_BUCKETS) {
    for (const oldMk of monthlyKeys.slice(0, monthlyKeys.length - MAX_MONTHLY_BUCKETS)) {
      delete ledger.monthly[oldMk];
    }
  }

  const dailyKeys = Object.keys(ledger.daily).sort();
  if (dailyKeys.length > MAX_DAILY_BUCKETS) {
    for (const oldKey of dailyKeys.slice(0, dailyKeys.length - MAX_DAILY_BUCKETS)) {
      delete ledger.daily[oldKey];
    }
  }

  const callRecord: RecentCallRecord = {
    ts: now,
    iso,
    app: normApp,
    model: normModel,
    endpoint: normEndpoint,
    status: normStatus,
    rateLimited: isRateLimited,
    serviceTier: normServiceTier || ledger.observedServiceTier || null,
    promptTokens: tokens.promptTokens,
    outputTokens: tokens.outputTokens,
    thoughtsTokens: tokens.thoughtsTokens,
    totalTokens: tokens.totalTokens,
    searchGrounded: billedSearch,
    mapsGrounded: billedMaps,
    costUsd,
    durationMs: safeDurationMs,
    callId,
  };
  ledger.recentCalls = [callRecord, ...ledger.recentCalls].slice(0, MAX_RECENT_CALLS);

  const cloudPayload: Record<string, unknown> = {
    callId,
    ts: now,
    app: normApp,
    model: normModel,
    endpoint: normEndpoint,
    usageMetadata: rawUsage,
    serviceTier: normServiceTier,
    searchGrounded: isSearch,
    mapsGrounded: isMaps,
    status: normStatus,
    rateLimited: isRateLimited,
    durationMs: safeDurationMs,
  };
  if (!isCloudDisabled()) {
    ledger.unsyncedCalls = [...ledger.unsyncedCalls, cloudPayload].slice(-500);
  }
  writeLedgerAtomic(ledger);

  pushRecordToCloudAsync(cloudPayload, input.vaultToken);

  return callRecord;
}

export function getQuotaSnapshot(extraSourcesMeta: unknown = null): Record<string, unknown> {
  const now = Date.now();
  const ledger = readLedger(now);
  const today = utcDayKey(now);
  const todayBucket = ledger.daily[today] || createEmptyDailyBucket();

  const minuteCutoff = now - MS_PER_MINUTE;
  let rpmUsed = 0;
  let tpmUsed = 0;
  let oldestMinuteTs: number | null = null;
  for (const c of ledger.calls24h) {
    if (c.ts >= minuteCutoff) {
      rpmUsed += 1;
      tpmUsed += c.totalTokens;
      if (oldestMinuteTs === null || c.ts < oldestMinuteTs) {
        oldestMinuteTs = c.ts;
      }
    }
  }

  const { serviceTier, tierSetting, limits } = resolveEffectiveTier(
    ledger.config,
    ledger.observedServiceTier,
  );
  const month = utcMonthKey(now);
  const monthBucket = ledger.monthly?.[month] || createEmptyDailyBucket();
  const creditPlan = normalizeCreditPlan(ledger.config.creditPlan);
  const creditPlanMeta = CREDIT_PLAN_PRESETS[creditPlan] || CREDIT_PLAN_PRESETS.ai_ultra_5x;
  const rpdUsed = todayBucket.calls;
  const groundingRpdUsed = todayBucket.groundingRequests;
  const creditBudgetUsd = round6(Math.max(0, toSafeNum(ledger.config.creditBudgetUsd, DEFAULT_CREDIT_BUDGET_USD)));
  const activeMonthlyOffsetUsd =
    ledger.config.manualSpentOffsetMonth === month
      ? round6(Math.max(0, toSafeNum(ledger.config.manualSpentOffsetUsd, 0)))
      : 0;
  const spendMonthRawUsd = round6(monthBucket.spendUsd);
  const spendMonthUsd = round6(spendMonthRawUsd + activeMonthlyOffsetUsd);
  const rawSpendTotalUsd = round6(ledger.lifetime.spendTotalUsd);
  const spendTotalUsd = round6(rawSpendTotalUsd + activeMonthlyOffsetUsd);
  const creditRemainingUsd = round6(Math.max(0, creditBudgetUsd - spendMonthUsd));

  const d = new Date(now);
  const nextUtcMidnight = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0, 0);
  const resetMinuteSec =
    oldestMinuteTs !== null
      ? Math.max(1, Math.min(60, Math.ceil((oldestMinuteTs + MS_PER_MINUTE - now) / 1000)))
      : 0;
  const resetDaySec = Math.max(1, Math.ceil((nextUtcMidnight - now) / 1000));
  const resetMonthSec = secondsUntilNextUtcMonth(now);

  const byApp: Record<string, Record<string, unknown>> = {};
  for (const app of CANONICAL_APPS) {
    const lifeApp = ledger.lifetime.byApp[app] || createEmptyAppStats();
    const dayApp = todayBucket.byApp[app] || createEmptyAppStats();
    byApp[app] = {
      calls: lifeApp.calls,
      callsTotal: lifeApp.calls,
      callsToday: dayApp.calls,
      rateLimited: lifeApp.rateLimited,
      tokens: lifeApp.tokens,
      tokensToday: dayApp.tokens,
      promptTokens: lifeApp.promptTokens,
      outputTokens: lifeApp.outputTokens,
      thoughtsTokens: lifeApp.thoughtsTokens,
      groundingRequests: lifeApp.groundingRequests,
      groundingToday: dayApp.groundingRequests,
      spendUsd: round6(lifeApp.spendUsd),
      spendTotalUsd: round6(lifeApp.spendUsd),
      spendTodayUsd: round6(dayApp.spendUsd),
      lastCallAt: lifeApp.lastCallAt,
    };
  }

  return {
    configured: hasConfiguredGeminiKey(),
    serviceTier,
    tierSetting,
    observedServiceTier: ledger.observedServiceTier || null,
    limits,
    used: {
      rpm: rpmUsed,
      tpm: tpmUsed,
      rpd: rpdUsed,
      groundingRpd: groundingRpdUsed,
      tokensToday: todayBucket.totalTokens,
      promptTokensToday: todayBucket.promptTokens,
      outputTokensToday: todayBucket.outputTokens,
      thoughtsTokensToday: todayBucket.thoughtsTokens,
      spendTodayUsd: round6(todayBucket.spendUsd),
      spendMonthRawUsd,
      spendMonthUsd,
      callsMonth: monthBucket.calls,
      tokensMonth: monthBucket.totalTokens,
      spendTotalUsd,
      rawSpendTotalUsd,
      callsTotal: ledger.lifetime.callsTotal,
    },
    remaining: {
      rpm: Math.max(0, limits.rpm - rpmUsed),
      tpm: Math.max(0, limits.tpm - tpmUsed),
      rpd: Math.max(0, limits.rpd - rpdUsed),
      groundingRpd: Math.max(0, limits.groundingRpd - groundingRpdUsed),
      rpmPct: calcRemainingPct(limits.rpm, rpmUsed),
      tpmPct: calcRemainingPct(limits.tpm, tpmUsed),
      rpdPct: calcRemainingPct(limits.rpd, rpdUsed),
      groundingRpdPct: calcRemainingPct(limits.groundingRpd, groundingRpdUsed),
      creditUsd: creditRemainingUsd,
      creditPct: calcRemainingPct(creditBudgetUsd, spendMonthUsd),
    },
    resetInSec: {
      minute: resetMinuteSec,
      day: resetDaySec,
      month: resetMonthSec,
    },
    creditPlan,
    creditPlanLabel: creditPlanMeta.label,
    creditPlanLabelEn: creditPlanMeta.labelEn,
    creditPlans: CREDIT_PLAN_PRESETS,
    billingPeriod: "monthly",
    billingMonth: month,
    creditBudgetUsd,
    manualSpentOffsetUsd: activeMonthlyOffsetUsd,
    byApp,
    recentCalls: ledger.recentCalls.map((c) => ({
      ...c,
      ts:
        typeof c.iso === "string" && c.iso
          ? c.iso
          : typeof c.ts === "number"
            ? new Date(c.ts).toISOString()
            : String(c.ts || ""),
      spendUsd: round6(toSafeNum(c.spendUsd ?? c.costUsd, 0)),
    })),
    pricingNote: PRICING_NOTE,
    consoleUrls: { ...CONSOLE_URLS },
    updatedAt: ledger.updatedAt,
    sources: extraSourcesMeta,
    cloudSynced: false,
    syncSource: isCloudDisabled() ? "local-offline" : "local",
    cloudError: null,
  };
}

export async function getQuotaSnapshotLive(opts: {
  vaultToken?: string;
  refresh?: boolean;
  extraSourcesMeta?: unknown;
} = {}): Promise<Record<string, unknown>> {
  if (opts.vaultToken) {
    saveDesktopVaultToken(opts.vaultToken);
  }
  const localConfigured = hasConfiguredGeminiKey();
  const local = getQuotaSnapshot(opts.extraSourcesMeta);

  if (isCloudDisabled()) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-offline",
    });
  }

  const token = resolveDesktopVaultToken(opts.vaultToken);
  if (!token) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-no-vault",
    });
  }

  if (!opts.refresh && cloudSnapshotCache && Date.now() - cloudSnapshotCache.ts < CLOUD_CACHE_TTL_MS) {
    return enrichSnapshotWithCanonicalApps(cloudSnapshotCache.data, {
      configuredFallback: localConfigured,
      cloudSynced: true,
      syncSource: "cloud-cache",
    });
  }

  try {
    // Flush any queued desktop calls first (including calls made before vaultToken was configured)
    while (true) {
      const curLedger = readLedger(Date.now());
      if (curLedger.unsyncedCalls.length === 0) break;
      const batch = curLedger.unsyncedCalls.slice(0, 200);
      const batchIds = new Set(batch.map((c) => String(c.callId || "").trim()).filter(Boolean));
      await fetchCloudQuotaJson("/v1/quota/record", token, {
        method: "POST",
        body: JSON.stringify({ calls: batch }),
      });
      const after = readLedger(Date.now());
      after.unsyncedCalls = after.unsyncedCalls.filter((c) => !batchIds.has(String(c.callId || "").trim()));
      writeLedgerAtomic(after);
      if (curLedger.unsyncedCalls.length <= batch.length) break;
    }

    const cloud = await fetchCloudQuotaJson("/v1/quota", token, { method: "GET" });
    cloudSnapshotCache = { ts: Date.now(), data: cloud };
    return enrichSnapshotWithCanonicalApps(cloud, {
      configuredFallback: localConfigured,
      cloudSynced: true,
      syncSource: "cloud",
    });
  } catch (err) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-fallback",
      cloudError: err instanceof Error ? err.message : "Cloud quota unavailable",
    });
  }
}

export function updateQuotaConfig(patch: QuotaConfigPatch = {}): Record<string, unknown> {
  const now = Date.now();
  const currentMonth = utcMonthKey(now);
  const ledger = readLedger(now);
  const p = patch && typeof patch === "object" ? patch : {};

  if (p.tier !== undefined || p.tierSetting !== undefined) {
    ledger.config.tier = normalizeTierSetting(p.tier ?? p.tierSetting);
  }
  if (p.creditPlan !== undefined && p.creditPlan !== "") {
    const nextPlan = normalizeCreditPlan(p.creditPlan);
    ledger.config.creditPlan = nextPlan;
    if (p.creditBudgetUsd === undefined && nextPlan !== "custom") {
      ledger.config.creditBudgetUsd = CREDIT_PLAN_PRESETS[nextPlan].monthlyUsd;
    }
  }
  if (p.creditBudgetUsd !== undefined && p.creditBudgetUsd !== "") {
    const val = Number(p.creditBudgetUsd);
    if (Number.isFinite(val) && val >= 0) ledger.config.creditBudgetUsd = round6(val);
  }
  if (
    p.observedRemainingUsd !== undefined &&
    p.observedRemainingUsd !== "" &&
    p.observedRemainingUsd !== null
  ) {
    const obsRem = Number(p.observedRemainingUsd);
    if (Number.isFinite(obsRem) && obsRem >= 0) {
      const spendMonthRawUsd = round6(ledger.monthly?.[currentMonth]?.spendUsd || 0);
      ledger.config.manualSpentOffsetUsd = round6(
        Math.max(0, ledger.config.creditBudgetUsd - obsRem - spendMonthRawUsd),
      );
      ledger.config.manualSpentOffsetMonth = currentMonth;
    }
  } else if (p.manualSpentOffsetUsd !== undefined && p.manualSpentOffsetUsd !== "") {
    const val = Number(p.manualSpentOffsetUsd);
    if (Number.isFinite(val) && val >= 0) {
      ledger.config.manualSpentOffsetUsd = round6(val);
      ledger.config.manualSpentOffsetMonth = currentMonth;
    }
  }
  ledger.config.billingPeriod = "monthly";
  ledger.config.updatedAt = new Date(now).toISOString();

  const limitSrc = p.customLimits || p.limits || {};
  const rpm = p.rpmLimit ?? limitSrc.rpm;
  const tpm = p.tpmLimit ?? limitSrc.tpm;
  const rpd = p.rpdLimit ?? limitSrc.rpd;
  const groundingRpd = p.groundingRpdLimit ?? limitSrc.groundingRpd;

  if (rpm !== undefined) ledger.config.customLimits.rpm = toPosInt(rpm, ledger.config.customLimits.rpm);
  if (tpm !== undefined) ledger.config.customLimits.tpm = toPosInt(tpm, ledger.config.customLimits.tpm);
  if (rpd !== undefined) ledger.config.customLimits.rpd = toPosInt(rpd, ledger.config.customLimits.rpd);
  if (groundingRpd !== undefined) {
    ledger.config.customLimits.groundingRpd = toNonNegInt(groundingRpd, ledger.config.customLimits.groundingRpd);
  }

  writeLedgerAtomic(ledger);
  cloudSnapshotCache = null;
  return getQuotaSnapshot();
}

export async function updateQuotaConfigLive(
  patch: QuotaConfigPatch = {},
  opts: { vaultToken?: string } = {},
): Promise<Record<string, unknown>> {
  if (opts.vaultToken) {
    saveDesktopVaultToken(opts.vaultToken);
  }
  const localConfigured = hasConfiguredGeminiKey();
  const local = updateQuotaConfig(patch);

  if (isCloudDisabled()) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-offline",
    });
  }

  const token = resolveDesktopVaultToken(opts.vaultToken);
  if (!token) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-no-vault",
    });
  }

  try {
    const cloud = await fetchCloudQuotaJson("/v1/quota/config", token, {
      method: "POST",
      body: JSON.stringify(patch),
    });
    cloudSnapshotCache = { ts: Date.now(), data: cloud };
    return enrichSnapshotWithCanonicalApps(cloud, {
      configuredFallback: localConfigured,
      cloudSynced: true,
      syncSource: "cloud",
    });
  } catch (err) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-fallback",
      cloudError: err instanceof Error ? err.message : "Could not sync quota config to cloud",
    });
  }
}

export function resetQuotaUsage(opts: {
  includeConfig?: boolean;
  includeManualOffset?: boolean;
} = {}): Record<string, unknown> {
  const now = Date.now();
  const existing = readLedger(now);
  const fresh = createDefaultLedger(now);

  if (!opts.includeConfig) {
    fresh.config = { ...existing.config };
    fresh.observedServiceTier = existing.observedServiceTier;
    fresh.lastServiceTierAt = existing.lastServiceTierAt;
    if (opts.includeManualOffset) {
      fresh.config.manualSpentOffsetUsd = 0;
      fresh.config.manualSpentOffsetMonth = utcMonthKey(now);
    }
  }

  writeLedgerAtomic(fresh);
  cloudSnapshotCache = null;
  return getQuotaSnapshot();
}

export async function resetQuotaUsageLive(
  opts: { includeConfig?: boolean; includeManualOffset?: boolean } = {},
  ctx: { vaultToken?: string } = {},
): Promise<Record<string, unknown>> {
  if (ctx.vaultToken) {
    saveDesktopVaultToken(ctx.vaultToken);
  }
  const localConfigured = hasConfiguredGeminiKey();
  const local = resetQuotaUsage(opts);

  if (isCloudDisabled()) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-offline",
    });
  }

  const token = resolveDesktopVaultToken(ctx.vaultToken);
  if (!token) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-no-vault",
    });
  }

  try {
    const cloud = await fetchCloudQuotaJson("/v1/quota/reset", token, {
      method: "POST",
      body: JSON.stringify(opts || {}),
    });
    cloudSnapshotCache = { ts: Date.now(), data: cloud };
    return enrichSnapshotWithCanonicalApps(cloud, {
      configuredFallback: localConfigured,
      cloudSynced: true,
      syncSource: "cloud",
    });
  } catch (err) {
    return enrichSnapshotWithCanonicalApps(local, {
      configuredFallback: localConfigured,
      cloudSynced: false,
      syncSource: "local-fallback",
      cloudError: err instanceof Error ? err.message : "Could not sync quota reset to cloud",
    });
  }
}
