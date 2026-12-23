import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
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
  attachments?: ChatAttachment[];
  reply?: MentorReply;
}

const LOCAL_MODELS: Array<{ id: string; label: string }> = [
  { id: "gemini-helium-low", label: "Gemini Helium Low (Fast)" },
  { id: "gemini-helium-medium", label: "Gemini Helium Medium" },
  { id: "gemini-helium-high", label: "Gemini Helium High" },
  { id: "gemini-4-hydrogen-low", label: "Gemini 4 Hydrogen Low" },
  { id: "gemini-4-neon-medium", label: "Gemini 4 Neon Medium" },
  { id: "gemini-pro-orchestrator-neon", label: "Orchestrator (Neon)" },
  { id: "claude-sonnet-5-5-medium", label: "Claude Sonnet 5.5" },
];

const QUICK_PROMPTS: readonly string[] = [
  "obwohl vs. trotzdem?",
  "Wechselpräpositionen-Trick + Tabelle",
  "3 Redemittel für formelle Briefe",
  "Aktuelle telc-B1-Prüfungsregeln recherchieren",
];

function safeHref(u: string): string | null {
  const s = String(u || "").trim();
  return /^https?:\/\//i.test(s) ? s : null;
}

function safeImg(u: string): string | null {
  const s = String(u || "").trim();
  return /^https?:\/\//i.test(s) || /^\/api\/ai\/media\//i.test(s) || /^data:image\//i.test(s)
    ? s
    : null;
}

