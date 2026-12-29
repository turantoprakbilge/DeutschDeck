import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  Calendar,
  Compass,
  Flame,
  Layers,
  Monitor,
  Play,
  RotateCcw,
  Search,
  Sparkles,
  Table2,
  Volume2,
  X,
  Zap,
} from "lucide-react";
import type { GrammarTag } from "../../../shared/types.ts";
import {
  ALL_FLASHCARDS,
  ALL_MC_QUESTIONS,
  CHEAT_TOPICS,
  ERROR_SPOT_QUESTIONS,
  GRID_DRILLS,
  MATCH_DECKS,
  WORD_ORDER_CHALLENGES,
  getCheatSheetStats,
  getRulesByIds,
  searchCheatSheet,
  type CheatTopicId,
  type ExplainLang,
  type FormulaToken,
  type RuleCard,
} from "../../data/cheatSheet/index.ts";
import {
  computeDaysUntil,
  loadCheatSheetProgress,
  markFlashcard,
  recordExerciseResult,
  recordGridScore,
  recordMatchTime,
  saveCheatSheetProgress,
  speakGerman,
  toggleBookmark,
  type CheatSheetProgress,
} from "../../lib/cheatSheetProgress.ts";
import {
  ErrorSpotterRunner,
  FlashcardDeck,
  GridSprintDrill,
  McQuizRunner,
  PairMatcherGame,
  WordOrderBuilder,
} from "./CheatSheetExercises.tsx";
import { TopicLabRenderer } from "./InteractiveLabs.tsx";
import { ScreenDeckOverlay } from "./ScreenDeckOverlay.tsx";
import { StudyVisualCard } from "../StudyVisualCard.tsx";
import { getVisualForGrammar } from "../../data/visualCatalog.ts";
import {
  cancelDialogClose,
  closeDialogAnimated,
  isPointerOutsideDialog,
} from "../../lib/dialogMotion.ts";
import { consumePendingAppAction, onAppAction } from "../../lib/actionBus.ts";
import { useI18n } from "../../lib/i18n.tsx";
import "./cheatSheet.css";

interface CheatSheetViewProps {
  examDate?: string | null;
  weakGrammarTags?: GrammarTag[];
  onOpenStudioGrammar?: () => void;
  onToast?: (msg: string, tone?: "info" | "success" | "error") => void;
}

type TopicPanelTab = "guide" | "practice" | "labs" | "flashcards";
type PracticeKind = "mc" | "order" | "match" | "error" | "grid";

