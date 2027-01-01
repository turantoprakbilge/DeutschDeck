import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clock,
  Loader2,
  MessageSquareText,
  Mic,
  MicOff,
  PhoneOff,
  Play,
  Radio,
  Send,
  Sparkles,
  Volume2,
} from "lucide-react";
import { AVATAR_PERSONAS } from "../../shared/constants.ts";
import type {
  AvatarEngine,
  AvatarPersonaId,
  SpeakingEvaluation,
  SpeakingScenario,
  SpeakingSession,
  SpeakingTurn,
  SpeakingVoiceMode,
} from "../../shared/types.ts";
import {
  IS_STATIC_MODE,
  aiStreamApi,
  api,
  formatDuration,
  formatModelShortLabel,
  speakGermanInBrowser,
} from "../lib/api.ts";
import {
  GeminiLiveClient,
  type LiveConnectionState,
} from "../lib/avatar/geminiLiveClient.ts";
import { AvatarStage, type AvatarStageHandle } from "./AvatarStage.tsx";
import { StreamingMarkdown } from "./StreamingMarkdown.tsx";
import { StudyVisualCard } from "./StudyVisualCard.tsx";
import { getVisualForSpeaking } from "../data/visualCatalog.ts";
import { useI18n } from "../lib/i18n.tsx";

