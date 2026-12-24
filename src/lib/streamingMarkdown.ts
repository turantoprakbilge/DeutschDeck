/**
 * Pure, dependency-free, non-mutating streaming Markdown stabilizer,
 * incremental block parser, and inline AST tokenizer.
 *
 * Security:
 * - Zero HTML injection: outputs structured AST tokens rendered as React elements.
 * - Strict URL allowlists (http:, https:, mailto: for links; http:, https:,
 *   /api/ai/media/, and raster data:image/* for images — blocks svg+xml & javascript:).
 * - Unicode-aware word boundaries (\p{L}\p{N}) so German (ä ö ü ß) and Turkish
 *   (ş ğ ı İ ç ö ü) text plus snake_case identifiers stay accurate.
 */

export type TableAlign = "left" | "center" | "right" | null;

export interface MarkdownListItem {
  text: string;
  checked?: boolean;
  children: MarkdownBlock[];
}

export type MarkdownBlock =
  | { kind: "code"; raw: string; isComplete: boolean; lang: string; code: string; closed: boolean }
  | { kind: "heading"; raw: string; isComplete: boolean; level: 1 | 2 | 3 | 4 | 5 | 6; text: string }
  | { kind: "hr"; raw: string; isComplete: boolean }
  | { kind: "blockquote"; raw: string; isComplete: boolean; children: MarkdownBlock[] }
  | { kind: "list"; raw: string; isComplete: boolean; ordered: boolean; start: number; items: MarkdownListItem[] }
  | {
      kind: "table";
      raw: string;
      isComplete: boolean;
      headers: string[];
      alignments: TableAlign[];
      rows: string[][];
      isPartial: boolean;
    }
  | { kind: "paragraph"; raw: string; isComplete: boolean; text: string };

export type InlineToken =
  | { type: "text"; value: string }
  | { type: "br" }
  | { type: "code"; value: string }
  | { type: "strong"; children: InlineToken[] }
  | { type: "em"; children: InlineToken[] }
  | { type: "strike"; children: InlineToken[] }
  | { type: "link"; href: string; label: string; children: InlineToken[]; isAutolink?: boolean }
  | { type: "image"; src: string; alt: string }
  | { type: "pendingLink"; label: string }
  | { type: "pendingImage"; alt: string };

const WORD_CHAR_RE = /[\p{L}\p{N}]/u;
const FENCE_OPEN_RE = /^ {0,3}(`{3,}|~{3,})([^`\n]*)$/;
const HEADING_RE = /^ {0,3}(#{1,6})(?:\s+(.*?))?\s*$/;
const HR_RE = /^ {0,3}(?:(?:\*\s*){3,}|(?:-\s*){3,}|(?:_\s*){3,})$/;
const BLOCKQUOTE_RE = /^ {0,3}>\s?(.*)$/;
const UNORDERED_ITEM_RE = /^(\s*)([-*+•])\s+(.*)$/;
const ORDERED_ITEM_RE = /^(\s*)(\d{1,9})[.)]\s+(.*)$/;
const TASK_PREFIX_RE = /^\[([ xX])\]\s+(.*)$/;
const TABLE_SEP_RE = /^\s*\|?\s*:?-{1,}:?\s*(?:\|\s*:?-{1,}:?\s*)*\|?\s*$/;
const TABLE_PARTIAL_SEP_RE = /^\s*\|[\s|:-]*$/;

export function safeMarkdownHref(rawUrl: string): string | null {
  const s = String(rawUrl || "").trim();
  if (!s) return null;
  // Block control chars / whitespace inside protocol
  if (/[\u0000-\u001F\u007F]/.test(s)) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+/i.test(s)) return s;
  return null;
}

export function safeMarkdownImageSrc(rawUrl: string): string | null {
  const s = String(rawUrl || "").trim();
  if (!s) return null;
  if (/[\u0000-\u001F\u007F]/.test(s)) return null;
  if (/^https?:\/\//i.test(s)) return s;
  if (/^\/api\/ai\/media\/[a-zA-Z0-9._%-]+$/i.test(s)) return s;
  if (/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[a-zA-Z0-9+/=]+$/i.test(s)) return s;
  return null;
}

export function formatLinkLabel(rawUrl: string): string {
  const clean = String(rawUrl || "").trim();
  if (/^mailto:/i.test(clean)) {
    return clean.slice(7);
  }
  try {
    const u = new URL(clean);
    const out =
      u.hostname.replace(/^www\./i, "") + (u.pathname && u.pathname !== "/" ? u.pathname : "");
    return out.length > 46 ? `${out.slice(0, 43)}…` : out;
  } catch {
    const stripped = clean.replace(/^https?:\/\/(www\.)?/i, "");
    return stripped.length > 46 ? `${stripped.slice(0, 43)}…` : stripped;
  }
}

function isWordChar(ch: string | undefined): boolean {
  return Boolean(ch && WORD_CHAR_RE.test(ch));
}

function isWhitespace(ch: string | undefined): boolean {
  return !ch || /\s/.test(ch);
}

function isFenceClose(line: string, fenceChar: "`" | "~", fenceLen: number): boolean {
  const m = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line);
  if (!m) return false;
  return m[1][0] === fenceChar && m[1].length >= fenceLen;
}

