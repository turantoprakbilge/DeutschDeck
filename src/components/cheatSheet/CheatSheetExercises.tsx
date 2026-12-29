import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  RotateCcw,
  Shuffle,
  Volume2,
  XCircle,
} from "lucide-react";
import type {
  CheatTopicId,
  ErrorSpotQuestion,
  ExplainLang,
  FlashCard,
  GridDrill,
  MatchDeck,
  McQuestion,
  WordOrderChallenge,
} from "../../data/cheatSheet/index.ts";
import { QUIZ_SENTENCE_EN, TRAP_SENTENCE_EN } from "../../data/cheatSheet/translationsEn.ts";
import { speakGerman } from "../../lib/cheatSheetProgress.ts";
import type { VisualEntry } from "../../data/visualCatalog.ts";
import { assetUrl } from "../../lib/assets.ts";
import { useStudyVisualsEnabled } from "../../lib/visualPrefs.ts";

const ExerciseTopicVisual: React.FC<{ visual?: VisualEntry }> = ({ visual }) => {
  const [enabled] = useStudyVisualsEnabled();
  if (!enabled || !visual) return null;
  return (
    <div className="dd-cs-exercise-visual">
      <img
        src={assetUrl(visual.path)}
        alt={visual.alt}
        width={96}
        height={54}
        loading="lazy"
        decoding="async"
      />
      <div style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "0.1rem" }}>
        <strong lang="de" style={{ fontSize: "0.8rem", color: "var(--ink)" }}>{visual.captionDe}</strong>
        <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>{visual.captionEn}</span>
      </div>
    </div>
  );
};

function shuffleArray<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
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
  return out.replace(/\s+/g, " ").replace(/\s+([.,?!])/g, "$1").trim();
}

/* ---------------------------------------------------------------------- */
/* 1. MULTIPLE CHOICE QUIZ RUNNER                                         */
/* ---------------------------------------------------------------------- */
interface McQuizRunnerProps {
  questions: McQuestion[];
  title: string;
  lang: ExplainLang;
  topicVisual?: VisualEntry;
  onResult: (id: string, topicId: CheatTopicId, isCorrect: boolean) => void;
  onExit?: () => void;
}

const OPTION_KEYS = ["a", "b", "c", "d"] as const;

function balanceQuestionOptions(q: McQuestion): McQuestion {
  let hash = 0;
  for (let i = 0; i < q.id.length; i += 1) {
    hash = (hash * 31 + q.id.charCodeAt(i)) >>> 0;
  }
  const orig = [...q.options];
  const rightText = orig.find((o) => o.key === q.answer)?.text;
  const order = [...orig];
  for (let i = order.length - 1; i > 0; i -= 1) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [order[i], order[j]] = [order[j], order[i]];
  }
  const mapped = order.map((o, i) => ({ key: OPTION_KEYS[i] ?? o.key, text: o.text }));
  const newAnswer = mapped.find((o) => o.text === rightText)?.key ?? q.answer;
  return { ...q, options: mapped, answer: newAnswer };
}

