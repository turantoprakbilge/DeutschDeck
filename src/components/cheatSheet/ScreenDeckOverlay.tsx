import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Moon, Pause, Play, ShieldCheck, Shuffle, Volume2, X } from "lucide-react";
import {
  ALL_FLASHCARDS,
  ALL_MC_QUESTIONS,
  CHEAT_TOPICS,
  DOPPEL_PAIRS,
  ERROR_SPOT_QUESTIONS,
  IRREGULAR_VERBS,
  type ExplainLang,
} from "../../data/cheatSheet/index.ts";
import {
  FLASH_EXAMPLE_EN,
  PAIR_EXAMPLE_EN,
  QUIZ_SENTENCE_EN,
  TRAP_SENTENCE_EN,
  VERB_EXAMPLE_EN,
} from "../../data/cheatSheet/translationsEn.ts";
import { DEFAULT_AMBIENT_CONFIG, type AmbientConfig } from "../../lib/ambientConfig.ts";
import { speakGerman, stopGermanAudio } from "../../lib/cheatSheetProgress.ts";
import { cancelDialogClose, closeDialogAnimated } from "../../lib/dialogMotion.ts";
import "./cheatSheet.css";

interface ScreenDeckOverlayProps {
  open: boolean;
  lang?: ExplainLang;
  daysLeft: number;
  ambientConfig?: AmbientConfig;
  autoTriggered?: boolean;
  onClose: () => void;
}

const KICKER_LABELS: Record<string, string> = {
  "All Subjunktoren": "Bağlaçlar",
  "Pos 1 → Verb": "Bağlaç → Fiil",
  "Pos 0": "Sıra Değişmez",
  "Exam Gold": "Sınav İpucu",
  "B1+ Gold": "Sınav İpucu",
  "B1 Top Trap": "Sık Tuzak",
  "B1 Trap": "Tuzak",
  "Top Trap": "Tuzak",
  "Core Rule": "Temel Kural",
  "Core Lists": "Ezber Listesi",
  Core: "Temel Kural",
  Pronomen: "Zamir",
  Temporal: "Zaman",
  Comparison: "Karşılaştırma",
  Exception: "İstisna",
  Contrast: "Zıtlık",
  Prefixes: "Ön Ekler",
  Prepositions: "Edatlar",
  "Subjekt-Test": "Özne Testi",
  "Exam Hack": "Sınav Taktiği",
};

function cleanKickerLabel(badge: string): string {
  return KICKER_LABELS[badge] ?? badge;
}

type TvSlide =
  | { kind: "trap"; topic: string; wrong: string; badWord: string; right: string; note: string; enNote: string; tip: string }
  | { kind: "rule"; topic: string; badge: string; title: string; de: string; note: string; enNote: string; tip: string }
  | { kind: "pair"; topic: string; first: string; second: string; de: string; note: string; enNote: string; tip: string }
  | { kind: "verb"; topic: string; inf: string; pres: string; prat: string; p2: string; aux: string; mean: string; enMean: string; de: string; enNote?: string }
  | { kind: "quiz"; topic: string; sentence: string; filledDe: string; options: Array<{ key: string; text: string }>; answer: string; note: string; enNote: string; tip: string }
  | { kind: "flash"; id: string; topic: string; front: string; prompt: string; answer: string; de: string; trNote: string; enNote: string; tip: string };

function getVerbAuxWord(aux: string, exampleDe: string): "ist" | "hat" {
  return aux === "sein" || (aux === "h/s" && /\bist\b/.test(exampleDe)) ? "ist" : "hat";
}