function countUnescapedPipes(line: string): number {
  let count = 0;
  for (let i = 0; i < line.length; i++) {
    if (line[i] === "\\" && i + 1 < line.length) {
      i++;
      continue;
    }
    if (line[i] === "|") count++;
  }
  return count;
}

function splitTableRow(line: string): string[] {
  const trimmed = line.trim();
  const rawCells: string[] = [];
  let start = 0;
  let end = trimmed.length;
  if (trimmed.startsWith("|")) start = 1;
  if (trimmed.endsWith("|") && (end < 2 || trimmed[end - 2] !== "\\")) end -= 1;

  let cur = "";
  let inCodeTicks = 0;
  for (let i = start; i < end; i++) {
    const ch = trimmed[i];
    if (ch === "\\" && i + 1 < end && trimmed[i + 1] === "|") {
      cur += "|";
      i++;
      continue;
    }
    if (ch === "`") {
      let run = 0;
      while (i + run < end && trimmed[i + run] === "`") run++;
      if (inCodeTicks === 0) inCodeTicks = run;
      else if (inCodeTicks === run) inCodeTicks = 0;
      cur += trimmed.slice(i, i + run);
      i += run - 1;
      continue;
    }
    if (ch === "|" && inCodeTicks === 0) {
      rawCells.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  rawCells.push(cur.trim());
  return rawCells;
}

function parseTableAlignments(sepLine: string): TableAlign[] {
  return splitTableRow(sepLine).map((cell) => {
    const c = cell.trim();
    const left = c.startsWith(":");
    const right = c.endsWith(":");
    if (left && right) return "center";
    if (right) return "right";
    if (left) return "left";
    return null;
  });
}

function matchLinkDestination(
  src: string,
  parenOpenIdx: number,
): { dest: string; endIdx: number } | null {
  if (src[parenOpenIdx] !== "(") return null;
  let i = parenOpenIdx + 1;
  while (i < src.length && (src[i] === " " || src[i] === "\t")) i++;
  if (i >= src.length) return null;

  if (src[i] === "<") {
    const closeAngle = src.indexOf(">", i + 1);
    if (closeAngle < 0) return null;
    const dest = src.slice(i + 1, closeAngle).trim();
    let j = closeAngle + 1;
    while (j < src.length && (src[j] === " " || src[j] === "\t")) j++;
    if (src[j] === '"' || src[j] === "'") {
      const q = src[j];
      const qEnd = src.indexOf(q, j + 1);
      if (qEnd < 0) return null;
      j = qEnd + 1;
      while (j < src.length && (src[j] === " " || src[j] === "\t")) j++;
    }
    if (src[j] !== ")") return null;
    return { dest, endIdx: j + 1 };
  }

  let depth = 0;
  let dest = "";
  while (i < src.length) {
    const ch = src[i];
    if (ch === "\\" && i + 1 < src.length && (src[i + 1] === "(" || src[i + 1] === ")")) {
      dest += src[i + 1];
      i += 2;
      continue;
    }
    if (ch === "(") {
      depth++;
      dest += ch;
      i++;
      continue;
    }
    if (ch === ")") {
      if (depth === 0) {
        return { dest: dest.trim(), endIdx: i + 1 };
      }
      depth--;
      dest += ch;
      i++;
      continue;
    }
    if (ch === " " || ch === "\t") {
      // Optional quoted title before closing ')'
      let j = i + 1;
      while (j < src.length && (src[j] === " " || src[j] === "\t")) j++;
      if (src[j] === '"' || src[j] === "'") {
        const q = src[j];
        const qEnd = src.indexOf(q, j + 1);
        if (qEnd >= 0) {
          let k = qEnd + 1;
          while (k < src.length && (src[k] === " " || src[k] === "\t")) k++;
          if (src[k] === ")") return { dest: dest.trim(), endIdx: k + 1 };
        }
      }
      if (src[j] === ")") return { dest: dest.trim(), endIdx: j + 1 };
      return null;
    }
    if (ch === "\n") return null;
    dest += ch;
    i++;
  }
  return null;
}

function findMatchingBracket(src: string, openIdx: number): number {
  let depth = 0;
  for (let i = openIdx; i < src.length; i++) {
    const ch = src[i];
    if (ch === "\\" && i + 1 < src.length) {
      i++;
      continue;
    }
    if (ch === "`") {
      let run = 0;
      while (i + run < src.length && src[i + run] === "`") run++;
      const close = findClosingTicks(src, i + run, run);
      if (close >= 0) {
        i = close + run - 1;
        continue;
      }
      i += run - 1;
      continue;
    }
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function findClosingTicks(src: string, start: number, tickLen: number): number {
  let i = start;
  while (i < src.length) {
    if (src[i] === "`") {
      let run = 0;
      while (i + run < src.length && src[i + run] === "`") run++;
      if (run === tickLen) return i;
      i += run;
      continue;
    }
    i++;
  }
  return -1;
}

function isLeftFlanking(src: string, pos: number, len: number): boolean {
  const after = src[pos + len];
  if (isWhitespace(after)) return false;
  return true;
}

function isRightFlanking(src: string, pos: number): boolean {
  const before = pos > 0 ? src[pos - 1] : undefined;
  if (isWhitespace(before)) return false;
  return true;
}

function canOpenDelimiter(src: string, pos: number, ch: "*" | "_" | "~", len: number): boolean {
  if (!isLeftFlanking(src, pos, len)) return false;
  if (ch === "_") {
    const before = pos > 0 ? src[pos - 1] : undefined;
    if (isWordChar(before)) return false;
  }
  if (ch === "*" && len === 1) {
    // Protect math like "2 * 3" (already caught by isLeftFlanking if space follows)
    // and avoid opening on standalone trailing operator
    const after = src[pos + 1];
    if (isWhitespace(after)) return false;
  }
  return true;
}

function canCloseDelimiter(src: string, pos: number, ch: "*" | "_" | "~", len: number): boolean {
  if (!isRightFlanking(src, pos)) return false;
  if (ch === "_") {
    const after = src[pos + len];
    if (isWordChar(after)) return false;
  }
  return true;
}

/**
 * Stabilizes inline Markdown markers on a single text segment (non-code)
 * so incomplete streaming tokens render cleanly without raw marker noise.
 */
function stabilizeInlineSegment(src: string): string {
  if (!src) return src;

  type OpenDelim = {
    marker: "***" | "**" | "*" | "__" | "_" | "~~";
    startIdx: number;
    contentStart: number;
  };

  let out = src;
  // Strip trailing incomplete link/image destination syntax like `[Label](ht` or `![Alt](http://`
  out = out.replace(/!\[([^\]]*)\]\([^)\n]*$/, (_m, alt: string) => alt || "");
  out = out.replace(/\[([^\]\n]+)\]\([^)\n]*$/, (_m, label: string) => label);
  // Strip trailing lone incomplete image opener `![alt` with no `]`
  out = out.replace(/!\[[^\]\n]*$/, "");

  const stack: OpenDelim[] = [];
  let i = 0;
  let inCodeLen = 0;
  let inCodeStart = -1;
  let inCodeContentStart = -1;

  while (i < out.length) {
    const ch = out[i];

    // Escaped char outside inline code
    if (inCodeLen === 0 && ch === "\\" && i + 1 < out.length) {
      i += 2;
      continue;
    }

    // Inline code backticks
    if (ch === "`") {
      let run = 0;
      while (i + run < out.length && out[i + run] === "`") run++;
      if (inCodeLen === 0) {
        inCodeLen = run;
        inCodeStart = i;
        inCodeContentStart = i + run;
      } else if (run === inCodeLen) {
        inCodeLen = 0;
        inCodeStart = -1;
        inCodeContentStart = -1;
      }
      i += run;
      continue;
    }

    if (inCodeLen > 0) {
      i++;
      continue;
    }

    // Skip complete autolinks so underscores/asterisks inside URLs stay literal
    if (ch === "h" && /^https?:\/\//i.test(out.slice(i))) {
      const urlMatch = /^https?:\/\/[^\s<>)\]]+/i.exec(out.slice(i));
      if (urlMatch) {
        i += urlMatch[0].length;
        continue;
      }
    }

    // Skip complete markdown links/images so their URLs aren't balanced
    if ((ch === "!" && out[i + 1] === "[") || ch === "[") {
      const bracketStart = ch === "!" ? i + 1 : i;
      const bracketEnd = findMatchingBracket(out, bracketStart);
      if (bracketEnd > bracketStart && out[bracketEnd + 1] === "(") {
        const dest = matchLinkDestination(out, bracketEnd + 1);
        if (dest) {
          i = dest.endIdx;
          continue;
        }
      }
    }

    if (ch === "*" || ch === "_" || ch === "~") {
      let run = 0;
      while (i + run < out.length && out[i + run] === ch) run++;

      // Ignore horizontal-like runs of 4+ chars
      if (run >= 4) {
        i += run;
        continue;
      }

      // Skip single '~' (GFM strikethrough uses '~~')
      if (ch === "~" && run === 1) {
        i += 1;
        continue;
      }

      const maxLen = ch === "~" ? 2 : Math.min(run, 3);
      // Treat 3 underscores as __ + _
      const token = (ch === "_" && maxLen === 3 ? "__" : ch.repeat(maxLen)) as OpenDelim["marker"];
      const consumed = token.length;

      // Try to close an existing matching delimiter first
      let matchedIdx = -1;
      if (canCloseDelimiter(out, i, ch, consumed)) {
        for (let s = stack.length - 1; s >= 0; s--) {
          if (stack[s].marker === token) {
            matchedIdx = s;
            break;
          }
          // Allow closing inner '**' or '*' from a '***' opener
          if (ch === "*" && stack[s].marker === "***" && (token === "**" || token === "*")) {
            matchedIdx = s;
            break;
          }
        }
      }

      if (matchedIdx >= 0) {
        const matched = stack[matchedIdx];
        stack.splice(matchedIdx, stack.length - matchedIdx);
        if (ch === "*" && matched.marker === "***" && token.length < 3) {
          const remainder = token.length === 2 ? "*" : "**";
          stack.push({
            marker: remainder,
            startIdx: matched.startIdx,
            contentStart: matched.contentStart,
          });
        }
        i += consumed;
        continue;
      }

      if (canOpenDelimiter(out, i, ch, consumed)) {
        stack.push({ marker: token, startIdx: i, contentStart: i + consumed });
        i += consumed;
        continue;
      }

      i += consumed;
      continue;
    }

    i++;
  }

  // Handle unclosed inline code span
  if (inCodeLen > 0) {
    const content = out.slice(inCodeContentStart);
    if (!content.trim()) {
      // Dangling backtick(s) right at the end — hide temporarily
      return out.slice(0, inCodeStart);
    }
    return `${out}${"`".repeat(inCodeLen)}`;
  }

  // Strip trailing empty opener(s) so dangling "**", "*", "~~", "__" don't flash raw syntax
  while (stack.length > 0) {
    const top = stack[stack.length - 1];
    if (out.slice(top.contentStart).trim().length === 0) {
      out = out.slice(0, top.startIdx);
      stack.pop();
    } else {
      break;
    }
  }

  // Also hide a dangling trailing opener that was never pushed onto stack because
  // nothing followed it yet (e.g. "Das ist **", "Preis: *"), while preserving "2 *".
  if (stack.length === 0) {
    out = out.replace(/(^|\s)(?:\*{2,3}|_{1,2}|~~)$/, "$1");
    if (!/\p{N}\s\*$/u.test(out)) {
      out = out.replace(/(^|\s)\*$/, "$1");
    }
  }

  // Append matching closing markers in LIFO order before any trailing whitespace
  // so right-flanking emphasis rules remain valid (e.g. "**bold " -> "**bold** ").
  if (stack.length > 0) {
    const trailingWsMatch = /(\s+)$/.exec(out);
    const trailingWs = trailingWsMatch ? trailingWsMatch[1] : "";
    const core = trailingWs ? out.slice(0, -trailingWs.length) : out;
    let suffix = "";
    for (let s = stack.length - 1; s >= 0; s--) {
      suffix += stack[s].marker;
    }
    out = `${core}${suffix}${trailingWs}`;
  }

  return out;
}

