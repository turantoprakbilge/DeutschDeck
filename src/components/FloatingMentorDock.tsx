import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  Check,
  Copy,
  Download,
  FileText,
  Globe,
  Loader2,
  Paperclip,
  RotateCcw,
  Send,
  Sparkles,
  Square,
  X,
} from "lucide-react";
import type { ChatAttachment, MentorReply } from "../../shared/types.ts";
import { IS_STATIC_MODE, api, formatModelShortLabel } from "../lib/api.ts";
import { assetUrl } from "../lib/assets.ts";
import { createStreamScheduler, type StreamScheduler } from "../lib/streamScheduler.ts";
import { cancelDialogClose, closeDialogAnimated, isPointerOutsideDialog } from "../lib/dialogMotion.ts";
import { useThemeStyle } from "../lib/themeStyle.tsx";
import { StreamingMarkdown } from "./StreamingMarkdown.tsx";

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
  attachments?: ChatAttachment[];
  reply?: MentorReply;
  streaming?: boolean;
  stopped?: boolean;
  phase?: string;
  model?: string;
  webEnabled?: boolean;
}

interface FailedRequest {
  question: string;
  attachments: ChatAttachment[];
}

const DEFAULT_LOCAL_MODEL = "gemini-helium-low";

const LOCAL_MODELS: Array<{ id: string; label: string }> = [
  { id: "gemini-helium-low", label: "Gemini Helium (Low)" },
  { id: "gemini-helium-medium", label: "Gemini Helium (Medium)" },
  { id: "gemini-helium-xhigh", label: "Gemini Helium (XHigh)" },
  { id: "gemini-api:gemini-4-helium-medium", label: "Gemini Helium (Medium) · API Backup" },
];

const VALID_LOCAL_MODEL_IDS = new Set(LOCAL_MODELS.map((m) => m.id));

function sanitizeLocalModel(value?: string | null): string {
  return value && VALID_LOCAL_MODEL_IDS.has(value) ? value : DEFAULT_LOCAL_MODEL;
}

const QUICK_PROMPTS: readonly string[] = [
  "obwohl vs. trotzdem?",
  "Wechselpräpositionen-Trick + Tabelle",
  "3 Redemittel für formelle Briefe",
  "Aktuelle telc-B1-Prüfungsregeln recherchieren",
];

function sanitizeFileName(name: string): string {
  return String(name || "image.png").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 64) || "image.png";
}

