import React, { useEffect, useId, useRef, useState } from "react";
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Check,
  Clock,
  Cloud,
  CloudOff,
  Cpu,
  DollarSign,
  ExternalLink,
  Info,
  RefreshCw,
  RotateCcw,
  Settings2,
  X,
  Zap,
} from "lucide-react";
import { cancelDialogClose, closeDialogAnimated, isPointerOutsideDialog } from "../lib/dialogMotion.ts";
import {
  CREDIT_PLAN_PRESETS,
  QUOTA_CONSOLE_URLS,
  type QuotaConfigPatch,
  type QuotaSnapshot,
} from "../lib/quotaTracker.ts";

const STYLE_ELEMENT_ID = "dd-quota-styles";

const APP_META: ReadonlyArray<{ key: string; label: string; color: string }> = [
  { key: "careerdeck", label: "CareerDeck", color: "#2563eb" },
  { key: "schnappdeck", label: "SchnappDeck", color: "#f59e0b" },
  { key: "voyagedeck", label: "VoyageDeck", color: "#059669" },
  { key: "deutschdeck", label: "DeutschDeck", color: "#1b7351" },
  { key: "findeck", label: "FinDeck", color: "#0ea5e9" },
  { key: "vitaldeck", label: "VitalDeck", color: "#ec4899" },
  { key: "signaldeck", label: "SignalDeck", color: "#8b5cf6" },
  { key: "navdeck", label: "NavDeck", color: "#14b8a6" },
];