/**
 * Non-mutating streaming Markdown stabilizer.
 * Closes unclosed fenced code blocks and balances active trailing inline markers
 * without modifying code block contents, snake_case, currency, math, or Unicode text.
 */
export function stabilizeStreamingMarkdown(raw: string): string {
  const input = String(raw || "");
  if (!input) return "";

  const lines = input.split(/\r?\n/);
  const resultLines: string[] = [];
  let fenceChar: "`" | "~" | null = null;
  let fenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (fenceChar) {
      resultLines.push(line);
      if (isFenceClose(line, fenceChar, fenceLen)) {
        fenceChar = null;
        fenceLen = 0;
      }
      continue;
    }

    const openMatch = FENCE_OPEN_RE.exec(line);
    if (openMatch) {
      fenceChar = openMatch[1][0] as "`" | "~";
      fenceLen = openMatch[1].length;
      resultLines.push(line);
      continue;
    }

    // Stabilize trailing active line or non-empty lines that still have unclosed markers
    // Preserve leading list/quote/heading prefixes untouched so block grammar stays valid
    const isLast = i === lines.length - 1;
    if (isLast || hasPotentialUnclosedInline(line)) {
      resultLines.push(stabilizeLinePreservingPrefix(line));
    } else {
      resultLines.push(line);
    }
  }

  if (fenceChar) {
    resultLines.push(fenceChar.repeat(fenceLen));
  }

  return resultLines.join("\n");
}