export const CheatSheetView: React.FC<CheatSheetViewProps> = ({
  examDate,
  weakGrammarTags = [],
  onOpenStudioGrammar,
  onToast,
}) => {
  const { lang: appLang, setLang: setAppLang, tx, fmtPct } = useI18n();
  const stats = useMemo(() => getCheatSheetStats(), []);
  const [progress, setProgress] = useState<CheatSheetProgress>(() => {
    const loaded = loadCheatSheetProgress();
    return { ...loaded, lang: appLang };
  });
  const [activeTopicId, setActiveTopicId] = useState<CheatTopicId>("konnektoren");
  const [panelTab, setPanelTab] = useState<TopicPanelTab>("guide");
  const [practiceKind, setPracticeKind] = useState<PracticeKind>("mc");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedToken, setSelectedToken] = useState<FormulaToken | null>(null);
  const [mixedModal, setMixedModal] = useState<{
    open: boolean;
    title: string;
    questions: typeof ALL_MC_QUESTIONS;
  }>({ open: false, title: "", questions: [] });
  const [wallpaperInfoOpen, setWallpaperInfoOpen] = useState(false);
  const [tvModeOpen, setTvModeOpen] = useState(false);

  // Keep CheatSheet explanation lang synced when global TR | EN pill changes
  useEffect(() => {
    setProgress((prev) => (prev.lang === appLang || prev.lang === "de" ? prev : { ...prev, lang: appLang }));
  }, [appLang]);

  // Listen to In-App Agent cheatsheet-topic actions
  useEffect(() => {
    const applyAction = (p: {
      topicId?: CheatTopicId;
      tab?: TopicPanelTab;
      practiceKind?: PracticeKind;
      bookmarkRuleId?: string;
      bookmarked?: boolean;
      flashcardId?: string;
      flashcardMastered?: boolean;
    }) => {
      if (p.topicId && CHEAT_TOPICS.some((t) => t.id === p.topicId)) {
        setActiveTopicId(p.topicId);
        setSelectedToken(null);
      }
      if (p.tab) setPanelTab(p.tab);
      if (p.practiceKind) setPracticeKind(p.practiceKind);
      if (p.bookmarkRuleId) {
        setProgress((prev) => {
          const exists = prev.bookmarkedRuleIds.includes(p.bookmarkRuleId!);
          const want = typeof p.bookmarked === "boolean" ? p.bookmarked : !exists;
          return want !== exists ? toggleBookmark(prev, p.bookmarkRuleId!) : prev;
        });
      }
      if (p.flashcardId && typeof p.flashcardMastered === "boolean") {
        setProgress((prev) => markFlashcard(prev, p.flashcardId!, p.flashcardMastered!));
      }
    };
    const pending = consumePendingAppAction("cheatsheet-topic");
    if (pending) applyAction(pending);
    return onAppAction("cheatsheet-topic", applyAction);
  }, []);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const mixedDialogRef = useRef<HTMLDialogElement | null>(null);
  const wallDialogRef = useRef<HTMLDialogElement | null>(null);
  const mixedOutsideRef = useRef(false);
  const wallOutsideRef = useRef(false);
  const mixedRunIdRef = useRef(0);
  const [mixedSnapshot, setMixedSnapshot] = useState<{
    runId: number;
    title: string;
    questions: typeof ALL_MC_QUESTIONS;
  } | null>(null);

  useEffect(() => {
    saveCheatSheetProgress(progress);
  }, [progress]);

  // Global "/" shortcut to jump to cheat sheet search
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const d = mixedDialogRef.current;
    if (!d) return;
    if (mixedModal.open) {
      mixedRunIdRef.current += 1;
      setMixedSnapshot({
        runId: mixedRunIdRef.current,
        title: mixedModal.title,
        questions: mixedModal.questions,
      });
      cancelDialogClose(d);
      if (!d.open) d.showModal();
    } else if (d.open) {
      closeDialogAnimated(d);
    }
  }, [mixedModal.open, mixedModal.title, mixedModal.questions]);

  useEffect(() => {
    const d = wallDialogRef.current;
    if (!d) return;
    if (wallpaperInfoOpen) {
      cancelDialogClose(d);
      if (!d.open) d.showModal();
    } else if (d.open) {
      closeDialogAnimated(d);
    }
  }, [wallpaperInfoOpen]);

  const lang = progress.lang;
  const activeTopic = useMemo(
    () => CHEAT_TOPICS.find((t) => t.id === activeTopicId) ?? CHEAT_TOPICS[0],
    [activeTopicId],
  );

  const searchHits = useMemo(() => searchCheatSheet(searchQuery), [searchQuery]);
  const daysLeft = computeDaysUntil(examDate ?? progress.customExamDate, 30);

  const topicMc = useMemo(
    () => ALL_MC_QUESTIONS.filter((q) => q.topicId === activeTopicId),
    [activeTopicId],
  );
  const topicWordOrder = useMemo(
    () => WORD_ORDER_CHALLENGES.filter((w) => w.topicId === activeTopicId),
    [activeTopicId],
  );
  const topicErrorSpot = useMemo(
    () => ERROR_SPOT_QUESTIONS.filter((e) => e.topicId === activeTopicId),
    [activeTopicId],
  );
  const topicFlashcards = useMemo(
    () => ALL_FLASHCARDS.filter((f) => f.topicId === activeTopicId),
    [activeTopicId],
  );

  const weakTopicIds = useMemo(() => {
    const set = new Set<CheatTopicId>();
    for (const tag of weakGrammarTags) {
      for (const topic of CHEAT_TOPICS) {
        if (topic.relatedGrammarTags.includes(tag)) set.add(topic.id);
      }
    }
    return Array.from(set);
  }, [weakGrammarTags]);

  const bookmarkedRules = useMemo(
    () => getRulesByIds(progress.bookmarkedRuleIds),
    [progress.bookmarkedRuleIds],
  );

  const solvedPct = Math.round(
    (progress.solvedIds.length /
      Math.max(1, ALL_MC_QUESTIONS.length + WORD_ORDER_CHALLENGES.length + ERROR_SPOT_QUESTIONS.length)) *
      100,
  );

  const selectTopic = (id: CheatTopicId, nextTab: TopicPanelTab = "guide") => {
    setActiveTopicId(id);
    setPanelTab(nextTab);
    setSelectedToken(null);
    const btn = railRef.current?.querySelector(`[data-topic="${id}"]`);
    btn?.scrollIntoView({ block: "nearest", inline: "nearest" });
  };

  const handleExerciseResult = (id: string, topicId: CheatTopicId, isCorrect: boolean) => {
    setProgress((prev) => recordExerciseResult(prev, id, topicId, isCorrect, 10));
  };

  const launchMixedExam = (mode: "all20" | "all40" | "wrong" | "weak" | "doppel") => {
    let pool = ALL_MC_QUESTIONS;
    let title = tx("Karışık B1 Gramer Testi", "Mixed B1 Grammar Quiz");
    if (mode === "wrong") {
      const wrongSet = new Set(progress.wrongIds);
      pool = ALL_MC_QUESTIONS.filter((q) => wrongSet.has(q.id));
      title = tx(`Yanlışlarım (${pool.length} Soru)`, `My Mistakes (${pool.length} Items)`);
      if (pool.length === 0) {
        onToast?.(tx("Harika! Şu an bekleyen yanlış sorun yok.", "Great! No pending wrong questions right now."), "success");
        return;
      }
    } else if (mode === "weak") {
      pool = ALL_MC_QUESTIONS.filter((q) => weakTopicIds.includes(q.topicId));
      title = tx("Zayıf Konular Sprinti", "Weak Topics Sprint");
      if (pool.length === 0) pool = ALL_MC_QUESTIONS;
    } else if (mode === "doppel") {
      pool = ALL_MC_QUESTIONS.filter(
        (q) => q.topicId === "doppelkonnektoren" || q.topicId === "konnektoren" || q.topicId === "nebensaetze",
      );
      title = tx("Bağlaçlar ve Doppelkonnektoren Testi", "Connectors & Doppelkonnektoren Test");
    } else if (mode === "all20") {
      title = tx("B1 Sınav Provası (20 Rastgele Soru)", "B1 Quick Quiz (20 Random Items)");
    } else {
      title = tx("B1 Tam Maraton (40 Rastgele Soru)", "B1 Full Marathon (40 Random Items)");
    }

    const shuffled = [...pool].sort(() => Math.random() - 0.5);
    const sliced =
      mode === "all20" ? shuffled.slice(0, 20) : mode === "all40" ? shuffled.slice(0, 40) : shuffled;
    setMixedModal({ open: true, title, questions: sliced });
  };

  const setLang = (next: ExplainLang) => {
    setProgress((prev) => ({ ...prev, lang: next }));
    if (next === "tr" || next === "en") setAppLang(next);
  };

  const renderRuleCard = (rule: RuleCard) => {
    const isBookmarked = progress.bookmarkedRuleIds.includes(rule.id);
    return (
      <article key={rule.id} className="cs-rule-card" data-priority={rule.priority}>
        <div className="row-between" style={{ alignItems: "flex-start", gap: "var(--space-3)" }}>
          <div className="stack-sm" style={{ gap: "0.3rem", flex: 1 }}>
            <div className="row" style={{ gap: "0.35rem" }}>
              <span className={`badge ${rule.priority === "critical" ? "badge-primary" : "badge-gold"}`}>
                {rule.badge}
              </span>
              {rule.priority === "critical" && (
                <span className="badge badge-danger" style={{ fontSize: "0.6875rem" }}>
                  {tx("Sınav Kritik", "Exam Critical")}
                </span>
              )}
            </div>
            <h3 className="cs-rule-title" lang="de">
              {rule.title}
            </h3>
          </div>

          <button
            type="button"
            className={`btn btn-ghost btn-icon ${isBookmarked ? "cs-bookmarked" : ""}`}
            onClick={() => setProgress((prev) => toggleBookmark(prev, rule.id))}
            aria-label={isBookmarked ? "Remove bookmark" : "Bookmark rule for exam"}
            title={isBookmarked ? "Kayıtlı (Sınavda Bak)" : "Sınavda Kesin Bak olarak kaydet"}
          >
            {isBookmarked ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
          </button>
        </div>

        <p className="cs-rule-summary">{rule.summary[lang]}</p>

        {rule.formula && (
          <div className="cs-formula-strip" role="group" aria-label="Grammar formula tokens">
            {rule.formula.map((tok, ti) => (
              <button
                key={`${rule.id}-f-${ti}`}
                type="button"
                className={`cs-tok cs-tok-${tok.role} ${tok.note ? "is-clickable" : ""}`}
                onClick={() => tok.note && setSelectedToken(tok)}
                title={tok.note ? tok.note[lang] : undefined}
              >
                {tok.text}
              </button>
            ))}
          </div>
        )}

        {rule.quickList && rule.quickList.length > 0 && (
          <div className="cs-quicklist">
            {rule.quickList.map((ql) => (
              <div key={ql.key} className="cs-quick-row">
                <strong className="mono" lang="de">{ql.key}</strong>
                <span>{ql.value}</span>
                {ql.note && <small>{ql.note}</small>}
              </div>
            ))}
          </div>
        )}

        <div className="cs-examples">
          {rule.examples.map((ex, ei) => (
            <div key={ei} className="cs-example-row">
              <div style={{ flex: 1, minWidth: 0 }}>
                <p lang="de" className="cs-example-de">
                  {ex.de}
                </p>
                <p className="cs-example-tr">
                  {lang === "en" ? ex.en : ex.tr}
                </p>
                {lang !== "en" && ex.en && (
                  <p className="cs-example-tr" style={{ color: "var(--accent-sky)", fontWeight: 600 }}>
                    EN: {ex.en}
                  </p>
                )}
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ padding: "0.28rem 0.45rem", flexShrink: 0 }}
                aria-label={`Listen to ${ex.de}`}
                onClick={() => speakGerman(ex.de)}
              >
                <Volume2 size={15} />
              </button>
            </div>
          ))}
        </div>

        {rule.pitfall && (
          <div className="cs-pitfall-box">
            <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" />
            <span>{rule.pitfall[lang]}</span>
          </div>
        )}

        <div className="cs-rule-footer">
          <span className="cs-merktipp">★ {rule.tip}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setPanelTab("practice");
              setPracticeKind("mc");
            }}
          >
            <Play size={13} /> {tx("Pratik Yap", "Practice")}
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="cs-root stack">
      {/* HERO DASHBOARD */}
      <section className="card card-elevated cs-hero">
        <div className="cs-hero-top">
          <div className="stack-sm" style={{ gap: "0.35rem", maxWidth: "68ch" }}>
            <div className="row" style={{ gap: "0.45rem" }}>
              <span className="badge badge-primary">
                <Sparkles size={12} /> Grammatik-Kodex · B1 Master
              </span>
              <span className="badge badge-sky mono">
                <Calendar size={12} /> {tx(`Sınava ${daysLeft} gün`, `${daysLeft}d to exam`)}
              </span>
              {progress.streak > 0 && (
                <span className="badge badge-gold mono">
                  <Flame size={12} /> {tx(`${progress.streak} seri`, `${progress.streak} streak`)}
                </span>
              )}
            </div>
            <h1 className="display-title cs-hero-title">
              {tx("Etkileşimli telc Deutsch B1 Gramer Özeti", "Interactive telc Deutsch B1 Cheat Sheet")}
            </h1>
            <p style={{ color: "var(--ink-muted)", fontSize: "var(--text-sm)" }}>
              {tx(
                "Tüm bağlaçlar, Doppelkonnektoren, çekimler, n-Deklination, sıfat ekleri, edatlar, fiil zamanları, Passiv, Konjunktiv II ve Redemittel — dokun, keşfet ve 6 oyunla pekiştir!",
                "Every connector, Doppelkonnektoren, verb conjugation, n-Deklination, adjective endings, prepositions, tenses, Passiv, Konjunktiv II, and Redemittel — explore and test across 6 game modes!",
              )}
            </p>
          </div>

          <div className="cs-hero-controls">
            <div className="cs-lang-toggle" role="group" aria-label={tx("Açıklama dili", "Explanation language")}>
              {(["tr", "en", "de"] as const).map((code) => (
                <button
                  key={code}
                  type="button"
                  className={lang === code ? "is-active" : undefined}
                  onClick={() => setLang(code)}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => setTvModeOpen(true)}
            >
              <Monitor size={14} /> {tx("TV / Ambient Modu", "TV / Ambient Mode")}
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm cs-desktop-only-btn"
              onClick={() => setWallpaperInfoOpen(true)}
            >
              {tx("Ekran Koruyucu", "Screensaver")}
            </button>
          </div>
        </div>

        {/* STATS STRIP */}
        <div className="cs-stats-strip">
          <div className="cs-stat-tile">
            <span className="cs-stat-num mono">{stats.topics}</span>
            <span className="cs-stat-lbl">{tx("Gramer Konusu", "Grammar Topics")}</span>
          </div>
          <div className="cs-stat-tile">
            <span className="cs-stat-num mono">{stats.mcQuestions}</span>
            <span className="cs-stat-lbl">{tx("Sınav Sorusu", "Quiz Items")}</span>
          </div>
          <div className="cs-stat-tile">
            <span className="cs-stat-num mono">{stats.wordOrder}</span>
            <span className="cs-stat-lbl">Satzbau-Magnet</span>
          </div>
          <div className="cs-stat-tile">
            <span className="cs-stat-num mono">{stats.errorSpot}</span>
            <span className="cs-stat-lbl">Fehlersuche</span>
          </div>
          <div className="cs-stat-tile">
            <span className="cs-stat-num mono">{stats.matchPairs}</span>
            <span className="cs-stat-lbl">{tx("Eşleştirme Çifti", "Match Pairs")}</span>
          </div>
          <div className="cs-stat-tile">
            <span className="cs-stat-num mono">{stats.gridDrills}</span>
            <span className="cs-stat-lbl">Tabellen-Sprint</span>
          </div>
          <div className="cs-stat-tile">
            <span className="cs-stat-num mono">{stats.flashcards}</span>
            <span className="cs-stat-lbl">{tx("Bilgi Kartı", "Flashcards")}</span>
          </div>
          <div className="cs-stat-tile is-highlight">
            <span className="cs-stat-num mono">{fmtPct(solvedPct)}</span>
            <span className="cs-stat-lbl">{tx(`Çözülen · ${progress.xp} XP`, `Solved · ${progress.xp} XP`)}</span>
          </div>
        </div>

        {/* SEARCH + QUICK LAUNCH ACTIONS */}
        <div className="cs-hero-actions">
          <div className="cs-search-wrap">
            <Search size={16} aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={tx("Ara: obwohl, weder, dessen, nehmen... (/)", "Search: obwohl, weder, dessen, nehmen... (/)")}
              aria-label={tx("Gramer kurallarını ve fiilleri ara", "Search cheat sheet rules and verbs")}
            />
            {searchQuery && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSearchQuery("")}
                aria-label={tx("Aramayı temizle", "Clear search")}
                style={{ padding: "0.2rem" }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="row" style={{ gap: "0.45rem" }}>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => launchMixedExam("all20")}>
              <Zap size={14} /> {tx("Karışık 20 Soru", "Mixed 20 Items")}
            </button>
            <button type="button" className="btn btn-gold btn-sm" onClick={() => launchMixedExam("doppel")}>
              <Compass size={14} /> {tx("Bağlaç Testi", "Connectors Test")}
            </button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => launchMixedExam("all40")}>
              {tx("40 Soru Maraton", "40-Item Marathon")}
            </button>
            {progress.wrongIds.length > 0 && (
              <button type="button" className="btn btn-danger btn-sm" onClick={() => launchMixedExam("wrong")}>
                <RotateCcw size={14} /> {tx(`Yanlışlarım (${progress.wrongIds.length})`, `Mistakes (${progress.wrongIds.length})`)}
              </button>
            )}
            {onOpenStudioGrammar && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={onOpenStudioGrammar}>
                Sprachbausteine →
              </button>
            )}
          </div>
        </div>

        {/* LIVE SEARCH RESULTS */}
        {searchQuery.trim().length > 0 && (
          <div className="cs-search-results">
            <p className="field-label">{searchHits.length} sonuç bulundu</p>
            {searchHits.length === 0 ? (
              <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-subtle)" }}>
                Eşleşme yok. Örn: &quot;je&quot;, &quot;worden&quot;, &quot;Dativ&quot;, &quot;aufzustehen&quot; dene!
              </p>
            ) : (
              <div className="cs-hit-grid">
                {searchHits.map((hit, hi) => (
                  <button
                    key={`${hit.kind}-${hit.topicId}-${hi}`}
                    type="button"
                    className="cs-hit-card"
                    onClick={() => {
                      selectTopic(hit.topicId, hit.kind === "verb" ? "labs" : "guide");
                      setSearchQuery("");
                    }}
                  >
                    <span className="badge badge-gold">{hit.badge}</span>
                    <strong lang="de">{hit.title}</strong>
                    <small>{hit.subtitle}</small>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* WEAK TOPICS SYNC BANNER */}
        {weakTopicIds.length > 0 && (
          <div className="cs-weak-banner">
            <div className="row" style={{ gap: "0.45rem" }}>
              <AlertTriangle size={16} style={{ color: "var(--accent-gold)" }} />
              <span style={{ fontSize: "var(--text-sm)" }}>
                <strong>Fehlerbuch Senkronu:</strong> Hata yaptığın{" "}
                {weakTopicIds
                  .slice(0, 3)
                  .map((id) => CHEAT_TOPICS.find((t) => t.id === id)?.shortLabel)
                  .join(", ")}{" "}
                konularında ekstra pratik öneriliyor.
              </span>
            </div>
            <button type="button" className="btn btn-gold btn-sm" onClick={() => launchMixedExam("weak")}>
              Zayıf Konuları Çalış
            </button>
          </div>
        )}
      </section>

      {/* 16-TOPIC SCROLLABLE NAVIGATION RAIL */}
      <nav
        ref={railRef}
        className="cs-topic-rail"
        aria-label="B1 Grammar Cheat Sheet Topics"
      >
        {CHEAT_TOPICS.map((topic) => {
          const stat = progress.topicStats[topic.id];
          const pct = stat && stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
          const isWeak = weakTopicIds.includes(topic.id);
          const isActive = topic.id === activeTopicId;
          return (
            <button
              key={topic.id}
              type="button"
              data-topic={topic.id}
              aria-current={isActive ? "true" : undefined}
              className={`cs-topic-pill ${isActive ? "is-active" : ""} ${isWeak ? "is-weak" : ""}`}
              onClick={() => selectTopic(topic.id, panelTab)}
            >
              <span className="cs-topic-icon" aria-hidden="true">{topic.icon}</span>
              <span className="cs-topic-meta">
                <span className="cs-topic-name">{topic.shortLabel}</span>
                <span className="cs-topic-sub mono">
                  {pct !== null ? `${pct}%` : `0${topic.order}`.slice(-2)}
                </span>
              </span>
            </button>
          );
        })}
      </nav>

      {/* BOOKMARKED "MUST CHECK" STRIP */}
      {bookmarkedRules.length > 0 && (
        <details className="scriptorium-details cs-bookmark-drawer">
          <summary>
            <BookmarkCheck size={15} style={{ display: "inline", marginRight: 6 }} />
            Sınavda Kesin Bak ({bookmarkedRules.length} Kayıtlı Kural)
          </summary>
          <div className="details-body row" style={{ gap: "0.45rem" }}>
            {bookmarkedRules.map(({ topic, rule }) => (
              <button
                key={rule.id}
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => selectTopic(topic.id, "guide")}
              >
                <span className="badge badge-gold">{topic.shortLabel}</span>
                <span>{rule.title}</span>
              </button>
            ))}
          </div>
        </details>
      )}

      {/* SELECTED TOPIC HEADER + PANEL MODE TABS */}
      <section className="card cs-topic-stage">
        <div className="cs-stage-header">
          <div key={activeTopicId} className="dd-swap-in">
            <div className="row" style={{ gap: "0.4rem" }}>
              <span className="badge badge-primary mono">MODUL {String(activeTopic.order).padStart(2, "0")} / 16</span>
              <span className="badge badge-gold">
                {tx("Sınav Ağırlığı: ", "Exam Weight: ")}{lang === "en" ? activeTopic.examWeightEn : activeTopic.examWeight}
              </span>
              <span className="badge mono">{tx(`${topicMc.length} Soru`, `${topicMc.length} Items`)}</span>
            </div>
            <h2 className="display-title cs-stage-title" lang="de">
              {activeTopic.titleDe}
            </h2>
            <p className="cs-stage-subtitle">
              {lang === "en" ? activeTopic.titleEn : activeTopic.titleTr} — {activeTopic.overview[lang]}
            </p>
          </div>

          <div className="cs-panel-tabs" role="tablist" aria-label={tx("Gramer özeti görünüm modu", "Cheat sheet view mode")}>
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === "guide"}
              className="tab-btn"
              onClick={() => setPanelTab("guide")}
            >
              <BookOpen size={15} /> {tx("Rehber", "Guide")}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === "practice"}
              className="tab-btn"
              onClick={() => setPanelTab("practice")}
            >
              <Zap size={15} /> {tx("Pratik ve Oyunlar", "Practice & Games")}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === "labs"}
              className="tab-btn"
              onClick={() => setPanelTab("labs")}
            >
              <Table2 size={15} /> {tx("Tablolar ve Lab", "Tables & Lab")}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={panelTab === "flashcards"}
              className="tab-btn"
              onClick={() => setPanelTab("flashcards")}
            >
              <Layers size={15} /> {tx(`Bilgi Kartları (${topicFlashcards.length})`, `Flashcards (${topicFlashcards.length})`)}
            </button>
          </div>
        </div>

        {/* TOKEN INSPECTOR POPOVER CALLOUT */}
        {selectedToken && selectedToken.note && (
          <div key={selectedToken.text} className="cs-token-inspector dd-swap-in" role="status">
            <div>
              <span className={`cs-tok cs-tok-${selectedToken.role}`}>{selectedToken.text}</span>{" "}
              <span style={{ fontSize: "var(--text-sm)", marginLeft: 8 }}>
                {selectedToken.note[lang]}
              </span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setSelectedToken(null)}
              aria-label="Close token note"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* PANEL 1: INTERACTIVE GUIDE */}
        {panelTab === "guide" && (
          <div key={`${activeTopicId}-guide`} className="stack panel-enter">
            <StudyVisualCard
              entry={getVisualForGrammar(activeTopicId)}
              variant="banner"
              badge={`MODUL ${String(activeTopic.order).padStart(2, "0")} · ${activeTopic.shortLabel}`}
            />
            <div className="cs-rules-grid">
              {activeTopic.rules.map(renderRuleCard)}
            </div>

            {activeTopic.labId && (
              <TopicLabRenderer
                labId={activeTopic.labId}
                lang={lang}
                onQuickQuiz={() => {
                  setPanelTab("practice");
                  setPracticeKind("mc");
                }}
              />
            )}

            {activeTopic.tables.map((tbl) => (
              <div key={tbl.id} className="cs-table-card">
                <h3 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
                  {tbl.title}
                </h3>
                <div className="table-wrapper cs-table-wrap" tabIndex={0} role="region" aria-label={tbl.title}>
                  <table className="cs-table">
                    <thead>
                      <tr>
                        {tbl.headers.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, ri) => (
                        <tr key={`${tbl.id}-r-${ri}`}>
                          {row.map((cell, ci) =>
                            ci === 0 ? (
                              <th key={`${ri}-${ci}`} scope="row" lang="de">
                                {cell}
                              </th>
                            ) : (
                              <td key={`${ri}-${ci}`} lang="de">
                                {cell}
                              </td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {tbl.footnote && (
                  <p className="cs-table-note">{tbl.footnote[lang]}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* PANEL 2: 5 CREATIVE PRACTICE MODES */}
        {panelTab === "practice" && (
          <div key={`${activeTopicId}-practice`} className="stack panel-enter">
            <div className="cs-practice-modes">
              <button
                type="button"
                className={`btn btn-sm ${practiceKind === "mc" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPracticeKind("mc")}
              >
                {tx(`Çoktan Seçmeli (${topicMc.length})`, `Multiple Choice (${topicMc.length})`)}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${practiceKind === "order" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPracticeKind("order")}
              >
                Satzbau-Magnet ({topicWordOrder.length || WORD_ORDER_CHALLENGES.length})
              </button>
              <button
                type="button"
                className={`btn btn-sm ${practiceKind === "error" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPracticeKind("error")}
              >
                Fehlersuche ({topicErrorSpot.length || ERROR_SPOT_QUESTIONS.length})
              </button>
              <button
                type="button"
                className={`btn btn-sm ${practiceKind === "match" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPracticeKind("match")}
              >
                {tx(`Paar-Matcher (${MATCH_DECKS.length} deste)`, `Pair Matcher (${MATCH_DECKS.length} decks)`)}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${practiceKind === "grid" ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setPracticeKind("grid")}
              >
                {tx(`Tabellen-Sprint (${GRID_DRILLS.length} tablo)`, `Table Sprint (${GRID_DRILLS.length} grids)`)}
              </button>
            </div>

            <div key={practiceKind} className="panel-enter">
            {practiceKind === "mc" && (
              <McQuizRunner
                questions={topicMc}
                title={`${activeTopic.shortLabel} Quiz`}
                lang={lang}
                topicVisual={getVisualForGrammar(activeTopicId)}
                onResult={handleExerciseResult}
              />
            )}
            {practiceKind === "order" && (
              <WordOrderBuilder
                challenges={topicWordOrder.length > 0 ? topicWordOrder : WORD_ORDER_CHALLENGES}
                lang={lang}
                topicVisual={getVisualForGrammar(activeTopicId)}
                onResult={handleExerciseResult}
              />
            )}
            {practiceKind === "error" && (
              <ErrorSpotterRunner
                questions={topicErrorSpot.length > 0 ? topicErrorSpot : ERROR_SPOT_QUESTIONS}
                lang={lang}
                topicVisual={getVisualForGrammar(activeTopicId)}
                onResult={handleExerciseResult}
              />
            )}
            {practiceKind === "match" && (
              <PairMatcherGame
                decks={MATCH_DECKS}
                lang={lang}
                onComplete={(deckId, _, ms) =>
                  setProgress((prev) => recordMatchTime(prev, deckId, ms))
                }
              />
            )}
            {practiceKind === "grid" && (
              <GridSprintDrill
                drills={GRID_DRILLS}
                lang={lang}
                bestScores={progress.gridBest}
                onFinish={(gridId, pct) =>
                  setProgress((prev) => recordGridScore(prev, gridId, pct))
                }
              />
            )}
            </div>
          </div>
        )}

        {/* PANEL 3: ALL LABS & TABLES */}
        {panelTab === "labs" && (
          <div key={`${activeTopicId}-labs`} className="stack panel-enter">
            <TopicLabRenderer
              labId={activeTopic.labId ?? "cases"}
              lang={lang}
              onQuickQuiz={() => {
                setPanelTab("practice");
                setPracticeKind("mc");
              }}
            />
            {activeTopic.labId !== "verbs" && (
              <TopicLabRenderer labId="verbs" lang={lang} onQuickQuiz={() => {}} />
            )}
            {activeTopic.tables.map((tbl) => (
              <div key={`lab-${tbl.id}`} className="cs-table-card">
                <h3 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
                  {tbl.title}
                </h3>
                <div className="table-wrapper cs-table-wrap" tabIndex={0} role="region" aria-label={tbl.title}>
                  <table className="cs-table">
                    <thead>
                      <tr>
                        {tbl.headers.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tbl.rows.map((row, ri) => (
                        <tr key={`l-${tbl.id}-r-${ri}`}>
                          {row.map((cell, ci) =>
                            ci === 0 ? (
                              <th key={`${ri}-${ci}`} scope="row" lang="de">{cell}</th>
                            ) : (
                              <td key={`${ri}-${ci}`} lang="de">{cell}</td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PANEL 4: FLASHCARDS */}
        {panelTab === "flashcards" && (
          <div key={`${activeTopicId}-flashcards`} className="panel-enter">
          <FlashcardDeck
            cards={topicFlashcards.length > 0 ? topicFlashcards : ALL_FLASHCARDS}
            masteredIds={progress.masteredFlashcardIds}
            lang={lang}
            topicVisual={getVisualForGrammar(activeTopicId)}
            onRate={(cardId, mastered) =>
              setProgress((prev) => markFlashcard(prev, cardId, mastered))
            }
          />
          </div>
        )}
      </section>

      {/* MIXED EXAM SIMULATOR MODAL */}
      <dialog
        ref={mixedDialogRef}
        {...({ closedby: "any" } as Record<string, string>)}
        onCancel={(e) => {
          e.preventDefault();
          setMixedModal((m) => ({ ...m, open: false }));
        }}
        onPointerDown={(e) => {
          if (mixedDialogRef.current) mixedOutsideRef.current = isPointerOutsideDialog(e, mixedDialogRef.current);
        }}
        onPointerUp={(e) => {
          if (mixedOutsideRef.current && mixedDialogRef.current && isPointerOutsideDialog(e, mixedDialogRef.current)) {
            setMixedModal((m) => ({ ...m, open: false }));
          }
          mixedOutsideRef.current = false;
        }}
        style={{ maxWidth: "min(860px, calc(100vw - 2rem))" }}
        aria-labelledby="cs-mixed-title"
      >
        <div className="dialog-header">
          <div>
            <p className="card-kicker" style={{ marginBottom: 0 }}>telc B1 Grammatik-Test</p>
            <h2 id="cs-mixed-title" className="card-title">{mixedSnapshot?.title ?? mixedModal.title}</h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setMixedModal((m) => ({ ...m, open: false }))}
            aria-label="Close exam modal"
          >
            <X size={20} />
          </button>
        </div>
        <div className="dialog-body">
          {mixedSnapshot && (
            <McQuizRunner
              key={mixedSnapshot.runId}
              questions={mixedSnapshot.questions}
              title={mixedSnapshot.title}
              lang={lang}
              onResult={handleExerciseResult}
              onExit={() => setMixedModal((m) => ({ ...m, open: false }))}
            />
          )}
        </div>
      </dialog>

      {/* AMBIENT TV / SCREEN-DECK OVERLAY */}
      <ScreenDeckOverlay
        open={tvModeOpen}
        lang={lang}
        daysLeft={daysLeft}
        onClose={() => setTvModeOpen(false)}
      />

      {/* LIVELY WALLPAPER GUIDE MODAL */}
      <dialog
        ref={wallDialogRef}
        {...({ closedby: "any" } as Record<string, string>)}
        onCancel={(e) => {
          e.preventDefault();
          setWallpaperInfoOpen(false);
        }}
        onPointerDown={(e) => {
          if (wallDialogRef.current) wallOutsideRef.current = isPointerOutsideDialog(e, wallDialogRef.current);
        }}
        onPointerUp={(e) => {
          if (wallOutsideRef.current && wallDialogRef.current && isPointerOutsideDialog(e, wallDialogRef.current)) {
            setWallpaperInfoOpen(false);
          }
          wallOutsideRef.current = false;
        }}
        style={{ maxWidth: "min(620px, calc(100vw - 2rem))" }}
        aria-labelledby="cs-wall-title"
      >
        <div className="dialog-header">
          <div>
            <p className="card-kicker" style={{ marginBottom: 0 }}>Windows Ekran Koruyucu (Ambient TV)</p>
            <h2 id="cs-wall-title" className="card-title">B1 Learning Nuggets Slide Deck</h2>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            onClick={() => setWallpaperInfoOpen(false)}
            aria-label="Close wallpaper guide"
          >
            <X size={20} />
          </button>
        </div>
        <div className="dialog-body stack-sm">
          <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
            Ayrı bir uygulama yok! <strong>Ambient Screen-Deck</strong> artık doğrudan{" "}
            <strong>DeutschDeck’in bir parçasıdır</strong> ve OLED ekran korumasıyla birlikte çalışır:
          </p>
          <ul style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)", display: "grid", gap: "0.4rem" }}>
            <li><strong>Otomatik Ekran Koruyucu:</strong> DeutschDeck açıkken 2 dk boşta kalınca (Ayarlar’dan değişir) 363 dev B1 slaytı otomatik açılır; <code>WakeLock</code> ile ekranı uyanık tutar.</li>
            <li><strong>OLED Yanma Koruması:</strong> Saf <code>#000000</code> siyah arka plan, 67 sn orbital piksel kaydırma, her 3 slaytta köşe değiştiren saat/rozetler, düşük parlaklık ve 30 dk sonra derin <strong>OLED Uyku Perdesi</strong>.</li>
            <li><strong>Hızlı Erişim:</strong> Üst çubuktaki monitör simgesi, <code>Ctrl+Shift+A</code>, veya <code>DeutschDeck.exe</code> sistem tepsisi menüsü (<em>B1 Ambient / Ekran Koruyucu Modu</em>).</li>
            <li><strong>Lively Masaüstü Arka Planı:</strong> Aynı OLED-korumalı slayt destesi masaüstünde de Lively Wallpaper olarak aktiftir.</li>
          </ul>
        </div>
      </dialog>
    </div>
  );
};
export default CheatSheetView;