function renderInline(
  text: string,
  onOpenImage: (img: { src: string; alt: string }) => void,
): React.ReactNode[] {
  const re =
    /(!\[[^\]]*\]\([^)\s]+\)|\[[^\]]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*]+\*\*|`[^`]+`|\*[^*\n]+\*|https?:\/\/[^\s<>)"]+)/g;
  return String(text || "")
    .split(re)
    .map((p, i) => {
      if (!p) return null;
      const im = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(p);
      if (im) {
        const src = safeImg(im[2]);
        if (src) {
          return (
            <img
              key={i}
              src={src}
              alt={im[1] || "Bild"}
              loading="lazy"
              referrerPolicy="no-referrer"
              onClick={() => onOpenImage({ src, alt: im[1] || "Bild" })}
              style={{
                maxWidth: "100%",
                maxHeight: 240,
                objectFit: "contain",
                borderRadius: "var(--radius-sm)",
                border: "1px solid var(--border)",
                cursor: "zoom-in",
                display: "block",
                margin: "0.35rem 0",
              }}
            />
          );
        }
      }
      const lk = /^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/.exec(p);
      if (lk && safeHref(lk[2])) {
        return (
          <a
            key={i}
            href={lk[2]}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              color: "var(--primary)",
              textDecoration: "underline",
              display: "inline-flex",
              alignItems: "center",
              gap: 2,
            }}
          >
            {lk[1]}
            <ExternalLink size={10} />
          </a>
        );
      }
      if (/^https?:\/\//i.test(p)) {
        const clean = p.replace(/[.,;:!?)]+$/, "");
        return (
          <React.Fragment key={i}>
            <a
              href={clean}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: "var(--primary)", textDecoration: "underline", wordBreak: "break-all" }}
            >
              {clean.replace(/^https?:\/\/(www\.)?/i, "").slice(0, 44)}
            </a>
            {p.slice(clean.length)}
          </React.Fragment>
        );
      }
      if (p.startsWith("**") && p.endsWith("**") && p.length > 4) {
        return <strong key={i}>{p.slice(2, -2)}</strong>;
      }
      if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
        return (
          <code
            key={i}
            className="mono"
            style={{
              background: "rgba(0,0,0,0.08)",
              padding: "0.06rem 0.28rem",
              borderRadius: 3,
              fontSize: "0.88em",
            }}
          >
            {p.slice(1, -1)}
          </code>
        );
      }
      if (p.startsWith("*") && p.endsWith("*") && p.length > 2) {
        return <em key={i}>{p.slice(1, -1)}</em>;
      }
      return <React.Fragment key={i}>{p}</React.Fragment>;
    });
}

const CodeBlock: React.FC<{ lang: string; code: string }> = ({ lang, code }) => {
  const [copied, setCopied] = useState(false);
  return (
    <div
      style={{
        margin: "0.4rem 0",
        border: "1px solid var(--border)",
        borderRadius: "var(--radius-sm)",
        overflow: "hidden",
        background: "#161513",
        color: "#f4f1ea",
      }}
    >
      <div
        className="mono"
        style={{
          display: "flex",
          justifyContent: "space-between",
          padding: "0.22rem 0.5rem",
          fontSize: "0.66rem",
          background: "#22201c",
          borderBottom: "1px solid #35322c",
        }}
      >
        <span>{lang || "code"}</span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard.writeText(code).catch(() => {});
            setCopied(true);
            setTimeout(() => setCopied(false), 1200);
          }}
          style={{
            background: "none",
            border: "none",
            color: "inherit",
            cursor: "pointer",
            display: "inline-flex",
            alignItems: "center",
            gap: 3,
          }}
        >
          {copied ? <Check size={10} /> : <Copy size={10} />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre style={{ margin: 0, padding: "0.45rem 0.6rem", overflowX: "auto", fontSize: "0.74rem" }}>
        <code>{code}</code>
      </pre>
    </div>
  );
};

const MentorMarkdown: React.FC<{
  text: string;
  onOpenImage: (img: { src: string; alt: string }) => void;
}> = ({ text, onOpenImage }) => {
  const lines = String(text || "").split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let bullets: string[] = [];
  let ordered: string[] = [];
  let tableRows: string[] = [];
  let inCode = false;
  let codeLang = "";
  let codeBuf: string[] = [];

  const flush = (k: string | number) => {
    if (bullets.length) {
      blocks.push(
        <ul key={`ul-${k}`} style={{ margin: "0.28rem 0", paddingLeft: "1.1rem" }}>
          {bullets.map((b, i) => (
            <li key={i} style={{ marginBottom: "0.18rem", fontSize: "0.82rem", lineHeight: 1.45 }}>
              {renderInline(b, onOpenImage)}
            </li>
          ))}
        </ul>,
      );
      bullets = [];
    }
    if (ordered.length) {
      blocks.push(
        <ol key={`ol-${k}`} style={{ margin: "0.28rem 0", paddingLeft: "1.2rem" }}>
          {ordered.map((b, i) => (
            <li key={i} style={{ marginBottom: "0.18rem", fontSize: "0.82rem", lineHeight: 1.45 }}>
              {renderInline(b, onOpenImage)}
            </li>
          ))}
        </ol>,
      );
      ordered = [];
    }
    if (tableRows.length) {
      const rows = tableRows.filter((r) => !/^\s*\|?[\s:-]+\|[\s|:-]*$/.test(r));
      if (rows.length) {
        const parse = (r: string) =>
          r
            .trim()
            .replace(/^\|/, "")
            .replace(/\|$/, "")
            .split("|")
            .map((c) => c.trim());
        const head = parse(rows[0]);
        const body = rows.slice(1).map(parse);
        blocks.push(
          <div
            key={`tbl-${k}`}
            style={{
              overflowX: "auto",
              margin: "0.35rem 0",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.74rem" }}>
              <thead>
                <tr style={{ background: "rgba(0,0,0,0.06)" }}>
                  {head.map((h, i) => (
                    <th
                      key={i}
                      style={{
                        padding: "0.28rem 0.42rem",
                        textAlign: "left",
                        borderBottom: "1px solid var(--border)",
                      }}
                    >
                      {renderInline(h, onOpenImage)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {body.map((r, ri) => (
                  <tr key={ri}>
                    {r.map((c, ci) => (
                      <td
                        key={ci}
                        style={{
                          padding: "0.26rem 0.42rem",
                          borderBottom: "1px solid rgba(0,0,0,0.08)",
                        }}
                      >
                        {renderInline(c, onOpenImage)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>,
        );
      }
      tableRows = [];
    }
  };

  lines.forEach((raw, idx) => {
    const t = raw.trim();
    if (t.startsWith("```")) {
      if (inCode) {
        blocks.push(<CodeBlock key={`c-${idx}`} lang={codeLang} code={codeBuf.join("\n")} />);
        inCode = false;
        codeLang = "";
        codeBuf = [];
      } else {
        flush(idx);
        inCode = true;
        codeLang = t.slice(3).trim();
      }
      return;
    }
    if (inCode) {
      codeBuf.push(raw);
      return;
    }
    if (!t) {
      flush(idx);
      return;
    }
    if (t.includes("|") && /^\|?.+\|.+\|?$/.test(t)) {
      tableRows.push(t);
      return;
    }
    if (tableRows.length) flush(`tb-${idx}`);

    if (/^[-*•]\s+/.test(t)) {
      if (ordered.length) flush(`o-${idx}`);
      bullets.push(t.replace(/^[-*•]\s+/, ""));
    } else if (/^\d+\.\s+/.test(t)) {
      if (bullets.length) flush(`u-${idx}`);
      ordered.push(t.replace(/^\d+\.\s+/, ""));
    } else if (/^>\s?/.test(t)) {
      flush(idx);
      blocks.push(
        <blockquote
          key={`bq-${idx}`}
          style={{
            borderLeft: "2px solid var(--accent-gold)",
            margin: "0.3rem 0",
            paddingLeft: "0.55rem",
            fontStyle: "italic",
            fontSize: "0.82rem",
          }}
        >
          {renderInline(t.replace(/^>\s?/, ""), onOpenImage)}
        </blockquote>,
      );
    } else if (/^#{1,4}\s+/.test(t)) {
      flush(idx);
      blocks.push(
        <div
          key={`h-${idx}`}
          style={{
            fontWeight: 800,
            fontSize: "0.78rem",
            textTransform: "uppercase",
            letterSpacing: "0.04em",
            color: "var(--primary)",
            marginTop: "0.45rem",
          }}
        >
          {t.replace(/^#{1,4}\s+/, "")}
        </div>,
      );
    } else {
      flush(idx);
      blocks.push(
        <p key={`p-${idx}`} style={{ margin: "0.24rem 0", fontSize: "0.84rem", lineHeight: 1.5 }}>
          {renderInline(t, onOpenImage)}
        </p>,
      );
    }
  });
  if (inCode && codeBuf.length) {
    blocks.push(<CodeBlock key="c-end" lang={codeLang} code={codeBuf.join("\n")} />);
  }
  flush("end");
  return <div>{blocks}</div>;
};

