import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Moon, Pause, Play, ShieldCheck, Volume2, X } from "lucide-react";
import {
  ALL_FLASHCARDS,
  ALL_MC_QUESTIONS,
  CHEAT_TOPICS,
  DOPPEL_PAIRS,
  ERROR_SPOT_QUESTIONS,
  IRREGULAR_VERBS,
  type ExplainLang,
} from "../../data/cheatSheet/index.ts";
import { DEFAULT_AMBIENT_CONFIG, type AmbientConfig } from "../../lib/ambientConfig.ts";
import { speakGerman, stopGermanAudio } from "../../lib/cheatSheetProgress.ts";
import "./cheatSheet.css";

interface ScreenDeckOverlayProps {
  open: boolean;
  lang?: ExplainLang;
  daysLeft: number;
  ambientConfig?: AmbientConfig;
  autoTriggered?: boolean;
  onClose: () => void;
}

type TvSlide =
  | { kind: "trap"; topic: string; wrong: string; badWord: string; right: string; note: string; enNote: string; tip: string }
  | { kind: "rule"; topic: string; badge: string; title: string; de: string; note: string; enNote: string; tip: string }
  | { kind: "pair"; topic: string; first: string; second: string; de: string; note: string; enNote: string; tip: string }
  | { kind: "verb"; topic: string; inf: string; pres: string; prat: string; p2: string; aux: string; mean: string; enMean: string; de: string }
  | { kind: "quiz"; topic: string; sentence: string; filledDe: string; options: Array<{ key: string; text: string }>; answer: string; note: string; enNote: string; tip: string }
  | { kind: "flash"; topic: string; front: string; prompt: string; answer: string; de: string; enNote: string; tip: string };