const QUOTA_CSS = `
.dd-quota-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
  padding: 0.32rem 0.6rem;
  border-radius: var(--radius-pill);
  border: 2px solid var(--border-strong);
  background: var(--bg-elevated);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 2px 0 var(--card-lip);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
  transition: transform var(--dur-fast) var(--ease-calm), border-color var(--dur-fast) var(--ease-calm), background-color var(--dur-fast);
}
.dd-quota-badge:hover {
  border-color: var(--accent-gold);
  transform: translateY(-1px);
}
.dd-quota-badge:active {
  transform: scale(0.97);
}
.dd-quota-badge[data-level="good"] {
  color: var(--success);
  background: var(--success-soft);
  border-color: color-mix(in srgb, var(--success) 48%, transparent);
}
.dd-quota-badge[data-level="warn"] {
  color: var(--accent-gold-ink);
  background: var(--accent-gold-soft);
  border-color: color-mix(in srgb, var(--accent-gold) 52%, transparent);
}
.dd-quota-badge[data-level="bad"] {
  color: var(--danger);
  background: var(--danger-soft);
  border-color: color-mix(in srgb, var(--danger) 55%, transparent);
}
.dd-quota-badge-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}
.dd-quota-badge-cloud {
  font-size: 0.5625rem;
  letter-spacing: 0.05em;
  padding: 0.1rem 0.28rem;
  border-radius: 4px;
  background: color-mix(in srgb, currentColor 14%, transparent);
  text-transform: uppercase;
}
:root[data-style="standard"] .dd-quota-badge {
  border-width: 1px;
  border-radius: 2px;
  box-shadow: none;
  font-size: 0.7rem;
}
:root[data-style="standard"][data-design="modern"] .dd-quota-badge {
  border-radius: 999px;
  border: 1px solid var(--border-strong);
  font-family: var(--font-ui);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);
}
:root[data-style="standard"][data-design="modern"] .dd-quota-badge[data-level="good"] {
  border-color: color-mix(in srgb, var(--success) 42%, transparent);
}
:root[data-style="standard"][data-design="modern"] .dd-quota-badge[data-level="warn"] {
  border-color: color-mix(in srgb, var(--accent-gold) 45%, transparent);
}
:root[data-style="standard"][data-design="modern"] .dd-quota-badge[data-level="bad"] {
  border-color: color-mix(in srgb, var(--danger) 48%, transparent);
}

dialog.dd-quota-dialog {
  width: min(760px, calc(100vw - 20px - var(--inset-left, 0px) - var(--inset-right, 0px)));
  max-width: 760px;
  max-height: calc(100dvh - 24px - var(--inset-top, 0px) - var(--inset-bottom, 0px));
  padding: 0;
  border: 2px solid var(--border-strong);
  border-radius: var(--radius-xl);
  background: var(--bg-surface);
  color: var(--ink);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
}
dialog.dd-quota-dialog[open]:not([data-closing]) {
  display: flex;
  flex-direction: column;
}
dialog.dd-quota-dialog:modal {
  overscroll-behavior: contain;
}
dialog.dd-quota-dialog::backdrop {
  background: var(--backdrop-color);
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  overflow: hidden;
  overscroll-behavior: contain;
}
:root[data-style="standard"] dialog.dd-quota-dialog {
  border-width: 1px;
  border-radius: 8px;
}
:root[data-style="standard"][data-design="modern"] dialog.dd-quota-dialog {
  border-radius: 18px;
}

.dd-quota-panel {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  color: var(--ink);
  font-family: var(--font-ui);
  min-width: 0;
}
.dd-quota-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.16rem 0.48rem;
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  border: 1px solid var(--border-strong);
  background: var(--bg-recessed);
  color: var(--ink-muted);
  white-space: nowrap;
}
.dd-quota-pill[data-level="good"] {
  color: var(--success);
  background: var(--success-soft);
  border-color: color-mix(in srgb, var(--success) 42%, transparent);
}
.dd-quota-pill[data-level="warn"] {
  color: var(--accent-gold-ink);
  background: var(--accent-gold-soft);
  border-color: color-mix(in srgb, var(--accent-gold) 45%, transparent);
}
.dd-quota-pill[data-level="bad"] {
  color: var(--danger);
  background: var(--danger-soft);
  border-color: color-mix(in srgb, var(--danger) 48%, transparent);
}
.dd-quota-pill[data-level="info"] {
  color: var(--accent-sky);
  background: var(--accent-sky-soft);
  border-color: color-mix(in srgb, var(--accent-sky) 42%, transparent);
}

.dd-quota-card {
  background: var(--bg-elevated);
  border: 1.5px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.85rem 0.95rem;
  min-width: 0;
}
.dd-quota-card-subtle {
  background: var(--bg-recessed);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.7rem 0.8rem;
  min-width: 0;
}
.dd-quota-credit-top {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
  margin-bottom: 0.6rem;
}
.dd-quota-credit-val {
  font-family: var(--font-mono);
  font-size: 1.85rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.05;
  font-variant-numeric: tabular-nums;
}
.dd-quota-credit-val[data-level="good"] { color: var(--success); }
.dd-quota-credit-val[data-level="warn"] { color: var(--accent-gold-ink); }
.dd-quota-credit-val[data-level="bad"] { color: var(--danger); }
.dd-quota-credit-meta {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  font-size: 0.72rem;
  color: var(--ink-subtle);
  margin-top: 0.45rem;
  font-variant-numeric: tabular-nums;
}

.dd-quota-progress {
  appearance: none;
  display: block;
  width: 100%;
  height: 9px;
  border: 0;
  border-radius: 999px;
  overflow: clip;
  background: var(--bg-recessed);
  box-shadow: inset 0 1px 2px rgba(0, 0, 0, 0.14);
  --dd-q-fill: var(--success);
}
.dd-quota-progress.is-lg { height: 11px; }
.dd-quota-progress[data-level="good"] { --dd-q-fill: var(--success); }
.dd-quota-progress[data-level="warn"] { --dd-q-fill: var(--accent-gold); }
.dd-quota-progress[data-level="bad"] { --dd-q-fill: var(--danger); }
.dd-quota-progress::-webkit-progress-bar { background: transparent; }
.dd-quota-progress::-webkit-progress-value {
  background: var(--dd-q-fill);
  border-radius: 999px;
  transition: width 240ms ease;
}
.dd-quota-progress::-moz-progress-bar {
  background: var(--dd-q-fill);
  border-radius: 999px;
}

.dd-quota-limits-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.6rem;
}
.dd-quota-metric-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.38rem;
}
.dd-quota-metric-name {
  font-size: 0.76rem;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.dd-quota-metric-pct {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}
.dd-quota-metric-pct[data-level="good"] { color: var(--success); }
.dd-quota-metric-pct[data-level="warn"] { color: var(--accent-gold-ink); }
.dd-quota-metric-pct[data-level="bad"] { color: var(--danger); }
.dd-quota-metric-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.35rem;
  flex-wrap: wrap;
  margin-top: 0.38rem;
  font-size: 0.6875rem;
  color: var(--ink-subtle);
  font-variant-numeric: tabular-nums;
}

.dd-quota-tokens-strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
}
.dd-quota-stat-mini {
  background: var(--bg-recessed);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.5rem 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.14rem;
  min-width: 0;
}
.dd-quota-stat-mini span {
  font-size: 0.65rem;
  color: var(--ink-subtle);
}
.dd-quota-stat-mini strong {
  font-family: var(--font-mono);
  font-size: 0.82rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.dd-quota-apps-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
}
.dd-quota-app-card {
  background: var(--bg-recessed);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.58rem 0.65rem;
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
  min-width: 0;
}
.dd-quota-app-card[data-current="true"] {
  border-color: var(--primary);
  background: var(--primary-soft);
}
.dd-quota-app-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex: none;
}
.dd-quota-app-bar {
  height: 4px;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
}
.dd-quota-app-bar > span {
  display: block;
  height: 100%;
  border-radius: 999px;
}

.dd-quota-section-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-bottom: 0.55rem;
  font-size: 0.78rem;
  font-weight: 800;
}
.dd-quota-calls-list {
  display: flex;
  flex-direction: column;
  gap: 0.38rem;
  max-height: 240px;
  overflow-y: auto;
}
.dd-quota-call-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
  padding: 0.48rem 0.65rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-recessed);
  font-size: 0.72rem;
}
.dd-quota-call-row.is-limited {
  border-color: color-mix(in srgb, var(--danger) 55%, transparent);
  background: var(--danger-soft);
}
.dd-quota-form-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.6rem;
}
.dd-quota-form-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.5rem;
}
.dd-quota-notice {
  display: flex;
  align-items: flex-start;
  gap: 0.48rem;
  padding: 0.58rem 0.72rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--bg-recessed);
  color: var(--ink-muted);
  font-size: 0.72rem;
  line-height: 1.45;
}
.dd-quota-notice[data-level="good"] {
  border-color: color-mix(in srgb, var(--success) 42%, transparent);
  background: var(--success-soft);
  color: var(--success);
}
.dd-quota-notice[data-level="bad"] {
  border-color: color-mix(in srgb, var(--danger) 48%, transparent);
  background: var(--danger-soft);
  color: var(--danger);
}
.dd-quota-confirm-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  flex-wrap: wrap;
  padding: 0.62rem 0.78rem;
  border-radius: var(--radius-sm);
  border: 1.5px solid color-mix(in srgb, var(--danger) 52%, transparent);
  background: var(--danger-soft);
  color: var(--danger);
  font-size: 0.75rem;
  font-weight: 600;
}
.dd-quota-summary-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .dd-quota-badge {
    padding: 0.2rem 0.46rem;
    min-height: 34px;
    font-size: 0.68rem;
    gap: 0.26rem;
  }
  .dd-quota-badge-cloud,
  .dd-quota-badge-pct {
    display: none;
  }
  .dd-quota-apps-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dd-quota-limits-grid,
  .dd-quota-form-grid {
    grid-template-columns: 1fr;
  }
  .dd-quota-tokens-strip,
  .dd-quota-form-grid-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .dd-quota-credit-val {
    font-size: 1.5rem;
  }
}

@media (max-width: 412px) {
  .dd-quota-badge {
    min-height: 32px;
    padding: 0.14rem 0.36rem;
    font-size: 0.64rem;
    gap: 0.22rem;
  }
  .dd-quota-badge-dot {
    width: 6px;
    height: 6px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .dd-quota-progress::-webkit-progress-value {
    transition: none;
  }
}
`;

