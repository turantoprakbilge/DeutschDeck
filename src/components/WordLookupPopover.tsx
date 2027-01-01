import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Copy,
  Loader2,
  Sparkles,
  Volume2,
  X,
} from "lucide-react";
import type { WordLookupResult } from "../../shared/types.ts";
import {
  extractSurroundingSentence,
  isValidLookupText,
  sanitizeLookupText,
} from "../../shared/wordLookup.ts";
import { emitAppAction } from "../lib/actionBus.ts";
import {
  WORD_LOOKUP_PREF_EVENT,
  getCachedWordLookup,
  lookupGermanWord,
  pronounceGermanWord,
  readWordLookupEnabled,
  stopWordPronunciation,
} from "../lib/wordLookup.ts";

interface AnchorRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  height: number;
}

interface ActiveLookup {
  word: string;
  context: string;
  rect: AnchorRect;
  status: "loading" | "ready" | "error";
  result: WordLookupResult | null;
  error: string | null;
  requestId: number;
}

interface ComputedPos {
  top: number;
  left: number;
  arrowLeft: number;
  placement: "below" | "above" | "sheet";
}

const SKIP_SELECTOR = [
  "input",
  "textarea",
  "[contenteditable]",
  ".word-lookup-popover",
  "[data-no-word-lookup='true']",
].join(",");

const BLOCK_SELECTOR = [
  "p",
  "li",
  "td",
  "th",
  "h1",
  "h2",
  "h3",
  "h4",
  "blockquote",
  "label",
  "button",
  "summary",
  "article",
  "div.reading-text",
  "div.option-card",
  "div.dd-ad-card",
  "div.cs-example",
  "div.mentor-msg-bot",
  "div.mentor-msg-user",
  "div.feedback-panel",
].join(",");

const POPOVER_MAX_WIDTH = 336;
const VIEWPORT_MARGIN = 12;

function isEditableOrIgnored(node: Node | null): boolean {
  if (!node) return true;
  const el =
    node.nodeType === Node.ELEMENT_NODE
      ? (node as Element)
      : node.parentElement;
  if (!el) return true;
  return Boolean(el.closest(SKIP_SELECTOR));
}

function getSelectionAnchorRect(range: Range): AnchorRect | null {
  const rects = Array.from(range.getClientRects()).filter(
    (r) => r.width > 0.5 && r.height > 0.5,
  );
  if (rects.length > 0) {
    // Use union horizontal bounds across the final line rect so wrapping looks natural
    const last = rects[rects.length - 1];
    const first = rects[0];
    if (rects.length === 1) {
      return {
        left: first.left,
        right: first.right,
        top: first.top,
        bottom: first.bottom,
        width: first.width,
        height: first.height,
      };
    }
    return {
      left: Math.min(first.left, last.left),
      right: Math.max(first.right, last.right),
      top: Math.min(first.top, last.top),
      bottom: Math.max(first.bottom, last.bottom),
      width: Math.max(first.right, last.right) - Math.min(first.left, last.left),
      height: Math.max(first.bottom, last.bottom) - Math.min(first.top, last.top),
    };
  }
  const bounding = range.getBoundingClientRect();
  if (bounding.width > 0.5 && bounding.height > 0.5) {
    return {
      left: bounding.left,
      right: bounding.right,
      top: bounding.top,
      bottom: bounding.bottom,
      width: bounding.width,
      height: bounding.height,
    };
  }
  return null;
}

function extractContextFromRange(range: Range): string {
  const baseEl =
    range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? (range.commonAncestorContainer as Element)
      : range.commonAncestorContainer.parentElement;
  if (!baseEl) return "";
  const blockEl = baseEl.closest(BLOCK_SELECTOR) ?? baseEl;
  const fullText = blockEl.textContent ?? "";
  if (!fullText.trim() || fullText.length > 4000) {
    return sanitizeLookupText(range.toString());
  }
  try {
    const preRange = document.createRange();
    preRange.selectNodeContents(blockEl);
    preRange.setEnd(range.startContainer, range.startOffset);
    const startOffset = preRange.toString().length;
    const endOffset = startOffset + range.toString().length;
    return extractSurroundingSentence(fullText, startOffset, endOffset);
  } catch {
    return extractSurroundingSentence(fullText, 0, Math.min(fullText.length, 120));
  }
}