export const FloatingMentorDock: React.FC<FloatingMentorDockProps> = ({
  activeModel,
  aiOnline,
  contextHint,
  onOpenSettings,
}) => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [webEnabled, setWebEnabled] = useState(true);
  const [selectedModel, setSelectedModel] = useState(
    () => localStorage.getItem("deutschdeck_mentor_model") || "",
  );
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lightRef = useRef<HTMLDialogElement | null>(null);

  const { isStandard } = useThemeStyle();
  const effectiveModel = selectedModel || activeModel;
  const modelLabel = formatModelShortLabel(effectiveModel);
  const mentorName = isStandard ? "AI Tutor" : "Meister Gandor";

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, loading]);

  useEffect(() => {
    const dlg = lightRef.current;
    if (!dlg) return;
    if (lightbox && !dlg.open) dlg.showModal();
    if (!lightbox && dlg.open) dlg.close();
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
    (e: React.ClipboardEvent<HTMLInputElement>) => {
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

  const sendQuestion = async (questionText: string) => {
    const q = questionText.trim();
    const currentAtts = attachments;
    if ((!q && currentAtts.length === 0) || loading || uploading) return;

    setInput("");
    setAttachments([]);
    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q || "Analysiere die angehängte Datei / das Bild.",
      attachments: currentAtts,
    };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const reply = await api.askMentor({
        question: q || "Analysiere die angehängte Datei / das Bild auf B1-Niveau.",
        conversationId,
        context: contextHint,
        model: selectedModel || undefined,
        webEnabled,
        attachments: currentAtts,
      });
      if (reply.conversationId) {
        setConversationId(reply.conversationId);
      }
      setMessages((prev) => [...prev, { id: `m-${Date.now()}`, role: "mentor", reply }]);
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
    setAttachments([]);
    setErrorMsg(null);
  };

  return (
    <div className="floating-mentor-dock">
      {open && (
        <section
          className="mentor-drawer"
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
                  <span style={{ fontSize: "0.68rem", color: "var(--ink-subtle)", fontWeight: 700 }}>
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
                    fontSize: "0.68rem",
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
                style={{ fontSize: "0.64rem", fontWeight: 700, color: "var(--ink-subtle)" }}
              >
                MODEL
              </span>
              <select
                className="input mono"
                style={{ flex: 1, fontSize: "0.7rem", padding: "0.2rem 0.4rem", minHeight: 26 }}
                value={selectedModel}
                onChange={(e) => {
                  setSelectedModel(e.target.value);
                  localStorage.setItem("deutschdeck_mentor_model", e.target.value);
                }}
              >
                <option value="">Default ({formatModelShortLabel(activeModel)})</option>
                {LOCAL_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          )}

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
                              fontSize: "0.66rem",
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
              ) : m.reply ? (
                <div key={m.id} className="mentor-msg-bot">
                  {m.reply.markdown ? (
                    <MentorMarkdown text={m.reply.markdown} onOpenImage={setLightbox} />
                  ) : (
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
                              fontSize: "0.68rem",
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
                  )}

                  {m.reply.sources && m.reply.sources.length > 0 && (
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
                            fontSize: "0.63rem",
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

                  <div
                    className="row"
                    style={{ justifyContent: "space-between", marginTop: "0.2rem" }}
                  >
                    <div className="row" style={{ gap: "0.3rem" }}>
                      <span
                        className="badge badge-gold mono"
                        style={{ fontSize: "0.63rem", padding: "0.1rem 0.4rem" }}
                      >
                        {formatModelShortLabel(m.reply.model)}
                      </span>
                      {m.reply.webEnabled && (
                        <span
                          className="badge mono"
                          style={{ fontSize: "0.62rem", padding: "0.1rem 0.35rem", color: "var(--success)" }}
                        >
                          WEB
                        </span>
                      )}
                      <span className="mono" style={{ fontSize: "0.63rem", color: "var(--ink-subtle)" }}>
                        {(m.reply.durationMs / 1000).toFixed(1)}s
                      </span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ width: 24, minHeight: 24 }}
                      title="Copy answer"
                      onClick={() => {
                        navigator.clipboard
                          .writeText(m.reply?.markdown || m.reply?.answerDe || "")
                          .catch(() => {});
                        setCopiedId(m.id);
                        setTimeout(() => setCopiedId(null), 1200);
                      }}
                    >
                      {copiedId === m.id ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>
              ) : null,
            )}

            {loading && (
              <div
                className="mentor-msg-bot row"
                style={{ justifyContent: "space-between", gap: "0.5rem", color: "var(--ink-muted)" }}
              >
                <div className="row" style={{ gap: "0.45rem" }}>
                  <Loader2 size={15} className="spin" aria-hidden="true" />
                  <span style={{ fontSize: "var(--text-xs)", fontWeight: 600 }}>
                    {webEnabled && !IS_STATIC_MODE
                      ? `Researching & thinking (${modelLabel})…`
                      : `Thinking (${modelLabel})…`}
                  </span>
                </div>
                {!IS_STATIC_MODE && (
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    style={{
                      minHeight: 24,
                      padding: "0.1rem 0.45rem",
                      fontSize: "0.68rem",
                      color: "var(--danger)",
                      borderColor: "var(--danger)",
                    }}
                    onClick={() => void api.cancelAiChat().catch(() => {})}
                  >
                    <Square size={10} fill="currentColor" /> Stop
                  </button>
                )}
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
                      fontSize: "0.68rem",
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
                      style={{ background: "none", border: "none", cursor: "pointer", padding: 0 }}
                      onClick={() => setAttachments((p) => p.filter((x) => x.id !== att.id))}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="row" style={{ gap: "0.4rem", flexWrap: "nowrap" }}>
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
                    title="Attach worksheet, photo, handwritten Brief, PDF, or audio (or Ctrl+V)"
                  >
                    <Paperclip size={15} />
                  </button>
                </>
              )}
              <input
                ref={inputRef}
                type="text"
                className="input"
                style={{ flex: 1, padding: "0.48rem 0.7rem" }}
                value={input}
                onPaste={handlePaste}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  uploading
                    ? "Uploading…"
                    : isStandard
                      ? "Ask, search web, or paste screenshot…"
                      : "Frag Meister Gandor (Web / Bild / Ctrl+V)…"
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
        onClick={(e) => {
          if (e.target === lightRef.current) setLightbox(null);
        }}
        onClose={() => setLightbox(null)}
        style={{
          maxWidth: "90vw",
          maxHeight: "90vh",
          padding: 10,
          background: "#12110f",
          color: "#f4f1ea",
          border: "1px solid #3c3830",
        }}
      >
        {lightbox && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 8 }}>
              <span className="mono" style={{ fontSize: "0.72rem" }}>{lightbox.alt}</span>
              <div className="row" style={{ gap: 10 }}>
                <a
                  href={lightbox.src}
                  download={lightbox.alt || "image.png"}
                  className="mono"
                  style={{ fontSize: "0.72rem", color: "#f59e0b", display: "inline-flex", alignItems: "center", gap: 3 }}
                >
                  <Download size={12} /> Save
                </a>
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  style={{ background: "none", border: "none", color: "#f4f1ea", cursor: "pointer" }}
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <img src={lightbox.src} alt={lightbox.alt} style={{ maxWidth: "84vw", maxHeight: "78vh", objectFit: "contain" }} />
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
              fontSize: "0.66rem",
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
