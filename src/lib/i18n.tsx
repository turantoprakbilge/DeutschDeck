import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type AppLang = "tr" | "en";

export const APP_LANG_STORAGE_KEY = "deutschdeck_lang";
export const APP_LANG_CHANGED_EVENT = "deutschdeck-lang-change";
const CHEATSHEET_STORAGE_KEY = "deutschdeck-cheatsheet-v1";

function detectInitialLang(): AppLang {
  if (typeof window === "undefined") return "en";
  try {
    const stored = window.localStorage.getItem(APP_LANG_STORAGE_KEY);
    if (stored === "tr" || stored === "en") return stored;
    const csRaw = window.localStorage.getItem(CHEATSHEET_STORAGE_KEY);
    if (csRaw) {
      const parsed = JSON.parse(csRaw) as { lang?: unknown };
      if (parsed?.lang === "tr" || parsed?.lang === "en") return parsed.lang;
    }
  } catch {
    // ignore storage errors
  }
  return "en";
}

function syncCheatSheetLang(next: AppLang): void {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(CHEATSHEET_STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    parsed.lang = next;
    window.localStorage.setItem(CHEATSHEET_STORAGE_KEY, JSON.stringify(parsed));
  } catch {
    // ignore storage errors
  }
}

export function getStoredAppLang(): AppLang {
  return detectInitialLang();
}

export function formatPct(value: number, lang: AppLang): string {
  const n = Math.round(Number.isFinite(value) ? value : 0);
  return lang === "tr" ? `%${n}` : `${n}%`;
}

export function formatMinutes(minutes: number, lang: AppLang): string {
  const m = Math.round(Number.isFinite(minutes) ? minutes : 0);
  return lang === "tr" ? `${m} dk` : `${m}m`;
}

export function formatSeconds(seconds: number, lang: AppLang): string {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  return lang === "tr" ? `${s} sn` : `${s}s`;
}

export function formatDurationUnits(seconds: number, lang: AppLang): string {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  if (s === 0) return lang === "tr" ? "hazır" : "ready";
  if (s < 60) return lang === "tr" ? `${s} sn` : `${s}s`;
  const m = Math.floor(s / 60);
  if (m < 60) return lang === "tr" ? `${m} dk ${s % 60} sn` : `${m}m ${s % 60}s`;
  const h = Math.floor(m / 60);
  if (h < 24) return lang === "tr" ? `${h} sa ${m % 60} dk` : `${h}h ${m % 60}m`;
  const d = Math.floor(h / 24);
  return lang === "tr" ? `${d} g ${h % 24} sa` : `${d}d ${h % 24}h`;
}

export function formatRelativeTimeLocalized(iso: string | null | undefined, lang: AppLang): string {
  if (!iso) return "—";
  const ms = Date.parse(iso);
  if (!Number.isFinite(ms)) return "—";
  const diffSec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (diffSec < 10) return lang === "tr" ? "az önce" : "just now";
  if (diffSec < 60) return lang === "tr" ? `${diffSec} sn önce` : `${diffSec}s ago`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return lang === "tr" ? `${diffMin} dk önce` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return lang === "tr" ? `${diffHr} sa önce` : `${diffHr}h ago`;
  return new Date(ms).toLocaleDateString(lang === "tr" ? "tr-TR" : "en-US", {
    month: "short",
    day: "numeric",
  });
}

export interface I18nContextValue {
  lang: AppLang;
  isTr: boolean;
  setLang: (next: AppLang) => void;
  toggleLang: () => void;
  tx: (tr: string, en: string) => string;
  fmtPct: (value: number) => string;
  fmtMin: (minutes: number) => string;
  fmtSec: (seconds: number) => string;
  fmtDurationUnits: (seconds: number) => string;
  fmtRelative: (iso?: string | null) => string;
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  isTr: false,
  setLang: () => {},
  toggleLang: () => {},
  tx: (_tr, en) => en,
  fmtPct: (v) => formatPct(v, "en"),
  fmtMin: (v) => formatMinutes(v, "en"),
  fmtSec: (v) => formatSeconds(v, "en"),
  fmtDurationUnits: (v) => formatDurationUnits(v, "en"),
  fmtRelative: (iso) => formatRelativeTimeLocalized(iso, "en"),
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<AppLang>(detectInitialLang);

  const setLang = useCallback((next: AppLang) => {
    const normalized: AppLang = next === "tr" ? "tr" : "en";
    setLangState(normalized);
    if (typeof document !== "undefined") {
      document.documentElement.lang = normalized;
    }
    try {
      window.localStorage.setItem(APP_LANG_STORAGE_KEY, normalized);
    } catch {
      // ignore storage errors
    }
    syncCheatSheetLang(normalized);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent(APP_LANG_CHANGED_EVENT, { detail: { lang: normalized } }));
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "tr" ? "en" : "tr");
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    const onExternal = (ev: Event) => {
      const next = (ev as CustomEvent<{ lang?: AppLang }>)?.detail?.lang;
      if ((next === "tr" || next === "en") && next !== lang) {
        setLangState(next);
        document.documentElement.lang = next;
      }
    };
    window.addEventListener(APP_LANG_CHANGED_EVENT, onExternal);
    return () => window.removeEventListener(APP_LANG_CHANGED_EVENT, onExternal);
  }, [lang]);

  const value = useMemo<I18nContextValue>(() => {
    const tx = (tr: string, en: string) => (lang === "tr" ? tr : en);
    return {
      lang,
      isTr: lang === "tr",
      setLang,
      toggleLang,
      tx,
      fmtPct: (v) => formatPct(v, lang),
      fmtMin: (v) => formatMinutes(v, lang),
      fmtSec: (v) => formatSeconds(v, lang),
      fmtDurationUnits: (v) => formatDurationUnits(v, lang),
      fmtRelative: (iso) => formatRelativeTimeLocalized(iso, lang),
    };
  }, [lang, setLang, toggleLang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

/**
 * Compact bilingual TR | EN pill toggle reusable in header, appearance menu, and Settings.
 */
export const LanguageTogglePill: React.FC<{
  compact?: boolean;
  className?: string;
}> = ({ compact = false, className = "" }) => {
  const { lang, setLang, tx } = useI18n();
  return (
    <div
      className={`dd-lang-pill ${compact ? "is-compact" : ""} ${className}`.trim()}
      role="group"
      aria-label={tx("Arayüz Dili", "Interface Language")}
      style={{
        display: "inline-flex",
        alignItems: "center",
        padding: 2,
        borderRadius: 999,
        border: "1px solid var(--border-strong)",
        background: "var(--bg-recessed)",
        gap: 2,
        flexShrink: 0,
      }}
    >
      {(["tr", "en"] as const).map((code) => {
        const active = lang === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => setLang(code)}
            aria-pressed={active}
            title={code === "tr" ? "Türkçe arayüz" : "English interface"}
            style={{
              border: 0,
              borderRadius: 999,
              padding: compact ? "0.18rem 0.44rem" : "0.24rem 0.56rem",
              minHeight: compact ? 24 : 26,
              fontSize: compact ? "0.68rem" : "0.7rem",
              fontWeight: 800,
              fontFamily: "var(--font-mono)",
              lineHeight: 1,
              cursor: "pointer",
              background: active ? "var(--primary)" : "transparent",
              color: active ? "var(--ink-on-primary, #fff)" : "var(--ink-muted)",
              transition: "background-color 140ms ease, color 140ms ease",
            }}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
};
