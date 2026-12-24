import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  formatLinkLabel,
  parseInlineTokens,
  parseMarkdownBlocks,
  safeMarkdownHref,
  safeMarkdownImageSrc,
  stabilizeStreamingMarkdown,
  type InlineToken,
} from "../src/lib/streamingMarkdown.ts";
import { createStreamScheduler } from "../src/lib/streamScheduler.ts";

function flattenText(tokens: InlineToken[]): string {
  return tokens
    .map((t) => {
      if (t.type === "text" || t.type === "code") return t.value;
      if (t.type === "pendingLink") return t.label;
      if (t.type === "pendingImage") return t.alt;
      if (t.type === "image") return t.alt;
      if (t.type === "br") return "\n";
      return flattenText(t.children);
    })
    .join("");
}

describe("safeMarkdownHref & safeMarkdownImageSrc (XSS guards)", () => {
  it("allows http, https, and mailto links only", () => {
    assert.equal(safeMarkdownHref("https://www.telc.net/b1"), "https://www.telc.net/b1");
    assert.equal(safeMarkdownHref("http://example.com"), "http://example.com");
    assert.equal(safeMarkdownHref("mailto:info@example.de"), "mailto:info@example.de");
    assert.equal(safeMarkdownHref("javascript:alert(1)"), null);
    assert.equal(safeMarkdownHref("JAVASCRIPT:alert(1)"), null);
    assert.equal(safeMarkdownHref("vbscript:msgbox(1)"), null);
    assert.equal(safeMarkdownHref("data:text/html,<script>alert(1)</script>"), null);
    assert.equal(safeMarkdownHref("file:///C:/Windows/win.ini"), null);
    assert.equal(safeMarkdownHref("https://ok.com\u0000evil"), null);
  });

  it("allows safe raster images and local chat media only (blocks svg+xml)", () => {
    assert.equal(safeMarkdownImageSrc("https://example.com/chart.png"), "https://example.com/chart.png");
    assert.equal(safeMarkdownImageSrc("/api/ai/media/abc-123.webp"), "/api/ai/media/abc-123.webp");
    assert.equal(
      safeMarkdownImageSrc("data:image/png;base64,iVBORw0KGgo="),
      "data:image/png;base64,iVBORw0KGgo=",
    );
    assert.equal(safeMarkdownImageSrc("data:image/svg+xml;base64,PHN2Zz4="), null);
    assert.equal(safeMarkdownImageSrc("javascript:alert(1)"), null);
    assert.equal(safeMarkdownImageSrc("/api/ai/media/../secret.txt"), null);
  });

  it("formats link labels cleanly", () => {
    assert.equal(formatLinkLabel("https://www.duden.de/rechtschreibung/obwohl"), "duden.de/rechtschreibung/obwohl");
    assert.equal(formatLinkLabel("mailto:tutor@deutschdeck.de"), "tutor@deutschdeck.de");
  });
});

