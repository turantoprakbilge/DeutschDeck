import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  Mic,
  MicOff,
  Play,
  Send,
  Sparkles,
  Volume2,
  AlertCircle,
} from "lucide-react";
import type {
  SpeakingEvaluation,
  SpeakingScenario,
  SpeakingSession,
} from "../../shared/types.ts";
import {
  IS_STATIC_MODE,
  aiStreamApi,
  api,
  formatDuration,
  formatModelShortLabel,
  speakGermanInBrowser,
} from "../lib/api.ts";
import { FellowshipCompanion } from "./FellowshipCompanion.tsx";
import { StreamingMarkdown } from "./StreamingMarkdown.tsx";
import { StudyVisualCard } from "./StudyVisualCard.tsx";
import { getVisualForSpeaking } from "../data/visualCatalog.ts";
import { useThemeStyle } from "../lib/themeStyle.tsx";
import { useI18n } from "../lib/i18n.tsx";

interface SpeakingStudioProps {
  scenarios: SpeakingScenario[];
  activeModel?: string;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  onRefreshDashboard: () => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
}

const PrepTimer: React.FC<{ initialSeconds?: number }> = React.memo(({ initialSeconds = 1200 }) => {
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    const t = window.setInterval(() => setSeconds((s) => Math.max(0, s - 1)), 1000);
    return () => window.clearInterval(t);
  }, []);

  return (
    <span className="exam-timer" style={{ fontSize: "var(--text-sm)" }}>
      <Clock size={14} /> {formatDuration(seconds)}
    </span>
  );
});
PrepTimer.displayName = "PrepTimer";

