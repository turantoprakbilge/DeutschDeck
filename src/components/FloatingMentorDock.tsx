import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from "lucide-react";
import type { MentorReply } from "../../shared/types.ts";
import { IS_STATIC_MODE, api, formatModelShortLabel } from "../lib/api.ts";
import { assetUrl } from "../lib/assets.ts";
import { useThemeStyle } from "../lib/themeStyle.tsx";

interface FloatingMentorDockProps {
  activeModel?: string;
  aiOnline?: boolean | null;
  contextHint?: string;
  onOpenSettings?: () => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "mentor";
  text?: string;
  reply?: MentorReply;
}

const QUICK_PROMPTS: readonly string[] = [
  "obwohl vs. trotzdem?",
  "Wechselpräpositionen Trick?",
  "3 Redemittel für formelle Briefe",
  "Wie bestehe ich Hören T1?",
];

export const FloatingMentorDock: React.FC<FloatingMentorDockProps> = ({
  activeModel,
  aiOnline,
  contextHint,
  onOpenSettings,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const { isStandard } = useThemeStyle();
  const modelLabel = formatModelShortLabel(activeModel);
  const mentorName = isStandard ? "AI Tutor" : "Meister Gandor";

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  const sendQuestion = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    setInput("");
    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const reply = await api.askMentor({
        question: q,
        conversationId,
        context: contextHint,
      });
      if (reply.conversationId) {
        setConversationId(reply.conversationId);
      }
      setMessages((prev) => [
        ...prev,
        { id: `m-${Date.now()}`, role: "mentor", reply },
      ]);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : IS_STATIC_MODE
            ? `${mentorName} could not reach Cloud AI right now. Check Settings.`
            : `${mentorName} could not reach local agy right now. Check Settings.`,
      );
    } finally {
      setLoading(false);
    }
  };

  const resetChat = () => {
    setMessages([]);
    setConversationId(undefined);
    setErrorMsg(null);
  };

  return (
    <div className="floating-mentor-dock">
      {open && (
        <section
          className="mentor-drawer"
          aria-label={`${mentorName} AI Chat`}
        >
          <div className="mentor-drawer-header">
            <div className="row" style={{ gap: "0.65rem", flexWrap: "nowrap" }}>
              {isStandard ? (
                <div className="mentor-standard-badge" style={{ width: 38, height: 38 }} aria-hidden="true">
                  <Sparkles size={17} />
                </div>
              ) : (
                <div className="mentor-fab-avatar anim-float" style={{ width: 42, height: 42 }}>
                  <img
                    src={assetUrl("art/wizard-mentor.webp")}
                    alt="Meister Gandor"
                    width={42}
                    height={42}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              )}
              <div style={{ lineHeight: 1.2 }}>
                <div style={{ fontWeight: 800, fontSize: "var(--text-sm)" }}>
                  {mentorName}
                </div>
                <div className="row" style={{ gap: "0.35rem", marginTop: 2 }}>
                  <span
                    className="ai-dot"
                    data-online={aiOnline === true ? "true" : aiOnline === false ? "false" : undefined}
                  />
                  <span style={{ fontSize: "0.7rem", color: "var(--ink-subtle)", fontWeight: 600 }}>
                    {IS_STATIC_MODE
                      ? aiOnline === false
                        ? "Cloud AI · Setup AI"
                        : `Cloud AI · ${modelLabel}`
                      : `Local agy · ${modelLabel}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="row" style={{ gap: "0.25rem", flexWrap: "nowrap" }}>
              {messages.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ minHeight: 32, width: 32 }}
                  onClick={resetChat}
                  title="New conversation"
                  aria-label={`Start new conversation with ${mentorName}`}
                >
                  <RotateCcw size={15} />
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ minHeight: 32, width: 32 }}
                onClick={() => setOpen(false)}
                aria-label={`Close ${mentorName} drawer`}
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="mentor-drawer-body" role="log" aria-live="polite">
            {messages.length === 0 && (
              <div className="stack-sm">
                <div className="mentor-msg-bot">
                  <p lang="de" style={{ fontWeight: 600 }}>
                    {isStandard
                      ? "Hast du eine Frage zu Grammatik, Wortschatz oder der telc B1-Prüfung?"
                      : "Hallo, Freund! Hast du eine Frage zu Grammatik, Wortschatz oder der telc B1-Prüfung?"}
                  </p>
                  <p lang="en" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                    {IS_STATIC_MODE ? (
                      <>
                        Ask me anything in English or German — powered by <strong>Cloud AI ({aiOnline === false ? "Setup AI" : modelLabel})</strong>.
                      </>
                    ) : (
                      <>
                        Ask me anything in English or German — powered locally by <strong>agy ({modelLabel})</strong>.
                      </>
                    )}
                  </p>
                </div>

                <div className="stack-sm" style={{ gap: "0.35rem" }}>
                  <span style={{ fontSize: "0.7rem", fontWeight: 800, color: "var(--ink-subtle)", textTransform: "uppercase" }}>
                    Quick Questions
                  </span>
                  <div className="row" style={{ gap: "0.35rem" }}>
                    {QUICK_PROMPTS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: "0.74rem", minHeight: 30, padding: "0.25rem 0.6rem" }}
                        onClick={() => sendQuestion(chip)}
                        disabled={loading}
                      >
                        <Sparkles size={12} aria-hidden="true" />
                        {chip}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {messages.map((m) =>
              m.role === "user" ? (
                <div key={m.id} className="mentor-msg-user">
                  {m.text}
                </div>
              ) : m.reply ? (
                <div key={m.id} className="mentor-msg-bot">
                  <p lang="de" style={{ lineHeight: 1.5 }}>
                    {m.reply.answerDe}
                  </p>
                  <p lang="en" style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)", lineHeight: 1.45 }}>
                    {m.reply.answerEn}
                  </p>

                  {m.reply.quickExamples.length > 0 && (
                    <div
                      className="card-recessed stack-sm"
                      style={{ padding: "0.55rem 0.7rem", gap: "0.28rem", borderRadius: "var(--radius-sm)" }}
                    >
                      <span style={{ fontSize: "0.68rem", fontWeight: 800, textTransform: "uppercase", color: "var(--accent-gold-ink)" }}>
                        Beispiele
                      </span>
                      {m.reply.quickExamples.map((ex, i) => (
                        <div key={i} style={{ fontSize: "0.78rem", lineHeight: 1.38 }}>
                          <strong lang="de">{ex.de}</strong>
                          <span lang="en" style={{ color: "var(--ink-subtle)", display: "block" }}>
                            {ex.en}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {m.reply.tipDe && (
                    <p
                      lang="de"
                      style={{
                        fontSize: "0.78rem",
                        fontStyle: "italic",
                        color: "var(--primary)",
                        fontWeight: 600,
                      }}
                    >
                      ★ Tipp: {m.reply.tipDe}
                    </p>
                  )}

                  <div className="row" style={{ gap: "0.35rem", marginTop: "0.1rem" }}>
                    <span className="badge badge-gold mono" style={{ fontSize: "0.65rem", padding: "0.12rem 0.45rem" }}>
                      {formatModelShortLabel(m.reply.model)}
                    </span>
                    <span className="mono" style={{ fontSize: "0.65rem", color: "var(--ink-subtle)" }}>
                      {(m.reply.durationMs / 1000).toFixed(1)}s
                    </span>
                  </div>
                </div>
              ) : null,
            )}

            {loading && (
              <div className="mentor-msg-bot row" style={{ gap: "0.5rem", color: "var(--ink-muted)" }}>
                <Loader2 size={16} className="spin" aria-hidden="true" />
                <span style={{ fontSize: "var(--text-xs)", fontWeight: 600 }}>
                  {isStandard ? `Thinking (${modelLabel})…` : `Meister Gandor denkt nach (${modelLabel})…`}
                </span>
              </div>
            )}

            {errorMsg && (
              <div
                role="alert"
                style={{
                  fontSize: "var(--text-xs)",
                  color: "var(--danger)",
                  background: "var(--danger-soft)",
                  border: "1.5px solid var(--danger)",
                  padding: "0.6rem 0.75rem",
                  borderRadius: "var(--radius-md)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.35rem",
                }}
              >
                <div className="row" style={{ gap: "0.4rem", flexWrap: "nowrap" }}>
                  <AlertCircle size={15} style={{ flexShrink: 0 }} aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
                {onOpenSettings && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{ alignSelf: "flex-start" }}
                    onClick={() => {
                      setOpen(false);
                      onOpenSettings();
                    }}
                  >
                    {IS_STATIC_MODE ? "Open Cloud AI Settings" : "Open Local agy Settings"}
                  </button>
                )}
              </div>
            )}

            <div ref={scrollEndRef} />
          </div>

          <form
            className="mentor-drawer-footer"
            onSubmit={(e) => {
              e.preventDefault();
              sendQuestion(input);
            }}
          >
            <div className="row" style={{ gap: "0.45rem", flexWrap: "nowrap" }}>
              <input
                ref={inputRef}
                type="text"
                className="input"
                style={{ flex: 1, padding: "0.5rem 0.75rem" }}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isStandard ? "Ask a German B1 question…" : "Frag Meister Gandor…"}
                aria-label={`Ask ${mentorName} a German B1 question`}
              />
              <button
                type="submit"
                className="btn btn-primary btn-icon"
                disabled={loading || !input.trim()}
                aria-label="Send question"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </section>
      )}

      <button
        type="button"
        className="mentor-fab"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={
          open
            ? `Close ${mentorName}`
            : IS_STATIC_MODE
              ? `Ask ${mentorName} (Cloud AI · ${aiOnline === false ? "Setup AI" : modelLabel})`
              : `Ask ${mentorName} (${modelLabel})`
        }
      >
        {isStandard ? (
          <span className="mentor-standard-badge" aria-hidden="true">
            <Sparkles size={15} />
          </span>
        ) : (
          <span className="mentor-fab-avatar">
            <img
              src={assetUrl("art/wizard-mentor.webp")}
              alt=""
              aria-hidden="true"
              width={46}
              height={46}
              loading="lazy"
              decoding="async"
            />
          </span>
        )}
        <span className="mentor-fab-text" style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.15 }}>
          <span style={isStandard ? { fontFamily: "var(--font-mono)", fontSize: "0.72rem", letterSpacing: "0.05em" } : undefined}>
            {isStandard ? `ASK AI · ${IS_STATIC_MODE && aiOnline === false ? "SETUP" : modelLabel}` : `Meister · ${IS_STATIC_MODE && aiOnline === false ? "Setup AI" : modelLabel}`}
          </span>
          <span
            style={{
              fontSize: "0.66rem",
              color: isStandard ? "inherit" : "var(--accent-gold-ink)",
              opacity: isStandard ? 0.78 : 1,
              fontWeight: 700,
            }}
          >
            {isStandard ? "Grammar & exam Q&A" : "Frag mich alles!"}
          </span>
        </span>
      </button>
    </div>
  );
};