function hasPotentialUnclosedInline(line: string): boolean {
  return line.includes("*") || line.includes("_") || line.includes("~") || line.includes("`") || line.includes("](");
}

function stabilizeLinePreservingPrefix(line: string): string {
  if (!line.trim()) return line;
  // Don't modify horizontal rules or table separators
  if (HR_RE.test(line) || TABLE_SEP_RE.test(line) || TABLE_PARTIAL_SEP_RE.test(line)) {
    return line;
  }

  // Heading prefix
  const hMatch = /^( {0,3}#{1,6}\s+)(.*)$/.exec(line);
  if (hMatch) return hMatch[1] + stabilizeInlineSegment(hMatch[2]);

  // Blockquote prefix (possibly nested `> > `)
  const bqMatch = /^( {0,3}(?:>\s?)+)(.*)$/.exec(line);
  if (bqMatch) return bqMatch[1] + stabilizeLinePreservingPrefix(bqMatch[2]);

  // List item prefix (including task checkbox)
  const taskMatch = /^(\s*(?:[-*+•]|\d{1,9}[.)])\s+\[[ xX]\]\s+)(.*)$/.exec(line);
  if (taskMatch) return taskMatch[1] + stabilizeInlineSegment(taskMatch[2]);

  const listMatch = /^(\s*(?:[-*+•]|\d{1,9}[.)])\s+)(.*)$/.exec(line);
  if (listMatch) return listMatch[1] + stabilizeInlineSegment(listMatch[2]);

  // Table row: stabilize each cell individually so pipes stay balanced
  if (line.trim().startsWith("|") && countUnescapedPipes(line) >= 2) {
    const trimmed = line.trim();
    const hasLeading = trimmed.startsWith("|");
    const hasTrailing = trimmed.endsWith("|") && (trimmed.length < 2 || trimmed[trimmed.length - 2] !== "\\");
    const cells = splitTableRow(trimmed).map((cell) => stabilizeInlineSegment(cell));
    return `${hasLeading ? "| " : ""}${cells.join(" | ")}${hasTrailing ? " |" : ""}`;
  }

  return stabilizeInlineSegment(line);
}