function ensureQuotaStyles(): void {
  if (typeof document === "undefined") return;
  if (document.getElementById(STYLE_ELEMENT_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ELEMENT_ID;
  style.textContent = QUOTA_CSS;
  document.head.appendChild(style);
}

function getLevel(pct: number): "good" | "warn" | "bad" {
  if (!Number.isFinite(pct)) return "warn";
  if (pct >= 50) return "good";
  if (pct >= 20) return "warn";
  return "bad";
}

function formatCompact(n: number): string {
  const val = Number(n);
  if (!Number.isFinite(val)) return "0";
  if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(val % 1_000_000 === 0 ? 0 : 1)}M`;
  if (val >= 10_000) return `${Math.round(val / 1_000)}k`;
  if (val >= 1_000) return `${(val / 1_000).toFixed(1)}k`;
  return Math.round(val).toLocaleString("en-US");
}

function formatUsd(value: number, opts?: { badge?: boolean }): string {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return "$0.00";
  if (n < 0.01 && !opts?.badge) return `$${n.toFixed(4)}`;
  return `$${n.toFixed(2)}`;
}

function formatCountdown(seconds: number): string {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  if (s === 0) return "ready";
  if (s < 60) return `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ${m % 60}m`;
  const d = Math.floor(h / 24);
  return `${d}d ${h % 24}h`;
}

function formatRelativeTime(iso?: string | null): string {
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "—";
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 10) return "just now";
  if (diffSec < 60) return `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(ms).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function getWorstBadgePct(quota: QuotaSnapshot): number {
  const r = quota.remaining;
  const candidates = [r.creditPct, r.rpdPct, r.groundingRpdPct, r.rpmPct, r.tpmPct].filter(
    (v) => typeof v === "number" && Number.isFinite(v),
  );
  return candidates.length > 0 ? Math.min(...candidates) : 100;
}

function getTierLabel(quota: QuotaSnapshot): string {
  const s = String(quota.tierSetting || "auto").toLowerCase();
  const obs = String(quota.serviceTier || "unknown").toLowerCase();
  if (s === "custom") return "CUSTOM";
  if (s === "free") return "FREE";
  if (s === "tier1") return "TIER 1";
  if (obs === "free") return "AUTO · FREE";
  if (obs === "standard" || obs === "tier1") return "AUTO · TIER 1";
  return "AUTO";
}

export interface QuotaBadgeProps {
  quota: QuotaSnapshot | null;
  onClick: () => void;
  className?: string;
}

export const QuotaBadge: React.FC<QuotaBadgeProps> = ({ quota, onClick, className = "" }) => {
  useEffect(() => {
    ensureQuotaStyles();
  }, []);

  if (!quota) {
    return (
      <button
        type="button"
        className={`dd-quota-badge ${className}`.trim()}
        onClick={onClick}
        title="Gemini API Quota & Credits"
        aria-label="Open Gemini API Quota and Credits"
      >
        <Activity size={12} aria-hidden="true" />
        <span>$--</span>
      </button>
    );
  }

  const creditUsd = quota.remaining?.creditUsd ?? 0;
  const creditPct = quota.remaining?.creditPct ?? 100;
  const worstPct = getWorstBadgePct(quota);
  const level = getLevel(worstPct);
  const isLive = Boolean(quota.cloudSynced);

  const tooltip = [
    `Gemini API Quota (${isLive ? "LIVE CLOUD" : "LOCAL"} · ${getTierLabel(quota)})`,
    `Remaining Credit: ${formatUsd(creditUsd)} / ${formatUsd(quota.creditBudgetUsd)}/mo (${creditPct}%)`,
    `RPD: ${quota.remaining.rpd}/${quota.limits.rpd} (${quota.remaining.rpdPct}%)`,
    `RPM: ${quota.remaining.rpm}/${quota.limits.rpm} · TPM: ${formatCompact(quota.remaining.tpm)}`,
    `DeutschDeck spent: ${formatUsd(quota.byApp?.deutschdeck?.spendTotalUsd ?? 0)}`,
  ].join("\n");

  return (
    <button
      type="button"
      className={`dd-quota-badge ${className}`.trim()}
      data-level={level}
      onClick={onClick}
      title={tooltip}
      aria-label={`Gemini API Quota: ${formatUsd(creditUsd)} remaining, ${isLive ? "live cloud synced" : "local"}`}
    >
      <span className="dd-quota-badge-dot" aria-hidden="true" />
      <span>{formatUsd(creditUsd, { badge: true })}</span>
      <span className="dd-quota-badge-pct" style={{ opacity: 0.72 }}>
        {Math.round(creditPct)}%
      </span>
      {isLive && <span className="dd-quota-badge-cloud">LIVE</span>}
    </button>
  );
};

export interface QuotaSummaryProps {
  quota: QuotaSnapshot | null;
  loading?: boolean;
  onRefresh: () => void;
  onOpenModal: () => void;
}

export const QuotaSettingsSummary: React.FC<QuotaSummaryProps> = ({
  quota,
  loading = false,
  onRefresh,
  onOpenModal,
}) => {
  useEffect(() => {
    ensureQuotaStyles();
  }, []);

  const creditUsd = quota?.remaining?.creditUsd ?? 0;
  const budgetUsd = quota?.creditBudgetUsd ?? 40;
  const creditPct = quota?.remaining?.creditPct ?? 100;
  const level = quota ? getLevel(creditPct) : "good";
  const ddSpend = quota?.byApp?.deutschdeck?.spendTotalUsd ?? 0;
  const isLive = Boolean(quota?.cloudSynced);

  return (
    <section className="card-recessed stack-sm" aria-label="Gemini API Quota Summary">
      <div className="dd-quota-summary-card">
        <div style={{ minWidth: 0 }}>
          <div className="row" style={{ gap: "0.45rem", alignItems: "center", flexWrap: "wrap" }}>
            <h2 style={{ fontSize: "var(--text-sm)", fontWeight: 800, margin: 0 }}>
              Gemini API Quota &amp; Credits
            </h2>
            <span className="dd-quota-pill" data-level={isLive ? "good" : "warn"}>
              {isLive ? <Cloud size={10} /> : <CloudOff size={10} />}
              {isLive ? "LIVE CLOUD" : "LOCAL"}
            </span>
          </div>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)", marginTop: 2 }}>
            {quota
              ? `${formatUsd(creditUsd)} / ${formatUsd(budgetUsd)} mo (${Math.round(creditPct)}%) · DeutschDeck: ${formatUsd(ddSpend)} · 8-app synced`
              : "Loading live 8-app quota ledger…"}
          </p>
        </div>

        <div className="row" style={{ gap: "0.4rem", flexShrink: 0 }}>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={onRefresh}
            disabled={loading}
            aria-label="Refresh quota"
          >
            <RefreshCw size={13} className={loading ? "spin" : undefined} />
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenModal}>
            <Activity size={13} /> Manage Quota
          </button>
        </div>
      </div>

      {quota && (
        <progress
          className="dd-quota-progress"
          data-level={level}
          value={Math.max(0, Math.min(100, creditPct))}
          max={100}
          aria-label="Remaining monthly AI credit percentage"
        />
      )}
    </section>
  );
};