export const FloatingMentorDock: React.FC<FloatingMentorDockProps> = ({
  activeModel,
  aiOnline,
  contextHint,
  onOpenSettings,
}) => {
  const [open, setOpen] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [drawerClosing, setDrawerClosing] = useState(false);
  const drawerCloseTimerRef = useRef<number | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [webEnabled, setWebEnabled] = useState(true);
  const [selectedModel, setSelectedModel] = useState(() =>
    sanitizeLocalModel(localStorage.getItem("deutschdeck_mentor_model")),
  );
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [lastLightbox, setLastLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailed, setLastFailed] = useState<FailedRequest | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showJumpToLatest, setShowJumpToLatest] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);

  const bodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lightRef = useRef<HTMLDialogElement | null>(null);
  const lightOutsideRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const streamTextRef = useRef("");
  const activeMsgIdRef = useRef<string | null>(null);
  const schedulerRef = useRef<StreamScheduler | null>(null);
  const cancelledRef = useRef(false);

  const { isStandard } = useThemeStyle();
  const effectiveModel = IS_STATIC_MODE
    ? activeModel || selectedModel
    : selectedModel || activeModel;
  const modelLabel = formatModelShortLabel(effectiveModel);
  const mentorName = isStandard ? "AI Tutor" : "Meister Gandor";

  const scrollStickRef = useRef(true);
  const isNearBottom = useCallback(() => {
    const el = bodyRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 80;
  }, []);

  const scrollToBottom = useCallback((smooth = false) => {
    const el = bodyRef.current;
    if (!el) return;
    scrollStickRef.current = true;
    setShowJumpToLatest(false);
    if (smooth && typeof el.scrollTo === "function") {
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    } else {
      el.scrollTop = el.scrollHeight;
    }
  }, []);

  const warmEngine = useCallback(
    (forceFresh = false) => {
      if (IS_STATIC_MODE || loading) return;
      void fetch("/api/ai/warm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: selectedModel || undefined,
          webEnabled,
          conversationId: forceFresh ? "" : conversationId || "",
        }),
      }).catch(() => {});
    },
    [loading, selectedModel, webEnabled, conversationId],
  );

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !lightbox) setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, lightbox]);

  useEffect(() => {
    if (open && !IS_STATIC_MODE) warmEngine(false);
  }, [open, selectedModel, webEnabled, warmEngine]);

  useEffect(() => {
    if (!loading) return;
    const t0 = performance.now();
    setElapsedMs(0);
    const iv = window.setInterval(() => setElapsedMs(performance.now() - t0), 100);
    return () => window.clearInterval(iv);
  }, [loading]);

  useEffect(() => () => {
    schedulerRef.current?.cancel();
  }, []);

  const updateActiveMentorMessage = useCallback((updater: (msg: ChatMessage) => ChatMessage) => {
    const targetId = activeMsgIdRef.current;
    if (!targetId) return;
    setMessages((prev) => prev.map((m) => (m.id === targetId ? updater(m) : m)));
  }, []);

  const getScheduler = useCallback(() => {
    if (!schedulerRef.current) {
      schedulerRef.current = createStreamScheduler(() => {
        const nextText = streamTextRef.current;
        const stick = scrollStickRef.current && isNearBottom();
        updateActiveMentorMessage((m) => (m.text === nextText ? m : { ...m, text: nextText }));
        if (stick && bodyRef.current) {
          bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        }
      }, 35);
    }
    return schedulerRef.current;
  }, [isNearBottom, updateActiveMentorMessage]);

  useEffect(() => {
    if (bodyRef.current && scrollStickRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
      setShowJumpToLatest(false);
    }
  }, [messages.length, loading]);

  useEffect(() => {
    if (drawerCloseTimerRef.current !== null) {
      window.clearTimeout(drawerCloseTimerRef.current);
      drawerCloseTimerRef.current = null;
    }
    if (open) {
      setDrawerMounted(true);
      setDrawerClosing(false);
      return;
    }
    if (!drawerMounted) return;
    setDrawerClosing(true);
    const delay =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 120 : 170;
    drawerCloseTimerRef.current = window.setTimeout(() => {
      drawerCloseTimerRef.current = null;
      setDrawerMounted(false);
      setDrawerClosing(false);
    }, delay);
  }, [open, drawerMounted]);

  useEffect(() => {
    return () => {
      if (drawerCloseTimerRef.current !== null) {
        window.clearTimeout(drawerCloseTimerRef.current);
        drawerCloseTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (lightbox) setLastLightbox(lightbox);
    const dlg = lightRef.current;
    if (!dlg) return;
    if (lightbox) {
      cancelDialogClose(dlg);
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      closeDialogAnimated(dlg);
    }
  }, [lightbox]);

  const uploadFiles = useCallback(async (fileList: FileList | File[]) => {
    const files = Array.from(fileList || []);
    if (!files.length) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const added: ChatAttachment[] = [];
      for (const file of files) {
        if (file.size > 15 * 1024 * 1024) {
          throw new Error(`${file.name} exceeds 15 MB limit.`);
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ""));
          r.onerror = () => reject(new Error(`Could not read ${file.name}`));
          r.readAsDataURL(file);
        });
        const meta = await api.uploadAiAttachment({
          name: file.name || "pasted-image.png",
          mimeType: file.type || "",
          dataUrl,
        });
        added.push(meta);
      }
      setAttachments((prev) => [...prev, ...added].slice(0, 6));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }, []);

  const handlePaste = useCallback(
    (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
      if (IS_STATIC_MODE) return;
      const items = Array.from(e.clipboardData?.items || []);
      const files = items
        .filter((it) => it.kind === "file")
        .map((it) => it.getAsFile())
        .filter((f): f is File => Boolean(f));
      if (files.length) {
        e.preventDefault();
        void uploadFiles(files);
      }
    },
    [uploadFiles],
  );

  const stopQuestion = () => {
    cancelledRef.current = true;
    try { abortRef.current?.abort(); } catch { /* ignore */ }
    void api.cancelAiChat().catch(() => {});
  };

  const sendQuestion = async (questionText: string, overrideAttachments?: ChatAttachment[]) => {
    const q = questionText.trim();
    const currentAtts = overrideAttachments ?? attachments;
    if ((!q && currentAtts.length === 0) || loading || uploading) return;

    if (!overrideAttachments) {
      setInput("");
      setAttachments([]);
    }
    setErrorMsg(null);
    setLastFailed(null);
    cancelledRef.current = false;
    streamTextRef.current = "";
    const scheduler = getScheduler();
    scheduler.reset();

    const nowTs = Date.now();
    const userMsg: ChatMessage = {
      id: `u-${nowTs}`,
      role: "user",
      text: q || "Analysiere die angehängte Datei / das Bild.",
      attachments: currentAtts,
    };
    const mentorMsgId = `m-${nowTs}`;
    activeMsgIdRef.current = mentorMsgId;
    const initialPhase = webEnabled && !IS_STATIC_MODE ? "Warming & thinking…" : "Thinking…";
    const mentorPlaceholder: ChatMessage = {
      id: mentorMsgId,
      role: "mentor",
      text: "",
      streaming: true,
      phase: initialPhase,
      model: effectiveModel || "local",
      webEnabled,
    };

    scrollStickRef.current = true;
    setShowJumpToLatest(false);
    setMessages((prev) => [...prev, userMsg, mentorPlaceholder]);
    setLoading(true);
    const startedAt = performance.now();

    const bodyPayload = {
      question: q || "Analysiere die angehängte Datei / das Bild auf B1-Niveau.",
      conversationId,
      context: contextHint,
      model: selectedModel || undefined,
      webEnabled,
      attachments: currentAtts,
    };

    try {
      let reply: MentorReply | null = null;
      if (IS_STATIC_MODE) {
        reply = await api.askMentor(bodyPayload);
      } else {
        abortRef.current = new AbortController();
        const res = await fetch("/api/ai/ask-mentor-stream", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyPayload),
          signal: abortRef.current.signal,
        });
        if (!res.ok || !res.body?.getReader) {
          reply = await api.askMentor(bodyPayload);
        } else {
          const reader = res.body.getReader();
          const dec = new TextDecoder("utf-8");
          let buf = "";
          let streamErr: Error | null = null;

          const processSseChunk = (chunk: string) => {
            let evt = "message";
            const dataLines: string[] = [];
            for (const line of chunk.split(/\r?\n/)) {
              if (line.startsWith("event:")) evt = line.slice(6).trim();
              else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
            }
            if (!dataLines.length) return;
            let obj: Record<string, unknown>;
            try {
              obj = JSON.parse(dataLines.join("\n")) as Record<string, unknown>;
            } catch {
              return;
            }
            if (evt === "status") {
              if (typeof obj.conversationId === "string" && obj.conversationId) {
                setConversationId(obj.conversationId);
              }
              if (typeof obj.phase === "string" && obj.phase) {
                const phase = obj.phase;
                updateActiveMentorMessage((m) => (m.phase === phase ? m : { ...m, phase }));
              }
            } else if (evt === "delta" && typeof obj.text === "string" && obj.text) {
              streamTextRef.current += obj.text;
              scheduler.schedule();
            } else if (evt === "done") {
              scheduler.flush();
              reply = obj as unknown as MentorReply;
            } else if (evt === "error") {
              scheduler.flush();
              streamErr = new Error(typeof obj.message === "string" ? obj.message : "Mentor request failed.");
            }
          };

          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            let sep: number;
            while ((sep = buf.indexOf("\n\n")) >= 0) {
              const chunk = buf.slice(0, sep);
              buf = buf.slice(sep + 2);
              processSseChunk(chunk);
            }
          }
          buf += dec.decode();
          if (buf.trim()) processSseChunk(buf);
          scheduler.flush();
          if (streamErr) throw streamErr;
        }
      }
      if (!reply) throw new Error("Empty mentor response.");
      if (reply.conversationId) {
        setConversationId(reply.conversationId);
      }
      const finalReply = reply;
      // Update the same message ID in place so completed blocks stay mounted with zero flash
      setMessages((prev) =>
        prev.map((m) =>
          m.id === mentorMsgId
            ? {
                ...m,
                text: finalReply.markdown || finalReply.answerDe || streamTextRef.current,
                reply: finalReply,
                streaming: false,
                stopped: false,
                phase: "",
                model: finalReply.model,
                webEnabled: finalReply.webEnabled,
              }
            : m,
        ),
      );
      if (scrollStickRef.current && bodyRef.current) {
        requestAnimationFrame(() => {
          if (bodyRef.current && scrollStickRef.current) {
            bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
          }
        });
      }
    } catch (err) {
      scheduler.flush();
      if (cancelledRef.current || (err instanceof Error && err.name === "AbortError")) {
        const partial = streamTextRef.current.trim();
        if (partial) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === mentorMsgId
                ? {
                    ...m,
                    text: streamTextRef.current,
                    streaming: false,
                    stopped: true,
                    phase: "",
                    reply: {
                      answerDe: partial,
                      answerEn: "",
                      quickExamples: [],
                      tipDe: "",
                      markdown: partial,
                      conversationId: conversationId || "",
                      model: effectiveModel || "local",
                      durationMs: Math.round(performance.now() - startedAt),
                      webEnabled,
                    },
                  }
                : m,
            ),
          );
        } else {
          setMessages((prev) => prev.filter((m) => m.id !== mentorMsgId));
        }
      } else {
        setMessages((prev) => prev.filter((m) => m.id !== mentorMsgId));
        setLastFailed({ question: q, attachments: currentAtts });
        setErrorMsg(
          err instanceof Error
            ? err.message
            : IS_STATIC_MODE
              ? `${mentorName} could not reach Cloud AI right now. Check Settings.`
              : `${mentorName} could not reach local agy right now. Check Settings.`,
        );
      }
    } finally {
      scheduler.cancel();
      abortRef.current = null;
      activeMsgIdRef.current = null;
      streamTextRef.current = "";
      setLoading(false);
    }
  };

  const retryLastFailed = () => {
    if (!lastFailed || loading) return;
    const { question, attachments: failedAtts } = lastFailed;
    void sendQuestion(question, failedAtts);
  };

  const resetChat = () => {
    if (loading) stopQuestion();
    setMessages([]);
    setConversationId(undefined);
    setAttachments([]);
    setErrorMsg(null);
    setLastFailed(null);
    setShowJumpToLatest(false);
    warmEngine(true);
  };

  return (
    <div className="floating-mentor-dock">
      {drawerMounted && (
        <section
          className="mentor-drawer"
          data-state={drawerClosing ? "closing" : "open"}
          aria-hidden={drawerClosing ? "true" : undefined}
          inert={drawerClosing || undefined}
          style={{ width: "min(460px, 94vw)", position: "relative" }}
          aria-label={`${mentorName} AI Chat`}
          onDragOver={(e) => {
            if (!IS_STATIC_MODE) {
              e.preventDefault();
              setDragOver(true);
            }
          }}
          onDragLeave={(e) => {
            if (e.currentTarget === e.target) setDragOver(false);
          }}
          onDrop={(e) => {
            if (IS_STATIC_MODE) return;
            e.preventDefault();
            setDragOver(false);
            if (e.dataTransfer?.files?.length) void uploadFiles(e.dataTransfer.files);
          }}
        >
          {dragOver && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                zIndex: 20,
                background: "rgba(15,14,12,0.82)",
                border: "2px dashed var(--accent-gold)",
                color: "#f4f1ea",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 700,
                fontSize: "0.85rem",
              }}
            >
              Drop worksheet, screenshot, or PDF
            </div>
          )}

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
                <div style={{ fontWeight: 800, fontSize: "var(--text-sm)" }}>{mentorName}</div>
                <div className="row" style={{ gap: "0.3rem", marginTop: 2 }}>
                  <span
                    className="ai-dot"
                    data-online={aiOnline === true ? "true" : aiOnline === false ? "false" : undefined}
                  />
                  <span style={{ fontSize: "0.6875rem", color: "var(--ink-subtle)", fontWeight: 700 }}>
                    {IS_STATIC_MODE
                      ? aiOnline === false
                        ? "Cloud AI · Setup"
                        : `Cloud AI · ${modelLabel}`
                      : `${webEnabled ? "WEB + TOOLS" : "LOCAL"} · ${modelLabel}${conversationId ? " · MEM" : ""}`}
                  </span>
                </div>
              </div>
            </div>

            <div className="row" style={{ gap: "0.25rem", flexWrap: "nowrap" }}>
              {!IS_STATIC_MODE && (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{
                    minHeight: 28,
                    padding: "0.18rem 0.48rem",
                    fontSize: "0.6875rem",
                    borderColor: webEnabled ? "var(--success)" : undefined,
                    color: webEnabled ? "var(--success)" : undefined,
                  }}
                  onClick={() => setWebEnabled((v) => !v)}
                  title="Toggle live web search, MCP tools & image generation"
                >
                  <Globe size={11} />
                  {webEnabled ? "Web ON" : "Web OFF"}
                </button>
              )}
              {messages.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ minHeight: 30, width: 30 }}
                  onClick={resetChat}
                  title="New conversation"
                  aria-label={`Start new conversation with ${mentorName}`}
                >
                  <RotateCcw size={14} />
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ minHeight: 30, width: 30 }}
                onClick={() => setOpen(false)}
                aria-label={`Close ${mentorName} drawer`}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          {!IS_STATIC_MODE && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.45rem",
                padding: "0.38rem 0.85rem",
                borderBottom: "1px solid var(--border)",
                background: "var(--surface-recessed, rgba(0,0,0,0.04))",
              }}
            >
              <span
                className="mono"
                style={{ fontSize: "0.6875rem", fontWeight: 700, color: "var(--ink-subtle)" }}
              >
                MODEL
              </span>
              <select
                className="input mono"
                aria-label="Select AI model"
                style={{ flex: 1, fontSize: "0.7rem", padding: "0.2rem 0.4rem", minHeight: 26 }}
                value={sanitizeLocalModel(selectedModel)}
                onChange={(e) => {
                  setSelectedModel(e.target.value);
                  localStorage.setItem("deutschdeck_mentor_model", e.target.value);
                }}
              >
                {LOCAL_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div
            ref={bodyRef}
            className="mentor-drawer-body"
            role="log"
            aria-live="polite"
            onScroll={() => {
              const near = isNearBottom();
              scrollStickRef.current = near;
              setShowJumpToLatest(!near && messages.length > 0);
            }}
          >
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
                        Ask me anything in English or German — powered by{" "}
                        <strong>Cloud AI ({aiOnline === false ? "Setup AI" : modelLabel})</strong>.
                      </>
                    ) : (
                      <>
                        Full Antigravity tools enabled: <strong>live web search</strong>,{" "}
                        <strong>image generation</strong>, and <strong>file/photo upload</strong>{" "}
                        (worksheets, handwritten Briefe, screenshots).
                      </>
                    )}
                  </p>
                </div>

                <div className="stack-sm" style={{ gap: "0.35rem" }}>
                  <span
                    style={{
                      fontSize: "0.7rem",
                      fontWeight: 800,
                      color: "var(--ink-subtle)",
                      textTransform: "uppercase",
                    }}
                  >
                    Quick Questions
                  </span>
                  <div className="row" style={{ gap: "0.35rem" }}>
                    {QUICK_PROMPTS.map((chip) => (
                      <button
                        key={chip}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        style={{ fontSize: "0.72rem", minHeight: 29, padding: "0.22rem 0.55rem" }}
                        onClick={() => sendQuestion(chip)}
                        disabled={loading}
                      >
                        <Sparkles size={11} aria-hidden="true" />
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
                  {m.attachments && m.attachments.length > 0 && (
                    <div className="row" style={{ gap: 5, marginBottom: 5 }}>
                      {m.attachments.map((att) =>
                        att.isImage ? (
                          <img
                            key={att.id}
                            src={att.url}
                            alt={att.name}
                            onClick={() => setLightbox({ src: att.url, alt: att.name })}
                            style={{
                              width: 54,
                              height: 54,
                              objectFit: "cover",
                              borderRadius: 4,
                              border: "1px solid rgba(255,255,255,0.45)",
                              cursor: "zoom-in",
                            }}
                          />
                        ) : (
                          <span
                            key={att.id}
                            className="mono"
                            style={{
                              fontSize: "0.6875rem",
                              border: "1px solid currentColor",
                              padding: "1px 5px",
                              borderRadius: 3,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 3,
                            }}
                          >
                            <FileText size={10} /> {att.name}
                          </span>
                        ),
                      )}
                    </div>
                  )}
                  {m.text}
                </div>
              ) : (
                <div
                  key={m.id}
                  className="mentor-msg-bot"
                  data-streaming={m.streaming ? "true" : "false"}
                >
                  {m.streaming && (
                    <div className="row" style={{ justifyContent: "space-between", gap: "0.5rem" }}>
                      <span className="mono" style={{ fontSize: "0.6875rem", fontWeight: 700, color: "var(--primary-ink, var(--primary))" }}>
                        {mentorName} · {(elapsedMs / 1000).toFixed(1)}s
                      </span>
                      {!IS_STATIC_MODE && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          style={{
                            minHeight: 24,
                            padding: "0.1rem 0.45rem",
                            fontSize: "0.6875rem",
                            color: "var(--danger)",
                            borderColor: "var(--danger)",
                          }}
                          onClick={stopQuestion}
                        >
                          <Square size={10} fill="currentColor" aria-hidden="true" /> Stop
                        </button>
                      )}
                    </div>
                  )}

                  {m.streaming && !m.text ? (
                    <div className="row" style={{ gap: "0.45rem", color: "var(--ink-muted)" }}>
                      <Loader2 size={15} className="spin" aria-hidden="true" />
                      <span style={{ fontSize: "var(--text-xs)", fontWeight: 600 }}>
                        {m.phase ||
                          (webEnabled && !IS_STATIC_MODE
                            ? `Researching & thinking (${modelLabel})…`
                            : `Thinking (${modelLabel})…`)}
                      </span>
                    </div>
                  ) : m.reply?.markdown || m.streaming || m.text ? (
                    <StreamingMarkdown
                      text={m.reply?.markdown || m.text || ""}
                      isStreaming={Boolean(m.streaming)}
                      onOpenImage={setLightbox}
                    />
                  ) : m.reply ? (
                    <>
                      <p lang="de" style={{ lineHeight: 1.5 }}>
                        {m.reply.answerDe}
                      </p>
                      {m.reply.answerEn && (
                        <p
                          lang="en"
                          style={{
                            fontSize: "var(--text-xs)",
                            color: "var(--ink-muted)",
                            lineHeight: 1.45,
                          }}
                        >
                          {m.reply.answerEn}
                        </p>
                      )}
                      {m.reply.quickExamples.length > 0 && (
                        <div
                          className="card-recessed stack-sm"
                          style={{
                            padding: "0.55rem 0.7rem",
                            gap: "0.28rem",
                            borderRadius: "var(--radius-sm)",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "0.6875rem",
                              fontWeight: 800,
                              textTransform: "uppercase",
                              color: "var(--accent-gold-ink)",
                            }}
                          >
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
                    </>
                  ) : null}

                  {m.reply?.sources && m.reply.sources.length > 0 && (
                    <div
                      className="row"
                      style={{
                        gap: 4,
                        marginTop: 4,
                        paddingTop: 5,
                        borderTop: "1px solid var(--border)",
                      }}
                    >
                      {m.reply.sources.slice(0, 6).map((s) => (
                        <a
                          key={s.url}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="badge mono"
                          style={{
                            fontSize: "0.6875rem",
                            maxWidth: 185,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                            textDecoration: "none",
                          }}
                          title={s.url}
                        >
                          ↗ {s.title}
                        </a>
                      ))}
                    </div>
                  )}

                  {!m.streaming && m.reply && (
                    <div
                      className="row"
                      style={{ justifyContent: "space-between", marginTop: "0.2rem" }}
                    >
                      <div className="row" style={{ gap: "0.3rem" }}>
                        <span
                          className="badge badge-gold mono"
                          style={{ fontSize: "0.6875rem", padding: "0.1rem 0.4rem" }}
                        >
                          {formatModelShortLabel(m.reply.model)}
                        </span>
                        {m.reply.webEnabled && (
                          <span
                            className="badge mono"
                            style={{ fontSize: "0.6875rem", padding: "0.1rem 0.35rem", color: "var(--success)" }}
                          >
                            WEB
                          </span>
                        )}
                        {m.stopped && (
                          <span
                            className="badge mono"
                            style={{ fontSize: "0.6875rem", padding: "0.1rem 0.35rem", color: "var(--danger)" }}
                          >
                            STOPPED
                          </span>
                        )}
                        <span
                          className="mono"
                          style={{ fontSize: "0.6875rem", color: "var(--ink-subtle)" }}
                          title={
                            m.reply.firstTokenMs
                              ? `First token: ${(m.reply.firstTokenMs / 1000).toFixed(1)}s`
                              : undefined
                          }
                        >
                          {(m.reply.durationMs / 1000).toFixed(1)}s
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ width: 24, minHeight: 24 }}
                        title="Copy answer"
                        aria-label="Copy answer"
                        onClick={() => {
                          navigator.clipboard
                            ?.writeText(m.reply?.markdown || m.reply?.answerDe || m.text || "")
                            .catch(() => {});
                          setCopiedId(m.id);
                          setTimeout(() => setCopiedId(null), 1200);
                        }}
                      >
                        {copiedId === m.id ? <Check size={12} /> : <Copy size={12} />}
                      </button>
                    </div>
                  )}
                </div>
              ),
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
                  gap: "0.45rem",
                }}
              >
                <div className="row" style={{ gap: "0.45rem", flexWrap: "nowrap", alignItems: "center" }}>
                  <AlertCircle size={15} style={{ flexShrink: 0 }} aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
                <div className="row" style={{ gap: "0.4rem" }}>
                  {lastFailed && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={retryLastFailed}
                      disabled={loading}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      Retry
                    </button>
                  )}
                  {onOpenSettings && (
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        setOpen(false);
                        onOpenSettings();
                      }}
                    >
                      {IS_STATIC_MODE ? "Open Cloud AI Settings" : "Open Local agy Settings"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {showJumpToLatest && (
              <button
                type="button"
                className="mentor-scroll-anchor"
                onClick={() => scrollToBottom(true)}
                aria-label="Scroll to latest message"
              >
                <ArrowDown size={12} aria-hidden="true" />
                {loading ? "Streaming…" : "Latest"}
              </button>
            )}

          </div>

          <form
            className="mentor-drawer-footer"
            onSubmit={(e) => {
              e.preventDefault();
              void sendQuestion(input);
            }}
          >
            {attachments.length > 0 && (
              <div className="row" style={{ gap: 5, marginBottom: 6 }}>
                {attachments.map((att) => (
                  <div
                    key={att.id}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 5,
                      border: "1px solid var(--border)",
                      borderRadius: 4,
                      padding: "2px 6px",
                      fontSize: "0.6875rem",
                    }}
                  >
                    {att.isImage ? (
                      <img src={att.url} alt="" style={{ width: 22, height: 22, objectFit: "cover", borderRadius: 2 }} />
                    ) : (
                      <FileText size={12} />
                    )}
                    <span style={{ maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {att.name}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove attachment ${att.name}`}
                      style={{ background: "none", border: "none", color: "var(--ink)", cursor: "pointer", padding: "0 2px", fontSize: "0.95rem", lineHeight: 1 }}
                      onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="row" style={{ gap: "0.45rem", flexWrap: "nowrap", alignItems: "center" }}>
              {!IS_STATIC_MODE && (
                <>
                  <input
                    ref={fileRef}
                    type="file"
                    multiple
                    accept="image/*,.pdf,.txt,.md,.csv,.docx,.mp3,.wav,.m4a,.mp4"
                    style={{ display: "none" }}
                    onChange={(e) => {
                      if (e.target.files) void uploadFiles(e.target.files);
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    className="btn btn-secondary btn-icon"
                    style={{ width: 38, minHeight: 38 }}
                    disabled={loading || uploading}
                    onClick={() => fileRef.current?.click()}
                    aria-label="Attach file or image"
                    title="Attach worksheet, photo, handwritten Brief, PDF, or audio (or Ctrl+V)"
                  >
                    <Paperclip size={15} />
                  </button>
                </>
              )}
              <textarea
                ref={inputRef}
                rows={2}
                className="input"
                style={{ flex: 1, padding: "0.45rem 0.65rem", resize: "none", minHeight: 38, maxHeight: 108, lineHeight: 1.4 }}
                value={input}
                onPaste={handlePaste}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    if (e.nativeEvent?.isComposing || e.keyCode === 229) return;
                    void sendQuestion(input);
                  }
                }}
                disabled={loading}
                placeholder={
                  uploading
                    ? "Uploading…"
                    : isStandard
                      ? "Ask a German B1 question…"
                      : "Frag Meister Gandor…"
                }
                aria-label={`Ask ${mentorName} a German B1 question`}
              />
              <button
                type="submit"
                className="btn btn-primary btn-icon"
                disabled={loading || uploading || (!input.trim() && attachments.length === 0)}
                aria-label="Send question"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </section>
      )}

      <dialog
        ref={lightRef}
        onCancel={(e) => {
          e.preventDefault();
          setLightbox(null);
        }}
        onPointerDown={(e) => {
          if (lightRef.current) lightOutsideRef.current = isPointerOutsideDialog(e, lightRef.current);
        }}
        onPointerUp={(e) => {
          if (lightOutsideRef.current && lightRef.current && isPointerOutsideDialog(e, lightRef.current)) {
            setLightbox(null);
          }
          lightOutsideRef.current = false;
        }}
        onClose={() => setLightbox(null)}
        style={{
          maxWidth: "90vw",
          maxHeight: "90vh",
          padding: 14,
          borderRadius: "var(--radius-lg)",
          background: "#12110f",
          color: "#f4f1ea",
          border: "1px solid #3c3830",
        }}
      >
        {lastLightbox && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <span className="mono" style={{ fontSize: "0.72rem" }}>{lastLightbox.alt}</span>
              <div className="row" style={{ gap: 10 }}>
                <a
                  href={lastLightbox.src}
                  download={sanitizeFileName(lastLightbox.alt)}
                  className="mono"
                  style={{ fontSize: "0.72rem", color: "#f59e0b", display: "inline-flex", alignItems: "center", gap: 3 }}
                >
                  <Download size={12} /> Save
                </a>
                <button
                  type="button"
                  aria-label="Close image preview"
                  onClick={() => setLightbox(null)}
                  style={{ background: "none", border: "1px solid rgba(244,241,234,0.22)", borderRadius: 6, color: "#f4f1ea", cursor: "pointer", minWidth: 32, minHeight: 32, display: "inline-flex", alignItems: "center", justifyContent: "center" }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <img src={lastLightbox.src} alt={lastLightbox.alt} style={{ maxWidth: "84vw", maxHeight: "78vh", objectFit: "contain" }} />
          </div>
        )}
      </dialog>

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
        <span
          className="mentor-fab-text"
          style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", lineHeight: 1.15 }}
        >
          <span
            style={
              isStandard
                ? { fontFamily: "var(--font-mono)", fontSize: "0.72rem", letterSpacing: "0.05em" }
                : undefined
            }
          >
            {isStandard
              ? `ASK AI · ${IS_STATIC_MODE && aiOnline === false ? "SETUP" : modelLabel}`
              : `Meister · ${IS_STATIC_MODE && aiOnline === false ? "Setup AI" : modelLabel}`}
          </span>
          <span
            style={{
              fontSize: "0.6875rem",
              color: isStandard ? "inherit" : "var(--accent-gold-ink)",
              opacity: isStandard ? 0.78 : 1,
              fontWeight: 700,
            }}
          >
            {IS_STATIC_MODE ? "Grammar & exam Q&A" : "Web · Upload · Images"}
          </span>
        </span>
      </button>
    </div>
  );
};
