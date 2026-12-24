import React, { memo, useMemo, useRef, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";
import {
  type InlineToken,
  type MarkdownBlock,
  parseInlineTokens,
  parseMarkdownBlocks,
} from "../lib/streamingMarkdown.ts";

export interface StreamingMarkdownProps {
  text: string;
  isStreaming?: boolean;
  compact?: boolean;
  showCursor?: boolean;
  className?: string;
  onOpenImage?: (img: { src: string; alt: string }) => void;
}

const CodeBlockView: React.FC<{
  lang: string;
  code: string;
  closed: boolean;
  isStreamingTail: boolean;
  showCursor: boolean;
}> = memo(({ lang, code, closed, isStreamingTail, showCursor }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  };

  return (
    <div className="md-code-block" data-streaming={!closed && isStreamingTail ? "true" : "false"}>
      <div className="md-code-header">
        <span>{lang || "code"}</span>
        <button
          type="button"
          className="md-code-copy"
          onClick={handleCopy}
          aria-label={copied ? "Code copied" : "Copy code block"}
        >
          {copied ? <Check size={11} aria-hidden="true" /> : <Copy size={11} aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <pre className="md-code-pre">
        <code>
          {code}
          {isStreamingTail && showCursor && !closed && (
            <span className="md-stream-cursor" aria-hidden="true">▍</span>
          )}
        </code>
      </pre>
    </div>
  );
});
CodeBlockView.displayName = "CodeBlockView";

function renderInlineNodes(
  tokens: InlineToken[],
  onOpenImageRef: React.MutableRefObject<((img: { src: string; alt: string }) => void) | undefined>,
  keyPrefix: string,
): React.ReactNode[] {
  return tokens.map((tok, idx) => {
    const k = `${keyPrefix}-${idx}`;
    switch (tok.type) {
      case "text":
        return <React.Fragment key={k}>{tok.value}</React.Fragment>;
      case "br":
        return <br key={k} />;
      case "code":
        return (
          <code key={k} className="md-inline-code">
            {tok.value}
          </code>
        );
      case "strong":
        return (
          <strong key={k} className="md-strong">
            {renderInlineNodes(tok.children, onOpenImageRef, k)}
          </strong>
        );
      case "em":
        return (
          <em key={k} className="md-em">
            {renderInlineNodes(tok.children, onOpenImageRef, k)}
          </em>
        );
      case "strike":
        return (
          <del key={k} className="md-del">
            {renderInlineNodes(tok.children, onOpenImageRef, k)}
          </del>
        );
      case "link":
        return (
          <a
            key={k}
            href={tok.href}
            target={tok.href.startsWith("mailto:") ? undefined : "_blank"}
            rel={tok.href.startsWith("mailto:") ? undefined : "noopener noreferrer"}
            title={tok.href}
            className="md-link"
          >
            {renderInlineNodes(tok.children, onOpenImageRef, k)}
            {!tok.isAutolink && !tok.href.startsWith("mailto:") && (
              <ExternalLink size={10} className="md-link-icon" aria-hidden="true" />
            )}
          </a>
        );
      case "pendingLink":
        return (
          <span key={k} className="md-pending-link">
            {tok.label}
          </span>
        );
      case "image":
        return (
          <img
            key={k}
            src={tok.src}
            alt={tok.alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="md-img"
            onClick={() => onOpenImageRef.current?.({ src: tok.src, alt: tok.alt })}
          />
        );
      case "pendingImage":
        return (
          <span key={k} className="md-pending-image">
            {tok.alt ? `Bild: ${tok.alt}` : "Bild wird geladen…"}
          </span>
        );
    }
  });
}

const InlineText: React.FC<{
  text: string;
  isStreaming: boolean;
  onOpenImageRef: React.MutableRefObject<((img: { src: string; alt: string }) => void) | undefined>;
  keyPrefix: string;
}> = ({ text, isStreaming, onOpenImageRef, keyPrefix }) => {
  const tokens = useMemo(
    () => parseInlineTokens(text, { isStreaming }),
    [text, isStreaming],
  );
  return <>{renderInlineNodes(tokens, onOpenImageRef, keyPrefix)}</>;
};

const CursorSpan: React.FC<{ active: boolean }> = ({ active }) =>
  active ? (
    <span className="md-stream-cursor" aria-hidden="true">▍</span>
  ) : null;

interface BlockProps {
  block: MarkdownBlock;
  isStreamingTail: boolean;
  showCursor: boolean;
  onOpenImageRef: React.MutableRefObject<((img: { src: string; alt: string }) => void) | undefined>;
  keyPrefix: string;
}

const MarkdownBlockView: React.FC<BlockProps> = memo(
  ({ block, isStreamingTail, showCursor, onOpenImageRef, keyPrefix }) => {
    const cursorHere = isStreamingTail && showCursor;

    switch (block.kind) {
      case "code":
        return (
          <CodeBlockView
            lang={block.lang}
            code={block.code}
            closed={block.closed}
            isStreamingTail={isStreamingTail}
            showCursor={showCursor}
          />
        );

      case "hr":
        return <hr className="md-hr" />;

      case "heading": {
        const cls = `md-heading md-h${block.level}`;
        const content = (
          <>
            <InlineText
              text={block.text}
              isStreaming={isStreamingTail}
              onOpenImageRef={onOpenImageRef}
              keyPrefix={keyPrefix}
            />
            <CursorSpan active={cursorHere} />
          </>
        );
        if (block.level === 1) return <h1 className={cls}>{content}</h1>;
        if (block.level === 2) return <h2 className={cls}>{content}</h2>;
        if (block.level === 3) return <h3 className={cls}>{content}</h3>;
        if (block.level === 4) return <h4 className={cls}>{content}</h4>;
        if (block.level === 5) return <h5 className={cls}>{content}</h5>;
        return <h6 className={cls}>{content}</h6>;
      }

      case "blockquote":
        return (
          <blockquote className="md-blockquote">
            {block.children.map((child, idx) => (
              <MarkdownBlockView
                key={idx}
                block={child}
                isStreamingTail={isStreamingTail && idx === block.children.length - 1}
                showCursor={showCursor}
                onOpenImageRef={onOpenImageRef}
                keyPrefix={`${keyPrefix}-bq-${idx}`}
              />
            ))}
          </blockquote>
        );

      case "list": {
        const hasTasks = block.items.some((it) => typeof it.checked === "boolean");
        const listCls = hasTasks ? "md-list md-task-list" : "md-list";
        const renderItems = () =>
          block.items.map((item, idx) => {
            const isLastItem = isStreamingTail && idx === block.items.length - 1;
            const hasChildren = item.children.length > 0;
            const body = (
              <>
                <InlineText
                  text={item.text}
                  isStreaming={isLastItem && !hasChildren}
                  onOpenImageRef={onOpenImageRef}
                  keyPrefix={`${keyPrefix}-li-${idx}`}
                />
                {!hasChildren && <CursorSpan active={cursorHere && isLastItem} />}
              </>
            );
            return (
              <li key={idx} className="md-list-item">
                {typeof item.checked === "boolean" ? (
                  <div className="md-task-row">
                    <input
                      type="checkbox"
                      className="md-task-box"
                      checked={item.checked}
                      readOnly
                      tabIndex={-1}
                      aria-label={item.checked ? "Completed item" : "Incomplete item"}
                    />
                    <span className={item.checked ? "md-task-done" : undefined}>{body}</span>
                  </div>
                ) : (
                  body
                )}
                {hasChildren &&
                  item.children.map((child, cIdx) => (
                    <MarkdownBlockView
                      key={cIdx}
                      block={child}
                      isStreamingTail={isLastItem && cIdx === item.children.length - 1}
                      showCursor={showCursor}
                      onOpenImageRef={onOpenImageRef}
                      keyPrefix={`${keyPrefix}-li-${idx}-c-${cIdx}`}
                    />
                  ))}
              </li>
            );
          });

        return block.ordered ? (
          <ol className={listCls} start={block.start > 1 ? block.start : undefined}>
            {renderItems()}
          </ol>
        ) : (
          <ul className={listCls}>{renderItems()}</ul>
        );
      }

      case "table":
        return (
          <div className="md-table-wrap" tabIndex={0} role="region" aria-label="Response table">
            <table className="md-table">
              <thead>
                <tr>
                  {block.headers.map((h, ci) => (
                    <th key={ci} style={block.alignments[ci] ? { textAlign: block.alignments[ci]! } : undefined}>
                      <InlineText
                        text={h}
                        isStreaming={isStreamingTail && block.rows.length === 0 && ci === block.headers.length - 1}
                        onOpenImageRef={onOpenImageRef}
                        keyPrefix={`${keyPrefix}-th-${ci}`}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              {block.rows.length > 0 && (
                <tbody>
                  {block.rows.map((row, ri) => {
                    const activeCellIdx = Math.min(block.headers.length - 1, Math.max(0, row.length - 1));
                    return (
                      <tr key={ri}>
                        {block.headers.map((_, ci) => {
                          const isVeryLastCell =
                            isStreamingTail &&
                            ri === block.rows.length - 1 &&
                            ci === activeCellIdx;
                          return (
                            <td
                              key={ci}
                              style={block.alignments[ci] ? { textAlign: block.alignments[ci]! } : undefined}
                            >
                              <InlineText
                                text={row[ci] ?? ""}
                                isStreaming={isVeryLastCell}
                                onOpenImageRef={onOpenImageRef}
                                keyPrefix={`${keyPrefix}-td-${ri}-${ci}`}
                              />
                              <CursorSpan active={cursorHere && isVeryLastCell} />
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              )}
            </table>
            {block.isPartial && isStreamingTail && (
              <div className="md-table-partial-note">
                Tabelle wird geladen…<CursorSpan active={cursorHere} />
              </div>
            )}
          </div>
        );

      case "paragraph":
        return (
          <p className="md-p">
            <InlineText
              text={block.text}
              isStreaming={isStreamingTail}
              onOpenImageRef={onOpenImageRef}
              keyPrefix={keyPrefix}
            />
            <CursorSpan active={cursorHere} />
          </p>
        );
    }
  },
  (prev, next) =>
    prev.block.kind === next.block.kind &&
    prev.block.raw === next.block.raw &&
    prev.block.isComplete === next.block.isComplete &&
    prev.isStreamingTail === next.isStreamingTail &&
    prev.showCursor === next.showCursor &&
    prev.keyPrefix === next.keyPrefix,
);
MarkdownBlockView.displayName = "MarkdownBlockView";

export const StreamingMarkdown: React.FC<StreamingMarkdownProps> = ({
  text,
  isStreaming = false,
  compact = false,
  showCursor = true,
  className,
  onOpenImage,
}) => {
  const onOpenImageRef = useRef(onOpenImage);
  onOpenImageRef.current = onOpenImage;

  const blocks = useMemo(
    () => parseMarkdownBlocks(text, { isStreaming }),
    [text, isStreaming],
  );

  if (!blocks.length) {
    return isStreaming && showCursor ? (
      <div className={["md-root", compact ? "md-compact" : "", className || ""].filter(Boolean).join(" ")}>
        <span className="md-stream-cursor" aria-hidden="true">▍</span>
      </div>
    ) : null;
  }

  return (
    <div className={["md-root", compact ? "md-compact" : "", className || ""].filter(Boolean).join(" ")}>
      {blocks.map((block, idx) => (
        <MarkdownBlockView
          key={idx}
          block={block}
          isStreamingTail={isStreaming && idx === blocks.length - 1}
          showCursor={showCursor}
          onOpenImageRef={onOpenImageRef}
          keyPrefix={`b-${idx}`}
        />
      ))}
    </div>
  );
};