export interface QuotaModalProps {
  open: boolean;
  quota: QuotaSnapshot | null;
  loading?: boolean;
  onClose: () => void;
  onRefresh: () => void | Promise<void>;
  onUpdateConfig: (patch: QuotaConfigPatch) => Promise<void>;
  onReset: (opts: { includeManualOffset?: boolean }) => Promise<void>;
}

export const QuotaModal: React.FC<QuotaModalProps> = ({
  open,
  quota,
  loading = false,
  onClose,
  onRefresh,
  onUpdateConfig,
  onReset,
}) => {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const pointerDownOutsideRef = useRef(false);

  const [creditPlan, setCreditPlan] = useState("ai_ultra_5x");
  const [creditBudgetUsd, setCreditBudgetUsd] = useState("40");
  const [observedRemainingUsd, setObservedRemainingUsd] = useState("");
  const [tierSetting, setTierSetting] = useState("auto");
  const [rpmLimit, setRpmLimit] = useState("150");
  const [tpmLimit, setTpmLimit] = useState("1000000");
  const [rpdLimit, setRpdLimit] = useState("10000");
  const [groundingRpdLimit, setGroundingRpdLimit] = useState("1500");
  const [savingConfig, setSavingConfig] = useState(false);
  const [configMsg, setConfigMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetOffsetToo, setResetOffsetToo] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    ensureQuotaStyles();
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      setConfirmReset(false);
      setConfigMsg(null);
      cancelDialogClose(dialog);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      closeDialogAnimated(dialog);
    }
  }, [open]);

  useEffect(() => {
    if (!quota) return;
    setCreditPlan(quota.creditPlan || "ai_ultra_5x");
    setCreditBudgetUsd(String(quota.creditBudgetUsd ?? 40));
    setTierSetting(quota.tierSetting || "auto");
    setRpmLimit(String(quota.limits?.rpm ?? 150));
    setTpmLimit(String(quota.limits?.tpm ?? 1_000_000));
    setRpdLimit(String(quota.limits?.rpd ?? 10_000));
    setGroundingRpdLimit(String(quota.limits?.groundingRpd ?? 1_500));
  }, [quota, open]);

  const handlePlanChange = (nextPlan: string) => {
    setCreditPlan(nextPlan);
    const preset = CREDIT_PLAN_PRESETS[nextPlan as keyof typeof CREDIT_PLAN_PRESETS];
    if (preset && nextPlan !== "custom") {
      setCreditBudgetUsd(String(preset.monthlyUsd));
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    setConfigMsg(null);
    try {
      const patch: QuotaConfigPatch = {
        creditPlan,
        creditBudgetUsd: Number(creditBudgetUsd) || 0,
        tier: tierSetting,
        ...(observedRemainingUsd.trim() !== ""
          ? { observedRemainingUsd: Number(observedRemainingUsd) }
          : {}),
        ...(tierSetting === "custom"
          ? {
              customLimits: {
                rpm: Number(rpmLimit) || 150,
                tpm: Number(tpmLimit) || 1_000_000,
                rpd: Number(rpdLimit) || 10_000,
                groundingRpd: groundingRpdLimit !== "" && Number.isFinite(Number(groundingRpdLimit)) ? Math.max(0, Math.floor(Number(groundingRpdLimit))) : 1_500,
              },
            }
          : {}),
      };
      await onUpdateConfig(patch);
      setObservedRemainingUsd("");
      setConfigMsg({ ok: true, text: "Limits & credit balance synced." });
    } catch (err) {
      setConfigMsg({ ok: false, text: err instanceof Error ? err.message : "Could not save config." });
    } finally {
      setSavingConfig(false);
    }
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    setConfigMsg(null);
    try {
      await onReset({ includeManualOffset: resetOffsetToo });
      setConfirmReset(false);
      setResetOffsetToo(false);
      setConfigMsg({ ok: true, text: "Usage counters reset." });
    } catch (err) {
      setConfigMsg({ ok: false, text: err instanceof Error ? err.message : "Reset failed." });
    } finally {
      setResetting(false);
    }
  };

  const creditUsd = quota?.remaining?.creditUsd ?? 0;
  const creditBudget = quota?.creditBudgetUsd ?? 40;
  const creditPct = quota?.remaining?.creditPct ?? 100;
  const creditLevel = getLevel(creditPct);
  const isLive = Boolean(quota?.cloudSynced);
  const worstLevel = quota ? getLevel(getWorstBadgePct(quota)) : "good";
  const StatusIcon = worstLevel === "bad" ? AlertOctagon : worstLevel === "warn" ? AlertTriangle : Activity;
  const totalAppSpend = quota
    ? APP_META.reduce((sum, a) => sum + (quota.byApp?.[a.key]?.spendTotalUsd ?? 0), 0)
    : 0;
  const urls = quota?.consoleUrls ?? QUOTA_CONSOLE_URLS;

  const limitMetrics = quota
    ? [
        {
          id: "rpm",
          label: "RPM (Req/min)",
          icon: <Zap size={13} />,
          used: quota.used.rpm,
          limit: quota.limits.rpm,
          rem: quota.remaining.rpm,
          pct: quota.remaining.rpmPct,
          reset: formatCountdown(quota.resetInSec.minute),
        },
        {
          id: "tpm",
          label: "TPM (Tokens/min)",
          icon: <Cpu size={13} />,
          used: formatCompact(quota.used.tpm),
          limit: formatCompact(quota.limits.tpm),
          rem: formatCompact(quota.remaining.tpm),
          pct: quota.remaining.tpmPct,
          reset: formatCountdown(quota.resetInSec.minute),
        },
        {
          id: "rpd",
          label: "RPD (Req/day)",
          icon: <Clock size={13} />,
          used: quota.used.rpd,
          limit: quota.limits.rpd,
          rem: quota.remaining.rpd,
          pct: quota.remaining.rpdPct,
          reset: formatCountdown(quota.resetInSec.day),
        },
        {
          id: "grounding",
          label: "Grounding / day",
          icon: <DollarSign size={13} />,
          used: quota.used.groundingRpd,
          limit: quota.limits.groundingRpd,
          rem: quota.remaining.groundingRpd,
          pct: quota.remaining.groundingRpdPct,
          reset: formatCountdown(quota.resetInSec.day),
        },
      ]
    : [];

  return (
    <dialog
      ref={dialogRef}
      className="dd-quota-dialog"
      {...({ closedby: "any" } as Record<string, string>)}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        if (dialogRef.current) {
          pointerDownOutsideRef.current = isPointerOutsideDialog(e, dialogRef.current);
        }
      }}
      onPointerUp={(e) => {
        if (pointerDownOutsideRef.current && dialogRef.current && isPointerOutsideDialog(e, dialogRef.current)) {
          onClose();
        }
        pointerDownOutsideRef.current = false;
      }}
      aria-labelledby={titleId}
    >
      <div className="dialog-header">
        <div className="row" style={{ gap: "0.55rem", alignItems: "center", minWidth: 0, flexWrap: "wrap" }}>
          <StatusIcon size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
          <h1 id={titleId} className="card-title" style={{ fontSize: "var(--text-lg)", margin: 0 }}>
            Gemini API Quota &amp; Credits
          </h1>
          <span className="dd-quota-pill" data-level={isLive ? "good" : "warn"}>
            {isLive ? <Cloud size={10} /> : <CloudOff size={10} />}
            {isLive ? "LIVE CLOUD" : "LOCAL"}
          </span>
          {quota && <span className="dd-quota-pill" data-level="info">{getTierLabel(quota)}</span>}
        </div>
        <div className="row" style={{ gap: "0.35rem", flexShrink: 0 }}>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => void onRefresh()}
            disabled={loading}
            aria-label="Refresh quota"
            title="Refresh live cloud quota"
          >
            <RefreshCw size={16} className={loading ? "spin" : undefined} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={onClose}
            aria-label="Close quota dialog"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="dialog-body">
        {!quota ? (
          <div className="dd-quota-card-subtle">Loading shared 8-app quota ledger…</div>
        ) : (
          <div className="dd-quota-panel">
            {quota.cloudError && (
              <div className="dd-quota-notice" data-level="bad">
                <AlertTriangle size={14} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>Cloud sync fallback active: {quota.cloudError}</span>
              </div>
            )}

            {/* Credit Hero */}
            <section className="dd-quota-card">
              <div className="dd-quota-credit-top">
                <div>
                  <div style={{ fontSize: "0.6875rem", fontWeight: 700, color: "var(--ink-subtle)", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                    Remaining Monthly Credit ({quota.billingMonth})
                  </div>
                  <div className="dd-quota-credit-val" data-level={creditLevel}>
                    {formatUsd(creditUsd)}
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span className="dd-quota-pill" data-level={creditLevel}>
                    {Math.round(creditPct)}% left
                  </span>
                  <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)", marginTop: 4 }}>
                    Budget: {formatUsd(creditBudget)}/mo
                  </div>
                </div>
              </div>

              <progress
                className="dd-quota-progress is-lg"
                data-level={creditLevel}
                value={Math.max(0, Math.min(100, creditPct))}
                max={100}
              />

              <div className="dd-quota-credit-meta">
                <span>Month spend: <strong>{formatUsd(quota.used.spendMonthUsd)}</strong></span>
                <span>Today: <strong>{formatUsd(quota.used.spendTodayUsd)}</strong> ({quota.used.rpd} calls)</span>
                <span>Resets in: <strong>{formatCountdown(quota.resetInSec.month)}</strong></span>
              </div>
            </section>

            {/* Rate Limit Bars */}
            <section className="dd-quota-limits-grid" aria-label="Rate limits">
              {limitMetrics.map((m) => {
                const lvl = getLevel(m.pct);
                return (
                  <div key={m.id} className="dd-quota-card-subtle">
                    <div className="dd-quota-metric-top">
                      <span className="dd-quota-metric-name">{m.icon} {m.label}</span>
                      <span className="dd-quota-metric-pct" data-level={lvl}>{Math.round(m.pct)}%</span>
                    </div>
                    <progress className="dd-quota-progress" data-level={lvl} value={Math.max(0, Math.min(100, m.pct))} max={100} />
                    <div className="dd-quota-metric-foot">
                      <span>{m.used} / {m.limit} used</span>
                      <span>Reset: {m.reset}</span>
                    </div>
                  </div>
                );
              })}
            </section>

            {/* Token Breakdown Today */}
            <section className="dd-quota-tokens-strip" aria-label="Today token usage">
              <div className="dd-quota-stat-mini">
                <span>Prompt Today</span>
                <strong>{formatCompact(quota.used.promptTokensToday)}</strong>
              </div>
              <div className="dd-quota-stat-mini">
                <span>Output Today</span>
                <strong>{formatCompact(quota.used.outputTokensToday)}</strong>
              </div>
              <div className="dd-quota-stat-mini">
                <span>Thinking Today</span>
                <strong>{formatCompact(quota.used.thoughtsTokensToday)}</strong>
              </div>
              <div className="dd-quota-stat-mini">
                <span>Total Today</span>
                <strong>{formatCompact(quota.used.tokensToday)}</strong>
              </div>
            </section>

            {/* 8-App Breakdown */}
            <section className="dd-quota-card">
              <div className="dd-quota-section-title">
                <span>8-App Usage Breakdown</span>
                <span style={{ fontSize: "0.7rem", fontWeight: 600, color: "var(--ink-subtle)" }}>
                  Total tracked: {formatUsd(totalAppSpend)}
                </span>
              </div>
              <div className="dd-quota-apps-grid">
                {APP_META.map((app) => {
                  const st = quota.byApp?.[app.key];
                  const spend = st?.spendTotalUsd ?? 0;
                  const sharePct = totalAppSpend > 0 ? Math.min(100, Math.round((spend / totalAppSpend) * 100)) : 0;
                  const isCurrent = app.key === "deutschdeck";
                  return (
                    <div key={app.key} className="dd-quota-app-card" data-current={isCurrent ? "true" : undefined}>
                      <div className="row" style={{ gap: "0.35rem", alignItems: "center", justifyContent: "space-between", flexWrap: "nowrap" }}>
                        <span className="row" style={{ gap: "0.3rem", alignItems: "center", minWidth: 0, flexWrap: "nowrap" }}>
                          <span className="dd-quota-app-dot" style={{ background: app.color }} />
                          <strong style={{ fontSize: "0.72rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                            {app.label}
                          </strong>
                        </span>
                        <span className="mono" style={{ fontSize: "0.7rem", fontWeight: 700, flexShrink: 0 }}>
                          {formatUsd(spend)}
                        </span>
                      </div>
                      <div className="dd-quota-app-bar">
                        <span style={{ width: `${sharePct}%`, background: app.color }} />
                      </div>
                      <div style={{ fontSize: "0.65rem", color: "var(--ink-subtle)" }}>
                        {st?.callsToday ?? 0} today · {st?.callsTotal ?? 0} total · {formatCompact(st?.tokens ?? 0)} tok
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Recent Calls */}
            <section className="dd-quota-card">
              <div className="dd-quota-section-title">
                <span>Recent Calls</span>
                {Boolean(quota.pendingCount) && (
                  <span className="dd-quota-pill" data-level="warn">
                    {quota.pendingCount} pending sync
                  </span>
                )}
              </div>
              {quota.recentCalls.length === 0 ? (
                <div style={{ fontSize: "0.74rem", color: "var(--ink-subtle)" }}>
                  No Gemini API calls recorded yet.
                </div>
              ) : (
                <div className="dd-quota-calls-list">
                  {quota.recentCalls.map((c, idx) => (
                    <div
                      key={c.callId || `${c.ts}-${idx}`}
                      className={`dd-quota-call-row${c.rateLimited ? " is-limited" : ""}`}
                    >
                      <div className="row" style={{ gap: "0.35rem", flexWrap: "wrap", alignItems: "center" }}>
                        <span className="dd-quota-pill">{c.app}</span>
                        <strong style={{ fontSize: "0.72rem" }}>{c.model}</strong>
                        <span style={{ color: "var(--ink-subtle)", fontSize: "0.68rem" }}>{c.endpoint}</span>
                        {(c.status === 429 || c.rateLimited) && (
                          <span className="dd-quota-pill" data-level="bad">429</span>
                        )}
                      </div>
                      <div className="mono" style={{ fontSize: "0.6875rem", color: "var(--ink-muted)", display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                        <span>{formatCompact(c.totalTokens)} tok</span>
                        <span>{formatUsd(c.spendUsd ?? c.costUsd ?? 0)}</span>
                        <span>{c.durationMs ? `${c.durationMs}ms` : "—"}</span>
                        <span>{formatRelativeTime(c.ts)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Limits & Credits Form */}
            <form className="dd-quota-card stack-sm" onSubmit={handleSaveConfig}>
              <div className="dd-quota-section-title" style={{ marginBottom: 0 }}>
                <span className="row" style={{ gap: "0.35rem", alignItems: "center" }}>
                  <Settings2 size={14} /> Limits &amp; Credits Sync
                </span>
                <span className="row" style={{ gap: "0.35rem" }}>
                  <a href={urls.aiStudioBilling} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                    Billing <ExternalLink size={11} />
                  </a>
                  <a href={urls.aiStudioUsage} target="_blank" rel="noopener noreferrer" className="btn btn-ghost btn-sm">
                    Usage <ExternalLink size={11} />
                  </a>
                </span>
              </div>

              <div className="dd-quota-form-grid">
                <div className="field">
                  <label className="field-label" htmlFor="dd-q-plan">Credit Plan</label>
                  <select id="dd-q-plan" className="select" value={creditPlan} onChange={(e) => handlePlanChange(e.target.value)}>
                    {Object.values(CREDIT_PLAN_PRESETS).map((p) => (
                      <option key={p.id} value={p.id}>{p.labelEn}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="dd-q-budget">Monthly Budget ($)</label>
                  <input
                    id="dd-q-budget"
                    type="number"
                    step="0.01"
                    min="0"
                    className="input"
                    value={creditBudgetUsd}
                    onChange={(e) => setCreditBudgetUsd(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label className="field-label" htmlFor="dd-q-obs">AI Studio Remaining ($)</label>
                  <input
                    id="dd-q-obs"
                    type="number"
                    step="0.01"
                    min="0"
                    className="input"
                    placeholder="e.g. 37.82"
                    value={observedRemainingUsd}
                    onChange={(e) => setObservedRemainingUsd(e.target.value)}
                  />
                </div>
              </div>

              <div className="dd-quota-form-grid">
                <div className="field">
                  <label className="field-label" htmlFor="dd-q-tier">Rate Limit Tier</label>
                  <select id="dd-q-tier" className="select" value={tierSetting} onChange={(e) => setTierSetting(e.target.value)}>
                    <option value="auto">Auto-detect</option>
                    <option value="free">Free Tier</option>
                    <option value="tier1">Tier 1 (Paid)</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              {tierSetting === "custom" && (
                <div className="dd-quota-form-grid-4">
                  <div className="field">
                    <label className="field-label" htmlFor="dd-q-rpm">RPM</label>
                    <input id="dd-q-rpm" type="number" min="1" className="input" value={rpmLimit} onChange={(e) => setRpmLimit(e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="dd-q-tpm">TPM</label>
                    <input id="dd-q-tpm" type="number" min="1" className="input" value={tpmLimit} onChange={(e) => setTpmLimit(e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="dd-q-rpd">RPD</label>
                    <input id="dd-q-rpd" type="number" min="1" className="input" value={rpdLimit} onChange={(e) => setRpdLimit(e.target.value)} />
                  </div>
                  <div className="field">
                    <label className="field-label" htmlFor="dd-q-grpd">Grounding</label>
                    <input id="dd-q-grpd" type="number" min="0" className="input" value={groundingRpdLimit} onChange={(e) => setGroundingRpdLimit(e.target.value)} />
                  </div>
                </div>
              )}

              <div className="row-between" style={{ gap: "0.5rem", flexWrap: "wrap" }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingConfig}>
                  {savingConfig ? <RefreshCw size={13} className="spin" /> : <Check size={13} />}
                  Save &amp; Sync
                </button>
                {!confirmReset && (
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setConfirmReset(true)}
                  >
                    <RotateCcw size={13} /> Reset Usage
                  </button>
                )}
              </div>

              {confirmReset && (
                <div className="dd-quota-confirm-bar">
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span>Reset tracked call counters and recent history?</span>
                    <label style={{ display: "inline-flex", alignItems: "center", gap: 6, fontWeight: 500, fontSize: "0.7rem" }}>
                      <input
                        type="checkbox"
                        checked={resetOffsetToo}
                        onChange={(e) => setResetOffsetToo(e.target.checked)}
                      />
                      Also clear manual balance offset
                    </label>
                  </div>
                  <div className="row" style={{ gap: "0.4rem" }}>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={resetting}
                      onClick={() => void handleConfirmReset()}
                    >
                      {resetting ? "Resetting…" : "Confirm Reset"}
                    </button>
                    <button
                      type="button"
                      autoFocus
                      className="btn btn-ghost btn-sm"
                      onClick={() => setConfirmReset(false)}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {configMsg && (
                <div className="dd-quota-notice" data-level={configMsg.ok ? "good" : "bad"}>
                  {configMsg.text}
                </div>
              )}
            </form>

            {/* Note */}
            <div className="dd-quota-notice">
              <Info size={14} style={{ flexShrink: 0, marginTop: 1 }} />
              <span>{quota.pricingNote}</span>
            </div>
          </div>
        )}
      </div>
    </dialog>
  );
};