function isAndroidOrCoarse(): boolean {
  if (typeof window === "undefined") return false;
  if (document.documentElement.dataset.platform === "android") return true;
  if (window.matchMedia?.("(pointer: coarse)").matches) return true;
  return false;
}

function supportsNativePopover(el: HTMLElement | null): boolean {
  return Boolean(el && typeof (el as HTMLElement & { showPopover?: () => void }).showPopover === "function");
}

function getTopOpenDialog(): HTMLDialogElement | null {
  if (typeof document === "undefined") return null;
  const dialogs = document.querySelectorAll<HTMLDialogElement>("dialog[open]");
  return dialogs.length > 0 ? dialogs[dialogs.length - 1] : null;
}

function computePopoverPosition(
  rect: AnchorRect,
  popoverWidth: number,
  popoverHeight: number,
  hasOpenDialog: boolean,
): ComputedPos {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const coarse = isAndroidOrCoarse();
  const isCompactMobile = vw <= 560 && coarse;
  const centerX = rect.left + rect.width / 2;

  const minLeft = VIEWPORT_MARGIN;
  const maxLeft = Math.max(VIEWPORT_MARGIN, vw - popoverWidth - VIEWPORT_MARGIN);
  const clampedLeft = Math.min(maxLeft, Math.max(minLeft, centerX - popoverWidth / 2));
  const arrowLeft = Math.min(
    popoverWidth - 20,
    Math.max(20, centerX - clampedLeft),
  );

  // Reserve extra vertical room on mobile bottom nav (when no modal covers it)
  const bottomReserve =
    coarse && !hasOpenDialog && vw <= 900 ? 78 : VIEWPORT_MARGIN;
  const topReserve =
    document.documentElement.dataset.platform === "android" ? 42 : VIEWPORT_MARGIN;

  const gap = coarse ? 14 : 10;
  const spaceBelow = vh - bottomReserve - rect.bottom - gap;
  const spaceAbove = rect.top - topReserve - gap;

  // On Android/touch, strongly prefer below the selection so OS Copy/Share pill above stays clear!
  if (spaceBelow >= popoverHeight) {
    return {
      top: Math.round(rect.bottom + gap),
      left: Math.round(clampedLeft),
      arrowLeft: Math.round(arrowLeft),
      placement: "below",
    };
  }

  if (isCompactMobile) {
    // Dock cleanly above bottom nav / safe area without obscuring native Copy/Share bar
    return {
      top: Math.max(topReserve, Math.round(vh - bottomReserve - popoverHeight - 6)),
      left: Math.round(Math.max(VIEWPORT_MARGIN, (vw - popoverWidth) / 2)),
      arrowLeft: Math.round(popoverWidth / 2),
      placement: "sheet",
    };
  }

  if (spaceAbove >= popoverHeight || spaceAbove > spaceBelow) {
    return {
      top: Math.max(topReserve, Math.round(rect.top - popoverHeight - gap)),
      left: Math.round(clampedLeft),
      arrowLeft: Math.round(arrowLeft),
      placement: "above",
    };
  }

  return {
    top: Math.max(
      topReserve,
      Math.min(vh - bottomReserve - popoverHeight, Math.round(rect.bottom + gap)),
    ),
    left: Math.round(clampedLeft),
    arrowLeft: Math.round(arrowLeft),
    placement: "below",
  };
}

