import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowDown,
  Check,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  FileText,
  Globe,
  Loader2,
  Maximize2,
  Minimize2,
  Eye,
  EyeOff,
  Paperclip,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  X,
  XCircle,
} from "lucide-react";
import {
  isConfirmTool,
  stripAppActionBlocks,
  type AgentToolCall,
  type AgentToolResult,
} from "../../shared/agent-tools.ts";
import type { ChatAttachment, MentorReply, MentorToolCallItem } from "../../shared/types.ts";
import {
  ALL_MODELS_CATALOG,
  DEFAULT_AGY_MODEL_ID,
  DEFAULT_API_MODEL_ID,
  applyEffortToModelId,
  getSupportedEffortsForModel,
  parseModelSpec,
  type ApiEffortLevel,
} from "../../shared/ai-models.ts";
import { IS_STATIC_MODE, api, formatModelShortLabel } from "../lib/api.ts";
import {
  buildLiveAppSnapshot,
  describeConfirmAction,
  executeAgentTool,
  getAgentToolLabel,
  type AppAgentContext,
} from "../lib/appAgent.ts";
import { assetUrl } from "../lib/assets.ts";
import { consumePendingAppAction, onAppAction } from "../lib/actionBus.ts";
import { createStreamScheduler, type StreamScheduler } from "../lib/streamScheduler.ts";
import { cancelDialogClose, closeDialogAnimated, isPointerOutsideDialog } from "../lib/dialogMotion.ts";
import { useI18n } from "../lib/i18n.tsx";
import { useThemeStyle } from "../lib/themeStyle.tsx";
import { StreamingMarkdown } from "./StreamingMarkdown.tsx";

interface FloatingMentorDockProps {
  activeModel?: string;
  aiOnline?: boolean | null;
  contextHint?: string;
  agentContext: AppAgentContext;
  onOpenSettings?: () => void;
  hideFab?: boolean;
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
}

interface ActionChipEntry {
  id: string;
  name: string;
  args: Record<string, unknown>;
  status: "running" | "success" | "error" | "confirm_pending" | "cancelled";
  summary?: string;
  data?: unknown;
  error?: string;
  expanded?: boolean;
}

interface ChatMessage {
  id: string;
  role: "user" | "mentor";
  text?: string;
  attachments?: ChatAttachment[];
  reply?: MentorReply;
  actions?: ActionChipEntry[];
  streaming?: boolean;
  stopped?: boolean;
  phase?: string;
  model?: string;
  webEnabled?: boolean;
}

interface PendingConfirmBatch {
  msgId: string;
  pendingCalls: AgentToolCall[];
  alreadyExecutedResults: AgentToolResult[];
  transport: "gemini_native" | "app_action_fence";
  nextGeminiContents?: Array<Record<string, unknown>>;
  pendingModelContent?: Record<string, unknown>;
  round: number;
  baseHistory: Array<{ role: "user" | "assistant"; content: string }>;
  attachments: ChatAttachment[];
}

interface FailedRequest {
  question: string;
  attachments: ChatAttachment[];
}

const DEFAULT_LOCAL_MODEL = DEFAULT_AGY_MODEL_ID;
const DEFAULT_CLOUD_MODEL = DEFAULT_API_MODEL_ID;
const MAX_AGENT_ROUNDS = 5;

const ALL_UI_MODELS: Array<{ id: string; label: string; provider?: string; supportedEfforts?: ApiEffortLevel[] }> = ALL_MODELS_CATALOG;

function sanitizeModel(value?: string | null): string {
  const fb = IS_STATIC_MODE ? DEFAULT_CLOUD_MODEL : DEFAULT_LOCAL_MODEL;
  if (!value) return fb;
  return parseModelSpec(value, { fallback: fb }).id;
}

function sanitizeFileName(name: string): string {
  return String(name || "image.png").replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 64) || "image.png";
}

function buildFunctionResponseTurn(
  results: AgentToolResult[],
): Record<string, unknown> {
  return {
    role: "user",
    parts: results.map((r) => ({
      functionResponse: {
        name: r.name,
        response: r.ok
          ? { ok: true, summary: r.summary, data: r.data ?? null }
          : { ok: false, summary: r.summary, error: r.error ?? "failed" },
      },
    })),
  };
}