/**
 * Splits a block of text into nested Markdown blocks (used for root document
 * and recursively for blockquotes and list-item children).
 */
export function parseMarkdownBlocks(
  rawInput: string,
  options?: { isStreaming?: boolean },
): MarkdownBlock[] {
  const isStreaming = Boolean(options?.isStreaming);
  const input = String(rawInput || "");
  if (!input) return [];

  const lines = input.split(/\r?\n/);
  const blocks: MarkdownBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // 1. Fenced code block (``` or ~~~)
    const fenceMatch = FENCE_OPEN_RE.exec(line);
    if (fenceMatch) {
      const fChar = fenceMatch[1][0] as "`" | "~";
      const fLen = fenceMatch[1].length;
      const lang = fenceMatch[2].trim().split(/\s+/)[0] || "";
      const start = i;
      const codeLines: string[] = [];
      let closed = false;
      i++;
      while (i < lines.length) {
        if (isFenceClose(lines[i], fChar, fLen)) {
          closed = true;
          i++;
          break;
        }
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push({
        kind: "code",
        raw: lines.slice(start, i).join("\n"),
        isComplete: closed,
        lang,
        code: codeLines.join("\n"),
        closed,
      });
      continue;
    }

    // 2. Horizontal rule
    if (HR_RE.test(line)) {
      blocks.push({
        kind: "hr",
        raw: line,
        isComplete: true,
      });
      i++;
      continue;
    }

    // 3. ATX Heading (# - ######)
    const headingMatch = HEADING_RE.exec(line);
    if (headingMatch) {
      const level = headingMatch[1].length as 1 | 2 | 3 | 4 | 5 | 6;
      const rawText = (headingMatch[2] || "").replace(/\s+#+\s*$/, "").trim();
      blocks.push({
        kind: "heading",
        raw: line,
        isComplete: i < lines.length - 1 || !isStreaming,
        level,
        text: isStreaming && i === lines.length - 1 ? stabilizeInlineSegment(rawText) : rawText,
      });
      i++;
      continue;
    }

    // 4. Blockquote (contiguous `>` lines, parsed recursively)
    if (BLOCKQUOTE_RE.test(line)) {
      const start = i;
      const innerLines: string[] = [];
      while (i < lines.length && BLOCKQUOTE_RE.test(lines[i])) {
        const m = BLOCKQUOTE_RE.exec(lines[i]);
        innerLines.push(m ? m[1] : "");
        i++;
      }
      const isLast = i >= lines.length;
      blocks.push({
        kind: "blockquote",
        raw: lines.slice(start, i).join("\n"),
        isComplete: !isStreaming || !isLast,
        children: parseMarkdownBlocks(innerLines.join("\n"), {
          isStreaming: isStreaming && isLast,
        }),
      });
      continue;
    }

    // 5. Markdown Table (confirmed or streaming partial header/separator)
    const hasTablePipe = countUnescapedPipes(line) >= 1 && line.includes("|");
    const nextLine = i + 1 < lines.length ? lines[i + 1] : undefined;
    const confirmedTable =
      hasTablePipe &&
      nextLine !== undefined &&
      TABLE_SEP_RE.test(nextLine) &&
      countUnescapedPipes(nextLine) >= 1 &&
      splitTableRow(line).length === splitTableRow(nextLine).length;

    const streamingPartialTable =
      isStreaming &&
      trimmed.startsWith("|") &&
      countUnescapedPipes(trimmed) >= 2 &&
      (nextLine === undefined || (TABLE_PARTIAL_SEP_RE.test(nextLine) && i + 1 === lines.length - 1));

    if (confirmedTable || streamingPartialTable) {
      const start = i;
      const headers = splitTableRow(line);
      let alignments: TableAlign[] = headers.map(() => null);
      const rows: string[][] = [];
      let isPartial = false;

      if (confirmedTable && nextLine !== undefined) {
        alignments = parseTableAlignments(nextLine);
        i += 2;
        while (i < lines.length) {
          const rLine = lines[i];
          const rTrim = rLine.trim();
          if (!rTrim || FENCE_OPEN_RE.test(rLine) || HEADING_RE.test(rLine) || BLOCKQUOTE_RE.test(rLine)) {
            break;
          }
          if (!rTrim.includes("|")) break;
          if (TABLE_SEP_RE.test(rTrim) || (isStreaming && i === lines.length - 1 && TABLE_PARTIAL_SEP_RE.test(rTrim))) {
            i++;
            continue;
          }
          rows.push(splitTableRow(rLine));
          i++;
        }
      } else {
        isPartial = true;
        i += nextLine !== undefined ? 2 : 1;
      }

      const isLast = i >= lines.length;
      const st = isStreaming && isLast;
      blocks.push({
        kind: "table",
        raw: lines.slice(start, i).join("\n"),
        isComplete: !st && !isPartial,
        headers: st ? headers.map((h) => stabilizeInlineSegment(h)) : headers,
        alignments,
        rows: st
          ? rows.map((row, ri) =>
              ri === rows.length - 1
                ? row.map((c, ci) => (ci === row.length - 1 ? stabilizeInlineSegment(c) : c))
                : row,
            )
          : rows,
        isPartial,
      });
      continue;
    }

    // 6. Lists (unordered, ordered, task, nested)
    const ulStart = UNORDERED_ITEM_RE.exec(line);
    const olStart = ORDERED_ITEM_RE.exec(line);
    if (ulStart || olStart) {
      const start = i;
      const ordered = Boolean(olStart);
      const baseIndent = (olStart ? olStart[1] : ulStart![1]).length;
      const startNum = olStart ? Number.parseInt(olStart[2], 10) || 1 : 1;
      const items: MarkdownListItem[] = [];

      while (i < lines.length) {
        const curLine = lines[i];
        if (!curLine.trim()) {
          // Look ahead: continue list only if next non-blank line is same-level list item
          let peek = i + 1;
          while (peek < lines.length && !lines[peek].trim()) peek++;
          if (peek < lines.length) {
            const pUl = UNORDERED_ITEM_RE.exec(lines[peek]);
            const pOl = ORDERED_ITEM_RE.exec(lines[peek]);
            const pIndent = pUl ? pUl[1].length : pOl ? pOl[1].length : -1;
            const pOrdered = Boolean(pOl);
            if ((pUl || pOl) && pIndent === baseIndent && pOrdered === ordered) {
              i = peek;
              continue;
            }
          }
          break;
        }

        const cUl = UNORDERED_ITEM_RE.exec(curLine);
        const cOl = ORDERED_ITEM_RE.exec(curLine);
        const cMatch = cUl || cOl;
        const cIndent = cMatch ? cMatch[1].length : curLine.search(/\S/);
        const cOrdered = Boolean(cOl);

        if (cMatch && cIndent === baseIndent && cOrdered === ordered) {
          let itemText = cMatch[3];
          let checked: boolean | undefined;
          if (!ordered) {
            const taskMatch = TASK_PREFIX_RE.exec(itemText);
            if (taskMatch) {
              checked = taskMatch[1].toLowerCase() === "x";
              itemText = taskMatch[2];
            }
          }
          i++;
          const childLines: string[] = [];
          while (i < lines.length) {
            const sub = lines[i];
            if (!sub.trim()) {
              let peek = i + 1;
              while (peek < lines.length && !lines[peek].trim()) peek++;
              if (peek < lines.length && lines[peek].search(/\S/) > baseIndent) {
                childLines.push("");
                i++;
                continue;
              }
              break;
            }
            const subUl = UNORDERED_ITEM_RE.exec(sub);
            const subOl = ORDERED_ITEM_RE.exec(sub);
            const subIndent = sub.search(/\S/);
            if ((subUl || subOl) && subIndent <= baseIndent) {
              break;
            }
            if (subIndent > baseIndent) {
              // Dedent by baseIndent + 2 (or exact leading indent delta)
              const strip = Math.min(subIndent, baseIndent + 2);
              childLines.push(sub.slice(strip));
              i++;
              continue;
            }
            // Lazy continuation only if not a block starter
            if (
              FENCE_OPEN_RE.test(sub) ||
              HEADING_RE.test(sub) ||
              HR_RE.test(sub) ||
              BLOCKQUOTE_RE.test(sub) ||
              (sub.trim().startsWith("|") && countUnescapedPipes(sub) >= 2)
            ) {
              break;
            }
            itemText = `${itemText}\n${sub.trim()}`;
            i++;
          }

          items.push({
            text: itemText,
            checked,
            children: childLines.length
              ? parseMarkdownBlocks(childLines.join("\n"), {
                  isStreaming: isStreaming && i >= lines.length,
                })
              : [],
          });
          continue;
        }
        break;
      }

      const isLast = i >= lines.length;
      if (isStreaming && isLast && items.length > 0) {
        const lastItem = items[items.length - 1];
        if (lastItem.children.length === 0) {
          lastItem.text = stabilizeInlineSegment(lastItem.text);
        }
      }

      blocks.push({
        kind: "list",
        raw: lines.slice(start, i).join("\n"),
        isComplete: !isStreaming || !isLast,
        ordered,
        start: startNum,
        items,
      });
      continue;
    }

    // 7. Paragraph (contiguous prose lines until blank or next block starter)
    const start = i;
    const pLines: string[] = [line];
    i++;
    while (i < lines.length) {
      const nxt = lines[i];
      if (!nxt.trim()) break;
      if (
        FENCE_OPEN_RE.test(nxt) ||
        HEADING_RE.test(nxt) ||
        HR_RE.test(nxt) ||
        BLOCKQUOTE_RE.test(nxt) ||
        UNORDERED_ITEM_RE.test(nxt) ||
        ORDERED_ITEM_RE.test(nxt)
      ) {
        break;
      }
      // Lookahead for a confirmed table starting at nxt
      const peek = i + 1 < lines.length ? lines[i + 1] : undefined;
      if (
        nxt.includes("|") &&
        peek !== undefined &&
        TABLE_SEP_RE.test(peek) &&
        countUnescapedPipes(peek) >= 1 &&
        splitTableRow(nxt).length === splitTableRow(peek).length
      ) {
        break;
      }
      if (isStreaming && nxt.trim().startsWith("|") && countUnescapedPipes(nxt) >= 2 && peek === undefined) {
        break;
      }
      pLines.push(nxt);
      i++;
    }

    const isLast = i >= lines.length;
    const joined = pLines.join("\n");
    blocks.push({
      kind: "paragraph",
      raw: lines.slice(start, i).join("\n"),
      isComplete: !isStreaming || !isLast,
      text: isStreaming && isLast ? stabilizeInlineSegment(joined) : joined,
    });
  }

  return blocks;
}

/**
 * Recursive-descent inline Markdown tokenizer returning safe structured AST tokens.
 * Supports bold, italic, bold+italic, strikethrough, inline code, links (http/https/mailto),
 * images, autolinks, line breaks, and non-noisy pending streaming links/images.
 */
export function parseInlineTokens(
  rawText: string,
  options?: { isStreaming?: boolean; depth?: number },
): InlineToken[] {
  const depth = options?.depth ?? 0;
  const isStreaming = Boolean(options?.isStreaming);
  const src = isStreaming && depth === 0 ? stabilizeInlineSegment(String(rawText || "")) : String(rawText || "");
  if (!src) return [];
  if (depth > 8) return [{ type: "text", value: src }];

  const tokens: InlineToken[] = [];
  let textBuf = "";
  const flushText = () => {
    if (textBuf) {
      tokens.push({ type: "text", value: textBuf });
      textBuf = "";
    }
  };

  let i = 0;
  while (i < src.length) {
    const ch = src[i];

    // Newline -> explicit soft break inside paragraph/list
    if (ch === "\n") {
      flushText();
      tokens.push({ type: "br" });
      i++;
      continue;
    }

    // Backslash escape for ASCII punctuation
    if (ch === "\\" && i + 1 < src.length && /[\\`*_{}[\]()#+\-.!~|<>]/.test(src[i + 1])) {
      textBuf += src[i + 1];
      i += 2;
      continue;
    }

    // Inline code span
    if (ch === "`") {
      let run = 0;
      while (i + run < src.length && src[i + run] === "`") run++;
      const closeIdx = findClosingTicks(src, i + run, run);
      if (closeIdx >= 0) {
        flushText();
        let val = src.slice(i + run, closeIdx);
        // CommonMark single-space trimming when wrapped in spaces and not all spaces
        if (val.length >= 2 && val.startsWith(" ") && val.endsWith(" ") && val.trim().length > 0) {
          val = val.slice(1, -1);
        }
        tokens.push({ type: "code", value: val });
        i = closeIdx + run;
        continue;
      }
      textBuf += src.slice(i, i + run);
      i += run;
      continue;
    }

    // Image ![alt](url) or streaming pending image
    if (ch === "!" && src[i + 1] === "[") {
      const bracketEnd = findMatchingBracket(src, i + 1);
      if (bracketEnd > i + 1 && src[bracketEnd + 1] === "(") {
        const dest = matchLinkDestination(src, bracketEnd + 1);
        if (dest) {
          const alt = src.slice(i + 2, bracketEnd);
          const safeSrc = safeMarkdownImageSrc(dest.dest);
          if (safeSrc) {
            flushText();
            tokens.push({ type: "image", src: safeSrc, alt: alt || "Bild" });
            i = dest.endIdx;
            continue;
          }
          // Unsafe image scheme: render alt text safely instead of dropping or embedding
          flushText();
          tokens.push({ type: "text", value: alt || "" });
          i = dest.endIdx;
          continue;
        }
        if (isStreaming) {
          flushText();
          tokens.push({ type: "pendingImage", alt: src.slice(i + 2, bracketEnd) });
          break;
        }
      }
    }

    // Link [label](url) or streaming pending link
    if (ch === "[") {
      const bracketEnd = findMatchingBracket(src, i);
      if (bracketEnd > i && src[bracketEnd + 1] === "(") {
        const dest = matchLinkDestination(src, bracketEnd + 1);
        if (dest) {
          const label = src.slice(i + 1, bracketEnd);
          const safeUrl = safeMarkdownHref(dest.dest);
          flushText();
          if (safeUrl) {
            tokens.push({
              type: "link",
              href: safeUrl,
              label,
              children: parseInlineTokens(label, { depth: depth + 1 }),
            });
          } else {
            tokens.push(...parseInlineTokens(label, { depth: depth + 1 }));
          }
          i = dest.endIdx;
          continue;
        }
        if (isStreaming) {
          flushText();
          tokens.push({ type: "pendingLink", label: src.slice(i + 1, bracketEnd) });
          break;
        }
      }
    }

    // Bare autolink (https://... or http://... or mailto:...)
    if (
      (ch === "h" && /^https?:\/\//i.test(src.slice(i))) ||
      (ch === "m" && /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+/i.test(src.slice(i)))
    ) {
      const prev = i > 0 ? src[i - 1] : undefined;
      if (!prev || /[\s([{"'„‚>]/.test(prev)) {
        const m = /^(https?:\/\/[^\s<>"']+|mailto:[^\s<>)"']+)/i.exec(src.slice(i));
        if (m) {
          let rawUrl = m[1];
          // Trim trailing punctuation while preserving balanced parentheses (e.g. Wikipedia URLs)
          while (rawUrl.length > 0) {
            const last = rawUrl[rawUrl.length - 1];
            if (/[.,;:!?]/.test(last)) {
              rawUrl = rawUrl.slice(0, -1);
              continue;
            }
            if (last === ")") {
              const opens = (rawUrl.match(/\(/g) || []).length;
              const closes = (rawUrl.match(/\)/g) || []).length;
              if (closes > opens) {
                rawUrl = rawUrl.slice(0, -1);
                continue;
              }
            }
            break;
          }
          const safeUrl = safeMarkdownHref(rawUrl);
          if (safeUrl) {
            flushText();
            tokens.push({
              type: "link",
              href: safeUrl,
              label: formatLinkLabel(safeUrl),
              children: [{ type: "text", value: formatLinkLabel(safeUrl) }],
              isAutolink: true,
            });
            i += rawUrl.length;
            continue;
          }
        }
      }
    }

    // Emphasis / Strong / Strikethrough delimiters
    if (ch === "*" || ch === "_" || ch === "~") {
      let run = 0;
      while (i + run < src.length && src[i + run] === ch) run++;

      if (ch === "~" && run === 2 && canOpenDelimiter(src, i, "~", 2)) {
        const closeIdx = findMatchingInlineClose(src, i + 2, "~", 2);
        if (closeIdx > i + 2) {
          flushText();
          tokens.push({
            type: "strike",
            children: parseInlineTokens(src.slice(i + 2, closeIdx), { depth: depth + 1 }),
          });
          i = closeIdx + 2;
          continue;
        }
      }

      if ((ch === "*" || ch === "_") && run >= 3 && canOpenDelimiter(src, i, ch, 3)) {
        const closeIdx = findMatchingInlineClose(src, i + 3, ch, 3);
        if (closeIdx > i + 3) {
          flushText();
          tokens.push({
            type: "strong",
            children: [
              {
                type: "em",
                children: parseInlineTokens(src.slice(i + 3, closeIdx), { depth: depth + 1 }),
              },
            ],
          });
          i = closeIdx + 3;
          continue;
        }
      }

      if ((ch === "*" || ch === "_") && run >= 2 && canOpenDelimiter(src, i, ch, 2)) {
        const closeIdx = findMatchingInlineClose(src, i + 2, ch, 2);
        if (closeIdx > i + 2) {
          flushText();
          tokens.push({
            type: "strong",
            children: parseInlineTokens(src.slice(i + 2, closeIdx), { depth: depth + 1 }),
          });
          i = closeIdx + 2;
          continue;
        }
      }

      if ((ch === "*" || ch === "_") && run === 1 && canOpenDelimiter(src, i, ch, 1)) {
        const closeIdx = findMatchingInlineClose(src, i + 1, ch, 1);
        if (closeIdx > i + 1) {
          flushText();
          tokens.push({
            type: "em",
            children: parseInlineTokens(src.slice(i + 1, closeIdx), { depth: depth + 1 }),
          });
          i = closeIdx + 1;
          continue;
        }
      }

      textBuf += src.slice(i, i + run);
      i += run;
      continue;
    }

    textBuf += ch;
    i++;
  }

  flushText();
  return tokens;
}

function findMatchingInlineClose(
  src: string,
  start: number,
  ch: "*" | "_" | "~",
  targetLen: number,
): number {
  let i = start;
  let nestedDepth = 0;

  while (i < src.length) {
    if (src[i] === "\\" && i + 1 < src.length) {
      i += 2;
      continue;
    }
    if (src[i] === "`") {
      let run = 0;
      while (i + run < src.length && src[i + run] === "`") run++;
      const close = findClosingTicks(src, i + run, run);
      if (close >= 0) {
        i = close + run;
        continue;
      }
      i += run;
      continue;
    }
    if (src[i] === ch) {
      let run = 0;
      while (i + run < src.length && src[i + run] === ch) run++;
      const canClose = canCloseDelimiter(src, i, ch, targetLen);
      const canOpen = canOpenDelimiter(src, i, ch, targetLen);

      if (targetLen === 1) {
        // Skip ** runs when searching for single '*' closing delimiter
        if (run === 2) {
          i += 2;
          continue;
        }
        if (run === 3 && canClose) {
          return i;
        }
        if (run === 1) {
          if (canClose && nestedDepth === 0) return i;
          if (canOpen && !canClose) nestedDepth++;
          else if (canClose && nestedDepth > 0) nestedDepth--;
        }
      } else if (targetLen === 2) {
        if (run >= 2 && canClose) {
          if (nestedDepth === 0) return i;
          nestedDepth--;
          i += 2;
          continue;
        }
        if (run === 2 && canOpen && !canClose) {
          nestedDepth++;
        }
      } else if (targetLen === 3) {
        if (run >= 3 && canClose) {
          return i;
        }
      }
      i += run;
      continue;
    }
    i++;
  }
  return -1;
}
