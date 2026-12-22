import React from "react";

interface EvidenceTextProps {
  text: string;
  evidenceQuote?: string | null;
  highlight?: boolean;
  className?: string;
}

/**
 * Renders German passage text and highlights a verbatim evidenceQuote
 * using an antique-gold <mark> when revealed.
 */
export const EvidenceText: React.FC<EvidenceTextProps> = ({
  text,
  evidenceQuote,
  highlight = false,
  className = "reading-text",
}) => {
  const cleanQuote = evidenceQuote?.trim();

  if (!highlight || !cleanQuote || cleanQuote.length < 3) {
    return (
      <div lang="de" className={className} style={{ whiteSpace: "pre-line" }}>
        {text}
      </div>
    );
  }

  // Try exact match first, then case-insensitive match
  let matchIndex = text.indexOf(cleanQuote);
  let matchLen = cleanQuote.length;

  if (matchIndex === -1) {
    const lowerText = text.toLowerCase();
    const lowerQuote = cleanQuote.toLowerCase();
    matchIndex = lowerText.indexOf(lowerQuote);
  }

  // If still not found, try normalized whitespace search on a best-effort basis
  if (matchIndex === -1) {
    const firstChunk = cleanQuote.slice(0, Math.min(32, cleanQuote.length)).toLowerCase();
    const idx = text.toLowerCase().indexOf(firstChunk);
    if (idx !== -1) {
      matchIndex = idx;
      matchLen = Math.min(cleanQuote.length, text.length - idx);
    }
  }

  if (matchIndex === -1) {
    return (
      <div lang="de" className={className} style={{ whiteSpace: "pre-line" }}>
        {text}
      </div>
    );
  }

  const before = text.slice(0, matchIndex);
  const match = text.slice(matchIndex, matchIndex + matchLen);
  const after = text.slice(matchIndex + matchLen);

  return (
    <div lang="de" className={className} style={{ whiteSpace: "pre-line" }}>
      {before}
      <mark className="evidence-mark" title="Belegstelle / Evidence">
        {match}
      </mark>
      {after}
    </div>
  );
};