export const FloatingMentorDock: React.FC<FloatingMentorDockProps> = ({
  activeModel,
  aiOnline,
  contextHint,
  agentContext,
  onOpenSettings,
  hideFab = false,
  externalOpen,
  onExternalOpenChange,
}) => {
  const { lang, isTr, tx } = useI18n();
  const { isStandard } = useThemeStyle();
  const [internalOpen, setInternalOpen] = useState(false);
  const open = typeof externalOpen === "boolean" ? externalOpen : internalOpen;
  const setOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      const resolved = typeof next === "function" ? next(open) : next;
      if (typeof externalOpen !== "boolean") {
        setInternalOpen(resolved);
      }
      onExternalOpenChange?.(resolved);
    },
    [externalOpen, onExternalOpenChange, open],
  );
  const [drawerMounted, setDrawerMounted] = useState(false);
  const [drawerClosing, setDrawerClosing] = useState(false);
  const drawerCloseTimerRef = useRef<number | null>(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [webEnabled, setWebEnabled] = useState(true);
  const [includeViewCtx, setIncludeViewCtx] = useState(true);
  const [mobileExpanded, setMobileExpanded] = useState(false);
  const dockRef = useRef<HTMLDivElement | null>(null);
  const [selectedModel, setSelectedModel] = useState(() =>
    sanitizeModel(
      localStorage.getItem(IS_STATIC_MODE ? "deutschdeck_cloud_model" : "deutschdeck_mentor_model"),
    ),
  );
  const [attachments, setAttachments] = useState<ChatAttachment[]>([]);
  const [lightbox, setLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [lastLightbox, setLastLightbox] = useState<{ src: string; alt: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [lastFailed, setLastFailed] = useState<FailedRequest | null>(null);
  const [conversationId, setConversationId] = useState<string | undefined>(undefined);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirmBatch | null>(null);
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
  const geminiContentsRef = useRef<Array<Record<string, unknown>>>([]);
  const agentContextRef = useRef(agentContext);
  agentContextRef.current = agentContext;

  const modelChoices = ALL_UI_MODELS;
  const effectiveModel = sanitizeModel(selectedModel || activeModel);
  const modelLabel = formatModelShortLabel(effectiveModel);
  const mentorName = isStandard
    ? tx("AI Tutor", "AI Tutor")
    : "Meister Gandor";

  const quickPrompts: readonly string[] = isTr
    ? [
        "Çalışma durumumu özetle",
        "obwohl ve trotzdem farkı nedir?",
        "Wechselpräpositionen konusunu aç",
        "Koyu Tema'ya geç",
      ]
    : [
        "Summarize my study status",
        "obwohl vs. trotzdem?",
        "Open Wechselpräpositionen cheat sheet",
        "Switch to Dark mode",
      ];

  const scrollStickRef = useRef(true);
  const lastScrollTopRef = useRef(0);
  const ignoreScrollUntilRef = useRef(0);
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
      ignoreScrollUntilRef.current = performance.now() + 450;
      el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
    } else {
      ignoreScrollUntilRef.current = performance.now() + 80;
      el.scrollTop = el.scrollHeight;
      lastScrollTopRef.current = el.scrollTop;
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
    const pending = consumePendingAppAction("mentor-ask");
    if (pending?.prompt) {
      setOpen(true);
      setInput(pending.prompt);
      window.setTimeout(() => inputRef.current?.focus(), 80);
    }
    return onAppAction("mentor-ask", (p) => {
      if (!p?.prompt) return;
      setOpen(true);
      setInput(p.prompt);
      window.setTimeout(() => inputRef.current?.focus(), 80);
    });
  }, [setOpen]);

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

  const updateMentorMessage = useCallback((targetId: string, updater: (msg: ChatMessage) => ChatMessage) => {
    setMessages((prev) => prev.map((m) => (m.id === targetId ? updater(m) : m)));
  }, []);

  const getScheduler = useCallback(() => {
    if (!schedulerRef.current) {
      schedulerRef.current = createStreamScheduler(() => {
        const targetId = activeMsgIdRef.current;
        if (!targetId) return;
        const nextText = stripAppActionBlocks(streamTextRef.current, true);
        updateMentorMessage(targetId, (m) => (m.text === nextText ? m : { ...m, text: nextText }));
      }, 35);
    }
    return schedulerRef.current;
  }, [updateMentorMessage]);

  const lastMsg = messages[messages.length - 1];
  const lastMsgTextLen = lastMsg?.text?.length ?? 0;
  const lastMsgPhase = lastMsg?.phase ?? "";
  const lastMsgStreaming = Boolean(lastMsg?.streaming);
  const lastMsgActionsLen = lastMsg?.actions?.length ?? 0;

  useEffect(() => {
    if (!open || !scrollStickRef.current) return;
    const raf = requestAnimationFrame(() => {
      const el = bodyRef.current;
      if (!el || !scrollStickRef.current) return;
      ignoreScrollUntilRef.current = performance.now() + 80;
      el.scrollTop = el.scrollHeight;
      lastScrollTopRef.current = el.scrollTop;
      setShowJumpToLatest(false);
    });
    return () => cancelAnimationFrame(raf);
  }, [open, messages.length, lastMsgTextLen, lastMsgPhase, lastMsgStreaming, lastMsgActionsLen, loading, pendingConfirm]);

  useEffect(() => {
    if (typeof document === "undefined") return undefined;
    if (open) {
      document.documentElement.dataset.aiDock = "open";
    } else {
      delete document.documentElement.dataset.aiDock;
      setMobileExpanded(false);
    }
    return () => {
      delete document.documentElement.dataset.aiDock;
    };
  }, [open]);

  useEffect(() => {
    const el = dockRef.current;
    if (!open || !el) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && el.contains(document.activeElement)) {
        e.stopPropagation();
        setOpen(false);
      }
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [open]);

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
    const delay = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 120 : 170;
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
          throw new Error(
            tx(`${file.name} 15 MB sınırını aşıyor.`, `${file.name} exceeds 15 MB limit.`),
          );
        }
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => resolve(String(r.result || ""));
          r.onerror = () => reject(new Error(tx(`${file.name} okunamadı`, `Could not read ${file.name}`)));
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
      setErrorMsg(err instanceof Error ? err.message : tx("Yükleme başarısız.", "Upload failed."));
    } finally {
      setUploading(false);
    }
  }, [tx]);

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

  const buildHistory = useCallback((msgs: ChatMessage[]): Array<{ role: "user" | "assistant"; content: string }> => {
    return msgs
      .filter((m) => (m.text || m.reply?.markdown || m.reply?.answerDe)?.trim())
      .slice(-14)
      .map((m) => ({
        role: m.role === "user" ? "user" : "assistant",
        content: String(m.reply?.markdown || m.reply?.answerDe || m.text || "").slice(0, 2000),
      }));
  }, []);

  const callSingleAgentTurn = async (params: {
    question: string;
    attachments: ChatAttachment[];
    history: Array<{ role: "user" | "assistant"; content: string }>;
    geminiContents?: Array<Record<string, unknown>>;
    toolResults?: AgentToolResult[];
    mentorMsgId: string;
    scheduler: StreamScheduler;
  }): Promise<{ reply: MentorReply; streamedToolCalls: MentorToolCallItem[]; streamedTransport?: "gemini_native" | "app_action_fence" }> => {
    const snap = buildLiveAppSnapshot(agentContextRef.current) as unknown as Record<string, unknown>;
    const bodyPayload = {
      question: params.question,
      conversationId,
      context: includeViewCtx ? contextHint : undefined,
      model: effectiveModel,
      webEnabled,
      attachments: params.attachments,
      lang,
      appSnapshot: includeViewCtx ? snap : undefined,
      history: params.history,
      geminiContents: params.geminiContents,
      toolResults: params.toolResults,
    };

    const streamedToolCalls: MentorToolCallItem[] = [];
    let streamedTransport: "gemini_native" | "app_action_fence" | undefined;

    if (IS_STATIC_MODE) {
      const reply = await api.askMentor(bodyPayload);
      return { reply, streamedToolCalls, streamedTransport };
    }

    abortRef.current = new AbortController();
    const res = await fetch("/api/ai/ask-mentor-stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bodyPayload),
      signal: abortRef.current.signal,
    });
    if (!res.ok || !res.body?.getReader) {
      const reply = await api.askMentor(bodyPayload);
      return { reply, streamedToolCalls, streamedTransport };
    }

    const reader = res.body.getReader();
    const dec = new TextDecoder("utf-8");
    let buf = "";
    let reply: MentorReply | null = null;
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
          updateMentorMessage(params.mentorMsgId, (m) => (m.phase === phase ? m : { ...m, phase }));
        }
      } else if (evt === "tool_call") {
        if (Array.isArray(obj.calls)) {
          for (const c of obj.calls) {
            if (c && typeof c === "object" && typeof (c as MentorToolCallItem).name === "string") {
              streamedToolCalls.push(c as MentorToolCallItem);
            }
          }
        }
        if (obj.transport === "gemini_native" || obj.transport === "app_action_fence") {
          streamedTransport = obj.transport;
        }
      } else if (evt === "delta" && typeof obj.text === "string" && obj.text) {
        streamTextRef.current += obj.text;
        params.scheduler.schedule();
      } else if (evt === "done") {
        params.scheduler.flush();
        reply = obj as unknown as MentorReply;
      } else if (evt === "error") {
        params.scheduler.flush();
        streamErr = new Error(
          typeof obj.message === "string"
            ? obj.message
            : tx("Asistan isteği başarısız oldu.", "Mentor request failed."),
        );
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
    params.scheduler.flush();
    if (streamErr) throw streamErr;
    if (!reply) throw new Error(tx("Boş yanıt alındı.", "Empty mentor response."));
    return { reply, streamedToolCalls, streamedTransport };
  };

  const runAgentLoop = async (opts: {
    mentorMsgId: string;
    initialQuestion: string;
    attachments: ChatAttachment[];
    baseHistory: Array<{ role: "user" | "assistant"; content: string }>;
    startRound: number;
    geminiContents?: Array<Record<string, unknown>>;
    toolResults?: AgentToolResult[];
    priorActions?: ActionChipEntry[];
  }) => {
    const scheduler = getScheduler();
    let round = opts.startRound;
    let nextQuestion = opts.initialQuestion;
    let nextGeminiContents = opts.geminiContents;
    let nextToolResults = opts.toolResults;
    const accumulatedActions: ActionChipEntry[] = [...(opts.priorActions ?? [])];
    const startedAt = performance.now();

    while (round < MAX_AGENT_ROUNDS && !cancelledRef.current) {
      streamTextRef.current = "";
      scheduler.reset();
      activeMsgIdRef.current = opts.mentorMsgId;

      const phaseLabel =
        round === 0
          ? webEnabled && !IS_STATIC_MODE
            ? tx("Hazırlanıyor ve düşünüyor…", "Warming & thinking…")
            : tx("Düşünüyor…", "Thinking…")
          : tx("Araç sonuçları değerlendiriliyor…", "Processing tool results…");

      updateMentorMessage(opts.mentorMsgId, (m) => ({
        ...m,
        streaming: true,
        phase: phaseLabel,
      }));

      const { reply, streamedToolCalls, streamedTransport } = await callSingleAgentTurn({
        question: nextQuestion,
        attachments: round === 0 ? opts.attachments : [],
        history: opts.baseHistory,
        geminiContents: nextGeminiContents,
        toolResults: nextToolResults,
        mentorMsgId: opts.mentorMsgId,
        scheduler,
      });

      if (reply.conversationId) {
        setConversationId(reply.conversationId);
      }

      const rawCalls: AgentToolCall[] =
        reply.toolCalls && reply.toolCalls.length > 0
          ? reply.toolCalls
          : streamedToolCalls;
      const transport: "gemini_native" | "app_action_fence" =
        reply.transport ?? streamedTransport ?? (reply.pendingModelContent ? "gemini_native" : "app_action_fence");

      const cleanProse = stripAppActionBlocks(
        reply.markdown || reply.answerDe || streamTextRef.current,
        false,
      );

      // Update geminiContents cache preserving exact verbatim candidate.content (thoughtSignature + thought!)
      const turnBaseContents = reply.geminiContents ?? nextGeminiContents ?? [];
      if (reply.pendingModelContent) {
        geminiContentsRef.current = [...turnBaseContents, reply.pendingModelContent];
      }

      if (rawCalls.length === 0) {
        updateMentorMessage(opts.mentorMsgId, (m) => ({
          ...m,
          text: cleanProse,
          reply: { ...reply, markdown: cleanProse, answerDe: cleanProse },
          actions: accumulatedActions,
          streaming: false,
          stopped: false,
          phase: "",
          model: reply.model,
          webEnabled: reply.webEnabled,
        }));
        return;
      }

      // Split into safe vs confirm-gated calls
      const safeCalls = rawCalls.filter((c) => !isConfirmTool(c.name));
      const confirmCalls = rawCalls.filter((c) => isConfirmTool(c.name));

      const executedResults: AgentToolResult[] = [];
      for (const call of safeCalls) {
        const chip: ActionChipEntry = {
          id: call.id,
          name: call.name,
          args: call.args,
          status: "running",
        };
        accumulatedActions.push(chip);
        updateMentorMessage(opts.mentorMsgId, (m) => ({
          ...m,
          text: cleanProse || m.text,
          actions: [...accumulatedActions],
        }));

        const res = await executeAgentTool(call, agentContextRef.current);
        executedResults.push(res);
        const idx = accumulatedActions.findIndex((a) => a.id === call.id);
        if (idx >= 0) {
          accumulatedActions[idx] = {
            ...accumulatedActions[idx],
            status: res.ok ? "success" : "error",
            summary: res.summary,
            data: res.data,
            error: res.error,
          };
        }
        updateMentorMessage(opts.mentorMsgId, (m) => ({
          ...m,
          text: cleanProse || m.text,
          actions: [...accumulatedActions],
        }));
      }

      // If any confirm-gated tool is requested, pause auto-execution & show inline Confirmation Card!
      if (confirmCalls.length > 0) {
        for (const call of confirmCalls) {
          accumulatedActions.push({
            id: call.id,
            name: call.name,
            args: call.args,
            status: "confirm_pending",
            summary: tx("Onayın bekleniyor", "Awaiting confirmation"),
          });
        }
        updateMentorMessage(opts.mentorMsgId, (m) => ({
          ...m,
          text: cleanProse || tx("Bu işlemi çalıştırmadan önce onayını istiyorum.", "Please confirm before I run this action."),
          reply: { ...reply, markdown: cleanProse, answerDe: cleanProse },
          actions: [...accumulatedActions],
          streaming: false,
          phase: "",
          model: reply.model,
          webEnabled: reply.webEnabled,
        }));
        setPendingConfirm({
          msgId: opts.mentorMsgId,
          pendingCalls: confirmCalls,
          alreadyExecutedResults: executedResults,
          transport,
          nextGeminiContents: turnBaseContents,
          pendingModelContent: reply.pendingModelContent,
          round: round + 1,
          baseHistory: opts.baseHistory,
          attachments: opts.attachments,
        });
        return;
      }

      // Advance next round with tool results (echoing EXACT candidate.content for Gemini native!)
      round += 1;
      if (transport === "gemini_native" && reply.pendingModelContent) {
        nextGeminiContents = [
          ...turnBaseContents,
          reply.pendingModelContent,
          buildFunctionResponseTurn(executedResults),
        ];
        geminiContentsRef.current = nextGeminiContents;
      } else {
        nextGeminiContents = undefined;
      }
      nextToolResults = executedResults;
      nextQuestion =
        lang === "tr"
          ? "Araç sonuçlarını kısaca özetle ve gerekiyorsa bir sonraki adımı öner."
          : "Summarize the tool results concisely and suggest the next step if helpful.";
    }

    updateMentorMessage(opts.mentorMsgId, (m) => ({
      ...m,
      streaming: false,
      phase: "",
      actions: [...accumulatedActions],
      reply:
        m.reply ?? {
          answerDe: m.text || "",
          answerEn: "",
          quickExamples: [],
          tipDe: "",
          markdown: m.text || "",
          conversationId: conversationId || "",
          model: effectiveModel,
          durationMs: Math.round(performance.now() - startedAt),
          webEnabled,
        },
    }));
  };

  const handleConfirmDecision = async (approved: boolean) => {
    if (!pendingConfirm || loading) return;
    const batch = pendingConfirm;
    setPendingConfirm(null);
    setLoading(true);
    setErrorMsg(null);

    try {
      const results: AgentToolResult[] = [...batch.alreadyExecutedResults];
      const msg = messages.find((m) => m.id === batch.msgId);
      const nextActions: ActionChipEntry[] = [...(msg?.actions ?? [])];

      for (const call of batch.pendingCalls) {
        const idx = nextActions.findIndex((a) => a.id === call.id);
        if (!approved) {
          const cancelledResult: AgentToolResult = {
            id: call.id,
            name: call.name,
            ok: false,
            summary: tx("Kullanıcı tarafından iptal edildi", "Cancelled by user"),
            error: "CANCELLED_BY_USER",
          };
          results.push(cancelledResult);
          if (idx >= 0) {
            nextActions[idx] = {
              ...nextActions[idx],
              status: "cancelled",
              summary: cancelledResult.summary,
            };
          }
          continue;
        }

        if (idx >= 0) {
          nextActions[idx] = { ...nextActions[idx], status: "running" };
          updateMentorMessage(batch.msgId, (m) => ({ ...m, actions: [...nextActions] }));
        }
        const res = await executeAgentTool(call, agentContextRef.current, { confirmed: true });
        results.push(res);
        if (idx >= 0) {
          nextActions[idx] = {
            ...nextActions[idx],
            status: res.ok ? "success" : "error",
            summary: res.summary,
            data: res.data,
            error: res.error,
          };
        }
      }

      updateMentorMessage(batch.msgId, (m) => ({ ...m, actions: [...nextActions] }));

      let nextGeminiContents: Array<Record<string, unknown>> | undefined;
      if (batch.transport === "gemini_native" && batch.pendingModelContent) {
        nextGeminiContents = [
          ...(batch.nextGeminiContents ?? []),
          batch.pendingModelContent,
          buildFunctionResponseTurn(results),
        ];
        geminiContentsRef.current = nextGeminiContents;
      }

      await runAgentLoop({
        mentorMsgId: batch.msgId,
        initialQuestion: approved
          ? lang === "tr"
            ? "Onaylanan işlem tamamlandı. Sonucu kullanıcıya kısaca özetle."
            : "The confirmed action has finished. Briefly confirm the outcome to the learner."
          : lang === "tr"
            ? "Kullanıcı işlemi iptal etti. Kısa ve anlayışlı şekilde bilgi ver."
            : "The learner cancelled the action. Acknowledge politely and concisely.",
        attachments: [],
        baseHistory: batch.baseHistory,
        startRound: batch.round,
        geminiContents: nextGeminiContents,
        toolResults: results,
        priorActions: nextActions,
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : tx("İşlem başarısız oldu.", "Action failed."));
    } finally {
      activeMsgIdRef.current = null;
      abortRef.current = null;
      setLoading(false);
    }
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
    setPendingConfirm(null);
    cancelledRef.current = false;
    streamTextRef.current = "";

    const nowTs = Date.now();
    const fallbackPrompt = tx(
      "Eklenen dosyayı veya görseli B1 seviyesinde analiz et.",
      "Analyze the attached file or image at a B1 level.",
    );
    const userMsg: ChatMessage = {
      id: `u-${nowTs}`,
      role: "user",
      text: q || fallbackPrompt,
      attachments: currentAtts,
    };
    const mentorMsgId = `m-${nowTs}`;
    const mentorPlaceholder: ChatMessage = {
      id: mentorMsgId,
      role: "mentor",
      text: "",
      actions: [],
      streaming: true,
      phase: webEnabled && !IS_STATIC_MODE ? tx("Hazırlanıyor…", "Warming & thinking…") : tx("Düşünüyor…", "Thinking…"),
      model: effectiveModel,
      webEnabled,
    };

    const baseHistory = buildHistory([...messages, userMsg]);
    scrollStickRef.current = true;
    setShowJumpToLatest(false);
    setMessages((prev) => [...prev, userMsg, mentorPlaceholder]);
    setLoading(true);
    const startedAt = performance.now();

    try {
      await runAgentLoop({
        mentorMsgId,
        initialQuestion: q || fallbackPrompt,
        attachments: currentAtts,
        baseHistory,
        startRound: 0,
      });
      if (scrollStickRef.current && bodyRef.current) {
        requestAnimationFrame(() => {
          if (bodyRef.current && scrollStickRef.current) {
            ignoreScrollUntilRef.current = performance.now() + 80;
            bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
            lastScrollTopRef.current = bodyRef.current.scrollTop;
          }
        });
      }
    } catch (err) {
      getScheduler().flush();
      if (cancelledRef.current || (err instanceof Error && err.name === "AbortError")) {
        const partial = stripAppActionBlocks(streamTextRef.current, false);
        if (partial) {
          updateMentorMessage(mentorMsgId, (m) => ({
            ...m,
            text: partial,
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
              model: effectiveModel,
              durationMs: Math.round(performance.now() - startedAt),
              webEnabled,
            },
          }));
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
              ? tx(
                  `${mentorName} şu anda Bulut AI servisine bağlanamadı. Ayarlar'ı kontrol et.`,
                  `${mentorName} could not reach Cloud AI right now. Check Settings.`,
                )
              : tx(
                  `${mentorName} şu anda yerel agy servisine bağlanamadı. Ayarlar'ı kontrol et.`,
                  `${mentorName} could not reach local agy right now. Check Settings.`,
                ),
        );
      }
    } finally {
      getScheduler().cancel();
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
    setPendingConfirm(null);
    geminiContentsRef.current = [];
    setAttachments([]);
    setErrorMsg(null);
    setLastFailed(null);
    setShowJumpToLatest(false);
    warmEngine(true);
  };

  const toggleActionExpanded = (msgId: string, actionId: string) => {
    updateMentorMessage(msgId, (m) => ({
      ...m,
      actions: (m.actions ?? []).map((a) =>
        a.id === actionId ? { ...a, expanded: !a.expanded } : a,
      ),
    }));
  };

  return (
    <div
      ref={dockRef}
      className="floating-mentor-dock"
      data-open={drawerMounted && !drawerClosing ? "true" : "false"}
      data-expanded={mobileExpanded ? "true" : "false"}
    >
      {drawerMounted && (
        <section
          role="complementary"
          className="mentor-drawer mentor-dock-pane"
          data-state={drawerClosing ? "closing" : "open"}
          aria-hidden={drawerClosing ? "true" : undefined}
          inert={drawerClosing || undefined}
          aria-label={tx(`${mentorName} Uygulama İçi Ajan`, `${mentorName} In-App Agent`)}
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
              {tx("Çalışma kâğıdı, ekran görüntüsü veya PDF bırak", "Drop worksheet, screenshot, or PDF")}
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
                <div style={{ fontWeight: 800, fontSize: "var(--text-sm)" }}>
                  {mentorName} · {tx("Ajan", "Agent")}
                </div>
                <div className="row" style={{ gap: "0.3rem", marginTop: 2 }}>
                  <span
                    className="ai-dot"
                    data-online={aiOnline === true ? "true" : aiOnline === false ? "false" : undefined}
                  />
                  <span style={{ fontSize: "0.6875rem", color: "var(--ink-subtle)", fontWeight: 700 }}>
                    {IS_STATIC_MODE
                      ? aiOnline === false
                        ? tx("Bulut AI · Kurulum", "Cloud AI · Setup")
                        : `${tx("BULUT", "CLOUD")} · ${modelLabel}`
                      : `${webEnabled ? tx("WEB + ARAÇLAR", "WEB + TOOLS") : tx("YEREL", "LOCAL")} · ${modelLabel}${conversationId ? " · MEM" : ""}`}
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
                  title={tx(
                    "Canlı web araması, MCP araçları ve görsel üretimini aç/kapat",
                    "Toggle live web search, MCP tools & image generation",
                  )}
                >
                  <Globe size={11} />
                  {webEnabled ? tx("Web Açık", "Web ON") : tx("Web Kapalı", "Web OFF")}
                </button>
              )}
              {messages.length > 0 && (
                <button
                  type="button"
                  className="btn btn-ghost btn-icon"
                  style={{ minHeight: 30, width: 30 }}
                  onClick={resetChat}
                  title={tx("Yeni sohbet", "New conversation")}
                  aria-label={tx(`${mentorName} ile yeni sohbet başlat`, `Start new conversation with ${mentorName}`)}
                >
                  <RotateCcw size={14} />
                </button>
              )}
              <button
                type="button"
                className="btn btn-ghost btn-icon mentor-dock-expand-btn"
                style={{ minHeight: 30, width: 30 }}
                onClick={() => setMobileExpanded((v) => !v)}
                title={tx(mobileExpanded ? "Küçült" : "Genişlet", mobileExpanded ? "Compact height" : "Expand height")}
                aria-label={tx(mobileExpanded ? "Küçült" : "Genişlet", mobileExpanded ? "Compact height" : "Expand height")}
              >
                {mobileExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                style={{ minHeight: 30, width: 30 }}
                onClick={() => setOpen(false)}
                aria-label={tx(`${mentorName} panelini kapat`, `Close ${mentorName} drawer`)}
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <div className="mentor-ctxbar">
            <button
              type="button"
              className={`mentor-ctx-pill ${includeViewCtx ? "is-on" : ""}`}
              onClick={() => setIncludeViewCtx((v) => !v)}
              title={tx("Canlı ekran bağlamını aç/kapat", "Toggle live study context")}
            >
              <span className="mentor-ctx-dot" aria-hidden="true" />
              {includeViewCtx ? <Eye size={11} /> : <EyeOff size={11} />}
              <span className="mentor-ctx-txt">
                {includeViewCtx
                  ? `${tx("Canlı", "Live")}: ${contextHint || agentContext?.view || tx("Çalışma Ekranı", "Study View")}`
                  : tx("Ekran bağlamı kapalı", "Screen context off")}
              </span>
            </button>
          </div>

          <div
            style={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              gap: "0.4rem",
              padding: "0.38rem 0.85rem",
              borderBottom: "1px solid var(--border)",
              background: "var(--surface-recessed, rgba(0,0,0,0.04))",
            }}
          >
            {(() => {
              const agyList = modelChoices.filter((m) => m.provider === "agy");
              const apiList = modelChoices.filter((m) => m.provider === "gemini-api");
              const curSpec = parseModelSpec(effectiveModel, { fallback: IS_STATIC_MODE ? DEFAULT_CLOUD_MODEL : DEFAULT_LOCAL_MODEL });
              const selectVal = curSpec.provider === "gemini-api"
                ? `gemini-api:${curSpec.endpointModel}`
                : (agyList.some((m) => m.id === curSpec.id) ? curSpec.id : DEFAULT_LOCAL_MODEL);
              const supportedEfforts = getSupportedEffortsForModel(effectiveModel, modelChoices);
              const saveModel = (next: string) => {
                setSelectedModel(next);
                localStorage.setItem(
                  IS_STATIC_MODE ? "deutschdeck_cloud_model" : "deutschdeck_mentor_model",
                  next,
                );
              };
              return (
                <>
                  <span
                    className="mono"
                    style={{ fontSize: "0.6875rem", fontWeight: 700, color: "var(--ink-subtle)" }}
                  >
                    {tx("MODEL", "MODEL")}
                  </span>
                  <select
                    className="input mono"
                    aria-label={tx("AI modelini seç", "Select AI model")}
                    style={{ flex: 1, minWidth: 0, fontSize: "0.7rem", padding: "0.2rem 0.4rem", minHeight: 26 }}
                    value={selectVal}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val.startsWith("gemini-api:")) {
                        const eff = curSpec.provider === "gemini-api" && curSpec.effort ? curSpec.effort : "medium";
                        saveModel(`${val}@${eff}`);
                      } else {
                        saveModel(sanitizeModel(val));
                      }
                    }}
                  >
                    <optgroup label="PC Antigravity (agy)">
                      {agyList.map((m) => (
                        <option key={m.id} value={m.id}>{m.label}</option>
                      ))}
                    </optgroup>
                    <optgroup label="Gemini API">
                      {apiList.map((m) => (
                        <option key={m.id} value={m.id}>{m.label}</option>
                      ))}
                    </optgroup>
                  </select>
                  <select
                    className="input mono"
                    aria-label={tx("Düşünme seviyesi", "Thinking effort")}
                    title={tx("Düşünme / efor seviyesi", "Thinking / effort level")}
                    style={{ width: 82, flexShrink: 0, fontSize: "0.7rem", padding: "0.2rem 0.35rem", minHeight: 26 }}
                    value={supportedEfforts.length ? (curSpec.effort || supportedEfforts[0]) : ""}
                    disabled={!supportedEfforts.length}
                    onChange={(e) => {
                      const nextEff = e.target.value as ApiEffortLevel;
                      saveModel(applyEffortToModelId(effectiveModel, nextEff, modelChoices));
                    }}
                  >
                    {!supportedEfforts.length
                      ? <option value="">—</option>
                      : supportedEfforts.map((eff) => <option key={eff} value={eff}>{eff}</option>)}
                  </select>
                </>
              );
            })()}
          </div>

          <div
            ref={bodyRef}
            className="mentor-drawer-body"
            role="log"
            aria-live="polite"
            onScroll={() => {
              const el = bodyRef.current;
              if (!el) return;
              const top = el.scrollTop;
              const near = isNearBottom();
              if (near) {
                scrollStickRef.current = true;
                setShowJumpToLatest(false);
              } else if (performance.now() >= ignoreScrollUntilRef.current && top < lastScrollTopRef.current - 3) {
                scrollStickRef.current = false;
                setShowJumpToLatest(messages.length > 0);
              } else if (!scrollStickRef.current && messages.length > 0) {
                setShowJumpToLatest(true);
              }
              lastScrollTopRef.current = top;
            }}
          >
            {messages.length === 0 && (
              <div className="stack-sm">
                <div className="mentor-msg-bot">
                  <p style={{ fontWeight: 600 }}>
                    {tx(
                      "Dilbilgisi sorabilir veya DeutschDeck'i doğrudan yönetebilirsin: sayfa aç, filtrele, deneme başlat, Almanca okut veya hata defterini incele.",
                      "Ask German B1 questions or control DeutschDeck directly: navigate, filter, launch exams, speak German, or inspect your mistakes.",
                    )}
                  </p>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                    {tx(
                      "Silme ve sıfırlama gibi riskli işlemler için her zaman satır içi onay kartı gösterilir.",
                      "Destructive actions like deleting mistakes or resetting progress always require inline confirmation.",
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
                    {tx("Hızlı Komutlar", "Quick Prompts")}
                  </span>
                  <div className="row" style={{ gap: "0.35rem" }}>
                    {quickPrompts.map((chip) => (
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
                        {mentorName} · {(elapsedMs / 1000).toFixed(1)} {tx("sn", "s")}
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
                          <Square size={10} fill="currentColor" aria-hidden="true" /> {tx("Durdur", "Stop")}
                        </button>
                      )}
                    </div>
                  )}

                  {m.actions && m.actions.length > 0 && (
                    <div className="stack-sm" style={{ gap: "0.35rem", marginBottom: m.text ? "0.35rem" : 0 }}>
                      {m.actions.map((act) => {
                        const label = getAgentToolLabel(act.name, lang);
                        const hasDetails = Boolean(act.error || act.data || Object.keys(act.args || {}).length > 0);
                        return (
                          <div
                            key={act.id}
                            style={{
                              borderRadius: "var(--radius-sm)",
                              border: `1px solid ${
                                act.status === "success"
                                  ? "color-mix(in srgb, var(--success) 50%, transparent)"
                                  : act.status === "error"
                                    ? "color-mix(in srgb, var(--danger) 55%, transparent)"
                                    : act.status === "confirm_pending"
                                      ? "var(--accent-gold)"
                                      : "var(--border-strong)"
                              }`,
                              background:
                                act.status === "success"
                                  ? "var(--success-soft)"
                                  : act.status === "error"
                                    ? "var(--danger-soft)"
                                    : act.status === "confirm_pending"
                                      ? "var(--accent-gold-soft)"
                                      : "var(--bg-recessed)",
                              padding: "0.36rem 0.55rem",
                              fontSize: "0.73rem",
                            }}
                          >
                            <div className="row" style={{ gap: "0.4rem", justifyContent: "space-between", flexWrap: "nowrap" }}>
                              <div className="row" style={{ gap: "0.38rem", minWidth: 0, flex: 1 }}>
                                {act.status === "running" && <Loader2 size={13} className="spin" aria-hidden="true" />}
                                {act.status === "success" && <Check size={13} style={{ color: "var(--success)", flexShrink: 0 }} aria-hidden="true" />}
                                {act.status === "error" && <XCircle size={13} style={{ color: "var(--danger)", flexShrink: 0 }} aria-hidden="true" />}
                                {act.status === "confirm_pending" && <ShieldAlert size={13} style={{ color: "var(--accent-gold-ink)", flexShrink: 0 }} aria-hidden="true" />}
                                {act.status === "cancelled" && <X size={13} style={{ color: "var(--ink-subtle)", flexShrink: 0 }} aria-hidden="true" />}
                                <div style={{ minWidth: 0 }}>
                                  <strong style={{ fontSize: "0.72rem" }}>{label}</strong>
                                  {act.summary && (
                                    <span style={{ display: "block", color: "var(--ink-muted)", fontSize: "0.69rem", lineHeight: 1.3 }}>
                                      {act.summary}
                                    </span>
                                  )}
                                </div>
                              </div>
                              {hasDetails && (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  style={{ minHeight: 20, padding: "0 0.25rem", fontSize: "0.66rem" }}
                                  onClick={() => toggleActionExpanded(m.id, act.id)}
                                  aria-expanded={Boolean(act.expanded)}
                                >
                                  {act.expanded ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
                                  {tx("Detay", "Details")}
                                </button>
                              )}
                            </div>
                            {act.expanded && (
                              <pre
                                className="mono"
                                style={{
                                  margin: "0.35rem 0 0",
                                  padding: "0.4rem",
                                  borderRadius: 4,
                                  background: "rgba(0,0,0,0.08)",
                                  fontSize: "0.64rem",
                                  overflowX: "auto",
                                  maxHeight: 150,
                                }}
                              >
                                {JSON.stringify(
                                  {
                                    args: act.args,
                                    ...(act.error ? { error: act.error } : {}),
                                    ...(act.data !== undefined ? { data: act.data } : {}),
                                  },
                                  null,
                                  2,
                                )}
                              </pre>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {m.streaming && !m.text ? (
                    <div className="row" style={{ gap: "0.45rem", color: "var(--ink-muted)" }}>
                      <Loader2 size={15} className="spin" aria-hidden="true" />
                      <span style={{ fontSize: "var(--text-xs)", fontWeight: 600 }}>
                        {m.phase || tx(`Düşünüyor (${modelLabel})…`, `Thinking (${modelLabel})…`)}
                      </span>
                    </div>
                  ) : m.reply?.markdown || m.streaming || m.text ? (
                    <StreamingMarkdown
                      text={stripAppActionBlocks(m.reply?.markdown || m.text || "", Boolean(m.streaming))}
                      isStreaming={Boolean(m.streaming)}
                      onOpenImage={setLightbox}
                    />
                  ) : null}

                  {pendingConfirm && pendingConfirm.msgId === m.id && (
                    <div
                      role="alertdialog"
                      aria-label={tx("Onay gerekiyor", "Confirmation required")}
                      style={{
                        marginTop: "0.45rem",
                        padding: "0.65rem 0.75rem",
                        borderRadius: "var(--radius-md)",
                        border: "1.5px solid var(--danger)",
                        background: "var(--danger-soft)",
                        display: "flex",
                        flexDirection: "column",
                        gap: "0.45rem",
                      }}
                    >
                      {pendingConfirm.pendingCalls.map((call) => {
                        const info = describeConfirmAction(call, lang);
                        return (
                          <div key={call.id}>
                            <div className="row" style={{ gap: "0.35rem", color: "var(--danger)", fontWeight: 800, fontSize: "0.78rem" }}>
                              <ShieldAlert size={15} aria-hidden="true" />
                              <span>{info.title}</span>
                            </div>
                            <p style={{ margin: "0.2rem 0 0", fontSize: "0.73rem", color: "var(--ink)" }}>
                              {info.body}
                            </p>
                          </div>
                        );
                      })}
                      <div className="row" style={{ gap: "0.45rem" }}>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={loading}
                          onClick={() => void handleConfirmDecision(true)}
                        >
                          <Check size={13} aria-hidden="true" />
                          {tx("Onayla", "Confirm")}
                        </button>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          disabled={loading}
                          onClick={() => void handleConfirmDecision(false)}
                        >
                          <X size={13} aria-hidden="true" />
                          {tx("İptal", "Cancel")}
                        </button>
                      </div>
                    </div>
                  )}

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
                            {tx("DURDURULDU", "STOPPED")}
                          </span>
                        )}
                        <span
                          className="mono"
                          style={{ fontSize: "0.6875rem", color: "var(--ink-subtle)" }}
                          title={
                            m.reply.firstTokenMs
                              ? tx(
                                  `İlk yanıt: ${(m.reply.firstTokenMs / 1000).toFixed(1)} sn`,
                                  `First token: ${(m.reply.firstTokenMs / 1000).toFixed(1)}s`,
                                )
                              : undefined
                          }
                        >
                          {(m.reply.durationMs / 1000).toFixed(1)} {tx("sn", "s")}
                        </span>
                      </div>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ width: 24, minHeight: 24 }}
                        title={tx("Yanıtı kopyala", "Copy answer")}
                        aria-label={tx("Yanıtı kopyala", "Copy answer")}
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
                      {tx("Tekrar Dene", "Retry")}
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
                      {IS_STATIC_MODE
                        ? tx("Bulut AI Ayarlarını Aç", "Open Cloud AI Settings")
                        : tx("Yerel agy Ayarlarını Aç", "Open Local agy Settings")}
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
                aria-label={tx("En son mesaja in", "Scroll to latest message")}
              >
                <ArrowDown size={12} aria-hidden="true" />
                {loading ? tx("Akıyor…", "Streaming…") : tx("En Son", "Latest")}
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
                      aria-label={tx(`${att.name} ekini kaldır`, `Remove attachment ${att.name}`)}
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
                    aria-label={tx("Dosya veya görsel ekle", "Attach file or image")}
                    title={tx(
                      "Çalışma kâğıdı, fotoğraf, el yazısı mektup, PDF veya ses ekle (ya da Ctrl+V)",
                      "Attach worksheet, photo, handwritten Brief, PDF, or audio (or Ctrl+V)",
                    )}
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
                    ? tx("Yükleniyor…", "Uploading…")
                    : tx("Soru sor veya komut ver…", "Ask a question or run an action…")
                }
                aria-label={tx(`${mentorName}'a soru sor veya komut ver`, `Ask ${mentorName} a question or command`)}
              />
              <button
                type="submit"
                className="btn btn-primary btn-icon"
                disabled={loading || uploading || (!input.trim() && attachments.length === 0)}
                aria-label={tx("Gönder", "Send")}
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
                  <Download size={12} /> {tx("Kaydet", "Save")}
                </a>
                <button
                  type="button"
                  aria-label={tx("Görsel önizlemeyi kapat", "Close image preview")}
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

      {!hideFab && (
      <button
        type="button"
        className="mentor-fab"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={
          open
            ? tx(`${mentorName}'ı kapat`, `Close ${mentorName}`)
            : tx(`AI Tutor'a Sor (${modelLabel})`, `Ask ${mentorName} (${modelLabel})`)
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
              ? `${tx("AI TUTOR'A SOR", "ASK AI")} · ${IS_STATIC_MODE && aiOnline === false ? tx("KURULUM", "SETUP") : modelLabel}`
              : `Meister · ${IS_STATIC_MODE && aiOnline === false ? tx("Kurulum", "Setup AI") : modelLabel}`}
          </span>
          <span
            style={{
              fontSize: "0.6875rem",
              color: isStandard ? "inherit" : "var(--accent-gold-ink)",
              opacity: isStandard ? 0.78 : 1,
              fontWeight: 700,
            }}
          >
            {IS_STATIC_MODE
              ? tx("Ajan · Soru ve Komut", "Agent · Q&A & Actions")
              : tx("Ajan · Web · Dosya · Görsel", "Agent · Web · Upload · Images")}
          </span>
        </span>
      </button>
      )}
    </div>
  );
};