export interface SpeakingStudioProps {
  scenarios: SpeakingScenario[];
  activeModel?: string;
  avatarEngine?: AvatarEngine;
  avatarPersona?: AvatarPersonaId;
  hasSimliKey?: boolean;
  simliFaceId?: string;
  hasAnamKey?: boolean;
  anamAvatarId?: string;
  hasLiveavatarKey?: boolean;
  liveavatarAvatarId?: string;
  liveavatarSandbox?: boolean;
  hasGeminiKey?: boolean;
  fixedScenarioId?: string;
  embeddedInExam?: boolean;
  onExamSpeakingEvaluated?: (evaluation: SpeakingEvaluation, session: SpeakingSession) => void;
  onOpenSettings?: () => void;
  onSaveAvatarPrefs?: (patch: { avatarEngine?: AvatarEngine; avatarPersona?: AvatarPersonaId }) => void;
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
  avatarEngine: initialAvatarEngine = "gsplat",
  avatarPersona: initialAvatarPersona = "anna",
  hasSimliKey = false,
  simliFaceId,
  hasAnamKey = false,
  anamAvatarId,
  hasLiveavatarKey = false,
  liveavatarAvatarId,
  liveavatarSandbox = false,
  hasGeminiKey = false,
  fixedScenarioId,
  embeddedInExam = false,
  onExamSpeakingEvaluated,
  onOpenSettings,
  onSaveAvatarPrefs,
  onToast,
  onRefreshDashboard,
}) => {
  const { tx } = useI18n();
  const modelLabel = formatModelShortLabel(activeModel);

  const [selectedId, setSelectedId] = useState(fixedScenarioId ?? scenarios[0]?.id ?? "");
  const [selectedCard, setSelectedCard] = useState<"A" | "B">("A");
  const [part, setPart] = useState<1 | 2 | 3>(1);
  const [prepMode, setPrepMode] = useState(false);
  const [prepNotes, setPrepNotes] = useState("");

  // Avatar & Voice mode state
  const [avatarEngine, setAvatarEngine] = useState<AvatarEngine>(initialAvatarEngine);
  const [personaId, setPersonaId] = useState<AvatarPersonaId>(initialAvatarPersona);
  const [autoPairByPart, setAutoPairByPart] = useState(true);
  const [voiceMode, setVoiceMode] = useState<SpeakingVoiceMode>(
    hasGeminiKey ? "gemini-live" : "turn-based",
  );

  // Sync external preference updates (e.g. from SettingsDialog)
  useEffect(() => {
    setAvatarEngine(initialAvatarEngine);
  }, [initialAvatarEngine]);
  useEffect(() => {
    setPersonaId(initialAvatarPersona);
  }, [initialAvatarPersona]);
  useEffect(() => {
    if (fixedScenarioId) {
      setSelectedId(fixedScenarioId);
      setSession(null);
      setEvaluation(null);
    }
  }, [fixedScenarioId]);

  // Official telc B1 pair exam feel: Teil 1 examiner (Anna/Sara), Teil 2/3 peer partner (Lukas/Mateo)
  useEffect(() => {
    if (!autoPairByPart) return;
    if (part === 1 && (personaId === "lukas" || personaId === "mateo")) {
      setPersonaId("anna");
    } else if ((part === 2 || part === 3) && (personaId === "anna" || personaId === "sara")) {
      setPersonaId("lukas");
    }
  }, [part, autoPairByPart, personaId]);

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

  // Live Gemini Live 1 state
  const [liveState, setLiveState] = useState<LiveConnectionState>("idle");
  const [micMuted, setMicMuted] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [liveInterimUser, setLiveInterimUser] = useState("");
  const [liveInterimModel, setLiveInterimModel] = useState("");

  const avatarRef = useRef<AvatarStageHandle | null>(null);
  const liveClientRef = useRef<GeminiLiveClient | null>(null);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const dialogueRef = useRef<HTMLDivElement | null>(null);
  const dialogueStickRef = useRef(true);
  const streamEndRef = useRef<HTMLDivElement | null>(null);
  const partRef = useRef<1 | 2 | 3>(1);
  const personaRef = useRef<AvatarPersonaId>(personaId);
  const turnsRef = useRef<SpeakingTurn[]>([]);

  useEffect(() => {
    partRef.current = part;
  }, [part]);
  useEffect(() => {
    personaRef.current = personaId;
  }, [personaId]);
  useEffect(() => {
    turnsRef.current = session?.turns ?? [];
  }, [session?.turns]);

  const scenario =
    (fixedScenarioId ? scenarios.find((s) => s.id === fixedScenarioId) : undefined) ??
    scenarios.find((s) => s.id === selectedId) ??
    scenarios[0];

  useEffect(() => {
    if (!selectedId && scenarios[0]) setSelectedId(scenarios[0].id);
  }, [scenarios, selectedId]);

  const stopLiveCall = useCallback(() => {
    if (liveClientRef.current) {
      liveClientRef.current.stop();
      liveClientRef.current = null;
    }
    avatarRef.current?.stopAll();
    setLiveState("idle");
    setMicMuted(false);
    setMicLevel(0);
    setLiveInterimUser("");
    setLiveInterimModel("");
  }, []);

  useEffect(() => {
    return () => {
      stopLiveCall();
      if (recognitionRef.current) {
        try {
          if (recognitionRef.current.abort) recognitionRef.current.abort();
          else recognitionRef.current.stop();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [stopLiveCall]);

  useEffect(() => {
    if (dialogueStickRef.current && dialogueRef.current) {
      dialogueRef.current.scrollTop = dialogueRef.current.scrollHeight;
    }
  }, [session?.turns.length, turnStreamText, liveInterimUser, liveInterimModel]);

  const handleEngineChange = useCallback(
    (next: AvatarEngine) => {
      setAvatarEngine(next);
      onSaveAvatarPrefs?.({ avatarEngine: next });
    },
    [onSaveAvatarPrefs],
  );

  const handlePersonaChange = useCallback(
    (next: AvatarPersonaId) => {
      setAutoPairByPart(false);
      setPersonaId(next);
      onSaveAvatarPrefs?.({ avatarPersona: next });
    },
    [onSaveAvatarPrefs],
  );

  const playPartnerVoice = useCallback(
    async (text: string, voice?: string) => {
      avatarRef.current?.interrupt();
      const persona = AVATAR_PERSONAS[personaRef.current] ?? AVATAR_PERSONAS.anna;
      const effectiveVoice = voice ?? persona.edgeVoice;

      if (IS_STATIC_MODE) {
        setSpeakingAudio(true);
        const started = speakGermanInBrowser(text, {
          onEnd: () => setSpeakingAudio(false),
        });
        if (!started) setSpeakingAudio(false);
        return;
      }
      try {
        const blob = await api.speakText({ text, voice: effectiveVoice as typeof persona.edgeVoice });
        if (avatarRef.current) {
          await avatarRef.current.speakBlob(blob, text);
        }
      } catch {
        setSpeakingAudio(false);
      }
    },
    [],
  );

  const appendLiveTurn = useCallback((source: "user" | "model", text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const p = partRef.current;
    const persona = AVATAR_PERSONAS[personaRef.current] ?? AVATAR_PERSONAS.anna;
    const newTurn: SpeakingTurn = {
      id: `live_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      part: p,
      speaker: source === "user" ? "candidate" : p === 1 ? "examiner" : "partner",
      text: clean,
      voice: source === "model" ? persona.edgeVoice : undefined,
      timestamp: new Date().toISOString(),
    };
    setSession((prev) => {
      if (!prev) return prev;
      const nextTurns = [...prev.turns, newTurn];
      turnsRef.current = nextTurns;
      return { ...prev, currentPart: p, turns: nextTurns };
    });
  }, []);

  const connectLiveVoice = useCallback(
    async (targetSession: SpeakingSession, targetPart: 1 | 2 | 3) => {
      stopLiveCall();
      setErrorMsg(null);
      setLiveState("connecting");
      try {
        const liveCfg = await api.createLiveSpeakingSession({
          sessionId: targetSession.id,
          part: targetPart,
          personaId: personaRef.current,
        });

        const client = new GeminiLiveClient({
          onStateChange: (st, msg) => {
            setLiveState(st);
            if (st === "error" && msg) setErrorMsg(msg);
          },
          onAudio24k: (pcm24k) => {
            avatarRef.current?.feedLiveAudio24k(pcm24k);
          },
          onAudio16k: (pcm16k) => {
            avatarRef.current?.feedLiveAudio16k(pcm16k);
          },
          onInterrupted: () => {
            avatarRef.current?.interrupt();
            setLiveInterimModel("");
          },
          onMicLevel: (lvl) => setMicLevel(lvl),
          onTranscript: ({ source, text, isFinal }) => {
            if (source === "user") {
              if (isFinal) {
                setLiveInterimUser("");
                appendLiveTurn("user", text);
              } else {
                setLiveInterimUser(text);
              }
            } else {
              if (isFinal) {
                setLiveInterimModel("");
                appendLiveTurn("model", text);
              } else {
                setLiveInterimModel(text);
              }
            }
          },
          onError: (msg) => {
            setErrorMsg(msg);
            onToast(msg, "error");
          },
        });

        liveClientRef.current = client;
        await client.start({
          surface: liveCfg.surface,
          interactionId: liveCfg.interactionId,
          authToken: liveCfg.authToken,
          systemInstruction: liveCfg.systemInstruction,
          voice: liveCfg.voice,
          part: targetPart,
        });
        onToast(
          tx(
            `${AVATAR_PERSONAS[personaRef.current].name} ile canlı konuşma başladı! Doğrudan Almanca konuşabilirsin.`,
            `Live oral session connected with ${AVATAR_PERSONAS[personaRef.current].name}! Speak German naturally.`,
          ),
          "success",
        );
      } catch (err) {
        stopLiveCall();
        const msg =
          err instanceof Error
            ? err.message
            : tx(
                "Canlı ses bağlantısı kurulamadı. Sıralı modla devam edebilirsin.",
                "Could not connect live voice. Switching to turn-by-turn mode.",
              );
        setErrorMsg(msg);
        setVoiceMode("turn-based");
        onToast(msg, "error");
      }
    },
    [appendLiveTurn, onToast, stopLiveCall, tx],
  );

  const handleStartSession = async () => {
    if (!scenario) return;
    setStarting(true);
    setErrorMsg(null);
    setEvaluation(null);
    stopLiveCall();
    try {
      const sess = await api.createSpeakingSession({
        scenarioId: scenario.id,
        mode: "full",
        selectedCard,
      });

      if (voiceMode === "gemini-live" && hasGeminiKey) {
        // Start clean session without pre-canned examiner line so Gemini Live opens naturally
        const cleanSess = { ...sess, currentPart: part, turns: [] };
        setSession(cleanSess);
        turnsRef.current = [];
        setPrepMode(false);
        await connectLiveVoice(cleanSess, part);
      } else {
        setSession(sess);
        setPart(sess.currentPart ?? 1);
        setPrepMode(false);
        const first = sess.turns[0];
        if (autoSpeak && first && first.speaker !== "candidate") {
          const persona = AVATAR_PERSONAS[personaRef.current] ?? AVATAR_PERSONAS.anna;
          void playPartnerVoice(first.text, persona.edgeVoice);
        }
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : tx("Konuşma oturumu başlatılamadı.", "Could not start speaking session."),
      );
    } finally {
      setStarting(false);
    }
  };

  const handleSwitchPart = (nextPart: 1 | 2 | 3) => {
    setPart(nextPart);
    if (liveState === "live" && liveClientRef.current) {
      const instruction =
        nextPart === 1
          ? "Wechseln wir jetzt bitte zu Teil 1 (Kontaktaufnahme)."
          : nextPart === 2
            ? `Wechseln wir jetzt bitte zu Teil 2 (Gespräch über das Thema „${scenario?.part2.topicDe ?? ""}“).`
            : `Wechseln wir jetzt bitte zu Teil 3 (Gemeinsam etwas planen: ${scenario?.part3.taskDe ?? ""}).`;
      liveClientRef.current.sendTextTurn(instruction, "immediate");
    }
  };

  const handleSendTurn = async () => {
    if (!session || !inputText.trim() || sending) return;
    const msg = inputText.trim();
    dialogueStickRef.current = true;
    setInputText("");
    setErrorMsg(null);

    // If Live voice call is active, allow typed barge-in right into Gemini Live!
    if (liveState === "live" && liveClientRef.current) {
      appendLiveTurn("user", msg);
      liveClientRef.current.sendTextTurn(msg, "immediate");
      return;
    }

    setSending(true);
    setTurnStreamText("");
    setTurnStreamPhase(tx("Partner düşünüyor…", "Partner thinking…"));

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
        const persona = AVATAR_PERSONAS[personaRef.current] ?? AVATAR_PERSONAS.anna;
        void playPartnerVoice(replyTurn.text, persona.edgeVoice);
      }
    } catch (err) {
      setInputText(msg);
      setErrorMsg(
        err instanceof Error ? err.message : "Local agy speaking partner is offline.",
      );
    } finally {
      setSending(false);
      setTurnStreamText("");
      setTurnStreamPhase("");
    }
  };

  const handleEvaluate = async () => {
    if (!session) return;
    stopLiveCall();
    setEvaluating(true);
    setEvalStreamText("");
    setEvalStreamPhase(tx("Sözlü sınav puanlanıyor (/75)…", "Grading oral exam (/75)…"));
    setErrorMsg(null);
    try {
      // Sync live voice-to-voice turns to backend DB before grading
      if (turnsRef.current.length > 0 && voiceMode === "gemini-live") {
        await api
          .syncSpeakingTranscript(session.id, {
            currentPart: part,
            turns: turnsRef.current.map((t) => ({
              id: t.id,
              part: t.part,
              speaker: t.speaker,
              text: t.text,
              voice: t.voice,
              timestamp: t.timestamp,
            })),
          })
          .catch(() => {});
      }

      const res = await aiStreamApi.evaluateSpeaking(
        { sessionId: session.id },
        {
          onStatus: (p) => setEvalStreamPhase(p),
          onText: (t) => setEvalStreamText(t),
        },
      );
      setSession(res.session);
      setEvaluation(res.evaluation);
      onExamSpeakingEvaluated?.(res.evaluation, res.session);
      onRefreshDashboard();
      onToast(
        tx(
          `Sözlü değerlendirme tamamlandı: ${res.evaluation.totalScore}/75`,
          `Oral evaluation complete: ${res.evaluation.totalScore}/75`,
        ),
        "success",
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : tx("Sözlü oturum değerlendirilemedi.", "Could not evaluate oral session."),
      );
    } finally {
      setEvaluating(false);
      setEvalStreamText("");
      setEvalStreamPhase("");
    }
  };

  const toggleMic = () => {
    if (liveState === "live" && liveClientRef.current) {
      const nextMuted = !micMuted;
      setMicMuted(nextMuted);
      liveClientRef.current.setMuted(nextMuted);
      return;
    }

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
      onToast(
        "Browser microphone dictation isn't supported here — please type your German response.",
        "info",
      );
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

  const card =
    selectedCard === "A" ? scenario.part2.candidateACard : scenario.part2.candidateBCard;
  const activePersona = AVATAR_PERSONAS[personaId] ?? AVATAR_PERSONAS.anna;

  // Latest caption line displayed inside the video stage
  const lastModelTurn = [...(session?.turns ?? [])]
    .reverse()
    .find((t) => t.speaker !== "candidate");
  const liveCaption =
    liveInterimModel ||
    turnStreamText ||
    lastModelTurn?.text ||
    (session
      ? ""
      : tx(
          `Merhaba! Ben ${activePersona.name}. telc Deutsch B1 sözlü sınavına hazır olduğunda başlatabilirsin.`,
          `Hallo! Ich bin ${activePersona.name}. Bereit für deine mündliche telc Deutsch B1 Prüfung?`,
        ));

  const isListeningLive = (liveState === "live" && !micMuted) || listening;

  return (
    <div className="stack">
      {/* Top Bar: Scenario Picker & Voice Mode Toggle */}
      {!embeddedInExam && (
        <div className="card row-between" style={{ gap: "0.75rem" }}>
          <div className="field" style={{ flex: 1, minWidth: 240 }}>
            <label className="field-label" htmlFor="speaking-scenario-select">
              {tx(
                `Sprechen Senaryosu Seç (${scenarios.length} adet)`,
                `Select Sprechen Scenario (${scenarios.length} available)`,
              )}
            </label>
            <select
              id="speaking-scenario-select"
              className="select"
              value={scenario.id}
              onChange={(e) => {
                stopLiveCall();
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

          <div className="row" style={{ gap: "0.45rem" }}>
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
      )}

      {embeddedInExam && (
        <div className="card-recessed row-between" style={{ gap: "0.6rem" }}>
          <div>
            <p className="card-kicker" style={{ marginBottom: 0 }}>
              Mündliche Prüfung · telc Deutsch B1 (75 P.)
            </p>
            <strong lang="de" style={{ fontSize: "var(--text-sm)" }}>
              {scenario.title}
            </strong>
          </div>
          <div className="row" style={{ gap: "0.4rem" }}>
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
      )}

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

      {/* Main Video-Call Split: Hyper-Realistic Examiner (Left) + Live Dialogue & Controls (Right) */}
      <div className="speaking-call-grid" data-embedded={embeddedInExam ? "true" : "false"}>
        <section className="card card-elevated stack-sm" style={{ padding: "var(--space-3)" }}>
          <AvatarStage
            ref={avatarRef}
            engine={avatarEngine}
            onEngineChange={handleEngineChange}
            personaId={personaId}
            onPersonaChange={handlePersonaChange}
            autoPairByPart={autoPairByPart}
            onAutoPairChange={setAutoPairByPart}
            currentPart={part}
            hasSimliKey={hasSimliKey}
            simliFaceId={simliFaceId}
            hasAnamKey={hasAnamKey}
            anamAvatarId={anamAvatarId}
            hasLiveavatarKey={hasLiveavatarKey}
            liveavatarAvatarId={liveavatarAvatarId}
            liveavatarSandbox={liveavatarSandbox}
            isLiveConnected={liveState === "live"}
            isListening={isListeningLive}
            isThinking={sending || evaluating || liveState === "connecting"}
            micLevel={micLevel}
            captionText={liveCaption}
            captionLabel={
              liveState === "live"
                ? `${activePersona.name} · Live (gemini-live-1)`
                : `${activePersona.name} · Teil ${part}`
            }
            onSpeakingChange={setSpeakingAudio}
            onOpenSettings={onOpenSettings}
            compact={embeddedInExam}
          />

          {/* Voice Mode Selector Strip */}
          <div className="row-between" style={{ paddingTop: "0.15rem", gap: "0.4rem", flexWrap: "wrap" }}>
            <div className="row" style={{ gap: "0.35rem" }}>
              <button
                type="button"
                className={`btn btn-sm ${voiceMode === "gemini-live" ? "btn-primary" : "btn-secondary"}`}
                disabled={liveState === "live"}
                onClick={() => setVoiceMode("gemini-live")}
                title={tx("Gerçek zamanlı sesli görüşme (Ücretsiz Gemini Live 1 · 20 oturum/gün)", "Real-time voice-to-voice exam (Free Gemini Live 1 · 20 sessions/day)")}
              >
                <Radio size={14} />
                {tx("Canlı Sesli (Live)", "Live Voice")}
              </button>
              <button
                type="button"
                className={`btn btn-sm ${voiceMode === "turn-based" ? "btn-primary" : "btn-secondary"}`}
                disabled={liveState === "live"}
                onClick={() => setVoiceMode("turn-based")}
                title={tx("Sıralı konuşma (agy + Gemini 3.8 TTS / Edge Neural HD)", "Turn-by-turn mode (agy + Gemini 3.8 TTS / Edge Neural HD)")}
              >
                <MessageSquareText size={14} />
                {tx("Sıralı (TTS)", "Turn-by-Turn")}
              </button>
            </div>

            <span style={{ fontSize: "0.72rem", color: "var(--ink-subtle)" }}>
              {voiceMode === "gemini-live"
                ? hasGeminiKey
                  ? tx("Gemini Live 1 · Ücretsiz", "Gemini Live 1 · Free")
                  : tx("Gemini anahtarı gerekli", "Add Gemini key in Settings")
                : `agy (${modelLabel}) + TTS`}
            </span>
          </div>
        </section>

        {/* Right: Live Dialogue Log & Controls */}
        <section className="card card-elevated speaking-dialogue-panel stack-sm">
          <div className="row-between">
            <div className="row" style={{ gap: "0.45rem" }}>
              <Volume2
                size={16}
                style={{ color: speakingAudio ? "var(--accent-gold)" : "var(--primary)" }}
                aria-hidden="true"
              />
              <h3 style={{ fontSize: "var(--text-base)" }}>
                {liveState === "live"
                  ? tx("Canlı Konuşma Akışı", "Live Oral Transcript")
                  : `${activePersona.name} · ${tx("Konuşma Akışı", "Dialogue Log")}`}
              </h3>
            </div>
            {voiceMode === "turn-based" ? (
              <label className="row" style={{ gap: "0.35rem", fontSize: "var(--text-xs)", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={autoSpeak}
                  onChange={(e) => setAutoSpeak(e.target.checked)}
                />
                {tx("Otomatik seslendir", "Auto-speak")}
              </label>
            ) : liveState === "live" ? (
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={stopLiveCall}
              >
                <PhoneOff size={13} />
                {tx("Aramayı Bitir", "End Call")}
              </button>
            ) : null}
          </div>

          {!session ? (
            <div
              className="card-recessed stack-sm"
              style={{
                alignItems: "center",
                textAlign: "center",
                padding: "var(--space-8) var(--space-4)",
              }}
            >
              <Mic size={32} style={{ color: "var(--primary)" }} aria-hidden="true" />
              <p style={{ color: "var(--ink-muted)", fontSize: "var(--text-sm)", maxWidth: "42ch" }}>
                {voiceMode === "gemini-live" && hasGeminiKey
                  ? tx(
                      `${activePersona.name} ile gerçek zamanlı telc Deutsch B1 sözlü sınav simülasyonu başlat. Doğrudan Almanca konuş, doğal olarak yanıt versin.`,
                      `Start a real-time telc Deutsch B1 oral exam call with ${activePersona.name}. Speak German naturally with instant responses & live grading.`,
                    )
                  : tx(
                      `${activePersona.name} ile 3 bölümlü telc B1 sözlü sınav simülasyonu başlat (HD nöral ses + mikrofon dikte).`,
                      `Start an interactive 3-part telc B1 oral simulation with ${activePersona.name} and HD neural German voice.`,
                    )}
              </p>
              <button
                type="button"
                className="btn btn-primary"
                disabled={starting}
                onClick={handleStartSession}
              >
                {starting ? <Loader2 size={16} className="spin" /> : <Play size={16} />}
                {voiceMode === "gemini-live" && hasGeminiKey
                  ? tx("Canlı Sözlü Sınavı Başlat", "Start Live Oral Call")
                  : tx("Konuşma Oturumunu Başlat", "Start Speaking Session")}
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
                  dialogueStickRef.current =
                    el.scrollHeight - el.scrollTop - el.clientHeight < 80;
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
                          ? tx("Sen", "You")
                          : `${activePersona.name} (${turn.speaker === "examiner" ? "Prüfer/in" : "Partner/in"})`}{" "}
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
                      <p
                        lang="de"
                        style={{
                          fontSize: "var(--text-xs)",
                          color: "var(--ink-subtle)",
                          fontStyle: "italic",
                        }}
                      >
                        Tipp: {turn.hintDe}
                      </p>
                    )}
                  </div>
                ))}

                {liveInterimUser && (
                  <div className="turn-bubble" data-role="candidate" style={{ opacity: 0.78 }}>
                    <span style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", color: "var(--ink-subtle)" }}>
                      {tx("Sen (canlı)…", "You (live)…")}
                    </span>
                    <p lang="de" style={{ margin: 0 }}>{liveInterimUser}</p>
                  </div>
                )}

                {liveInterimModel && (
                  <div className="turn-bubble" data-role={part === 1 ? "examiner" : "partner"}>
                    <span style={{ fontSize: "0.7rem", fontWeight: 700, textTransform: "uppercase", color: "var(--accent-gold-ink)" }}>
                      {activePersona.name} (live)
                    </span>
                    <p lang="de" style={{ margin: 0 }}>{liveInterimModel}</p>
                  </div>
                )}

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
                        {activePersona.name} · T{part} (live)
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
                  className={`btn btn-icon ${
                    liveState === "live"
                      ? micMuted
                        ? "btn-danger"
                        : "btn-gold"
                      : listening
                        ? "btn-danger"
                        : "btn-secondary"
                  }`}
                  onClick={toggleMic}
                  aria-label={
                    liveState === "live"
                      ? micMuted
                        ? "Unmute microphone"
                        : "Mute microphone"
                      : listening
                        ? "Stop recording"
                        : "Dictate German response"
                  }
                  title={
                    liveState === "live"
                      ? micMuted
                        ? "Mikrofon sessize alındı — açmak için tıkla"
                        : "Canlı mikrofon açık — sessize almak için tıkla"
                      : "Web Speech API (de-DE)"
                  }
                >
                  {(liveState === "live" && micMuted) || listening ? (
                    <MicOff size={17} />
                  ) : (
                    <Mic size={17} />
                  )}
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
                  placeholder={
                    liveState === "live"
                      ? tx(
                          "Konuşmaya devam et veya buraya yazarak araya gir…",
                          "Keep speaking or type to barge in…",
                        )
                      : listening
                        ? "Ich höre zu…"
                        : "Antworten Sie auf Deutsch…"
                  }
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
                  {tx(
                    `${session.turns.length} tur kaydedildi`,
                    `${session.turns.length} turns recorded`,
                  )}
                </span>
                <div className="row" style={{ gap: "0.45rem" }}>
                  {voiceMode === "gemini-live" && liveState !== "live" && hasGeminiKey && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => void connectLiveVoice(session, part)}
                    >
                      <Radio size={13} />
                      {tx("Yeniden Bağlan", "Reconnect Live")}
                    </button>
                  )}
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
              </div>

              {evaluating && (
                <div
                  className="card-recessed stack-sm"
                  style={{
                    borderColor: "var(--accent-gold)",
                    background: "color-mix(in srgb, var(--accent-gold-soft) 50%, var(--bg-recessed))",
                  }}
                >
                  <div
                    className="row"
                    style={{
                      gap: "0.4rem",
                      fontSize: "var(--text-xs)",
                      fontWeight: 700,
                      color: "var(--accent-gold-ink)",
                    }}
                  >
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

      {/* 3-Part Scenario Brief & Redemittel underneath call stage */}
      <section className="card stack-sm" style={{ paddingBottom: "var(--space-5)" }}>
        <div className="tab-strip" role="tablist" aria-label="telc B1 oral parts" style={{ marginBottom: "var(--space-2)" }}>
          {([1, 2, 3] as const).map((p) => (
            <button
              key={p}
              type="button"
              role="tab"
              aria-selected={part === p}
              className="tab-btn"
              onClick={() => handleSwitchPart(p)}
            >
              Teil {p}
            </button>
          ))}
        </div>

        <div className="speaking-brief-grid">
          <div className="stack-sm">
            {part === 1 && (
              <>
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
              </>
            )}

            {part === 2 && (
              <>
                <h3 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
                  Teil 2: Gespräch über ein Thema (30 P.)
                </h3>
                <div className="card-recessed stack-sm">
                  <span className="badge badge-gold">
                    Kandidatenkarte {selectedCard} · {card.authorRole}
                  </span>
                  <strong lang="de">{card.titleDe}</strong>
                  <p lang="de" className="reading-text">{card.statementDe}</p>
                  <ul lang="de" style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                    {card.guidingPoints.map((pt, i) => (
                      <li key={i}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {part === 3 && (
              <>
                <h3 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
                  Teil 3: Gemeinsam etwas planen (30 P.)
                </h3>
                <p lang="de" style={{ fontWeight: 600 }}>{scenario.part3.taskDe}</p>
                <p lang="de" className="reading-text">{scenario.part3.situationDe}</p>
                <ul lang="de" style={{ margin: 0, paddingLeft: "1.2rem", fontSize: "var(--text-sm)" }}>
                  {scenario.part3.checklistDe.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </>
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
          </div>

          {part === 2 && (
            <StudyVisualCard
              entry={getVisualForSpeaking(scenario.id, 2)}
              variant="stimulus"
              alwaysShow
              badge="Bildimpuls · Teil 2"
            />
          )}
          {part === 3 && (
            <StudyVisualCard
              entry={getVisualForSpeaking(scenario.id, 3)}
              variant="stimulus"
              alwaysShow
              badge="Planungsaufgabe · Teil 3"
            />
          )}
        </div>
      </section>

      {/* Official /75 Oral Scorecard */}
      {evaluation && (
        <section className="card card-elevated card-illuminated stack" aria-live="polite">
          <div className="row-between">
            <div>
              <p className="card-kicker" style={{ marginBottom: 0 }}>
                Official telc Mündliche Prüfung Scorecard
              </p>
              <h2 className="card-title">
                Oral Score:{" "}
                <span className="mono">
                  {evaluation.totalScore} / {evaluation.maxScore}
                </span>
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

          {evaluation.partMatrix && evaluation.partMatrix.length > 0 && (
            <div className="card-recessed" style={{ overflowX: "auto", padding: "var(--space-3)" }}>
              <strong style={{ fontSize: "var(--text-xs)", display: "block", marginBottom: "0.45rem", color: "var(--ink-subtle)", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                {tx("Offizieller telc B1 Bewertungsbogen (A/B/C/D)", "Official telc B1 Examiner Sheet (A/B/C/D)")}
              </strong>
              <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "var(--text-xs)" }}>
                <thead>
                  <tr style={{ textAlign: "left", borderBottom: "1px solid var(--border-subtle)" }}>
                    <th style={{ padding: "0.3rem 0.4rem" }}>Teil</th>
                    <th style={{ padding: "0.3rem 0.4rem" }}>{tx("Ausdruck", "Expression")}</th>
                    <th style={{ padding: "0.3rem 0.4rem" }}>{tx("Aufgabe", "Task")}</th>
                    <th style={{ padding: "0.3rem 0.4rem" }}>{tx("Formal", "Grammar")}</th>
                    <th style={{ padding: "0.3rem 0.4rem" }}>{tx("Aussprache*", "Pronunciation*")}</th>
                    <th style={{ padding: "0.3rem 0.4rem", textAlign: "right" }}>{tx("Puan", "Score")}</th>
                  </tr>
                </thead>
                <tbody>
                  {evaluation.partMatrix.map((row) => (
                    <tr key={row.part} style={{ borderBottom: "1px solid color-mix(in srgb, var(--ink) 8%, transparent)" }}>
                      <td style={{ padding: "0.35rem 0.4rem", fontWeight: 700 }}>
                        Teil {row.part}{" "}
                        <span style={{ fontWeight: 400, color: "var(--ink-subtle)" }}>
                          ({row.candidateTurns}t · {row.candidateWords}w)
                        </span>
                      </td>
                      {[row.ausdrucksfaehigkeit, row.aufgabenbewaeltigung, row.formaleRichtigkeit, row.ausspracheHinweis].map((g, i) => (
                        <td key={i} style={{ padding: "0.35rem 0.4rem" }}>
                          <span className={`badge ${g === "A" ? "badge-success" : g === "B" ? "badge-gold" : "badge-danger"} mono`}>
                            {g}
                          </span>
                        </td>
                      ))}
                      <td className="mono" style={{ padding: "0.35rem 0.4rem", textAlign: "right", fontWeight: 700 }}>
                        {row.score} / {row.maxScore}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p style={{ fontSize: "0.68rem", color: "var(--ink-subtle)", marginTop: "0.35rem", marginBottom: 0 }}>
                {tx(
                  "*Aussprache-Hinweis: Transkriptten (akustik ses yerine metin akıcılığı ve anlaşılırlık ipuçlarından) muhafazakâr tahmin edilir.",
                  "*Pronunciation note: Estimated conservatively from transcript fluency & intelligibility cues (no raw acoustic scoring).",
                )}
              </p>
            </div>
          )}

          <div className="grid-2" style={{ gap: "var(--space-3)" }}>
            {[
              { label: "Ausdrucksfähigkeit", max: 20, data: evaluation.criteria.ausdrucksfaehigkeit },
              { label: "Aufgabenbewältigung", max: 20, data: evaluation.criteria.aufgabenbewaeltigung },
              { label: "Formale Richtigkeit", max: 20, data: evaluation.criteria.formaleRichtigkeit },
              { label: "Aussprache-Hinweis", max: 15, data: evaluation.criteria.ausspracheHinweis },
            ].map((c) => (
              <div
                key={c.label}
                className="card-recessed stack-sm"
                style={{ padding: "var(--space-3)", gap: "0.25rem" }}
              >
                <div className="row-between">
                  <strong style={{ fontSize: "var(--text-sm)" }}>{c.label}</strong>
                  <span className="badge badge-gold mono">
                    {c.data.score} / {c.max}
                  </span>
                </div>
                <p lang="de" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                  {c.data.feedbackDe}
                </p>
              </div>
            ))}
          </div>

          {evaluation.corrections.length > 0 && (
            <div className="stack-sm">
              <strong style={{ fontSize: "var(--text-sm)" }}>
                {tx("Konuşmandan Düzeltmeler", "Corrections from Your Turns")}
              </strong>
              {evaluation.corrections.map((corr, idx) => (
                <div key={idx} className="card-recessed stack-sm" style={{ padding: "var(--space-3)", gap: "0.2rem" }}>
                  <div lang="de" style={{ fontSize: "var(--text-xs)" }}>
                    <span style={{ color: "var(--danger, #dc2626)", textDecoration: "line-through" }}>
                      {corr.original}
                    </span>
                    {" → "}
                    <strong style={{ color: "var(--success, #16a34a)" }}>{corr.improved}</strong>
                  </div>
                  <p lang="en" style={{ fontSize: "0.74rem", color: "var(--ink-muted)", margin: 0 }}>
                    {corr.explanationEn}
                  </p>
                </div>
              ))}
            </div>
          )}

          {evaluation.suggestedPhrasesDe.length > 0 && (
            <div className="stack-sm">
              <strong style={{ fontSize: "var(--text-sm)" }}>
                {tx("Önerilen telc B1 Redemittel", "Recommended telc B1 Redemittel")}
              </strong>
              <div className="row" style={{ flexWrap: "wrap", gap: "0.35rem" }}>
                {evaluation.suggestedPhrasesDe.map((phrase, idx) => (
                  <span key={idx} lang="de" className="badge badge-neutral" style={{ fontSize: "0.74rem" }}>
                    {phrase}
                  </span>
                ))}
              </div>
            </div>
          )}

          <p lang="en" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
            {evaluation.summaryEn}
          </p>
        </section>
      )}
    </div>
  );
};
