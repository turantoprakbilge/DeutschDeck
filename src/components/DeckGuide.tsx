import React, { useEffect, useRef, useState } from "react";
import {
  HelpCircle, Palette, Sun, Moon, Sparkles, X, Check,
  RotateCcw, ChevronRight, ChevronLeft, Lightbulb, Compass, Layers,
} from "lucide-react";
import type { ThemeId } from "../../shared/types.ts";
import { LanguageTogglePill, useI18n } from "../lib/i18n.tsx";
import type { ThemeStyle } from "../lib/themeStyle.tsx";

export type DeutschDesign = "modern" | "classic" | "lotr";

const HINT_DURATION_MS = 6000;

function readBool(key: string, fallback: boolean): boolean {
  try {
    const v = window.localStorage.getItem(key);
    if (v === "true") return true;
    if (v === "false") return false;
    return fallback;
  } catch { return fallback; }
}

function readSeen(key: string): Set<string> {
  try {
    const raw = window.localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr : []);
  } catch { return new Set(); }
}

function writeSeen(key: string, set: Set<string>) {
  try { window.localStorage.setItem(key, JSON.stringify([...set])); } catch {}
}

export function useDeutschGuide({
  activeView,
  themeStyle,
  setThemeStyle,
}: {
  activeView: string;
  themeStyle: ThemeStyle;
  setThemeStyle: (next: ThemeStyle) => void;
}) {
  const keys = {
    design: "deutschdeck-design",
    hintsOn: "deutschdeck-hints-enabled",
    seen: "deutschdeck-seen-hints",
    tourDone: "deutschdeck-tour-done",
  };

  const [designMode, setDesignModeState] = useState<"modern" | "classic">(() => {
    try {
      const v = window.localStorage.getItem(keys.design);
      return v === "classic" || v === "modern" ? v : "modern";
    } catch { return "modern"; }
  });

  const [hintsEnabled, setHintsEnabledState] = useState(() => readBool(keys.hintsOn, true));
  const [seenHints, setSeenHints] = useState<Set<string>>(() => readSeen(keys.seen));
  const [tourOpen, setTourOpen] = useState(() => !readBool(keys.tourDone, false));
  const [guideOpen, setGuideOpen] = useState(false);
  const [activeHint, setActiveHint] = useState<string | null>(null);

  const activePreset: DeutschDesign =
    themeStyle === "lotr" ? "lotr" : designMode === "classic" ? "classic" : "modern";

  const applyPreset = (preset: DeutschDesign) => {
    if (preset === "lotr") {
      setThemeStyle("lotr");
      setDesignModeState("classic");
      document.documentElement.dataset.design = "classic";
      try { window.localStorage.setItem(keys.design, "classic"); } catch {}
    } else {
      setThemeStyle("standard");
      setDesignModeState(preset);
      document.documentElement.dataset.design = preset;
      try { window.localStorage.setItem(keys.design, preset); } catch {}
    }
  };

  const setHintsEnabled = (on: boolean) => {
    setHintsEnabledState(on);
    try { window.localStorage.setItem(keys.hintsOn, String(on)); } catch {}
    if (!on) setActiveHint(null);
  };

  const dismissHint = (id: string | null) => {
    if (id) {
      setSeenHints((prev) => {
        if (prev.has(id)) return prev;
        const next = new Set(prev);
        next.add(id);
        writeSeen(keys.seen, next);
        return next;
      });
    }
    setActiveHint(null);
  };

  useEffect(() => {
    document.documentElement.dataset.design = themeStyle === "lotr" ? "classic" : designMode;
  }, [designMode, themeStyle]);

  useEffect(() => {
    if (!hintsEnabled || tourOpen || guideOpen) {
      if (!hintsEnabled) setActiveHint(null);
      return;
    }
    if (!activeView || seenHints.has(activeView)) {
      setActiveHint(null);
      return;
    }
    const t = window.setTimeout(() => setActiveHint(activeView), 450);
    return () => window.clearTimeout(t);
  }, [activeView, hintsEnabled, tourOpen, guideOpen, seenHints]);

  const finishTour = () => {
    setTourOpen(false);
    try { window.localStorage.setItem(keys.tourDone, "true"); } catch {}
  };

  const replayTour = () => {
    setGuideOpen(false);
    setActiveHint(null);
    setTourOpen(true);
  };

  const resetHints = () => {
    const empty = new Set<string>();
    setSeenHints(empty);
    writeSeen(keys.seen, empty);
    setHintsEnabled(true);
    setGuideOpen(false);
    if (activeView) window.setTimeout(() => setActiveHint(activeView), 250);
  };

  return {
    activePreset, applyPreset,
    hintsEnabled, setHintsEnabled,
    activeHint, dismissHint,
    tourOpen, finishTour, replayTour,
    guideOpen, setGuideOpen, resetHints,
  };
}