export const WordLookupPopover: React.FC = () => {
  const [enabled, setEnabled] = useState<boolean>(readWordLookupEnabled);
  const [lookup, setLookup] = useState<ActiveLookup | null>(null);
  const [pos, setPos] = useState<ComputedPos | null>(null);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [portalTarget, setPortalTarget] = useState<HTMLElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  const popoverRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);
  const lastMouseUpAtRef = useRef(0);
  const interactingInsideRef = useRef(false);
  const activeKeyRef = useRef<string>("");
  const currentRangeRef = useRef<Range | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  const closePopover = useCallback((clearAudio = true) => {
    abortRef.current?.abort();
    abortRef.current = null;
    activeKeyRef.current = "";
    currentRangeRef.current = null;
    setLookup(null);
    setPos(null);
    setCopied(false);
    if (clearAudio) {
      stopWordPronunciation();
      setSpeaking(false);
    }
    const el = popoverRef.current;
    if (el && supportsNativePopover(el)) {
      try {
        (el as HTMLDivElement & { hidePopover?: () => void }).hidePopover?.();
      } catch {
        // already hidden
      }
    }
  }, []);

  // Sync enabled preference from Settings
  useEffect(() => {
    const onPref = (ev: Event) => {
      const next = (ev as CustomEvent<{ enabled?: boolean }>)?.detail?.enabled;
      const resolved = typeof next === "boolean" ? next : readWordLookupEnabled();
      setEnabled(resolved);
      if (!resolved) closePopover();
    };
    window.addEventListener(WORD_LOOKUP_PREF_EVENT, onPref);
    return () => window.removeEventListener(WORD_LOOKUP_PREF_EVENT, onPref);
  }, [closePopover]);

  // Decide portal host (prefer document.body with native popover="manual" top-layer!)
  useEffect(() => {
    if (typeof document === "undefined") return;
    const probe = document.createElement("div");
    const hasPopover = typeof (probe as HTMLDivElement & { showPopover?: () => void }).showPopover === "function";
    if (hasPopover) {
      setFallbackMode(false);
      setPortalTarget(document.body);
    } else {
      setFallbackMode(true);
      setPortalTarget(getTopOpenDialog() ?? document.body);
    }
  }, []);

  // Keep fallback portal mounted inside topmost open <dialog>
  useEffect(() => {
    if (!fallbackMode || !lookup) return;
    const syncHost = () => {
      setPortalTarget(getTopOpenDialog() ?? document.body);
    };
    syncHost();
    const observer = new MutationObserver(syncHost);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ["open"],
      subtree: true,
      childList: true,
    });
    return () => observer.disconnect();
  }, [fallbackMode, lookup]);

  const lookupOpen = lookup !== null;
  const lookupRequestId = lookup?.requestId ?? 0;

  // Promote native popover="manual" to top of browser top layer whenever lookup opens
  useLayoutEffect(() => {
    if (!lookupOpen || fallbackMode) return;
    const el = popoverRef.current;
    if (!el || !supportsNativePopover(el)) return;
    const popEl = el as HTMLDivElement & {
      showPopover: () => void;
      hidePopover: () => void;
    };
    try {
      popEl.hidePopover();
    } catch {
      // not open
    }
    try {
      popEl.showPopover();
    } catch {
      // fallback silently if element detached
    }
  }, [lookupOpen, lookupRequestId, fallbackMode]);

  const recalcPosition = useCallback((anchor: AnchorRect) => {
    const el = popoverRef.current;
    const width = el?.offsetWidth || Math.min(POPOVER_MAX_WIDTH, window.innerWidth - VIEWPORT_MARGIN * 2);
    const height = el?.offsetHeight || 160;
    const openDialog = getTopOpenDialog();
    const computed = computePopoverPosition(anchor, width, height, Boolean(openDialog));

    // Compensate if fallback-portaled inside a transformed <dialog>
    if (fallbackMode && openDialog && portalTarget === openDialog) {
      const dlgRect = openDialog.getBoundingClientRect();
      computed.top -= Math.round(dlgRect.top);
      computed.left -= Math.round(dlgRect.left);
    }
    setPos(computed);
  }, [fallbackMode, portalTarget]);

  // Reposition whenever popover opens, loads, errors, or resizes
  useLayoutEffect(() => {
    if (!lookup) return;
    recalcPosition(lookup.rect);
  }, [lookup, recalcPosition]);

  const triggerLookupFromSelection = useCallback(
    (source: "mouse" | "selection") => {
      if (!enabled) return;
      if (interactingInsideRef.current) return;

      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0 || sel.isCollapsed) {
        if (source === "selection" && lookup && !interactingInsideRef.current) {
          closePopover(false);
        }
        return;
      }

      const range = sel.getRangeAt(0);
      if (
        isEditableOrIgnored(range.commonAncestorContainer) ||
        isEditableOrIgnored(sel.anchorNode) ||
        isEditableOrIgnored(sel.focusNode)
      ) {
        return;
      }

      const rawText = sel.toString();
      const cleanWord = sanitizeLookupText(rawText);
      if (!isValidLookupText(cleanWord)) return;

      const rect = getSelectionAnchorRect(range);
      if (!rect) return;

      const context = extractContextFromRange(range);
      const dedupeKey = `${cleanWord}::${context.slice(0, 120)}`;
      if (activeKeyRef.current === dedupeKey && lookup) {
        currentRangeRef.current = range.cloneRange();
        recalcPosition(rect);
        return;
      }

      activeKeyRef.current = dedupeKey;
      currentRangeRef.current = range.cloneRange();
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      reqSeqRef.current += 1;
      const requestId = reqSeqRef.current;

      setCopied(false);
      stopWordPronunciation();
      setSpeaking(false);

      const cached = getCachedWordLookup(cleanWord, context);
      if (cached) {
        setLookup({
          word: cleanWord,
          context,
          rect,
          status: "ready",
          result: cached,
          error: null,
          requestId,
        });
        return;
      }

      setLookup({
        word: cleanWord,
        context,
        rect,
        status: "loading",
        result: null,
        error: null,
        requestId,
      });

      void lookupGermanWord(cleanWord, context, controller.signal)
        .then((res) => {
          if (reqSeqRef.current !== requestId || controller.signal.aborted) return;
          setLookup((prev) =>
            prev && prev.requestId === requestId
              ? { ...prev, status: "ready", result: res, error: null }
              : prev,
          );
        })
        .catch((err) => {
          if (reqSeqRef.current !== requestId || controller.signal.aborted) return;
          if (err instanceof DOMException && err.name === "AbortError") return;
          setLookup((prev) =>
            prev && prev.requestId === requestId
              ? {
                  ...prev,
                  status: "error",
                  error:
                    err instanceof Error
                      ? err.message
                      : "Could not look up this word right now.",
                }
              : prev,
          );
        });
    },
    [enabled, lookup, closePopover, recalcPosition],
  );

  // Global mouseup (instant Desktop drag/double-click) + selectionchange (Android touch handles & keyboard)
  useEffect(() => {
    if (!enabled) return;
    let mouseTimer: number | null = null;
    let selTimer: number | null = null;

    const onMouseUp = (ev: MouseEvent) => {
      if (ev.button !== 0) return;
      if (ev.target instanceof Element && ev.target.closest(".word-lookup-popover")) {
        return;
      }
      lastMouseUpAtRef.current = Date.now();
      if (mouseTimer !== null) window.clearTimeout(mouseTimer);
      mouseTimer = window.setTimeout(() => {
        mouseTimer = null;
        triggerLookupFromSelection("mouse");
      }, 28);
    };

    const onSelectionChange = () => {
      // Skip duplicate selectionchange immediately after mouseup handled it
      if (Date.now() - lastMouseUpAtRef.current < 120) return;
      if (interactingInsideRef.current) return;
      if (selTimer !== null) window.clearTimeout(selTimer);
      const delay = isAndroidOrCoarse() ? 320 : 220;
      selTimer = window.setTimeout(() => {
        selTimer = null;
        triggerLookupFromSelection("selection");
      }, delay);
    };

    document.addEventListener("mouseup", onMouseUp, false);
    document.addEventListener("selectionchange", onSelectionChange, false);
    return () => {
      document.removeEventListener("mouseup", onMouseUp, false);
      document.removeEventListener("selectionchange", onSelectionChange, false);
      if (mouseTimer !== null) window.clearTimeout(mouseTimer);
      if (selTimer !== null) window.clearTimeout(selTimer);
    };
  }, [enabled, triggerLookupFromSelection]);

  // Dismiss on outside pointerdown or Escape (capture phase so underlying <dialog> stays open!)
  useEffect(() => {
    if (!lookup) return;

    const onPointerDown = (ev: PointerEvent) => {
      const target = ev.target;
      if (target instanceof Element && target.closest(".word-lookup-popover")) {
        interactingInsideRef.current = true;
        window.setTimeout(() => {
          interactingInsideRef.current = false;
        }, 400);
        return;
      }
      closePopover(true);
    };

    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        ev.preventDefault();
        ev.stopPropagation();
        closePopover(true);
      }
    };

    let rafId: number | null = null;
    const onScrollOrResize = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = null;
        const range = currentRangeRef.current;
        if (!range) return;
        const nextRect = getSelectionAnchorRect(range);
        if (!nextRect || nextRect.bottom < -10 || nextRect.top > window.innerHeight + 10) {
          closePopover(false);
          return;
        }
        recalcPosition(nextRect);
      });
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize, false);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize, false);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [lookup, closePopover, recalcPosition]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      stopWordPronunciation();
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleSpeak = useCallback(() => {
    if (!lookup) return;
    const targetText = lookup.result?.lemma || lookup.word;
    setSpeaking(true);
    void pronounceGermanWord(targetText, () => setSpeaking(false));
  }, [lookup]);

  const handleCopy = useCallback(() => {
    if (!lookup) return;
    const parts: string[] = [];
    if (lookup.result) {
      parts.push(lookup.result.lemma);
      if (lookup.result.plural) parts.push(`pl. ${lookup.result.plural}`);
      if (lookup.result.verbForms) parts.push(`(${lookup.result.verbForms})`);
      parts.push(`— ${lookup.result.translationEn}`);
    } else {
      parts.push(lookup.word);
    }
    const text = parts.join(" ");
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopied(true);
    if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopied(false), 1600);
  }, [lookup]);

  const handleAskTutor = useCallback(() => {
    if (!lookup) return;
    const ctxSnippet =
      lookup.context && lookup.context.toLowerCase() !== lookup.word.toLowerCase()
        ? ` in the sentence: "${lookup.context}"`
        : "";
    const prompt = `Explain the German word/phrase "${lookup.word}"${ctxSnippet} in English (meaning, grammar, article/conjugation, and a quick telc B1 example).`;
    closePopover(true);
    emitAppAction("mentor-ask", { prompt, autoSend: false });
  }, [lookup, closePopover]);

  if (!enabled || !lookup || !portalTarget) return null;

  const r = lookup.result;
  const articleTone = r?.article || "";
  const sourceLabel =
    r?.source === "cache"
      ? "Cached"
      : r?.source === "wiktionary"
        ? "Wiktionary"
        : r?.source === "ai"
          ? "AI"
          : "";

  const popoverNode = (
    <div
      ref={popoverRef}
      {...(!fallbackMode ? ({ popover: "manual" } as Record<string, string>) : {})}
      className="word-lookup-popover"
      data-placement={pos?.placement ?? "below"}
      data-article={articleTone || undefined}
      role="dialog"
      aria-label={`English info for ${lookup.word}`}
      style={{
        top: pos ? `${pos.top}px` : "-9999px",
        left: pos ? `${pos.left}px` : "-9999px",
        opacity: pos ? 1 : 0,
        ["--wl-arrow-left" as string]: pos ? `${pos.arrowLeft}px` : "50%",
      }}
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      onMouseUp={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Header Badges + Controls */}
      <div className="wl-header">
        <div className="wl-badges">
          {r?.partOfSpeech && (
            <span className="wl-pos-badge">{r.partOfSpeech}</span>
          )}
          {r?.article && (
            <span className="wl-article-badge" data-article={r.article}>
              {r.article}
            </span>
          )}
          {r?.cefrLevel && (
            <span className="wl-cefr-badge">{r.cefrLevel}</span>
          )}
          {lookup.status === "loading" && (
            <span className="wl-pos-badge wl-loading-pill">
              <Loader2 size={11} className="wl-spin" aria-hidden="true" />
              Looking up…
            </span>
          )}
        </div>
        <div className="wl-head-actions">
          <button
            type="button"
            className="wl-icon-btn"
            data-active={speaking ? "true" : undefined}
            onClick={handleSpeak}
            aria-label={`Pronounce ${r?.lemma || lookup.word}`}
            title="Pronounce in German"
          >
            <Volume2 size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="wl-icon-btn"
            onClick={() => closePopover(true)}
            aria-label="Close word info"
            title="Close (Esc)"
          >
            <X size={14} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Main Word / Lemma */}
      <div className="wl-headword-block">
        <div className="wl-lemma" lang="de">
          {r?.lemma || lookup.word}
        </div>
        {r?.lemma &&
          r.lemma.toLowerCase() !== lookup.word.toLowerCase() && (
            <div className="wl-matched-form">
              from <span>“{lookup.word}”</span>
            </div>
          )}
        {r?.plural && (
          <div className="wl-morphology" lang="de">
            pl. {r.plural}
          </div>
        )}
        {r?.verbForms && (
          <div className="wl-morphology" lang="de">
            {r.verbForms}
          </div>
        )}
      </div>

      {/* Body */}
      {lookup.status === "loading" && (
        <div className="wl-skeleton" aria-busy="true">
          <div className="wl-skel-line wl-skel-lg" />
          <div className="wl-skel-line wl-skel-md" />
          <div className="wl-skel-line wl-skel-sm" />
        </div>
      )}

      {lookup.status === "error" && (
        <div className="wl-error-box">
          {lookup.error || "Could not load translation."}
        </div>
      )}

      {lookup.status === "ready" && r && (
        <div className="wl-body">
          <div className="wl-translation">{r.translationEn}</div>

          {r.contextMeaning && (
            <div className="wl-context">
              <span className="wl-section-label">In context:</span>{" "}
              {r.contextMeaning}
            </div>
          )}

          {r.grammarNote && (
            <div className="wl-grammar-note">{r.grammarNote}</div>
          )}

          {r.exampleDe && (
            <div className="wl-example">
              <div className="wl-example-de" lang="de">
                {r.exampleDe}
              </div>
              {r.exampleEn && (
                <div className="wl-example-en">{r.exampleEn}</div>
              )}
            </div>
          )}

          {r.synonymsDe && r.synonymsDe.length > 0 && (
            <div className="wl-synonyms">
              <span className="wl-section-label">Syn:</span>{" "}
              <span lang="de">{r.synonymsDe.join(", ")}</span>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="wl-footer">
        <button
          type="button"
          className="wl-action-btn wl-action-primary"
          onClick={handleAskTutor}
        >
          <Sparkles size={12} aria-hidden="true" />
          <span>Ask AI Tutor</span>
        </button>

        <div className="wl-footer-right">
          {sourceLabel && <span className="wl-source-tag">{sourceLabel}</span>}
          <button
            type="button"
            className="wl-action-btn"
            onClick={handleCopy}
            title="Copy translation"
          >
            {copied ? (
              <>
                <Check size={12} aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy size={12} aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(popoverNode, portalTarget);
};
