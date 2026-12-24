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
  { id: "gemini-helium-medium", label: "Gemini Helium (Medium)" },
  { id: "gemini-api:gemini-4-helium-medium", label: "Gemini Helium (Medium) · API Backup" },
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

function formatLinkLabel(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    const out =
      u.hostname.replace(/^www\./i, "") + (u.pathname && u.pathname !== "/" ? u.pathname : "");
    return out.length > 44 ? `${out.slice(0, 41)}…` : out;
  } catch {
    const clean = String(rawUrl || "").replace(/^https?:\/\/(www\.)?/i, "");
    return clean.length > 44 ? `${clean.slice(0, 41)}…` : clean;
  }
}

function sanitizeFileName(name: string): string {
  return String(name || "image.png").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 64) || "image.png";
}

function renderLabel(label: string): React.ReactNode[] {
  return String(label || "")
    .split(/(\*\*[^*]+\*\*|`[^`]+`)/g)
    .map((p, i) => {
      if (!p) return null;
      if (p.startsWith("**") && p.endsWith("**") && p.length > 4) {
        return <strong key={i}>{p.slice(2, -2)}</strong>;
      }
      if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
        return (
          <code
            key={i}
            className="mono"
            style={{ background: "rgba(0,0,0,0.08)", padding: "0.05rem 0.25rem", borderRadius: 3, fontSize: "0.88em" }}
          >
            {p.slice(1, -1)}
          </code>
        );
      }
      return <React.Fragment key={i}>{p}</React.Fragment>;
    });
}

function renderInline(
  text: string,
  onOpenImage: (img: { src: string; alt: string }) => void,
): React.ReactNode[] {
  const re =
    /(!\[[^\]]*\]\((?:[^\s()]+|\([^\s()]*\))+\)|\[[^\]]+\]\((https?:\/\/(?:[^\s()]+|\([^\s()]*\))+)\)|\*\*[^*]+\*\*|__[^_]+__|`[^`]+`|\*[^*\n]+\*|https?:\/\/[^\s<>)"]+)/g;
  const src = String(text || "");
  const nodes: React.ReactNode[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(src)) !== null) {
    if (m.index > last) nodes.push(<React.Fragment key={`t-${k++}`}>{src.slice(last, m.index)}</React.Fragment>);
    const p = m[0];
    const im = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(p);
    const lk = /^\[([^\]]+)\]\((https?:\/\/(?:[^\s()]+|\([^\s()]*\))+)\)$/.exec(p);
    if (im) {
      const imgSrc = safeImg(im[2]);
      if (imgSrc) {
        nodes.push(
          <img
            key={`im-${k++}`}
            src={imgSrc}
            alt={im[1] || "Bild"}
            loading="lazy"
            referrerPolicy="no-referrer"
            onClick={() => onOpenImage({ src: imgSrc, alt: im[1] || "Bild" })}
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
          />,
        );
      } else {
        nodes.push(<React.Fragment key={`raw-${k++}`}>{p}</React.Fragment>);
      }
    } else if (lk && safeHref(lk[2])) {
      nodes.push(
        <a
          key={`a-${k++}`}
          href={lk[2]}
          target="_blank"
          rel="noopener noreferrer"
          title={lk[2]}
          style={{
            color: "var(--primary)",
            textDecoration: "underline",
            overflowWrap: "anywhere",
            wordBreak: "break-word",
          }}
        >
          {renderLabel(lk[1])}
          <ExternalLink size={10} style={{ display: "inline", marginLeft: 2, verticalAlign: "-1px" }} />
        </a>,
      );
    } else if (/^https?:\/\//i.test(p)) {
      const clean = p.replace(/[.,;:!?)]+$/, "");
      nodes.push(
        <React.Fragment key={`u-${k++}`}>
          <a
            href={clean}
            target="_blank"
            rel="noopener noreferrer"
            title={clean}
            style={{
              color: "var(--primary)",
              textDecoration: "underline",
              overflowWrap: "anywhere",
              wordBreak: "break-word",
            }}
          >
            {formatLinkLabel(clean)}
          </a>
          {p.slice(clean.length)}
        </React.Fragment>,
      );
    } else if (
      (p.startsWith("**") && p.endsWith("**") && p.length > 4) ||
      (p.startsWith("__") && p.endsWith("__") && p.length > 4)
    ) {
      nodes.push(<strong key={`b-${k++}`}>{renderLabel(p.slice(2, -2))}</strong>);
    } else if (p.startsWith("`") && p.endsWith("`") && p.length > 2) {
      nodes.push(
        <code
          key={`c-${k++}`}
          className="mono"
          style={{
            background: "rgba(0,0,0,0.08)",
            padding: "0.06rem 0.28rem",
            borderRadius: 3,
            fontSize: "0.88em",
            overflowWrap: "anywhere",
          }}
        >
          {p.slice(1, -1)}
        </code>,
      );
    } else if (p.startsWith("*") && p.endsWith("*") && p.length > 2) {
      nodes.push(<em key={`e-${k++}`}>{renderLabel(p.slice(1, -1))}</em>);
    } else {
      nodes.push(<React.Fragment key={`x-${k++}`}>{p}</React.Fragment>);
    }
    last = re.lastIndex;
  }
  if (last < src.length) nodes.push(<React.Fragment key={`tail-${k++}`}>{src.slice(last)}</React.Fragment>);
  return nodes;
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
            tabIndex={0}
            role="region"
            aria-label="Response table"
            style={{
              overflow: "auto",
              maxWidth: "100%",
              maxHeight: 320,
              margin: "0.35rem 0",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius-sm)",
            }}
          >
            <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0, fontSize: "0.74rem" }}>
              <thead style={{ position: "sticky", top: 0, zIndex: 1 }}>
                <tr style={{ background: "var(--bg-elevated)" }}>
                  {head.map((h, i) => (
                    <th
                      key={i}
                      style={{
                        padding: "0.28rem 0.42rem",
                        textAlign: "left",
                        borderBottom: "1px solid var(--border)",
                        whiteSpace: "nowrap",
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
                    {head.map((_, ci) => (
                      <td
                        key={ci}
                        style={{
                          padding: "0.26rem 0.42rem",
                          borderBottom: "1px solid rgba(0,0,0,0.08)",
                          verticalAlign: "top",
                          overflowWrap: "anywhere",
                        }}
                      >
                        {renderInline(r[ci] || "", onOpenImage)}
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
    if (/^(?:---+|\*\*\*+|___+)$/.test(t)) {
      flush(idx);
      blocks.push(<hr key={`hr-${idx}`} style={{ border: "none", borderTop: "1px solid var(--border)", margin: "0.45rem 0" }} />);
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
    } else if (/^#{1,6}\s+/.test(t)) {
      flush(idx);
      blocks.push(
        <div
          key={`h-${idx}`}
          style={{
            fontWeight: 800,
            fontSize: "0.84rem",
            letterSpacing: "0.01em",
            color: "var(--primary)",
            marginTop: "0.48rem",
          }}
        >
          {renderInline(t.replace(/^#{1,6}\s+/, ""), onOpenImage)}
        </div>,
      );
    } else {
      flush(idx);
      blocks.push(
        <p key={`p-${idx}`} style={{ margin: "0.24rem 0", fontSize: "0.84rem", lineHeight: 1.5, overflowWrap: "anywhere" }}>
          {renderInline(t, onOpenImage)}
        </p>,
      );
    }
  });
  if (inCode && codeBuf.length) {
    blocks.push(<CodeBlock key="c-end" lang={codeLang} code={codeBuf.join("\n")} />);
  }
  flush("end");
  return <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>{blocks}</div>;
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
  const [selectedModel, setSelectedModel] = useState(() =>
    localStorage.getItem("deutschdeck_mentor_model") === "gemini-api:gemini-4-helium-medium"
      ? "gemini-api:gemini-4-helium-medium"
      : "gemini-helium-medium",
  );
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [streamPhase, setStreamPhase] = useState("");
  const [streamText, setStreamText] = useState("");
  const [elapsedMs, setElapsedMs] = useState(0);

  const bodyRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const lightRef = useRef<HTMLDialogElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const streamTextRef = useRef("");
  const streamTimerRef = useRef(0);
  const streamLastPaintRef = useRef(0);
  const streamFirstPaintedRef = useRef(false);
  const cancelledRef = useRef(false);

  const { isStandard } = useThemeStyle();
  const effectiveModel = selectedModel || activeModel;
  const modelLabel = formatModelShortLabel(effectiveModel);
  const mentorName = isStandard ? "AI Tutor" : "Meister Gandor";

  const scrollStickRef = useRef(true);
  const isNearBottom = useCallback(() => {
    const el = bodyRef.current;
    if (!el) return true;
    return el.scrollHeight - el.scrollTop - el.clientHeight < 90;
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
    if (streamTimerRef.current) window.clearTimeout(streamTimerRef.current);
  }, []);

  const scheduleStreamPaint = useCallback(() => {
    const paint = () => {
      streamTimerRef.current = 0;
      streamLastPaintRef.current = performance.now();
      const stick = isNearBottom();
      setStreamText(streamTextRef.current);
      if (stick && bodyRef.current) {
        requestAnimationFrame(() => {
          if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
        });
      }
    };
    if (!streamFirstPaintedRef.current) {
      streamFirstPaintedRef.current = true;
      paint();
      return;
    }
    const wait = Math.max(0, 35 - (performance.now() - streamLastPaintRef.current));
    if (wait === 0) {
      if (streamTimerRef.current) { window.clearTimeout(streamTimerRef.current); streamTimerRef.current = 0; }
      paint();
    } else if (!streamTimerRef.current) {
      streamTimerRef.current = window.setTimeout(paint, wait);
    }
  }, [isNearBottom]);

  useEffect(() => {
    if (bodyRef.current && scrollStickRef.current) {
      requestAnimationFrame(() => {
        if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
      });
    }
  }, [messages.length, loading, streamText]);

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

  const sendQuestion = async (questionText: string) => {
    const q = questionText.trim();
    const currentAtts = attachments;
    if ((!q && currentAtts.length === 0) || loading || uploading) return;

    setInput("");
    setAttachments([]);
    setErrorMsg(null);
    cancelledRef.current = false;
    streamTextRef.current = "";
    streamFirstPaintedRef.current = false;
    streamLastPaintRef.current = 0;
    if (streamTimerRef.current) { window.clearTimeout(streamTimerRef.current); streamTimerRef.current = 0; }
    setStreamText("");
    setStreamPhase(webEnabled && !IS_STATIC_MODE ? "Warming & thinking…" : "Thinking…");
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: q || "Analysiere die angehängte Datei / das Bild.",
      attachments: currentAtts,
    };
    setMessages((prev) => [...prev, userMsg]);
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
          while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            buf += dec.decode(value, { stream: true });
            let sep: number;
            while ((sep = buf.indexOf("\n\n")) >= 0) {
              const chunk = buf.slice(0, sep);
              buf = buf.slice(sep + 2);
              let evt = "message";
              const dataLines: string[] = [];
              for (const line of chunk.split(/\r?\n/)) {
                if (line.startsWith("event:")) evt = line.slice(6).trim();
                else if (line.startsWith("data:")) dataLines.push(line.slice(5).trim());
              }
              if (!dataLines.length) continue;
              let obj: Record<string, unknown>;
              try { obj = JSON.parse(dataLines.join("\n")) as Record<string, unknown>; } catch { continue; }
              if (evt === "status") {
                if (typeof obj.conversationId === "string" && obj.conversationId) setConversationId(obj.conversationId);
                if (typeof obj.phase === "string" && obj.phase) setStreamPhase(obj.phase);
              } else if (evt === "delta" && typeof obj.text === "string" && obj.text) {
                streamTextRef.current += obj.text;
                scheduleStreamPaint();
              } else if (evt === "done") {
                reply = obj as unknown as MentorReply;
              } else if (evt === "error") {
                streamErr = new Error(typeof obj.message === "string" ? obj.message : "Mentor request failed.");
              }
            }
          }
          if (streamErr) throw streamErr;
        }
      }
      if (!reply) throw new Error("Empty mentor response.");
      if (reply.conversationId) {
        setConversationId(reply.conversationId);
      }
      setMessages((prev) => [...prev, { id: `m-${Date.now()}`, role: "mentor", reply }]);
    } catch (err) {
      if (cancelledRef.current || (err instanceof Error && err.name === "AbortError")) {
        if (streamTextRef.current.trim()) {
          setMessages((prev) => [
            ...prev,
            {
              id: `m-${Date.now()}`,
              role: "mentor",
              reply: {
                answerDe: `${streamTextRef.current.trim()}\n\n*(Stopped)*`,
                answerEn: "",
                quickExamples: [],
                tipDe: "",
                markdown: `${streamTextRef.current.trim()}\n\n*(Stopped)*`,
                conversationId: conversationId || "",
                model: effectiveModel || "local",
                durationMs: Math.round(performance.now() - startedAt),
                webEnabled,
              },
            },
          ]);
        }
      } else {
        setErrorMsg(
          err instanceof Error
            ? err.message
            : IS_STATIC_MODE
              ? `${mentorName} could not reach Cloud AI right now. Check Settings.`
              : `${mentorName} could not reach local agy right now. Check Settings.`,
        );
      }
    } finally {
      if (streamTimerRef.current) { window.clearTimeout(streamTimerRef.current); streamTimerRef.current = 0; }
      abortRef.current = null;
      streamTextRef.current = "";
      setStreamText("");
      setStreamPhase("");
      setLoading(false);
    }
  };

  const resetChat = () => {
    if (loading) stopQuestion();
    setMessages([]);
    setConversationId(undefined);
    setAttachments([]);
    setErrorMsg(null);
    warmEngine(true);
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
                value={selectedModel === "gemini-api:gemini-4-helium-medium" ? selectedModel : "gemini-helium-medium"}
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
            onScroll={() => { scrollStickRef.current = isNearBottom(); }}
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
                      <span
                        className="mono"
                        style={{ fontSize: "0.63rem", color: "var(--ink-subtle)" }}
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
              <div className="mentor-msg-bot" style={{ borderColor: "var(--success)" }}>
                <div className="row" style={{ justifyContent: "space-between", gap: "0.5rem" }}>
                  <span className="mono" style={{ fontSize: "0.65rem", fontWeight: 700, color: "var(--primary)" }}>
                    {mentorName} · {(elapsedMs / 1000).toFixed(1)}s
                  </span>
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
                      onClick={stopQuestion}
                    >
                      <Square size={10} fill="currentColor" /> Stop
                    </button>
                  )}
                </div>
                {streamText ? (
                  <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", fontSize: "var(--text-sm)", lineHeight: 1.5 }}>
                    {streamText}
                    <span style={{ color: "var(--primary)", marginLeft: 2 }}>▍</span>
                  </div>
                ) : (
                  <div className="row" style={{ gap: "0.45rem", color: "var(--ink-muted)" }}>
                    <Loader2 size={15} className="spin" aria-hidden="true" />
                    <span style={{ fontSize: "var(--text-xs)", fontWeight: 600 }}>
                      {streamPhase ||
                        (webEnabled && !IS_STATIC_MODE
                          ? `Researching & thinking (${modelLabel})…`
                          : `Thinking (${modelLabel})…`)}
                    </span>
                  </div>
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
                      ? "Ask (Shift+Enter newline), search web, Ctrl+V…"
                      : "Frag Meister Gandor (Shift+Enter / Ctrl+V)…"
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
                  download={sanitizeFileName(lightbox.alt)}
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