export const DeutschAppearanceMenu: React.FC<{
  activePreset: DeutschDesign;
  applyPreset: (p: DeutschDesign) => void;
  theme: ThemeId;
  onSelectTheme: (t: ThemeId) => void;
  hintsEnabled: boolean;
  setHintsEnabled: (v: boolean) => void;
  onOpenGuide: () => void;
}> = ({ activePreset, applyPreset, theme, onSelectTheme, hintsEnabled, setHintsEnabled, onOpenGuide }) => {
  const { tx } = useI18n();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="dg-popover-wrap" ref={wrapRef}>
      <button
        type="button"
        className="dg-icon-btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        title={tx("Görünüm, Tema ve Dil", "Appearance, Theme & Language")}
        aria-label={tx("Görünüm, Tema ve Dil", "Appearance, Theme and Language")}
      >
        <Palette size={15} aria-hidden="true" />
      </button>
      {open && (
        <div className="dg-popover" role="menu" aria-label={tx("Görünüm Ayarları", "Appearance Settings")}>
          <div className="dg-pop-section dg-pop-row">
            <div className="dg-pop-label" style={{ marginBottom: 0 }}>{tx("Arayüz Dili", "Language")}</div>
            <LanguageTogglePill compact />
          </div>
          <div className="dg-pop-section">
            <div className="dg-pop-label">{tx("Renk Modu", "Color Mode")}</div>
            <div className="dg-seg-2">
              <button
                type="button"
                className={`dg-seg-btn${theme === "parchment" ? " is-active" : ""}`}
                onClick={() => onSelectTheme("parchment")}
              >
                <Sun size={13} /> <span>{tx("Açık Tema", "Light")}</span>
              </button>
              <button
                type="button"
                className={`dg-seg-btn${theme === "moria" ? " is-active" : ""}`}
                onClick={() => onSelectTheme("moria")}
              >
                <Moon size={13} /> <span>{tx("Koyu Tema", "Dark")}</span>
              </button>
            </div>
          </div>
          <div className="dg-pop-section">
            <div className="dg-pop-label">{tx("Tasarım Dili", "Design Style")}</div>
            <div className="dg-design-list">
              {[
                { id: "modern" as const, label: tx("Modern Stüdyo", "Modern Studio"), desc: tx("Temiz ve odaklı okuma arayüzü", "Clean Apple Books × Duolingo") },
                { id: "classic" as const, label: tx("Klasik Gazete", "Classic Broadsheet"), desc: tx("Özgün gazete ve karbon görünümü", "Original newspaper & carbon look") },
                { id: "lotr" as const, label: tx("Hikâye (LOTR)", "Storybook (LOTR)"), desc: tx("Rivendell ve Mordor atmosferi", "Rivendell & Mordor atmosphere") },
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`dg-design-opt${activePreset === opt.id ? " is-active" : ""}`}
                  onClick={() => applyPreset(opt.id)}
                >
                  <span className={`dg-swatch dg-swatch-${opt.id}`} aria-hidden="true" />
                  <span className="dg-design-text">
                    <strong>{opt.label}</strong>
                    <small>{opt.desc}</small>
                  </span>
                  {activePreset === opt.id && <Check size={14} className="dg-check" />}
                </button>
              ))}
            </div>
          </div>
          <div className="dg-pop-section dg-pop-row">
            <label className="dg-toggle-label">
              <Lightbulb size={14} /> <span>{tx("Akıllı İpuçları", "Smart Hints")}</span>
            </label>
            <button
              type="button"
              role="switch"
              aria-checked={hintsEnabled}
              className={`dg-switch${hintsEnabled ? " is-on" : ""}`}
              onClick={() => setHintsEnabled(!hintsEnabled)}
            >
              <span className="dg-switch-thumb" />
            </button>
          </div>
          <button type="button" className="dg-pop-footer-btn" onClick={() => { setOpen(false); onOpenGuide(); }}>
            <HelpCircle size={14} /> <span>{tx("Hızlı Kılavuz ve Kısayollar", "Quick Guide & Shortcuts")}</span>
          </button>
        </div>
      )}
    </div>
  );
};