function fillGap(sentence: string, options: Array<{ key: string; text: string }>, answer: string): string {
  const ansText = options.find((o) => o.key === answer)?.text ?? "";
  if (!ansText || !sentence.includes("___")) return sentence;
  const parts = ansText.split("...").map((p) => p.trim());
  let out = sentence;
  for (const part of parts) {
    if (!out.includes("___")) break;
    out = out.replace("___", part === "—" ? "" : part);
  }
  return out.replace(/\s+/g, " ").replace(/\s+([.,?!])/g, "$1").trim();
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export const ScreenDeckOverlay: React.FC<ScreenDeckOverlayProps> = ({
  open,
  lang: initialLang = "tr",
  daysLeft,
  ambientConfig = DEFAULT_AMBIENT_CONFIG,
  autoTriggered = false,
  onClose,
}) => {
  const [lang, setLang] = useState<ExplainLang>(initialLang);
  useEffect(() => {
    setLang(initialLang);
  }, [initialLang]);

  const slides = useMemo<TvSlide[]>(() => {
    const tMap = new Map(CHEAT_TOPICS.map((t) => [t.id, t]));
    const traps: TvSlide[] = ERROR_SPOT_QUESTIONS.map((e) => {
      const fixed = [...e.words];
      fixed[e.wrongIndex] = e.correctedWord === "(sil)" ? "" : e.correctedWord;
      return {
        kind: "trap",
        topic: tMap.get(e.topicId)?.shortLabel ?? "B1",
        wrong: e.words.join(" "),
        badWord: e.words[e.wrongIndex],
        right: fixed.filter(Boolean).join(" ").replace(/\s+([.,?!])/g, "$1"),
        note: e.explain[lang],
        enNote: e.explain.en,
        tip: e.tip,
      };
    });
    const rules: TvSlide[] = CHEAT_TOPICS.flatMap((t) =>
      t.rules
        .filter((r) => r.examples[0])
        .map((r) => ({
          kind: "rule" as const,
          topic: t.shortLabel,
          badge: r.badge,
          title: r.title,
          de: r.examples[0].de.replace(/\n/g, " "),
          note: lang === "en" ? r.examples[0].en : r.examples[0].tr,
          enNote: r.examples[0].en,
          tip: r.tip,
        })),
    );
    const pairs: TvSlide[] = DOPPEL_PAIRS.map((p) => ({
      kind: "pair",
      topic: "Doppelkonnekt.",
      first: p.first,
      second: p.second,
      de: p.example,
      note: p.verbRule[lang],
      enNote: `${p.en} — ${p.verbRule.en}`,
      tip: p.trap[lang],
    }));
    const verbs: TvSlide[] = IRREGULAR_VERBS.slice(0, 32).map((v) => ({
      kind: "verb",
      topic: "Düzensiz Fiil",
      inf: v.infinitiv,
      pres: v.praesens,
      prat: v.praeteritum,
      p2: v.partizipII,
      aux: v.aux,
      mean: lang === "en" ? v.en : v.tr,
      enMean: v.en,
      de: v.example,
    }));
    const quizzes: TvSlide[] = ALL_MC_QUESTIONS.filter((q) => q.sentence).map((q) => {
      const sentence = (q.sentence ?? "").replace(/\n/g, " ");
      return {
        kind: "quiz",
        topic: tMap.get(q.topicId)?.shortLabel ?? "B1",
        sentence,
        filledDe: fillGap(sentence, q.options, q.answer),
        options: q.options,
        answer: q.answer,
        note: q.explain[lang],
        enNote: q.explain.en,
        tip: q.tip,
      };
    });
    const flashes: TvSlide[] = ALL_FLASHCARDS.slice(0, 36).map((f) => ({
      kind: "flash",
      topic: tMap.get(f.topicId)?.shortLabel ?? "B1",
      front: f.frontDe,
      prompt: f.frontPrompt,
      answer: f.backAnswer,
      de: f.exampleDe,
      enNote: f.explainEn,
      tip: f.tip,
    }));

    const out: TvSlide[] = [];
    const buckets = [traps, rules, quizzes, pairs, verbs, flashes];
    const max = Math.max(...buckets.map((b) => b.length));
    for (let i = 0; i < max; i += 1) {
      for (const b of buckets) {
        if (b[i]) out.push(b[i]);
      }
    }
    return out;
  }, [lang]);

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [pct, setPct] = useState(0);
  const [sleepCurtain, setSleepCurtain] = useState(false);
  const [dimLevel, setDimLevel] = useState(1);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [showUi, setShowUi] = useState(!autoTriggered);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }),
  );
  const [curtainPos, setCurtainPos] = useState({ x: 24, y: 30 });

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const elapsedRef = useRef(0);
  const totalOpenSecRef = useRef(0);
  const uiTimerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);

  const oled = ambientConfig.oledProtection;
  const cornerIndex = Math.floor(idx / 3) % 4; // Wandering HUD corners for OLED safety

  // Open / close native dialog
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      elapsedRef.current = 0;
      totalOpenSecRef.current = 0;
      setRevealed(false);
      setPct(0);
      setDimLevel(1);
      setSleepCurtain(false);
      setShowUi(!autoTriggered);
    } else if (d.open) {
      stopGermanAudio();
      d.close();
    }
  }, [open, autoTriggered]);

  // Screen Wake Lock (keeps monitor awake ONLY while Ambient Screen-Deck is open!)
  useEffect(() => {
    if (!open || !ambientConfig.preventSleep) return;
    let cancelled = false;

    const acquire = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
        };
        if (!nav.wakeLock || document.hidden) return;
        const sentinel = await nav.wakeLock.request("screen");
        if (cancelled) {
          await sentinel.release().catch(() => {});
          return;
        }
        wakeLockRef.current = sentinel;
        setWakeLockActive(true);
      } catch {
        setWakeLockActive(false);
      }
    };

    void acquire();
    const onVis = () => {
      if (!document.hidden && !wakeLockRef.current) void acquire();
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVis);
      const sentinel = wakeLockRef.current;
      wakeLockRef.current = null;
      setWakeLockActive(false);
      if (sentinel) void sentinel.release().catch(() => {});
    };
  }, [open, ambientConfig.preventSleep]);

  // Clock + progressive OLED dimming + Sleep Curtain timer
  useEffect(() => {
    if (!open) return;
    const t = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
      if (!paused) {
        totalOpenSecRef.current += 15;
        const mins = totalOpenSecRef.current / 60;
        if (oled && ambientConfig.dimAfterMinutes > 0) {
          if (mins >= ambientConfig.dimAfterMinutes * 2) setDimLevel(0.5);
          else if (mins >= ambientConfig.dimAfterMinutes) setDimLevel(0.72);
          else setDimLevel(1);
        } else {
          setDimLevel(1);
        }
        if (
          oled &&
          ambientConfig.sleepCurtainMinutes > 0 &&
          mins >= ambientConfig.sleepCurtainMinutes
        ) {
          setSleepCurtain(true);
        }
      }
      // Wander Sleep Curtain coordinates gently to prevent OLED burn-in
      setCurtainPos({
        x: 12 + Math.floor(Math.random() * 54),
        y: 14 + Math.floor(Math.random() * 52),
      });
    }, 15000);
    return () => window.clearInterval(t);
  }, [open, paused, oled, ambientConfig.dimAfterMinutes, ambientConfig.sleepCurtainMinutes]);

  // Smooth RAF loop for slide rotation + auto-reveal
  useEffect(() => {
    if (!open || paused) return;
    const slide = slides[idx];
    const dur = sleepCurtain ? 16 : slide.kind === "quiz" ? 14 : slide.kind === "flash" ? 12 : 11;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        elapsedRef.current += dt;
        if (slide.kind === "quiz" && elapsedRef.current >= 7) setRevealed(true);
        if (slide.kind === "flash" && elapsedRef.current >= 5) setRevealed(true);
        setPct(Math.min(100, (elapsedRef.current / dur) * 100));
        if (elapsedRef.current >= dur) {
          elapsedRef.current = 0;
          setRevealed(false);
          setIdx((i) => (i + 1) % slides.length);
          if (sleepCurtain) {
            setCurtainPos({
              x: 10 + Math.floor(Math.random() * 58),
              y: 14 + Math.floor(Math.random() * 54),
            });
          }
          return;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, paused, idx, slides, sleepCurtain]);

  // Show hover controls on pointer activity
  const wakeUi = () => {
    setShowUi(true);
    if (uiTimerRef.current) window.clearTimeout(uiTimerRef.current);
    uiTimerRef.current = window.setTimeout(() => {
      if (!paused) setShowUi(false);
    }, 3600);
  };

  useEffect(() => {
    return () => {
      if (uiTimerRef.current) window.clearTimeout(uiTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      wakeUi();
      if (e.key === "ArrowRight") {
        elapsedRef.current = 0;
        setRevealed(false);
        setIdx((i) => (i + 1) % slides.length);
      } else if (e.key === "ArrowLeft") {
        elapsedRef.current = 0;
        setRevealed(false);
        setIdx((i) => (i - 1 + slides.length) % slides.length);
      } else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === "s") {
        setSleepCurtain((c) => !c);
      } else if (e.key.toLowerCase() === "r") {
        setRevealed(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const slide = slides[idx];
  const jump = (delta: number) => {
    elapsedRef.current = 0;
    setRevealed(false);
    setIdx((i) => (i + delta + slides.length) % slides.length);
  };

  const speakSlide = () => {
    if (!slide) return;
    const text =
      slide.kind === "trap"
        ? slide.right
        : slide.kind === "quiz"
          ? slide.filledDe
          : slide.kind === "verb"
            ? `${slide.inf}, ${slide.pres}, ${slide.prat}, ${slide.aux === "sein" ? "ist" : "hat"} ${slide.p2}. ${slide.de}`
            : slide.de;
    speakGerman(text);
  };

  return (
    <dialog
      ref={dialogRef}
      className={`cs-tv-dialog ${oled ? "is-oled" : ""} ${sleepCurtain ? "is-curtain" : ""} ${showUi ? "is-ui" : ""}`}
      onPointerMove={wakeUi}
      onPointerDown={wakeUi}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-label="DeutschDeck Ambient B1 Learning Nuggets"
    >
      {open && slide && (
        <div
          className={`cs-tv-shell ${oled ? "is-oled-drift" : ""}`}
          style={{ filter: `brightness(${sleepCurtain ? 0.52 : dimLevel})` }}
        >
          {/* Wandering OLED-safe Top HUD */}
          {!sleepCurtain && (
            <div className={`cs-tv-top cs-corner-${cornerIndex}`}>
              <div className="row" style={{ gap: "0.7rem" }}>
                <span className="cs-tv-badge">
                  {slide.kind === "trap"
                    ? "⚠ SINAV TUZAĞI"
                    : slide.kind === "rule"
                      ? "💡 KURAL"
                      : slide.kind === "pair"
                        ? "⟷ BAĞLAÇ ÇİFTİ"
                        : slide.kind === "verb"
                          ? "🔥 FİİL ÜÇLÜSÜ"
                          : slide.kind === "flash"
                            ? "✦ AKIL KARTI"
                            : "🧠 HIZLI SORU"}
                </span>
                <span className="cs-tv-topic">{slide.topic}</span>
              </div>
              <div className="row" style={{ gap: "1.2rem", alignItems: "baseline" }}>
                <span className="cs-tv-days">⏳ B1’e {daysLeft} gün</span>
                <span className="cs-tv-clock mono">{clock}</span>
              </div>
            </div>
          )}

          {/* SLEEP CURTAIN MODE: pure #000000 OLED void + 1 gently wandering nugget */}
          {sleepCurtain ? (
            <button
              type="button"
              className="cs-curtain-stage"
              onClick={() => setSleepCurtain(false)}
              title="Uyku perdesinden çıkmak için dokun"
            >
              <div
                className="cs-curtain-floater"
                style={{ left: `${curtainPos.x}%`, top: `${curtainPos.y}%` }}
              >
                <div className="cs-curtain-clock mono">{clock}</div>
                <div className="cs-curtain-nugget" lang="de">
                  {slide.kind === "trap"
                    ? `✓ ${slide.right}`
                    : slide.kind === "pair"
                      ? `${slide.first} … ${slide.second}`
                      : slide.kind === "verb"
                        ? `${slide.inf} → ${slide.prat} → ${slide.p2}`
                        : slide.kind === "quiz"
                          ? slide.sentence
                          : slide.kind === "flash"
                            ? `${slide.front} → ${slide.answer}`
                            : slide.de}
                </div>
                <div className="cs-curtain-tip">★ {slide.kind === "verb" ? slide.mean : slide.tip}</div>
              </div>
            </button>
          ) : (
            <div className="cs-tv-stage" key={idx}>
              {slide.kind === "rule" && (
                <>
                  <span className="cs-tv-kicker">{slide.badge}</span>
                  <h2 className="cs-tv-title">{slide.title}</h2>
                  <p className="cs-tv-hero" lang="de">{slide.de}</p>
                  <p className="cs-tv-note">{slide.note}</p>
                  {lang !== "en" && slide.enNote && <p className="cs-tv-en">EN: {slide.enNote}</p>}
                  <span className="cs-tv-tip">★ {slide.tip}</span>
                </>
              )}

              {slide.kind === "trap" && (
                <>
                  <span className="cs-tv-kicker">Bunu Sınavda Yapma!</span>
                  <div className="cs-tv-trap-bad" lang="de">✗ {slide.wrong}</div>
                  <div className="cs-tv-trap-good" lang="de">✓ {slide.right}</div>
                  <p className="cs-tv-note">{slide.note}</p>
                  {lang !== "en" && slide.enNote && <p className="cs-tv-en">EN: {slide.enNote}</p>}
                  <span className="cs-tv-tip">★ {slide.tip}</span>
                </>
              )}

              {slide.kind === "pair" && (
                <>
                  <div className="cs-tv-pairs" lang="de">
                    <span className="cs-tv-pair-chip">{slide.first}</span>
                    <span className="cs-tv-arrow">⟷</span>
                    <span className="cs-tv-pair-chip">{slide.second}</span>
                  </div>
                  <p className="cs-tv-hero" lang="de">{slide.de}</p>
                  <p className="cs-tv-note">{slide.note}</p>
                  {lang !== "en" && slide.enNote && <p className="cs-tv-en">EN: {slide.enNote}</p>}
                  <span className="cs-tv-tip">★ {slide.tip}</span>
                </>
              )}

              {slide.kind === "verb" && (
                <>
                  <span className="cs-tv-kicker">
                    {slide.mean} {lang !== "en" ? `· EN: ${slide.enMean}` : ""} · {slide.aux}
                  </span>
                  <div className="cs-tv-verbs" lang="de">
                    <span>{slide.inf}</span>
                    <span>→</span>
                    <span>{slide.pres}</span>
                    <span>→</span>
                    <span>{slide.prat}</span>
                    <span>→</span>
                    <span>{slide.aux} {slide.p2}</span>
                  </div>
                  <p className="cs-tv-hero" lang="de">{slide.de}</p>
                </>
              )}

              {slide.kind === "flash" && (
                <>
                  <span className="cs-tv-kicker">{slide.topic}</span>
                  <h2 className="cs-tv-title" lang="de">{slide.front}</h2>
                  <p className="cs-tv-note">{slide.prompt}</p>
                  <div className={`cs-tv-flash-ans ${revealed ? "" : "is-blurred"}`} lang="de">
                    {slide.answer}
                  </div>
                  {revealed && <p className="cs-tv-note" lang="de">{slide.de}</p>}
                  {revealed && slide.enNote && <p className="cs-tv-en">EN: {slide.enNote}</p>}
                </>
              )}

              {slide.kind === "quiz" && (
                <>
                  <span className="cs-tv-kicker">Düşün — Birazdan Cevap Parlayacak!</span>
                  <p className="cs-tv-hero" lang="de">
                    {revealed ? slide.filledDe : slide.sentence}
                  </p>
                  <div className="cs-tv-quiz-grid">
                    {slide.options.map((o) => (
                      <button
                        key={o.key}
                        type="button"
                        className={`cs-tv-opt ${revealed ? (o.key === slide.answer ? "is-right" : "is-dim") : ""}`}
                        onClick={() => setRevealed(true)}
                      >
                        <strong className="mono">{o.key.toUpperCase()}</strong>
                        <span lang="de">{o.text}</span>
                      </button>
                    ))}
                  </div>
                  {revealed && <p className="cs-tv-note">{slide.note}</p>}
                  {revealed && lang !== "en" && slide.enNote && (
                    <p className="cs-tv-en">EN: {slide.enNote}</p>
                  )}
                  {revealed && <span className="cs-tv-tip">★ {slide.tip}</span>}
                </>
              )}
            </div>
          )}

          {/* Hover-only OLED-safe bottom bar */}
          <div className="cs-tv-bottom">
            <span className="mono cs-tv-count">
              {idx + 1}/{slides.length}
              {oled && (
                <>
                  {" · "}
                  <ShieldCheck size={13} style={{ display: "inline", verticalAlign: "-2px" }} /> OLED
                </>
              )}
              {wakeLockActive && " · WakeLock"}
            </span>

            <div className="cs-tv-controls row" style={{ gap: "0.4rem" }}>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => jump(-1)} aria-label="Previous slide">
                <ArrowLeft size={14} />
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play size={14} /> : <Pause size={14} />}
                {paused ? "Devam" : "Durdur"}
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => jump(1)} aria-label="Next slide">
                <ArrowRight size={14} />
              </button>
              <button type="button" className="btn btn-secondary btn-sm" onClick={speakSlide}>
                <Volume2 size={14} />
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => setLang((l) => (l === "tr" ? "en" : l === "en" ? "de" : "tr"))}
              >
                {lang.toUpperCase()}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${sleepCurtain ? "btn-gold" : "btn-secondary"}`}
                onClick={() => setSleepCurtain((c) => !c)}
                title="Pure OLED #000000 uyku perdesi"
              >
                <Moon size={14} /> Uyku Perdesi
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={onClose}>
                <X size={14} /> Çık
              </button>
            </div>

            {!sleepCurtain && (
              <div className="cs-tv-progress">
                <div className="cs-tv-progress-fill" style={{ width: `${pct}%` }} />
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
};
export default ScreenDeckOverlay;