function balanceOptions(
  id: string,
  options: Array<{ key: "a" | "b" | "c" | "d"; text: string }>,
  answer: "a" | "b" | "c" | "d",
) {
  const keys = ["a", "b", "c", "d"] as const;
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  const rightText = options.find((o) => o.key === answer)?.text;
  const order = [...options];
  for (let i = order.length - 1; i > 0; i -= 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const mapped = order.map((o, i) => ({ key: keys[i] ?? o.key, text: o.text }));
  return { options: mapped, answer: mapped.find((o) => o.text === rightText)?.key ?? answer };
}

function fillGap(sentence: string, options: Array<{ key: string; text: string }>, answer: string): string {
  const ansText = options.find((o) => o.key === answer)?.text ?? "";
  if (!ansText || !sentence.includes("___")) return sentence;
  const parts = ansText.split("...").map((p) => p.trim());
  let out = sentence;
  for (const part of parts) {
    if (!out.includes("___")) break;
    out = out.replace("___", part === "—" ? "" : part);
  }
  return out.replace(/\s+/g, " ").replace(/\s+([.,?!])/g, "$1").replace(/\.\.+/g, ".").trim();
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

interface BatteryManagerLike {
  charging: boolean;
  addEventListener: (type: "chargingchange", listener: () => void) => void;
  removeEventListener: (type: "chargingchange", listener: () => void) => void;
}

const OLED_OFFSETS: ReadonlyArray<readonly [number, number]> = [
  [-18, -12],
  [16, -14],
  [18, 12],
  [-14, 14],
  [8, -6],
  [-8, 6],
  [0, 0],
];

function getSlideDensityClass(slide: TvSlide | undefined): string {
  if (!slide) return "";
  const mainLen =
    slide.kind === "quiz"
      ? slide.sentence.length
      : slide.kind === "trap"
        ? slide.wrong.length
        : slide.kind === "flash"
          ? slide.front.length
          : slide.de.length;
  const noteLen =
    slide.kind === "verb"
      ? slide.mean.length + slide.enMean.length
      : slide.kind === "flash"
        ? slide.prompt.length + slide.enNote.length
        : slide.note.length + slide.enNote.length;
  const tipLen = slide.kind === "verb" ? 0 : slide.tip.length;
  const optMax =
    slide.kind === "quiz" ? Math.max(0, ...slide.options.map((o) => o.text.length)) : 0;
  const score = mainLen + noteLen * 0.4 + tipLen * 0.7 + optMax * 1.4;
  if (score >= 210 || optMax >= 36 || tipLen >= 90) return "is-ultra-dense";
  if (score >= 135 || mainLen >= 62 || optMax >= 24 || tipLen >= 58) return "is-dense";
  return "";
}

function getSlideDurationSec(slide: TvSlide | undefined, sleepCurtain: boolean): number {
  if (sleepCurtain) return 16;
  if (!slide) return 11;
  if (slide.kind === "quiz") return 14;
  if (slide.kind === "flash") return 12;
  if (slide.kind === "verb") return 9;
  if (slide.kind === "trap") return 12;
  return 11;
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

  const [shuffleSeed, setShuffleSeed] = useState(0);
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
        right: e.correctedSentence ?? fixed.filter(Boolean).join(" ").replace(/\s+([.,?!])/g, "$1"),
        note: e.explain[lang],
        enNote: TRAP_SENTENCE_EN[e.id] ?? e.explain.en,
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
      topic: "Doppelkonnektoren",
      first: p.first,
      second: p.second,
      de: p.example,
      note: p.verbRule[lang],
      enNote: PAIR_EXAMPLE_EN[`pair-${p.id}`] ?? `${p.en} — ${p.verbRule.en}`,
      tip: p.trap[lang],
    }));
    const verbs: TvSlide[] = IRREGULAR_VERBS.map((v) => ({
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
      enNote: VERB_EXAMPLE_EN[v.infinitiv],
    }));
    const quizzes: TvSlide[] = ALL_MC_QUESTIONS.filter((q) => q.sentence).map((q) => {
      const sentence = (q.sentence ?? "").replace(/\n/g, " ");
      const balanced = balanceOptions(q.id, q.options, q.answer);
      return {
        kind: "quiz",
        topic: tMap.get(q.topicId)?.shortLabel ?? "B1",
        sentence,
        filledDe: fillGap(sentence, q.options, q.answer),
        options: balanced.options,
        answer: balanced.answer,
        note: q.explain[lang],
        enNote: QUIZ_SENTENCE_EN[q.id] ?? q.explain.en,
        tip: q.tip,
      };
    });
    const flashes: TvSlide[] = ALL_FLASHCARDS.map((f) => ({
      kind: "flash",
      id: f.id,
      topic: tMap.get(f.topicId)?.shortLabel ?? "B1",
      front: f.frontDe,
      prompt: f.frontPrompt,
      answer: f.backAnswer,
      de: f.exampleDe,
      trNote: f.explainTr,
      enNote: FLASH_EXAMPLE_EN[f.id] ?? f.explainEn,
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
    // Full-cycle no-repeat Fisher-Yates shuffle + topic de-clumping
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    for (let i = 1; i < out.length - 1; i += 1) {
      if (out[i].topic === out[i - 1].topic) {
        for (let k = i + 1; k < Math.min(out.length, i + 16); k += 1) {
          if (out[k].topic !== out[i - 1].topic) {
            [out[i], out[k]] = [out[k], out[i]];
            break;
          }
        }
      }
    }
    void shuffleSeed;
    return out;
  }, [lang, shuffleSeed]);

  const quizMeta = useMemo(() => {
    let q = 0;
    const ord = slides.map((s) => (s.kind === "quiz" ? ++q : 0));
    return { ord, total: q };
  }, [slides]);

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [perf, setPerf] = useState<"balanced" | "eco">("balanced");
  const [onBattery, setOnBattery] = useState(false);
  const [docHidden, setDocHidden] = useState(false);
  const [sleepCurtain, setSleepCurtain] = useState(false);
  const [dimLevel, setDimLevel] = useState(1);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [showUi, setShowUi] = useState(!autoTriggered);
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }),
  );
  const [curtainPos, setCurtainPos] = useState({ x: 24, y: 30 });
  const [shiftPos, setShiftPos] = useState<readonly [number, number]>([0, 0]);

  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const shellCloseTimerRef = useRef<number | null>(null);
  const elapsedMsRef = useRef(0);
  const startedAtRef = useRef(0);
  const totalOpenSecRef = useRef(0);
  const tickCountRef = useRef(0);
  const uiTimerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<WakeLockSentinelLike | null>(null);
  const [shellVisible, setShellVisible] = useState(open);

  const oled = ambientConfig.oledProtection;
  const effectivePerf = onBattery && perf === "balanced" ? "eco" : perf;
  const cornerIndex = Math.floor(idx / 3) % 4; // Wandering HUD corners for OLED safety
  const currentSlide = slides[idx];
  const densityClass = getSlideDensityClass(currentSlide);
  const slideDurSec = getSlideDurationSec(currentSlide, sleepCurtain);
  const dimOpacity = sleepCurtain ? 0 : Math.max(0, Math.min(0.65, 1 - dimLevel));

  // 1-shot height safety guard so NO slide ever clips or shifts above top bar
  useLayoutEffect(() => {
    const wrap = stageWrapRef.current;
    const stageEl = stageRef.current;
    if (!open || sleepCurtain || !wrap || !stageEl) return;
    stageEl.style.zoom = "";
    const maxH = wrap.clientHeight - 8;
    if (maxH <= 0) return;
    if (stageEl.scrollHeight > maxH) {
      if (!stageEl.classList.contains("is-dense") && !stageEl.classList.contains("is-ultra-dense")) {
        stageEl.classList.add("is-dense");
      }
      if (stageEl.scrollHeight > maxH && !stageEl.classList.contains("is-ultra-dense")) {
        stageEl.classList.remove("is-dense");
        stageEl.classList.add("is-ultra-dense");
      }
      if (stageEl.scrollHeight > maxH) {
        const ratio = Math.max(0.68, Math.floor((maxH / stageEl.scrollHeight) * 96) / 100);
        stageEl.style.zoom = String(ratio);
      }
    }
  }, [open, sleepCurtain, idx, revealed, lang]);

  // Battery-aware automatic Eco mode + tab visibility tracking
  useEffect(() => {
    if (!open) return;
    const onVis = () => setDocHidden(document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);

    let battery: BatteryManagerLike | null = null;
    const syncBattery = () => {
      if (battery) setOnBattery(!battery.charging);
    };
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryManagerLike> };
    if (typeof nav.getBattery === "function") {
      nav
        .getBattery()
        .then((bat) => {
          battery = bat;
          syncBattery();
          bat.addEventListener("chargingchange", syncBattery);
        })
        .catch(() => {});
    }

    return () => {
      document.removeEventListener("visibilitychange", onVis);
      if (battery) battery.removeEventListener("chargingchange", syncBattery);
    };
  }, [open]);

  // Open / close native dialog
  useEffect(() => {
    const d = dialogRef.current;
    if (shellCloseTimerRef.current !== null) {
      window.clearTimeout(shellCloseTimerRef.current);
      shellCloseTimerRef.current = null;
    }
    if (!d) return;
    if (open) {
      setShellVisible(true);
      cancelDialogClose(d);
      if (!d.open) d.showModal();
      elapsedMsRef.current = 0;
      startedAtRef.current = 0;
      totalOpenSecRef.current = 0;
      tickCountRef.current = 0;
      setRevealed(false);
      setIdx(0);
      setShuffleSeed((s) => s + 1);
      setDimLevel(1);
      setShiftPos([0, 0]);
      setSleepCurtain(false);
      setShowUi(!autoTriggered);
    } else if (d.open) {
      stopGermanAudio();
      closeDialogAnimated(d);
      const delay = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 120 : 185;
      shellCloseTimerRef.current = window.setTimeout(() => {
        shellCloseTimerRef.current = null;
        setShellVisible(false);
      }, delay);
    } else {
      setShellVisible(false);
    }
  }, [open, autoTriggered]);

  useEffect(() => {
    return () => {
      if (shellCloseTimerRef.current !== null) {
        window.clearTimeout(shellCloseTimerRef.current);
        shellCloseTimerRef.current = null;
      }
    };
  }, []);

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

  // Clock + progressive OLED dimming + discrete 45s integer-pixel shift + Sleep Curtain
  useEffect(() => {
    if (!open || docHidden) return;
    const t = window.setInterval(() => {
      setClock(new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" }));
      tickCountRef.current += 1;
      if (oled && !sleepCurtain && tickCountRef.current % 3 === 0) {
        const nextOffset = OLED_OFFSETS[(tickCountRef.current / 3) % OLED_OFFSETS.length];
        setShiftPos(nextOffset);
      }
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
      if (sleepCurtain) {
        // Wander Sleep Curtain coordinates gently via compositor translate3d
        setCurtainPos({
          x: 12 + Math.floor(Math.random() * 52),
          y: 14 + Math.floor(Math.random() * 50),
        });
      }
    }, 15000);
    return () => window.clearInterval(t);
  }, [
    open,
    paused,
    docHidden,
    oled,
    sleepCurtain,
    ambientConfig.dimAfterMinutes,
    ambientConfig.sleepCurtainMinutes,
  ]);

  // Zero-RAF exact timeout scheduler (0 React re-renders between reveal & slide change!)
  useEffect(() => {
    if (!open || paused || docHidden || !currentSlide) return;
    const durMs = slideDurSec * 1000;
    const revealMs =
      currentSlide.kind === "quiz" ? 7000 : currentSlide.kind === "flash" ? 5000 : null;
    const alreadyMs = elapsedMsRef.current;
    const remAdvance = Math.max(50, durMs - alreadyMs);
    startedAtRef.current = performance.now();

    let revealTimer: number | null = null;
    if (revealMs !== null && !revealed && alreadyMs < revealMs) {
      revealTimer = window.setTimeout(() => {
        setRevealed(true);
      }, Math.max(50, revealMs - alreadyMs));
    }

    const advanceTimer = window.setTimeout(() => {
      elapsedMsRef.current = 0;
      startedAtRef.current = 0;
      setRevealed(false);
      setIdx((i) => (i + 1) % slides.length);
      if (sleepCurtain) {
        setCurtainPos({
          x: 10 + Math.floor(Math.random() * 54),
          y: 14 + Math.floor(Math.random() * 50),
        });
      }
    }, remAdvance);

    return () => {
      if (revealTimer !== null) window.clearTimeout(revealTimer);
      window.clearTimeout(advanceTimer);
      if (startedAtRef.current > 0) {
        elapsedMsRef.current += performance.now() - startedAtRef.current;
        startedAtRef.current = 0;
      }
    };
  }, [open, paused, docHidden, idx, revealed, slides.length, currentSlide, slideDurSec, sleepCurtain]);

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
        elapsedMsRef.current = 0;
        startedAtRef.current = 0;
        setRevealed(false);
        setIdx((i) => (i + 1) % slides.length);
      } else if (e.key === "ArrowLeft") {
        elapsedMsRef.current = 0;
        startedAtRef.current = 0;
        setRevealed(false);
        setIdx((i) => (i - 1 + slides.length) % slides.length);
      } else if (e.key === " ") {
        e.preventDefault();
        setPaused((p) => !p);
      } else if (e.key.toLowerCase() === "s") {
        setSleepCurtain((c) => !c);
      } else if (e.key.toLowerCase() === "p") {
        setPerf((p) => (p === "balanced" ? "eco" : "balanced"));
      } else if (e.key.toLowerCase() === "r") {
        setRevealed(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const slide = currentSlide;
  const jump = (delta: number) => {
    elapsedMsRef.current = 0;
    startedAtRef.current = 0;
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
            ? `${slide.inf}, ${slide.pres}, ${slide.prat}, ${getVerbAuxWord(slide.aux, slide.de)} ${slide.p2}. ${slide.de}`
            : slide.de;
    speakGerman(text);
  };

  return (
    <dialog
      ref={dialogRef}
      className={`cs-tv-dialog ${oled ? "is-oled" : ""} ${effectivePerf === "eco" ? "is-eco" : ""} ${sleepCurtain ? "is-curtain" : ""} ${showUi ? "is-ui" : ""}`}
      onPointerMove={wakeUi}
      onPointerDown={wakeUi}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      aria-label="DeutschDeck Ambient B1 Learning Nuggets"
    >
      {(open || shellVisible) && slide && (
        <div
          className={`cs-tv-shell ${oled && !sleepCurtain ? "is-oled-shift" : ""}`}
          style={{ transform: oled && !sleepCurtain ? `translate3d(${shiftPos[0]}px, ${shiftPos[1]}px, 0)` : undefined }}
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
                <span className="cs-tv-topic">
                  {slide.kind === "quiz"
                    ? `SORU ${quizMeta.ord[idx]} / ${quizMeta.total}`
                    : `KART ${idx + 1} / ${slides.length}`}
                </span>
                <span className="cs-tv-topic">KONU · {slide.topic}</span>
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
                style={{ transform: `translate3d(${curtainPos.x}vw, ${curtainPos.y}vh, 0)` }}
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
            <div ref={stageWrapRef} className="cs-tv-stage-wrap">
              <div ref={stageRef} className={`cs-tv-stage ${densityClass}`} key={idx}>
              {slide.kind === "rule" && (
                <>
                  <span className="cs-tv-kicker">{cleanKickerLabel(slide.badge)}</span>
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
                  {slide.enNote && <p className="cs-tv-en">EN: {slide.enNote}</p>}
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
                  {slide.enNote && <p className="cs-tv-en">EN: {slide.enNote}</p>}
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
                    <span>{getVerbAuxWord(slide.aux, slide.de)} {slide.p2}</span>
                  </div>
                  <p className="cs-tv-hero" lang="de">{slide.de}</p>
                  {slide.enNote && <p className="cs-tv-en">EN: {slide.enNote}</p>}
                </>
              )}

              {slide.kind === "flash" && (() => {
                const isAuto = slide.id.startsWith("auto-");
                return (
                  <>
                    <span className="cs-tv-kicker">{cleanKickerLabel(slide.topic)}</span>
                    {isAuto ? (
                      <p className="cs-tv-hero" lang="de">{slide.de}</p>
                    ) : (
                      <>
                        <h2 className="cs-tv-title" lang="de">{slide.front}</h2>
                        <p className="cs-tv-note">{slide.prompt}</p>
                      </>
                    )}
                    <div className={`cs-tv-flash-ans ${revealed ? "" : "is-concealed"}`} lang="de">
                      <span className="cs-tv-flash-val">{slide.answer}</span>
                    </div>
                    <div className={`cs-tv-reveal-dock ${revealed ? "is-shown" : ""}`}>
                      <div className="cs-tv-reveal-wait">
                        ⏳ {isAuto ? "Kısa kural birazdan açılacak…" : "Örnek cümle cevapla birlikte açılacak…"}
                      </div>
                      <div className="cs-tv-reveal-content">
                        {isAuto ? (
                          <p className="cs-tv-note">{lang === "en" ? slide.enNote : slide.trNote}</p>
                        ) : (
                          <p className="cs-tv-note" lang="de">{slide.de}</p>
                        )}
                        {slide.enNote && (!isAuto || lang !== "en") && <p className="cs-tv-en">EN: {slide.enNote}</p>}
                      </div>
                    </div>
                  </>
                );
              })()}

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
                  <div className={`cs-tv-reveal-dock ${revealed ? "is-shown" : ""}`}>
                    <div className="cs-tv-reveal-wait">⏳ Doğru cevap ve açıklama birazdan açılıyor…</div>
                    <div className="cs-tv-reveal-content">
                      {slide.enNote && <p className="cs-tv-en">EN: {slide.enNote}</p>}
                      <p className="cs-tv-note">{slide.note}</p>
                      <span className="cs-tv-tip">★ {slide.tip}</span>
                    </div>
                  </div>
                </>
              )}
              </div>
            </div>
          )}

          {/* Hover-only OLED-safe bottom bar */}
          <div className="cs-tv-bottom">
            <span className="mono cs-tv-count">
              {idx + 1}/{slides.length} kart · {quizMeta.total} soru · 16 konu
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
                onClick={() => {
                  elapsedMsRef.current = 0;
                  startedAtRef.current = 0;
                  setRevealed(false);
                  setIdx(0);
                  setShuffleSeed((s) => s + 1);
                }}
                title="Kartları Rastgele Karıştır"
              >
                <Shuffle size={14} />
              </button>
              <button
                type="button"
                className={`btn btn-sm ${effectivePerf === "eco" ? "btn-gold" : "btn-secondary"}`}
                onClick={() => setPerf((p) => (p === "balanced" ? "eco" : "balanced"))}
                title="Performans / Pil Modu (P)"
              >
                {onBattery && perf === "balanced" ? "🌿 Eco·Pil" : perf === "eco" ? "🌿 Eco" : "⚡ 120Hz"}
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
                <div
                  key={`${idx}-${effectivePerf}`}
                  className={`cs-tv-progress-fill ${effectivePerf === "eco" ? "is-static" : ""}`}
                  style={
                    effectivePerf === "eco"
                      ? undefined
                      : {
                          animationDuration: `${slideDurSec}s`,
                          animationPlayState: paused || docHidden ? "paused" : "running",
                        }
                  }
                />
              </div>
            )}
          </div>
        </div>
      )}
      {open && dimOpacity > 0 && (
        <div
          className="cs-tv-dim-scrim"
          aria-hidden="true"
          style={{ opacity: dimOpacity }}
        />
      )}
    </dialog>
  );
};
export default ScreenDeckOverlay;