export const DeutschSmartHint: React.FC<{
  hint: { title: string; text: string } | null;
  hintId: string | null;
  onDismiss: (id: string | null) => void;
}> = ({ hint, hintId, onDismiss }) => {
  const { tx } = useI18n();
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (!hint || paused) return;
    const t = window.setTimeout(() => onDismiss(hintId), HINT_DURATION_MS);
    return () => window.clearTimeout(t);
  }, [hint, hintId, paused, onDismiss]);

  if (!hint) return null;

  return (
    <aside
      className="dg-hint-pill"
      role="status"
      aria-live="polite"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="dg-hint-icon" aria-hidden="true"><Lightbulb size={16} /></div>
      <div className="dg-hint-body">
        <div className="dg-hint-title">{hint.title}</div>
        <div className="dg-hint-text">{hint.text}</div>
      </div>
      <button type="button" className="dg-hint-close" onClick={() => onDismiss(hintId)} aria-label={tx("İpucunu kapat", "Dismiss hint")}>
        <X size={14} />
      </button>
      <div className={`dg-hint-progress${paused ? " is-paused" : ""}`} aria-hidden="true">
        <span key={`${hintId}-${paused ? "p" : "r"}`} />
      </div>
    </aside>
  );
};

export const DeutschWelcomeTour: React.FC<{
  open: boolean;
  activePreset: DeutschDesign;
  applyPreset: (p: DeutschDesign) => void;
  theme: ThemeId;
  onSelectTheme: (t: ThemeId) => void;
  onFinish: () => void;
  sections: ReadonlyArray<{ name: string; desc: string }>;
}> = ({ open, activePreset, applyPreset, theme, onSelectTheme, onFinish, sections }) => {
  const { tx } = useI18n();
  const [step, setStep] = useState(0);
  useEffect(() => { if (open) setStep(0); }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onFinish(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onFinish]);

  if (!open) return null;
  const isLast = step === 2;

  return (
    <div className="dg-backdrop" role="dialog" aria-modal="true" aria-labelledby="dg-tour-title">
      <div className="dg-modal">
        <div className="dg-modal-head">
          <span className="dg-step-pill">{tx(`Hoş Geldin · ${step + 1}/3`, `Welcome · ${step + 1}/3`)}</span>
          <button type="button" className="dg-icon-btn" onClick={onFinish} aria-label={tx("Turu atla", "Skip tour")}><X size={15} /></button>
        </div>
        {step === 0 && (
          <div className="dg-tour-body">
            <div className="dg-hero-badge" aria-hidden="true"><Sparkles size={22} /></div>
            <h2 id="dg-tour-title">{tx("DeutschDeck'e Hoş Geldin", "Welcome to DeutschDeck")}</h2>
            <p className="dg-lead">{tx("Deneme sınavları, çevrimdışı Almanca sesler, gramer özeti ve AI eğitmenle sakin, odaklı telc Deutsch B1 stüdyon.", "Your calm, focused telc Deutsch B1 studio with mock exams, offline German audio, grammar cheat sheet, and AI tutoring.")}</p>
            <div className="dg-feature-row">
              <div className="dg-feature-tile"><strong>{tx("300 Puanlık Tam Denemeler", "Full 300-Point Mocks")}</strong><span>{tx("Süreli Okuma, Dinleme, Yazma ve Konuşma sınavları.", "Timed Reading, Listening, Writing & Speaking exams.")}</span></div>
              <div className="dg-feature-tile"><strong>{tx("Çevrimdışı Almanca Ses", "Offline German Audio")}</strong><span>{tx("Her yerde net nöral dinleme pratiği.", "Crystal-clear neural listening practice anywhere.")}</span></div>
              <div className="dg-feature-tile"><strong>{tx("Hata Defteri", "Mistake Ledger")}</strong><span>{tx("Aralıklı tekrar, zayıf noktalarını güçlü yönlere çevirir.", "Spaced repetition turns weak spots into strengths.")}</span></div>
            </div>
          </div>
        )}
        {step === 1 && (
          <div className="dg-tour-body">
            <div className="dg-hero-badge" aria-hidden="true"><Compass size={22} /></div>
            <h2 id="dg-tour-title">{tx("Neyin Nerede Olduğu", "What's Where")}</h2>
            <p className="dg-lead">{tx("Üst çubuktan veya alt menüden çalışma modları arasında zahmetsizce geçiş yap.", "Jump between study modes effortlessly from the top bar or mobile bottom dock.")}</p>
            <div className="dg-directory">
              {sections.map((s) => (
                <div key={s.name} className="dg-dir-item">
                  <span className="dg-dir-name">{s.name}</span>
                  <span className="dg-dir-desc">{s.desc}</span>
                </div>
              ))}
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="dg-tour-body">
            <div className="dg-hero-badge" aria-hidden="true"><Layers size={22} /></div>
            <h2 id="dg-tour-title">{tx("Çalışma Görünümünü Seç", "Choose Your Study Look")}</h2>
            <p className="dg-lead">{tx("Aydınlık Modern Stüdyo'yu seç, Klasik Gazete görünümünü kullan veya istediğin zaman LOTR hikâye moduna geç.", "Pick the luminous Modern Studio, keep Classic Broadsheet, or enter the LOTR Storybook mode anytime.")}</p>
            <div className="dg-picker-grid">
              <button
                type="button"
                className={`dg-picker-card${activePreset === "modern" && theme === "parchment" ? " is-active" : ""}`}
                onClick={() => { applyPreset("modern"); onSelectTheme("parchment"); }}
              >
                <span className="dg-preview dg-preview-light" aria-hidden="true" />
                <strong>{tx("Açık Tema (Modern)", "Modern Light")}</strong>
                <small>{tx("Ferah ve net okuma", "Bright, calm reading")}</small>
              </button>
              <button
                type="button"
                className={`dg-picker-card${activePreset === "modern" && theme === "moria" ? " is-active" : ""}`}
                onClick={() => { applyPreset("modern"); onSelectTheme("moria"); }}
              >
                <span className="dg-preview dg-preview-dark" aria-hidden="true" />
                <strong>{tx("Koyu Tema (Modern)", "Modern Dark")}</strong>
                <small>{tx("Göz yormayan gece çalışması", "Restful night study")}</small>
              </button>
              <button
                type="button"
                className={`dg-picker-card${activePreset === "lotr" ? " is-active" : ""}`}
                onClick={() => applyPreset("lotr")}
              >
                <span className="dg-preview dg-preview-lotr" aria-hidden="true" />
                <strong>{tx("LOTR Hikâye", "LOTR Storybook")}</strong>
                <small>{tx("Orta Dünya teması", "Middle-earth theme")}</small>
              </button>
            </div>
            <p className="dg-footnote">{tx("Kısa bağlamsal ipuçları her bölümde bir kez görünür ve 6 sn sonra otomatik kapanır.", "Short contextual hints appear once per section and auto-dismiss after 6 seconds.")}</p>
          </div>
        )}
        <div className="dg-modal-foot">
          <button type="button" className="dg-btn-ghost" onClick={step === 0 ? onFinish : () => setStep((s) => s - 1)}>
            {step === 0 ? tx("Atla", "Skip") : <><ChevronLeft size={14} /> {tx("Geri", "Back")}</>}
          </button>
          <div className="dg-dots" aria-hidden="true">
            {[0, 1, 2].map((i) => <span key={i} className={step === i ? "is-active" : ""} />)}
          </div>
          <button type="button" className="dg-btn-primary" onClick={isLast ? onFinish : () => setStep((s) => s + 1)}>
            {isLast ? tx("Çalışmaya Başla", "Start Studying") : <>{tx("İleri", "Next")} <ChevronRight size={14} /></>}
          </button>
        </div>
      </div>
    </div>
  );
};