export const SpeakingStudio: React.FC<SpeakingStudioProps> = ({
  scenarios,
  activeModel,
  onToast,
  onRefreshDashboard,
}) => {
  const { isStandard } = useThemeStyle();
  const { tx } = useI18n();
  const modelLabel = formatModelShortLabel(activeModel);
  const [selectedId, setSelectedId] = useState(scenarios[0]?.id ?? "");
  const [selectedCard, setSelectedCard] = useState<"A" | "B">("A");
  const [part, setPart] = useState<1 | 2 | 3>(1);
  const [prepMode, setPrepMode] = useState(false);
  const [prepNotes, setPrepNotes] = useState("");

  const [session, setSession] = useState<SpeakingSession | null>(null);
  const [inputText, setInputText] = useState("");
  const [starting, setStarting] = useState(false);
  const [sending, setSending] = useState(false);
  const [turnStreamText, setTurnStreamText] = useState("");
  const [turnStreamPhase, setTurnStreamPhase] = useState("");
  const [evaluating, setEvaluating] = useState(false);
  const [evalStreamText, setEvalStreamText] = useState("");
  const [evalStreamPhase, setEvalStreamPhase] = useState("");
  const [evaluation, setEvaluation] = useState<SpeakingEvaluation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [listening, setListening] = useState(false);
  const [speakingAudio, setSpeakingAudio] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const activeAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const dialogueRef = useRef<HTMLDivElement | null>(null);
  const dialogueStickRef = useRef(true);
  const streamEndRef = useRef<HTMLDivElement | null>(null);

  const scenario = scenarios.find((s) => s.id === selectedId) ?? scenarios[0];

  useEffect(() => {
    if (!selectedId && scenarios[0]) setSelectedId(scenarios[0].id);
  }, [scenarios, selectedId]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          if (recognitionRef.current.abort) recognitionRef.current.abort();
          else recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
        activeAudioRef.current.src = "";
        activeAudioRef.current = null;
      }
      if (activeObjectUrlRef.current) {
        URL.revokeObjectURL(activeObjectUrlRef.current);
        activeObjectUrlRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  useEffect(() => {
    if (dialogueStickRef.current && dialogueRef.current) {
      dialogueRef.current.scrollTop = dialogueRef.current.scrollHeight;
    }
  }, [session?.turns.length, turnStreamText]);

  const cleanupActiveAudio = () => {
    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
      activeAudioRef.current.src = "";
      activeAudioRef.current = null;
    }
    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }
  };

  const playPartnerVoice = async (text: string, voice?: string) => {
    cleanupActiveAudio();
    setSpeakingAudio(true);
    if (IS_STATIC_MODE) {
      const started = speakGermanInBrowser(text, {
        onEnd: () => setSpeakingAudio(false),
      });
      if (!started) setSpeakingAudio(false);
      return;
    }
    try {
      const blob = await api.speakText({ text, voice });
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      activeAudioRef.current = audio;
      activeObjectUrlRef.current = url;
      audio.onended = () => {
        setSpeakingAudio(false);
        if (activeObjectUrlRef.current === url) {
          URL.revokeObjectURL(url);
          activeObjectUrlRef.current = null;
        }
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
      };
      audio.onerror = () => {
        setSpeakingAudio(false);
        if (activeObjectUrlRef.current === url) {
          URL.revokeObjectURL(url);
          activeObjectUrlRef.current = null;
        }
        if (activeAudioRef.current === audio) activeAudioRef.current = null;
      };
      await audio.play();
    } catch {
      cleanupActiveAudio();
      setSpeakingAudio(false);
    }
  };

  const handleStartSession = async () => {
    if (!scenario) return;
    setStarting(true);
    setErrorMsg(null);
    setEvaluation(null);
    try {
      const sess = await api.createSpeakingSession({
        scenarioId: scenario.id,
        mode: "full",
        selectedCard,
      });
      setSession(sess);
      setPart(sess.currentPart ?? 1);
      setPrepMode(false);
      // Auto-speak first examiner turn if present
      const first = sess.turns[0];
      if (autoSpeak && first && first.speaker !== "candidate") {
        playPartnerVoice(first.text, first.voice);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : tx("Konuşma oturumu başlatılamadı.", "Could not start speaking session."));
    } finally {
      setStarting(false);
    }
  };

  const handleSendTurn = async () => {
    if (!session || !inputText.trim() || sending) return;
    const msg = inputText.trim();
    dialogueStickRef.current = true;
    setInputText("");
    setSending(true);
    setTurnStreamText("");
    setTurnStreamPhase(tx("Partner düşünüyor…", "Partner thinking…"));
    setErrorMsg(null);

    try {
      const res = await aiStreamApi.speakingTurn(
        {
          sessionId: session.id,
          candidateText: msg,
          part,
        },
        {
          onStatus: (p) => setTurnStreamPhase(p),
          onText: (t) => setTurnStreamText(t),
        },
      );
      setSession(res.session);
      const replyTurn = res.partnerTurn ?? res.reply;
      if (replyTurn?.part) setPart(replyTurn.part);
      if (autoSpeak && replyTurn?.text) {
        playPartnerVoice(replyTurn.text, replyTurn.voice);
      }
    } catch (err) {
      setInputText(msg);
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Local agy speaking partner is offline.",
      );
    } finally {
      setSending(false);
      setTurnStreamText("");
      setTurnStreamPhase("");
    }
  };

  const handleEvaluate = async () => {
    if (!session) return;
    setEvaluating(true);
    setEvalStreamText("");
    setEvalStreamPhase(tx("Sözlü sınav puanlanıyor (/75)…", "Grading oral exam (/75)…"));
    setErrorMsg(null);
    try {
      const res = await aiStreamApi.evaluateSpeaking(
        { sessionId: session.id },
        {
          onStatus: (p) => setEvalStreamPhase(p),
          onText: (t) => setEvalStreamText(t),
        },
      );
      setSession(res.session);
      setEvaluation(res.evaluation);
      onRefreshDashboard();
      onToast(tx(`Sözlü değerlendirme tamamlandı: ${res.evaluation.totalScore}/75`, `Oral evaluation complete: ${res.evaluation.totalScore}/75`), "success");
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : tx("Sözlü oturum değerlendirilemedi.", "Could not evaluate oral session."));
    } finally {
      setEvaluating(false);
      setEvalStreamText("");
      setEvalStreamPhase("");
    }
  };

  const toggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechRec) {
      onToast("Browser microphone dictation isn't supported here — please type your German response.", "info");
      return;
    }

    const rec = new SpeechRec();
    rec.lang = "de-DE";
    rec.interimResults = false;
    rec.continuous = false;
    rec.onresult = (ev) => {
      const transcript = Array.from(ev.results)
        .map((r) => r[0]?.transcript ?? "")
        .join(" ")
        .trim();
      if (transcript) {
        setInputText((prev) => (prev ? `${prev} ${transcript}` : transcript));
      }
    };
    rec.onerror = () => {
      setListening(false);
      onToast("Microphone error — you can continue by typing.", "error");
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  };

  if (!scenario) {
    return <div className="card">No speaking scenarios loaded yet.</div>;
  }

  const card = selectedCard === "A" ? scenario.part2.candidateACard : scenario.part2.candidateBCard;

  return (
    <div className="stack">
      {/* Speaking Studio Host */}
      <section className="card" style={isStandard ? undefined : { background: "linear-gradient(120deg, var(--primary-soft), var(--bg-surface) 70%)" }}>
        <FellowshipCompanion
          character="campfire"
          mood={evaluating ? "thinking" : evaluation?.passed ? "celebrate" : "idle"}
          size="md"
          nameTag="Teerunde"
          speakingRing={speakingAudio || listening}
          sparkle={Boolean(evaluation?.passed)}
          sparkleKey={evaluation?.totalScore}
          badge={speakingAudio ? "Partner spricht…" : listening ? "Mikrofon aktiv…" : `Sprechen Studio · ${modelLabel}`}
          speech={
            speakingAudio
              ? "Hör genau zu und antworte ganz entspannt auf Deutsch!"
              : isStandard
                ? "Practice Parts 1, 2, and 3 following the official telc Deutsch B1 oral exam format."
                : "Setz dich ans Lagerfeuer! Wir üben Teil 1, Teil 2 und Teil 3 genau wie in der mündlichen telc B1-Prüfung."
          }
          speechSub="Live German speaking partner with HD neural voice playback & microphone dictation."
        />
      </section>

      {/* Scenario Selector */}
      <div className="card row-between">
        <div className="field" style={{ flex: 1, minWidth: 260 }}>
          <label className="field-label" htmlFor="speaking-scenario-select">
            {tx(`Sprechen Senaryosu Seç (${scenarios.length} adet)`, `Select Sprechen Scenario (${scenarios.length} available)`)}
          </label>
          <select
            id="speaking-scenario-select"
            className="select"
            value={scenario.id}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setSession(null);
              setEvaluation(null);
            }}
          >
            {scenarios.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title}
              </option>
            ))}
          </select>
        </div>

        <div className="row">
          <button
            type="button"
            className={`btn btn-sm ${selectedCard === "A" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setSelectedCard("A")}
          >
            Card A
          </button>
          <button
            type="button"
            className={`btn btn-sm ${selectedCard === "B" ? "btn-primary" : "btn-secondary"}`}
            onClick={() => setSelectedCard("B")}
          >
            Card B
          </button>
          <button
            type="button"
            className={`btn btn-sm ${prepMode ? "btn-gold" : "btn-secondary"}`}
            onClick={() => setPrepMode((p) => !p)}
          >
            <Clock size={14} /> 20m Prep
          </button>
        </div>
      </div>

      {/* Optional 20-min Prep Notepad */}
      {prepMode && (
        <section className="card stack-sm" style={{ borderColor: "var(--accent-gold)" }}>
          <div className="row-between">
            <h3 style={{ fontSize: "var(--text-base)" }}>Vorbereitungszeit (Preparation Notepad)</h3>
            <PrepTimer initialSeconds={1200} />
          </div>
          <textarea
            lang="de"
            className="textarea"
            rows={4}
            style={{ minHeight: 110 }}
            value={prepNotes}
            onChange={(e) => setPrepNotes(e.target.value)}
            placeholder="Stichpunkte für Teil 1, Teil 2 und Teil 3 notieren…"
          />
        </section>
      )}

      {/* Main Split Workspace */}
      <div className="grid-2" style={{ alignItems: "start" }}>
        {/* Left: 3-Part Scenario Brief */}
        <section className="card stack-sm">
          <div className="tab-strip" style={{ marginBottom: "var(--space-2)" }}>
            {[1, 2, 3].map((p) => (
              <button
                key={p}
                type="button"
                className="tab-btn"
                data-active={part === p ? "true" : "false"}
                onClick={() => setPart(p as 1 | 2 | 3)}
              >
                Teil {p}
              </button>
            ))}
          </div>

          {part === 1 && (
            <div className="stack-sm">
              <h3 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
                Teil 1: Kontaktaufnahme (15 P.)
              </h3>
              <ul lang="de" style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                {scenario.part1Topics.map((t, i) => (
                  <li key={i} style={{ marginBottom: "0.25rem" }}>
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {part === 2 && (
            <div className="stack-sm">
              <h3 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
                Teil 2: Gespräch über ein Thema (30 P.)
              </h3>
              <StudyVisualCard
                entry={getVisualForSpeaking(scenario.id, 2)}
                variant="stimulus"
                alwaysShow
                badge="Bildimpuls · Teil 2"
              />
              <div className="card-recessed stack-sm">
                <span className="badge badge-gold">Kandidatenkarte {selectedCard} · {card.authorRole}</span>
                <strong lang="de">{card.titleDe}</strong>
                <p lang="de" className="reading-text">{card.statementDe}</p>
                <ul lang="de" style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                  {card.guidingPoints.map((pt, i) => (
                    <li key={i}>{pt}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {part === 3 && (
            <div className="stack-sm">
              <h3 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
                Teil 3: Gemeinsam etwas planen (30 P.)
              </h3>
              <StudyVisualCard
                entry={getVisualForSpeaking(scenario.id, 3)}
                variant="stimulus"
                alwaysShow
                badge="Planungsaufgabe · Teil 3"
              />
              <p lang="de" style={{ fontWeight: 600 }}>{scenario.part3.taskDe}</p>
              <p lang="de" className="reading-text">{scenario.part3.situationDe}</p>
              <ul lang="de" style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                {scenario.part3.checklistDe.map((c, i) => (
                  <li key={i}>{c}</li>
                ))}
              </ul>
            </div>
          )}

          <details className="scriptorium-details">
            <summary>
              <span>Redemittel für Teil {part}</span>
              <ChevronDown size={16} />
            </summary>
            <div className="details-body">
              <ul lang="de" style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                {(part === 1
                  ? scenario.redemittel.part1
                  : part === 2
                    ? scenario.redemittel.part2
                    : scenario.redemittel.part3
                ).map((r, i) => (
                  <li key={i} style={{ marginBottom: "0.25rem" }}>
                    {r}
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </section>

        {/* Right: Live Dialogue with Local agy Partner */}
        <section className="card card-elevated stack-sm">
          <div className="row-between">
            <div className="row" style={{ gap: "0.45rem" }}>
              <Volume2
                size={16}
                style={{ color: speakingAudio ? "var(--accent-gold)" : "var(--primary)" }}
                aria-hidden="true"
              />
              <h3 style={{ fontSize: "var(--text-base)" }}>Live Oral Partner ({modelLabel})</h3>
            </div>
            <label className="row" style={{ gap: "0.35rem", fontSize: "var(--text-xs)", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
              />
              Auto-speak turns
            </label>
          </div>

          {!session ? (
            <div className="card-recessed stack-sm" style={{ alignItems: "center", textAlign: "center", padding: "var(--space-8) var(--space-4)" }}>
              <Mic size={32} style={{ color: "var(--primary)" }} aria-hidden="true" />
              <p style={{ color: "var(--ink-muted)", fontSize: "var(--text-sm)", maxWidth: "40ch" }}>
                Start an interactive 3-part telc B1 oral simulation with your local agy examiner & neural German voice partner.
              </p>
              <button type="button" className="btn btn-primary" disabled={starting} onClick={handleStartSession}>
                {starting ? <Loader2 size={16} className="spin" /> : <Play size={16} />}
                {tx("Konuşma Oturumunu Başlat", "Start Speaking Session")}
              </button>
            </div>
          ) : (
            <>
              <div
                ref={dialogueRef}
                className="dialogue-stream"
                role="log"
                aria-live="polite"
                onScroll={() => {
                  const el = dialogueRef.current;
                  if (!el) return;
                  dialogueStickRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
                }}
              >
                {session.turns.map((turn) => (
                  <div key={turn.id} className="turn-bubble" data-role={turn.speaker}>
                    <div className="row-between" style={{ gap: "0.5rem" }}>
                      <span
                        style={{
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          color: "var(--accent-gold-ink)",
                        }}
                      >
                        {turn.speaker === "candidate"
                          ? "You"
                          : turn.speaker === "examiner"
                            ? "Prüfer/in"
                            : "Partner/in"}{" "}
                        · T{turn.part}
                      </span>
                      {turn.speaker !== "candidate" && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          style={{ minHeight: 22, padding: "0 0.35rem" }}
                          onClick={() => playPartnerVoice(turn.text, turn.voice)}
                          aria-label="Replay spoken turn"
                        >
                          <Volume2 size={13} />
                        </button>
                      )}
                    </div>
                    <div lang="de">
                      <StreamingMarkdown text={turn.text} compact className="md-reading" />
                    </div>
                    {turn.hintDe && (
                      <p lang="de" style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)", fontStyle: "italic" }}>
                        Tipp: {turn.hintDe}
                      </p>
                    )}
                  </div>
                ))}
                {sending && (
                  <div className="turn-bubble" data-role={part === 1 ? "examiner" : "partner"}>
                    <div className="row" style={{ gap: "0.4rem" }}>
                      <Loader2 size={12} className="spin" />
                      <span
                        style={{
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          textTransform: "uppercase",
                          letterSpacing: "0.05em",
                          color: "var(--accent-gold-ink)",
                        }}
                      >
                        {part === 1 ? "Prüfer/in" : "Partner/in"} · T{part} (live)
                      </span>
                    </div>
                    <div lang="de">
                      {turnStreamText ? (
                        <StreamingMarkdown
                          text={turnStreamText}
                          isStreaming
                          compact
                          className="md-reading"
                        />
                      ) : (
                        <p style={{ margin: 0, fontFamily: "var(--font-reading)", color: "var(--ink-muted)" }}>
                          {turnStreamPhase || "…"}
                        </p>
                      )}
                    </div>
                  </div>
                )}
                <div ref={streamEndRef} />
              </div>

              <div className="row" style={{ alignItems: "flex-end", gap: "0.5rem" }}>
                <button
                  type="button"
                  className={`btn btn-icon ${listening ? "btn-danger" : "btn-secondary"}`}
                  onClick={toggleMic}
                  aria-label={listening ? "Stop recording" : "Dictate German response"}
                  title="Web Speech API (de-DE)"
                >
                  {listening ? <MicOff size={17} /> : <Mic size={17} />}
                </button>

                <input
                  type="text"
                  lang="de"
                  className="input"
                  style={{ flex: 1 }}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendTurn();
                    }
                  }}
                  placeholder={listening ? "Ich höre zu…" : "Antworten Sie auf Deutsch…"}
                  aria-label="Your spoken or typed response"
                />

                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={sending || !inputText.trim()}
                  onClick={handleSendTurn}
                >
                  {sending ? <Loader2 size={15} className="spin" /> : <Send size={15} />}
                  {tx("Gönder", "Send")}
                </button>
              </div>

              <div className="row-between">
                <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
                  {tx(`${session.turns.length} tur kaydedildi`, `${session.turns.length} turns recorded`)}
                </span>
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  disabled={evaluating || session.turns.length < 2}
                  onClick={handleEvaluate}
                >
                  {evaluating ? <Loader2 size={14} className="spin" /> : <Sparkles size={14} />}
                  {tx("Bitir ve Puanla (/75)", "Finish & Grade (/75)")}
                </button>
              </div>
              {evaluating && (
                <div className="card-recessed stack-sm" style={{ borderColor: "var(--accent-gold)", background: "color-mix(in srgb, var(--accent-gold-soft) 50%, var(--bg-recessed))" }}>
                  <div className="row" style={{ gap: "0.4rem", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--accent-gold-ink)" }}>
                    <Loader2 size={13} className="spin" /> Live Oral Evaluation ({modelLabel})
                  </div>
                  <div style={{ maxHeight: 220, overflowY: "auto" }}>
                    {evalStreamText ? (
                      <StreamingMarkdown text={evalStreamText} isStreaming compact />
                    ) : (
                      <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                        {evalStreamPhase || "Evaluating…"}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </>
          )}

          {errorMsg && (
            <div
              role="alert"
              style={{
                fontSize: "var(--text-xs)",
                color: "var(--danger)",
                background: "var(--danger-soft)",
                padding: "0.55rem 0.75rem",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                gap: "0.4rem",
                alignItems: "center",
              }}
            >
              <AlertCircle size={15} />
              <span>{errorMsg}</span>
            </div>
          )}
        </section>
      </div>

      {/* Official /75 Oral Scorecard */}
      {evaluation && (
        <section className="card card-elevated card-illuminated stack" aria-live="polite">
          <div className="row-between">
            <div>
              <p className="card-kicker" style={{ marginBottom: 0 }}>
                Official telc Mündliche Prüfung Scorecard
              </p>
              <h2 className="card-title">
                Oral Score: <span className="mono">{evaluation.totalScore} / {evaluation.maxScore}</span>
              </h2>
            </div>
            <span className={`badge ${evaluation.passed ? "badge-success" : "badge-danger"}`}>
              {evaluation.passed ? <CheckCircle2 size={15} /> : null}
              {evaluation.passed ? "Bestanden (≥45)" : "Nicht bestanden (<45)"}
            </span>
          </div>

          <div className="grid-3">
            <div className="card-recessed">
              <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>Teil 1</span>
              <div className="mono" style={{ fontSize: "var(--text-xl)", fontWeight: 700 }}>
                {evaluation.part1Score} / {evaluation.part1Max}
              </div>
            </div>
            <div className="card-recessed">
              <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>Teil 2</span>
              <div className="mono" style={{ fontSize: "var(--text-xl)", fontWeight: 700 }}>
                {evaluation.part2Score} / {evaluation.part2Max}
              </div>
            </div>
            <div className="card-recessed">
              <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>Teil 3</span>
              <div className="mono" style={{ fontSize: "var(--text-xl)", fontWeight: 700 }}>
                {evaluation.part3Score} / {evaluation.part3Max}
              </div>
            </div>
          </div>

          <div className="grid-2" style={{ gap: "var(--space-3)" }}>
            {[
              { label: "Ausdrucksfähigkeit", data: evaluation.criteria.ausdrucksfaehigkeit },
              { label: "Aufgabenbewältigung", data: evaluation.criteria.aufgabenbewaeltigung },
              { label: "Formale Richtigkeit", data: evaluation.criteria.formaleRichtigkeit },
              { label: "Aussprache-Hinweis", data: evaluation.criteria.ausspracheHinweis },
            ].map((c) => (
              <div key={c.label} className="card-recessed stack-sm" style={{ padding: "var(--space-3)", gap: "0.25rem" }}>
                <div className="row-between">
                  <strong style={{ fontSize: "var(--text-sm)" }}>{c.label}</strong>
                  <span className="badge badge-gold mono">{c.data.score}</span>
                </div>
                <p lang="de" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                  {c.data.feedbackDe}
                </p>
              </div>
            ))}
          </div>

          <p lang="en" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
            {evaluation.summaryEn}
          </p>
        </section>
      )}
    </div>
  );
};