export const McQuizRunner: React.FC<McQuizRunnerProps> = ({
  questions,
  title,
  lang,
  topicVisual,
  onResult,
  onExit,
}) => {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);

  const balancedQuestions = useMemo(
    () => questions.map(balanceQuestionOptions),
    [questions],
  );

  useEffect(() => {
    setIdx(0);
    setSelected({});
    setDone(false);
  }, [questions, title]);

  const q = balancedQuestions[idx];
  const userAns = q ? selected[q.id] : undefined;
  const isAnswered = Boolean(userAns);
  const isCorrect = q && userAns ? userAns === q.answer : false;

  const score = useMemo(() => {
    let correct = 0;
    let answered = 0;
    for (const item of balancedQuestions) {
      if (selected[item.id]) {
        answered += 1;
        if (selected[item.id] === item.answer) correct += 1;
      }
    }
    return { correct, answered };
  }, [balancedQuestions, selected]);

  if (questions.length === 0) {
    return (
      <div className="card-recessed" style={{ textAlign: "center", padding: "var(--space-6)" }}>
        <p style={{ color: "var(--ink-muted)" }}>Bu filtrede henüz soru yok.</p>
      </div>
    );
  }

  if (done) {
    const pct = Math.round((score.correct / questions.length) * 100);
    return (
      <div className="cs-exercise-shell cs-done-card">
        <span className={`badge ${pct >= 75 ? "badge-success" : pct >= 60 ? "badge-gold" : "badge-danger"}`}>
          {pct >= 75 ? "Harika! Sınav Hazır" : pct >= 60 ? "Geçme Barajı (%60+)" : "Biraz Daha Pratik"}
        </span>
        <h3 className="display-title" style={{ fontSize: "var(--text-2xl)" }}>
          {score.correct} / {questions.length} ({pct}%)
        </h3>
        <p style={{ color: "var(--ink-muted)" }}>
          {title} tamamlandı! Yanlışların otomatik olarak &quot;Yanlışlarımı Tekrarla&quot; listesine eklendi.
        </p>
        <div className="row" style={{ gap: "0.5rem" }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setIdx(0);
              setSelected({});
              setDone(false);
            }}
          >
            <RotateCcw size={15} /> Tekrar Çöz
          </button>
          {onExit && (
            <button type="button" className="btn btn-secondary" onClick={onExit}>
              Listeye Dön
            </button>
          )}
        </div>
      </div>
    );
  }

  const pick = (key: string) => {
    if (!q || isAnswered) return;
    setSelected((prev) => ({ ...prev, [q.id]: key }));
    onResult(q.id, q.topicId, key === q.answer);
  };

  return (
    <div className="cs-exercise-shell">
      <div className="row-between">
        <div className="row" style={{ gap: "0.4rem" }}>
          <span className="badge badge-primary">{title}</span>
          <span className="badge mono">
            {idx + 1} / {questions.length}
          </span>
          <span className="badge mono">
            {"★".repeat(q.difficulty)}
          </span>
        </div>
        <span className="badge badge-gold mono">
          Skor: {score.correct}/{score.answered}
        </span>
      </div>

      <div className="progress-track" style={{ height: 6 }}>
        <div
          className="progress-fill"
          style={{ width: `${Math.round(((idx + 1) / questions.length) * 100)}%` }}
        />
      </div>

      <ExerciseTopicVisual visual={topicVisual} />

      {q.sentence && (
        <div className="cs-quiz-sentence" lang="de">
          <span>{q.sentence}</span>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() =>
              speakGerman(
                isAnswered
                  ? fillGap(q.sentence ?? "", q.options, q.answer)
                  : (q.sentence ?? ""),
              )
            }
            aria-label="Listen to German sentence (Neural HD)"
            title="Stüdyo Nöral Almanca Ses"
            style={{ flexShrink: 0 }}
          >
            <Volume2 size={16} />
          </button>
        </div>
      )}

      <p className="cs-quiz-prompt">{q.prompt}</p>

      <div className="cs-quiz-options">
        {q.options.map((opt) => {
          const sel = userAns === opt.key;
          const right = opt.key === q.answer;
          const state = isAnswered
            ? right
              ? "correct"
              : sel
                ? "incorrect"
                : undefined
            : undefined;
          return (
            <button
              key={opt.key}
              type="button"
              className="option-card"
              data-selected={sel ? "true" : "false"}
              data-state={state}
              disabled={isAnswered}
              onClick={() => pick(opt.key)}
            >
              <span className="option-key">{opt.key}</span>
              <span lang="de" style={{ flex: 1, textAlign: "left" }}>
                {opt.text}
              </span>
              {state === "correct" && <CheckCircle2 size={18} style={{ color: "var(--success)" }} />}
              {state === "incorrect" && <XCircle size={18} style={{ color: "var(--danger)" }} />}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <div className="feedback-panel" data-status={isCorrect ? "correct" : "incorrect"} role="status" aria-live="polite">
          <div className="feedback-status-row">
            {isCorrect ? (
              <>
                <CheckCircle2 size={18} />
                <span>Doğru! (Antwort: {q.answer.toUpperCase()})</span>
              </>
            ) : (
              <>
                <XCircle size={18} />
                <span>Doğrusu: {q.answer.toUpperCase()} — {q.options.find((o) => o.key === q.answer)?.text}</span>
              </>
            )}
          </div>
          {q.sentence && q.sentence.includes("___") && (
            <p lang="de" style={{ fontSize: "var(--text-sm)", fontWeight: 700, color: "var(--ink)" }}>
              ✓ {fillGap(q.sentence, q.options, q.answer)}
            </p>
          )}
          <p style={{ fontSize: "var(--text-sm)" }}>{q.explain[lang]}</p>
          {(QUIZ_SENTENCE_EN[q.id] ?? TRAP_SENTENCE_EN[q.id]) && (
            <p style={{ fontSize: "var(--text-sm)", color: "var(--accent-sky)", fontWeight: 700 }}>
              EN: {QUIZ_SENTENCE_EN[q.id] ?? TRAP_SENTENCE_EN[q.id]}
            </p>
          )}
          {lang !== "en" && q.explain.en && (
            <p style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)", fontWeight: 500 }}>
              EN note: {q.explain.en}
            </p>
          )}
          <p className="cs-merktipp">★ Merktipp: {q.tip}</p>
        </div>
      )}

      <div className="row-between">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={idx === 0}
          onClick={() => setIdx((i) => Math.max(0, i - 1))}
        >
          <ArrowLeft size={15} /> Önceki
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          disabled={!isAnswered}
          onClick={() => (idx + 1 >= questions.length ? setDone(true) : setIdx((i) => i + 1))}
        >
          {idx + 1 >= questions.length ? "Sonucu Gör" : "Sonraki Soru"} <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 2. SATZBAU-MAGNET (TAP-TO-ORDER WORD BUILDER)                          */
/* ---------------------------------------------------------------------- */
interface WordOrderBuilderProps {
  challenges: WordOrderChallenge[];
  lang: ExplainLang;
  topicVisual?: VisualEntry;
  onResult: (id: string, topicId: CheatTopicId, isCorrect: boolean) => void;
}

export const WordOrderBuilder: React.FC<WordOrderBuilderProps> = ({
  challenges,
  lang,
  topicVisual,
  onResult,
}) => {
  const [idx, setIdx] = useState(0);
  const [placed, setPlaced] = useState<number[]>([]);
  const [checked, setChecked] = useState<boolean | null>(null);

  const item = challenges[idx] ?? challenges[0];

  useEffect(() => {
    setIdx(0);
    setPlaced([]);
    setChecked(null);
  }, [challenges]);

  const pool = useMemo(
    () => (item ? shuffleArray(item.tokens.map((text, tokenIdx) => ({ text, tokenIdx }))) : []),
    [item],
  );

  if (!item) return null;

  const builtSentence = placed.map((pIdx) => item.tokens[pIdx]);
  const allPlaced = placed.length === item.tokens.length;

  const checkOrder = () => {
    if (!allPlaced) return;
    const ok = builtSentence.every((w, i) => w === item.answer[i]);
    setChecked(ok);
    onResult(item.id, item.topicId, ok);
    if (ok) speakGerman(item.answer.join(" "));
  };

  const reset = () => {
    setPlaced([]);
    setChecked(null);
  };

  return (
    <div className="cs-exercise-shell">
      <div className="row-between">
        <div className="row" style={{ gap: "0.4rem" }}>
          <span className="badge badge-sky">Satzbau-Magnet</span>
          <span className="badge">{item.label}</span>
          <span className="badge mono">{idx + 1} / {challenges.length}</span>
        </div>
        <button type="button" className="btn btn-ghost btn-sm" onClick={reset}>
          <RotateCcw size={14} /> Temizle
        </button>
      </div>

      <ExerciseTopicVisual visual={topicVisual} />

      <p className="cs-quiz-prompt">{item.hint[lang]}</p>

      {/* Answer Drop Zone */}
      <div className="cs-magnet-zone" data-status={checked === true ? "ok" : checked === false ? "err" : undefined}>
        {placed.length === 0 ? (
          <span className="cs-magnet-placeholder">
            Aşağıdaki parçalara sırayla dokunup doğru Almanca cümleyi kur...
          </span>
        ) : (
          placed.map((tokenIdx, pos) => (
            <button
              key={`${tokenIdx}-${pos}`}
              type="button"
              className="cs-magnet-chip is-placed"
              onClick={() => {
                if (checked !== null) setChecked(null);
                setPlaced((prev) => prev.filter((_, i) => i !== pos));
              }}
            >
              {item.slotLabels?.[pos] && (
                <span className="cs-slot-mini">{item.slotLabels[pos]}</span>
              )}
              <span lang="de">{item.tokens[tokenIdx]}</span>
            </button>
          ))
        )}
      </div>

      {/* Token Pool */}
      <div className="cs-magnet-pool">
        {pool.map((p) => {
          const used = placed.includes(p.tokenIdx);
          return (
            <button
              key={p.tokenIdx}
              type="button"
              className="cs-magnet-chip"
              disabled={used}
              onClick={() => {
                if (checked !== null) setChecked(null);
                setPlaced((prev) => [...prev, p.tokenIdx]);
              }}
            >
              <span lang="de">{p.text}</span>
            </button>
          );
        })}
      </div>

      {checked !== null && (
        <div className="feedback-panel" data-status={checked ? "correct" : "incorrect"} role="status">
          <div className="feedback-status-row">
            {checked ? (
              <>
                <CheckCircle2 size={18} />
                <span>Mükemmel Satzbau!</span>
              </>
            ) : (
              <>
                <XCircle size={18} />
                <span>Doğru sıra: <span lang="de">{item.answer.join(" ")}</span></span>
              </>
            )}
          </div>
          <p style={{ fontSize: "var(--text-sm)" }}>{item.explain[lang]}</p>
          {lang !== "en" && (
            <p style={{ fontSize: "var(--text-sm)", color: "var(--accent-sky)", fontWeight: 600 }}>
              EN: {item.hint.en} — {item.explain.en}
            </p>
          )}
          <p className="cs-merktipp">★ {item.tip}</p>
        </div>
      )}

      <div className="row-between">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={idx === 0}
          onClick={() => {
            setIdx((i) => Math.max(0, i - 1));
            setPlaced([]);
            setChecked(null);
          }}
        >
          <ArrowLeft size={15} /> Önceki
        </button>

        <div className="row" style={{ gap: "0.4rem" }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => speakGerman(item.answer.join(" "))}
          >
            <Volume2 size={14} /> Sesli Duy
          </button>
          {checked === null ? (
            <button type="button" className="btn btn-primary btn-sm" disabled={!allPlaced} onClick={checkOrder}>
              Kontrol Et
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => {
                setIdx((i) => (i + 1) % challenges.length);
                setPlaced([]);
                setChecked(null);
              }}
            >
              Sonraki Cümle <ArrowRight size={15} />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 3. PAAR-MATCHER GAME                                                   */
/* ---------------------------------------------------------------------- */
interface PairMatcherProps {
  decks: MatchDeck[];
  lang: ExplainLang;
  onComplete: (deckId: string, topicId: CheatTopicId, ms: number) => void;
}

export const PairMatcherGame: React.FC<PairMatcherProps> = ({ decks, lang, onComplete }) => {
  const [deckIdx, setDeckIdx] = useState(0);
  const deck = decks[deckIdx] ?? decks[0];
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [startMs, setStartMs] = useState(() => Date.now());
  const [elapsedMs, setElapsedMs] = useState<number | null>(null);
  const [roundSeed, setRoundSeed] = useState(0);

  const rightItems = useMemo(
    () => shuffleArray(deck.pairs.map((p) => ({ id: p.id, text: p.right, note: p.note }))),
    [deck, roundSeed],
  );
  const leftItems = useMemo(
    () => shuffleArray(deck.pairs.map((p) => ({ id: p.id, text: p.left, note: p.note }))),
    [deck, roundSeed],
  );

  const restart = (nextIdx = deckIdx) => {
    setDeckIdx(nextIdx);
    setSelectedLeft(null);
    setMatchedIds(new Set());
    setWrongFlash(null);
    setElapsedMs(null);
    setStartMs(Date.now());
    setRoundSeed((s) => s + 1);
  };

  const handleRightClick = (id: string) => {
    if (!selectedLeft || matchedIds.has(id)) return;
    const leftItem = deck.pairs.find((p) => p.id === selectedLeft);
    const rightItem = deck.pairs.find((p) => p.id === id);
    if (leftItem && rightItem && leftItem.right === rightItem.right) {
      const next = new Set(matchedIds);
      next.add(selectedLeft);
      setMatchedIds(next);
      setSelectedLeft(null);
      if (next.size === deck.pairs.length) {
        const ms = Date.now() - startMs;
        setElapsedMs(ms);
        onComplete(deck.id, deck.topicId, ms);
      }
    } else {
      setWrongFlash(id);
      window.setTimeout(() => setWrongFlash(null), 500);
    }
  };

  return (
    <div className="cs-exercise-shell">
      <div className="row-between">
        <div>
          <span className="badge badge-gold">Paar-Matcher</span>
          <h3 style={{ fontSize: "var(--text-lg)", marginTop: "0.2rem" }}>{deck.title}</h3>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>{deck.description[lang]}</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => restart()}>
          <Shuffle size={14} /> Karıştır
        </button>
      </div>

      <div className="row" style={{ gap: "0.35rem" }}>
        {decks.map((d, i) => (
          <button
            key={d.id}
            type="button"
            className={`cs-mini-pill ${i === deckIdx ? "is-active" : ""}`}
            onClick={() => restart(i)}
          >
            {d.title.split(" ")[0]} ({d.pairs.length})
          </button>
        ))}
      </div>

      {elapsedMs !== null && (
        <div className="feedback-panel" data-status="correct">
          <div className="feedback-status-row">
            <Flame size={18} />
            <span>Harika! Tüm {deck.pairs.length} çift {(elapsedMs / 1000).toFixed(1)} saniyede eşleşti! (+20 XP)</span>
          </div>
        </div>
      )}

      <div className="cs-matcher-grid">
        <div className="cs-matcher-col">
          <span className="cs-col-label">{deck.leftHeader}</span>
          {leftItems.map((l) => {
            const done = matchedIds.has(l.id);
            const active = selectedLeft === l.id;
            return (
              <button
                key={l.id}
                type="button"
                className={`cs-match-btn ${done ? "is-matched" : active ? "is-selected" : ""}`}
                disabled={done}
                onClick={() => setSelectedLeft(l.id)}
              >
                <span lang="de">{l.text}</span>
                {done && l.note && <small>{l.note}</small>}
              </button>
            );
          })}
        </div>

        <div className="cs-matcher-col">
          <span className="cs-col-label">{deck.rightHeader}</span>
          {rightItems.map((r) => {
            const done = matchedIds.has(r.id);
            const bad = wrongFlash === r.id;
            return (
              <button
                key={r.id}
                type="button"
                className={`cs-match-btn ${done ? "is-matched" : bad ? "is-wrong" : ""}`}
                disabled={done}
                onClick={() => handleRightClick(r.id)}
              >
                <span lang="de">{r.text}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 4. FEHLERSUCHE (ERROR SPOTTER)                                         */
/* ---------------------------------------------------------------------- */
interface ErrorSpotterProps {
  questions: ErrorSpotQuestion[];
  lang: ExplainLang;
  topicVisual?: VisualEntry;
  onResult: (id: string, topicId: CheatTopicId, isCorrect: boolean) => void;
}

export const ErrorSpotterRunner: React.FC<ErrorSpotterProps> = ({ questions, lang, topicVisual, onResult }) => {
  const [idx, setIdx] = useState(0);
  const [pickedWord, setPickedWord] = useState<number | null>(null);
  const [pickedFix, setPickedFix] = useState<string | null>(null);

  const q = questions[idx] ?? questions[0];

  useEffect(() => {
    setIdx(0);
    setPickedWord(null);
    setPickedFix(null);
  }, [questions]);

  const shuffledOpts = useMemo(() => (q ? shuffleArray(q.options) : []), [q]);

  if (!q) return null;

  const foundWrong = pickedWord === q.wrongIndex;
  const fixCorrect = pickedFix === q.correctedWord;

  const handleWordClick = (wi: number) => {
    if (foundWrong) return;
    setPickedWord(wi);
  };

  const handlePickFix = (opt: string) => {
    if (pickedFix) return;
    setPickedFix(opt);
    onResult(q.id, q.topicId, opt === q.correctedWord);
  };

  return (
    <div className="cs-exercise-shell">
      <div className="row-between">
        <div className="row" style={{ gap: "0.4rem" }}>
          <span className="badge badge-danger">Fehlersuche</span>
          <span className="badge mono">{idx + 1} / {questions.length}</span>
        </div>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
          Adım 1: Hatalı kelimeye dokun → Adım 2: Doğrusunu seç!
        </span>
      </div>

      <ExerciseTopicVisual visual={topicVisual} />

      {pickedFix && q.correctedSentence ? (
        <div className="cs-quiz-sentence" lang="de" style={{ borderColor: "var(--success)", background: "var(--success-soft)" }}>
          <span>✓ {q.correctedSentence}</span>
        </div>
      ) : (
        <div className="cs-error-sentence" lang="de">
          {q.words.map((word, wi) => {
            const isWrongTap = pickedWord === wi && wi !== q.wrongIndex;
            const isFound = foundWrong && wi === q.wrongIndex;
            return (
              <button
                key={`${q.id}-${wi}`}
                type="button"
                className={`cs-err-word ${isFound ? "is-found" : isWrongTap ? "is-miss" : ""}`}
                onClick={() => handleWordClick(wi)}
              >
                {isFound && pickedFix === q.correctedWord ? q.correctedWord : word}
              </button>
            );
          })}
        </div>
      )}

      {pickedWord !== null && !foundWrong && (
        <p style={{ color: "var(--danger)", fontSize: "var(--text-sm)", fontWeight: 600 }}>
          &quot;{q.words[pickedWord]}&quot; doğru görünüyor — başka bir kelimeye dokun!
        </p>
      )}

      {foundWrong && (
        <div className="stack-sm">
          <p className="cs-quiz-prompt">
            Harika, hatayı yakaladın! <strong lang="de">&quot;{q.words[q.wrongIndex]}&quot;</strong> yerine ne gelmeli?
          </p>
          <div className="row" style={{ gap: "0.5rem" }}>
            {shuffledOpts.map((opt) => {
              const sel = pickedFix === opt;
              const ok = opt === q.correctedWord;
              return (
                <button
                  key={opt}
                  type="button"
                  className={`btn btn-sm ${
                    pickedFix
                      ? ok
                        ? "btn-primary"
                        : sel
                          ? "btn-danger"
                          : "btn-secondary"
                      : "btn-secondary"
                  }`}
                  disabled={Boolean(pickedFix)}
                  onClick={() => handlePickFix(opt)}
                >
                  <span lang="de">{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {pickedFix && (
        <div className="feedback-panel" data-status={fixCorrect ? "correct" : "incorrect"} role="status">
          <div className="feedback-status-row">
            {fixCorrect ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            <span>{fixCorrect ? "Tam isabet!" : `Doğru düzeltme: ${q.correctedWord}`}</span>
          </div>
          <p style={{ fontSize: "var(--text-sm)" }}>{q.explain[lang]}</p>
          {(QUIZ_SENTENCE_EN[q.id] ?? TRAP_SENTENCE_EN[q.id]) && (
            <p style={{ fontSize: "var(--text-sm)", color: "var(--accent-sky)", fontWeight: 700 }}>
              EN: {QUIZ_SENTENCE_EN[q.id] ?? TRAP_SENTENCE_EN[q.id]}
            </p>
          )}
          {lang !== "en" && q.explain.en && (
            <p style={{ fontSize: "var(--text-sm)", color: "var(--text-secondary)", fontWeight: 500 }}>
              EN note: {q.explain.en}
            </p>
          )}
          <p className="cs-merktipp">★ {q.tip}</p>
        </div>
      )}

      <div className="row-between">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          disabled={idx === 0}
          onClick={() => {
            setIdx((i) => Math.max(0, i - 1));
            setPickedWord(null);
            setPickedFix(null);
          }}
        >
          <ArrowLeft size={15} /> Önceki
        </button>
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={() => {
            setIdx((i) => (i + 1) % questions.length);
            setPickedWord(null);
            setPickedFix(null);
          }}
        >
          Sonraki Cümle <ArrowRight size={15} />
        </button>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 5. TABELLEN-SPRINT (INTERACTIVE GRID DRILL)                            */
/* ---------------------------------------------------------------------- */
interface GridSprintProps {
  drills: GridDrill[];
  lang: ExplainLang;
  bestScores: Record<string, number>;
  onFinish: (gridId: string, pct: number) => void;
}

export const GridSprintDrill: React.FC<GridSprintProps> = ({
  drills,
  lang,
  bestScores,
  onFinish,
}) => {
  const [idx, setIdx] = useState(0);
  const drill = drills[idx] ?? drills[0];
  const [values, setValues] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState(false);

  const switchDrill = (next: number) => {
    setIdx(next);
    setValues({});
    setChecked(false);
  };

  const normalize = (s: string) => s.trim().toLowerCase().replace(/\s+/g, " ");

  const isCellCorrect = (r: number, c: number) => {
    const cell = drill.rows[r].cells[c];
    const val = normalize(values[`${r}-${c}`] ?? "");
    if (!val) return false;
    if (val === normalize(cell.answer)) return true;
    return Boolean(cell.alt?.some((a) => normalize(a) === val));
  };

  const totalCells = drill.rows.reduce((sum, r) => sum + r.cells.length, 0);
  const correctCells = drill.rows.reduce(
    (sum, r, ri) => sum + r.cells.filter((_, ci) => isCellCorrect(ri, ci)).length,
    0,
  );
  const pct = Math.round((correctCells / Math.max(1, totalCells)) * 100);

  const checkAll = () => {
    setChecked(true);
    onFinish(drill.id, pct);
  };

  const revealAll = () => {
    const next: Record<string, string> = {};
    drill.rows.forEach((row, ri) => {
      row.cells.forEach((cell, ci) => {
        next[`${ri}-${ci}`] = cell.answer;
      });
    });
    setValues(next);
    setChecked(true);
  };

  return (
    <div className="cs-exercise-shell">
      <div className="row-between">
        <div>
          <span className="badge badge-primary">Tabellen-Sprint</span>
          <h3 style={{ fontSize: "var(--text-lg)", marginTop: "0.2rem" }}>{drill.title}</h3>
          <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>{drill.description[lang]}</p>
        </div>
        {bestScores[drill.id] !== undefined && (
          <span className="badge badge-success mono">En İyi: {bestScores[drill.id]}%</span>
        )}
      </div>

      <div className="row" style={{ gap: "0.3rem" }}>
        {drills.map((d, i) => (
          <button
            key={d.id}
            type="button"
            className={`cs-mini-pill ${i === idx ? "is-active" : ""}`}
            onClick={() => switchDrill(i)}
          >
            {d.title.split("(")[0].trim().slice(0, 20)}
          </button>
        ))}
      </div>

      <div className="table-wrapper cs-table-wrap" tabIndex={0} role="region" aria-label={drill.title}>
        <table className="cs-table">
          <thead>
            <tr>
              {drill.headers.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {drill.rows.map((row, ri) => (
              <tr key={row.label}>
                <th scope="row" lang="de">{row.label}</th>
                {row.cells.map((cell, ci) => {
                  const key = `${ri}-${ci}`;
                  const ok = checked && isCellCorrect(ri, ci);
                  const bad = checked && !isCellCorrect(ri, ci);
                  return (
                    <td key={key}>
                      <input
                        type="text"
                        className={`cs-grid-input mono ${ok ? "is-ok" : bad ? "is-bad" : ""}`}
                        value={values[key] ?? ""}
                        placeholder={cell.hint ?? "..."}
                        onChange={(e) => {
                          setChecked(false);
                          setValues((prev) => ({ ...prev, [key]: e.target.value }));
                        }}
                        aria-label={`${row.label} ${drill.headers[ci + 1] ?? ""}`}
                      />
                      {bad && (
                        <span className="cs-grid-ans mono">{cell.answer}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="row-between">
        <div className="row" style={{ gap: "0.4rem" }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={revealAll}>
            Cevapları Göster
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => switchDrill(idx)}>
            <RotateCcw size={14} /> Sıfırla
          </button>
        </div>
        <div className="row" style={{ gap: "0.5rem" }}>
          {checked && (
            <span className={`badge mono ${pct >= 80 ? "badge-success" : "badge-gold"}`}>
              {correctCells}/{totalCells} ({pct}%)
            </span>
          )}
          <button type="button" className="btn btn-primary btn-sm" onClick={checkAll}>
            Kontrol Et
          </button>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 6. 3D FLIP FLASHCARDS                                                  */
/* ---------------------------------------------------------------------- */
interface FlashcardDeckProps {
  cards: FlashCard[];
  masteredIds: string[];
  lang: ExplainLang;
  topicVisual?: VisualEntry;
  onRate: (cardId: string, mastered: boolean) => void;
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  cards,
  masteredIds,
  lang,
  topicVisual,
  onRate,
}) => {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setIdx(0);
    setFlipped(false);
  }, [cards]);

  const card = cards[idx];
  if (!card) return null;

  const isMastered = masteredIds.includes(card.id);

  const next = () => {
    setFlipped(false);
    setIdx((i) => (i + 1) % cards.length);
  };

  return (
    <div className="cs-exercise-shell">
      <div className="row-between">
        <div className="row" style={{ gap: "0.4rem" }}>
          <span className="badge badge-gold">Flash-Karten</span>
          <span className="badge mono">{idx + 1} / {cards.length}</span>
          {isMastered && <span className="badge badge-success">✓ Biliniyor</span>}
        </div>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
          Kartın üzerine dokunarak çevir!
        </span>
      </div>

      <ExerciseTopicVisual visual={topicVisual} />

      <button
        type="button"
        className={`cs-flip-scene ${flipped ? "is-flipped" : ""}`}
        onClick={() => setFlipped((f) => !f)}
        aria-pressed={flipped}
      >
        <div className="cs-flip-inner">
          <div className="cs-flip-face cs-flip-front">
            <span className="badge badge-primary">{card.frontBadge}</span>
            <p className="cs-flip-title mono" lang="de">{card.frontDe}</p>
            <p className="cs-flip-prompt">{card.frontPrompt}</p>
            <span className="cs-flip-hint">Cevabı görmek için dokun ↻</span>
          </div>
          <div className="cs-flip-face cs-flip-back">
            <span className="badge badge-success">Cevap</span>
            <p className="cs-flip-answer mono" lang="de">{card.backAnswer}</p>
            <p className="cs-flip-example" lang="de">&quot;{card.exampleDe}&quot;</p>
            <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
              {lang === "en" ? card.explainEn : card.explainTr}
            </p>
            {lang !== "en" && card.explainEn && (
              <p style={{ fontSize: "var(--text-sm)", color: "var(--accent-sky)", fontWeight: 600 }}>
                EN: {card.explainEn}
              </p>
            )}
            <p className="cs-merktipp">★ {card.tip}</p>
          </div>
        </div>
      </button>

      <div className="row-between">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => speakGerman(card.exampleDe)}
        >
          <Volume2 size={15} /> Örneği Dinle
        </button>

        <div className="row" style={{ gap: "0.45rem" }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              onRate(card.id, false);
              next();
            }}
          >
            Tekrar Et
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => {
              onRate(card.id, true);
              next();
            }}
          >
            <CheckCircle2 size={15} /> Biliyorum!
          </button>
        </div>
      </div>
    </div>
  );
};