export const DeutschQuickGuide: React.FC<{
  open: boolean;
  sections: ReadonlyArray<{ name: string; desc: string }>;
  onClose: () => void;
  onReplayTour: () => void;
  onResetHints: () => void;
  hintsEnabled: boolean;
  setHintsEnabled: (v: boolean) => void;
}> = ({ open, sections, onClose, onReplayTour, onResetHints, hintsEnabled, setHintsEnabled }) => {
  const { tx } = useI18n();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="dg-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dg-guide-title"
      onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="dg-modal">
        <div className="dg-modal-head">
          <h2 id="dg-guide-title" style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{tx("DeutschDeck Hızlı Kılavuz", "DeutschDeck Quick Guide")}</h2>
          <button type="button" className="dg-icon-btn" onClick={onClose} aria-label={tx("Kılavuzu kapat", "Close guide")}><X size={15} /></button>
        </div>
        <div className="dg-guide-scroll">
          <div className="dg-pop-label">{tx("Bölümler", "Where Everything Lives")}</div>
          <div className="dg-directory">
            {sections.map((s) => (
              <div key={s.name} className="dg-dir-item">
                <span className="dg-dir-name">{s.name}</span>
                <span className="dg-dir-desc">{s.desc}</span>
              </div>
            ))}
          </div>
          <div className="dg-pop-label" style={{ marginTop: 18 }}>{tx("Kısayollar", "Shortcuts")}</div>
          <div className="dg-shortcuts">
            <div className="dg-shortcut-row"><span>{tx("Ambient OLED B1 Ekran-Deck'i aç", "Open Ambient OLED B1 Screen-Deck")}</span><kbd>Ctrl + Shift + A</kbd></div>
            <div className="dg-shortcut-row"><span>{tx("Pencere veya menüyü kapat", "Close dialog or menu")}</span><kbd>Esc</kbd></div>
          </div>
          <div className="dg-pop-section dg-pop-row" style={{ marginTop: 16, padding: "12px 14px", borderRadius: 12, background: "var(--dg-soft)" }}>
            <label className="dg-toggle-label"><Lightbulb size={15} /><span>{tx("Otomatik kapanan bölüm ipuçlarını göster", "Show auto-dismissing section hints")}</span></label>
            <button
              type="button"
              role="switch"
              aria-checked={hintsEnabled}
              className={`dg-switch${hintsEnabled ? " is-on" : ""}`}
              onClick={() => setHintsEnabled(!hintsEnabled)}
            >
              <span className="dg-switch-thumb" />
            </button>
          </div>
        </div>
        <div className="dg-modal-foot">
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className="dg-btn-ghost" onClick={onReplayTour}><Compass size={14} /> {tx("Turu Tekrarla", "Replay Tour")}</button>
            <button type="button" className="dg-btn-ghost" onClick={onResetHints}><RotateCcw size={14} /> {tx("İpuçlarını Sıfırla", "Reset Hints")}</button>
          </div>
          <button type="button" className="dg-btn-primary" onClick={onClose}>{tx("Tamam", "Done")}</button>
        </div>
      </div>
    </div>
  );
};