describe("stabilizeStreamingMarkdown", () => {
  it("closes unclosed fenced code blocks (backticks and tildes) without modifying code content", () => {
    const raw = "Beispiel:\n```python\nx = 2 * 3\nname = 'foo_bar_baz'\nprint('**not bold**')";
    const stabilized = stabilizeStreamingMarkdown(raw);
    assert.equal(stabilized, `${raw}\n\`\`\``);
    const blocks = parseMarkdownBlocks(raw, { isStreaming: true });
    assert.equal(blocks.length, 2);
    assert.equal(blocks[1].kind, "code");
    if (blocks[1].kind === "code") {
      assert.equal(blocks[1].lang, "python");
      assert.equal(blocks[1].closed, false);
      assert.equal(blocks[1].code, "x = 2 * 3\nname = 'foo_bar_baz'\nprint('**not bold**')");
    }

    const tildeRaw = "~~~de\nLiebe Grüße, äöüß";
    assert.equal(stabilizeStreamingMarkdown(tildeRaw), `${tildeRaw}\n~~~`);
  });

  it("balances unclosed inline bold, italic, bold+italic, strike, and inline code", () => {
    assert.equal(stabilizeStreamingMarkdown("Das ist **wichtig"), "Das ist **wichtig**");
    assert.equal(stabilizeStreamingMarkdown("Das ist **wichtig "), "Das ist **wichtig** ");
    assert.equal(stabilizeStreamingMarkdown("Das ist *kursiv"), "Das ist *kursiv*");
    assert.equal(stabilizeStreamingMarkdown("Das ist _kursiv"), "Das ist _kursiv_");
    assert.equal(stabilizeStreamingMarkdown("Das ist ***beides"), "Das ist ***beides***");
    assert.equal(stabilizeStreamingMarkdown("Das ist ~~falsch"), "Das ist ~~falsch~~");
    assert.equal(stabilizeStreamingMarkdown("Nutze `Dativ"), "Nutze `Dativ`");
    assert.equal(stabilizeStreamingMarkdown("**a *b"), "**a *b***");
  });

  it("hides dangling empty inline openers while streaming", () => {
    assert.equal(stabilizeStreamingMarkdown("Das ist **"), "Das ist ");
    assert.equal(stabilizeStreamingMarkdown("Das ist ~~"), "Das ist ");
    assert.equal(stabilizeStreamingMarkdown("Das ist __"), "Das ist ");
    assert.equal(stabilizeStreamingMarkdown("Nutze `"), "Nutze ");
    assert.equal(stabilizeStreamingMarkdown("Preis: *"), "Preis: ");
    assert.equal(stabilizeStreamingMarkdown("2 *"), "2 *");
    assert.equal(stabilizeStreamingMarkdown("**bold**"), "**bold**");
  });

  it("preserves snake_case, currency, math, list bullets, German umlauts/ß, and Turkish chars", () => {
    const cases = [
      "Benutze telc_b1_pruefung und mein_datei_name",
      "Der Kurs kostet €50 oder $100 (12,50 € pro Stunde).",
      "Rechnung: 2 * 3 = 6 und a * b * c",
      "* obwohl = Nebensatz mit Verb am Ende",
      "Prüfungstipp: Die Größe der Straße in München — ä ö ü Ä Ö Ü ß",
      "Türkçe not: çalışma, öğretmen, İstanbul — ş ğ ı İ ç Ç ö ü",
      "Sieh dir https://example.com/foo_bar_baz?a=1 an",
    ];
    for (const line of cases) {
      assert.equal(stabilizeStreamingMarkdown(line), line);
    }
  });

  it("keeps _italic_ working around Turkish & German Unicode words without breaking intraword underscores", () => {
    const tokSnake = parseInlineTokens("variable_name_übung und İstanbul_sınavı");
    assert.equal(tokSnake.some((t) => t.type === "em"), false);

    const tokEm = parseInlineTokens("Das ist _Prüfungstipp_ und _öğretmen_!");
    const ems = tokEm.filter((t) => t.type === "em");
    assert.equal(ems.length, 2);
    assert.equal(flattenText(ems), "Prüfungstippöğretmen");
  });

  it("strips noisy partial links and images while streaming", () => {
    assert.equal(stabilizeStreamingMarkdown("Quelle: [Duden Regeln](https://www.du"), "Quelle: Duden Regeln");
    assert.equal(stabilizeStreamingMarkdown("Siehe [Tabelle]("), "Siehe Tabelle");
    assert.equal(stabilizeStreamingMarkdown("Grafik: ![Wechselpräp](https://ex"), "Grafik: Wechselpräp");
    // Complete link stays untouched
    assert.equal(
      stabilizeStreamingMarkdown("Quelle: [Duden](https://www.duden.de)"),
      "Quelle: [Duden](https://www.duden.de)",
    );
    // Editorial bracket without '(' stays literal
    assert.equal(stabilizeStreamingMarkdown("Merke: [Tipp]"), "Merke: [Tipp]");
  });
});

