import React, { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Volume2, X } from "lucide-react";
import {
  ALL_FLASHCARDS,
  ALL_MC_QUESTIONS,
  CHEAT_TOPICS,
  DOPPEL_PAIRS,
  ERROR_SPOT_QUESTIONS,
  IRREGULAR_VERBS,
  type ExplainLang,
} from "../../data/cheatSheet/index.ts";
import { speakGerman } from "../../lib/cheatSheetProgress.ts";

interface ScreenDeckOverlayProps {
  open: boolean;
  lang: ExplainLang;
  daysLeft: number;
  onClose: () => void;
}

type TvSlide =
  | { kind: "trap"; topic: string; wrong: string; badWord: string; right: string; note: string; tip: string }
  | { kind: "rule"; topic: string; badge: string; title: string; de: string; note: string; tip: string }
  | { kind: "pair"; topic: string; first: string; second: string; de: string; note: string; tip: string }
  | { kind: "verb"; topic: string; inf: string; pres: string; prat: string; p2: string; aux: string; mean: string; de: string }
  | { kind: "quiz"; topic: string; sentence: string; options: Array<{ key: string; text: string }>; answer: string; note: string; tip: string };

export const ScreenDeckOverlay: React.FC<ScreenDeckOverlayProps> = ({
  open,
  lang,
  daysLeft,
  onClose,
}) => {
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
      tip: p.trap[lang],
    }));
    const verbs: TvSlide[] = IRREGULAR_VERBS.slice(0, 24).map((v) => ({
      kind: "verb",
      topic: "Düzensiz Fiil",
      inf: v.infinitiv,
      pres: v.praesens,
      prat: v.praeteritum,
      p2: v.partizipII,
      aux: v.aux,
      mean: lang === "en" ? v.en : v.tr,
      de: v.example,
    }));
    const quizzes: TvSlide[] = ALL_MC_QUESTIONS.filter((q) => q.sentence).map((q) => ({
      kind: "quiz",
      topic: tMap.get(q.topicId)?.shortLabel ?? "B1",
      sentence: (q.sentence ?? "").replace(/\n/g, " "),
      options: q.options,
      answer: q.answer,
      note: q.explain[lang],
      tip: q.tip,
    }));

    const out: TvSlide[] = [];
    const buckets = [traps, rules, quizzes, pairs, verbs];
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
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }),
  );
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open) {
      if (!d.open) d.showModal();
      elapsedRef.current = 0;
      setRevealed(false);
      setPct(0);
    } else if (d.open) {
      d.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const t = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
    }, 15000);
    return () => window.clearInterval(t);
  }, [open]);

  useEffect(() => {
    if (!open || paused) return;
    const slide = slides[idx];
    const dur = slide.kind === "quiz" ? 13 : 10;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      elapsedRef.current += dt;
      if (slide.kind === "quiz" && elapsedRef.current >= 6.5) setRevealed(true);
      setPct(Math.min(100, (elapsedRef.current / dur) * 100));
      if (elapsedRef.current >= dur) {
        elapsedRef.current = 0;
        setRevealed(false);
        setIdx((i) => (i + 1) % slides.length);
      } else {
        raf = requestAnimationFrame(tick);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [open, paused, idx, slides]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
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
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, slides.length]);

  const slide = slides[idx];
  const jump = (delta: number) => {
    elapsedRef.current = 0;
    setRevealed(false);
    setIdx((i) => (i + delta + slides.length) % slides.length);
  };

  return (
    <dialog
      ref={dialogRef}
      className="cs-tv-dialog"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-label="Ambient B1 Learning Nuggets TV Mode"
    >
      {open && slide && (
        <div className="cs-tv-shell">
          <div className="cs-tv-top">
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
                        : "🧠 HIZLI SORU"}
              </span>
              <span className="cs-tv-topic">{slide.topic}</span>
            </div>
            <div className="row" style={{ gap: "1.2rem", alignItems: "baseline" }}>
              <span className="cs-tv-days">⏳ B1’e {daysLeft} gün</span>
              <span className="cs-tv-clock mono">{clock}</span>
            </div>
          </div>

          <div className="cs-tv-stage" key={idx}>
            {slide.kind === "rule" && (
              <>
                <span className="cs-tv-kicker">{slide.badge}</span>
                <h2 className="cs-tv-title">{slide.title}</h2>
                <p className="cs-tv-hero" lang="de">{slide.de}</p>
                <p className="cs-tv-note">{slide.note}</p>
                <span className="cs-tv-tip">★ {slide.tip}</span>
              </>
            )}

            {slide.kind === "trap" && (
              <>
                <span className="cs-tv-kicker">Bunu Sınavda Yapma!</span>
                <div className="cs-tv-trap-bad" lang="de">✗ {slide.wrong}</div>
                <div className="cs-tv-trap-good" lang="de">✓ {slide.right}</div>
                <p className="cs-tv-note">{slide.note}</p>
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
                <span className="cs-tv-tip">★ {slide.tip}</span>
              </>
            )}

            {slide.kind === "verb" && (
              <>
                <span className="cs-tv-kicker">{slide.mean} · {slide.aux}</span>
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

            {slide.kind === "quiz" && (
              <>
                <span className="cs-tv-kicker">Düşün — Birazdan Cevap Parlayacak!</span>
                <p className="cs-tv-hero" lang="de">{slide.sentence}</p>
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
                {revealed && <span className="cs-tv-tip">★ {slide.tip}</span>}
              </>
            )}
          </div>

          <div className="cs-tv-bottom">
            <span className="mono cs-tv-count">
              {idx + 1} / {slides.length} · {ALL_FLASHCARDS.length} flashcard bank
            </span>
            <div className="row" style={{ gap: "0.45rem" }}>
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
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  speakGerman(
                    slide.kind === "trap"
                      ? slide.right
                      : slide.kind === "quiz"
                        ? slide.sentence
                        : slide.de,
                  )
                }
              >
                <Volume2 size={14} /> Dinle
              </button>
              <button type="button" className="btn btn-danger btn-sm" onClick={onClose}>
                <X size={14} /> Çık
              </button>
            </div>
            <div className="cs-tv-progress">
              <div className="cs-tv-progress-fill" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
};