describe("parseMarkdownBlocks & chunk-by-chunk streaming simulation", () => {
  const richGermanResponse = `# Wechselpräpositionen (B1)

**Merksatz:** _Wo?_ → **Dativ**, *Wohin?* → ***Akkusativ*** (nicht ~~Nominativ~~).

| Präposition | Wo? (Dativ) | Wohin? (Akkusativ) | Beispiel |
| :--- | :---: | :---: | ---: |
| **in** | im Zimmer | ins Zimmer | Ich gehe ins Büro. |
| **auf** | auf dem Tisch | auf den Tisch | €50 liegt auf dem Tisch. |

> **Prüfungstipp:** Beachte \`get_user_id\` und \`2 * 3 = 6\`.
> Türkçe özet: *çalışma*, **öğretmen**, İstanbul.

- Hauptpunkt 1
  - Unterpunkt mit [Duden](https://www.duden.de/rechtschreibung/in)
- [x] Dativ verstanden
- [ ] Akkusativ geübt

1. Erste Übung
2. Zweite Übung

---

\`\`\`python
def artikel(fall):
    return "dem" if fall == "dativ" else "den"
\`\`\`

Kontakt: [Support](mailto:hilfe@deutschdeck.de) oder ![Bild](/api/ai/media/diagram-1.png)`;

  it("parses every prefix chunk cleanly with zero crashes and stabilizes formatting live", () => {
    for (let len = 1; len <= richGermanResponse.length; len += 3) {
      const prefix = richGermanResponse.slice(0, len);
      const blocks = parseMarkdownBlocks(prefix, { isStreaming: true });
      assert.ok(blocks.length >= 1, `Expected at least 1 block at len=${len}`);
      // Must never crash on inline parsing of any block
      for (const b of blocks) {
        if (b.kind === "paragraph" || b.kind === "heading") {
          parseInlineTokens(b.text, { isStreaming: true });
        } else if (b.kind === "table") {
          assert.ok(b.headers.length >= 1);
          for (const h of b.headers) parseInlineTokens(h, { isStreaming: true });
          for (const r of b.rows) for (const c of r) parseInlineTokens(c, { isStreaming: true });
        }
      }
    }
  });

  it("renders partial streaming table header immediately without flashing raw pipes", () => {
    const partial = "| Fall | Artikel | Beispiel |";
    const blocks = parseMarkdownBlocks(partial, { isStreaming: true });
    assert.equal(blocks.length, 1);
    assert.equal(blocks[0].kind, "table");
    if (blocks[0].kind === "table") {
      assert.equal(blocks[0].isPartial, true);
      assert.deepEqual(blocks[0].headers, ["Fall", "Artikel", "Beispiel"]);
    }

    const withPartialSep = "| Fall | Artikel | Beispiel |\n| :--- | :--";
    const blocks2 = parseMarkdownBlocks(withPartialSep, { isStreaming: true });
    assert.equal(blocks2.length, 1);
    assert.equal(blocks2[0].kind, "table");
    if (blocks2[0].kind === "table") {
      assert.equal(blocks2[0].rows.length, 0);
    }
  });

  it("keeps completed top-level blocks identical (raw & kind) as trailing tokens stream in", () => {
    const part1 = "# Titel\n\nErster Absatz.\n\n- Punkt A\n- Punkt B\n\nZweiter Absatz be";
    const part2 = `${part1}ginnt **fett`;
    const part3 = `${part2}** und fertig.`;

    const b1 = parseMarkdownBlocks(part1, { isStreaming: true });
    const b2 = parseMarkdownBlocks(part2, { isStreaming: true });
    const b3 = parseMarkdownBlocks(part3, { isStreaming: false });

    assert.equal(b1.length, 4);
    assert.equal(b2.length, 4);
    assert.equal(b3.length, 4);

    for (let i = 0; i < 3; i++) {
      assert.equal(b1[i].kind, b2[i].kind);
      assert.equal(b2[i].kind, b3[i].kind);
      assert.equal(b1[i].raw, b2[i].raw);
      assert.equal(b2[i].raw, b3[i].raw);
    }
  });

  it("parses complete rich German document structure accurately", () => {
    const blocks = parseMarkdownBlocks(richGermanResponse, { isStreaming: false });
    const kinds = blocks.map((b) => b.kind);
    assert.deepEqual(kinds, [
      "heading",
      "paragraph",
      "table",
      "blockquote",
      "list",
      "list",
      "hr",
      "code",
      "paragraph",
    ]);

    const table = blocks[2];
    assert.equal(table.kind, "table");
    if (table.kind === "table") {
      assert.deepEqual(table.alignments, ["left", "center", "center", "right"]);
      assert.equal(table.rows.length, 2);
      assert.equal(table.isPartial, false);
    }

    const ul = blocks[4];
    assert.equal(ul.kind, "list");
    if (ul.kind === "list") {
      assert.equal(ul.items.length, 3);
      assert.equal(ul.items[0].children.length, 1);
      assert.equal(ul.items[1].checked, true);
      assert.equal(ul.items[2].checked, false);
    }
  });

  it("handles XSS payloads strictly as plain text or safe stripped labels", () => {
    const xss = '<script>alert("xss")</script> <img src=x onerror=alert(1)> [click](javascript:alert(1)) ![bad](data:image/svg+xml;base64,PHN2Zz4=)';
    const tokens = parseInlineTokens(xss);
    assert.equal(tokens.some((t) => t.type === "link"), false);
    assert.equal(tokens.some((t) => t.type === "image"), false);
    const rendered = flattenText(tokens);
    assert.ok(rendered.includes('<script>alert("xss")</script>'));
    assert.ok(rendered.includes("click"));
    assert.ok(!rendered.includes("javascript:"));
  });

  it("balances trailing bold properly inside mid-stream table cells", () => {
    const partialTbl = "| Fall | Artikel |\n| --- | --- |\n| Dativ | **de";
    const blocks = parseMarkdownBlocks(partialTbl, { isStreaming: true });
    assert.equal(blocks[0].kind, "table");
    if (blocks[0].kind === "table") {
      assert.equal(blocks[0].rows[0][1], "**de**");
      const toks = parseInlineTokens(blocks[0].rows[0][1]);
      assert.equal(toks[0].type, "strong");
    }
  });

  it("keeps balanced parentheses in Wikipedia-style URLs", () => {
    const tokens = parseInlineTokens("Siehe https://de.wikipedia.org/wiki/Dativ_(Grammatik).");
    const link = tokens.find((t) => t.type === "link");
    assert.ok(link && link.type === "link");
    assert.equal(link.href, "https://de.wikipedia.org/wiki/Dativ_(Grammatik)");
  });
});

describe("createStreamScheduler", () => {
  it("flushes first update immediately (0 ms) and flushes pending update on flush()", async () => {
    const values: string[] = [];
    let current = "";
    const scheduler = createStreamScheduler(() => values.push(current), 50);

    current = "A";
    scheduler.schedule();
    assert.deepEqual(values, ["A"]);

    current = "AB";
    scheduler.schedule();
    current = "ABC";
    scheduler.schedule();
    // Throttled right after immediate first paint
    assert.deepEqual(values, ["A"]);

    // Explicit flush immediately paints final chunk
    scheduler.flush();
    assert.deepEqual(values, ["A", "ABC"]);

    // Cancel prevents subsequent stray calls
    current = "ABCD";
    scheduler.schedule();
    scheduler.cancel();
    await new Promise((r) => setTimeout(r, 70));
    assert.deepEqual(values, ["A", "ABC"]);
  });
});
