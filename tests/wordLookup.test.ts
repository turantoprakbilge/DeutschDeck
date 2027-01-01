import test from "node:test";
import assert from "node:assert/strict";
import {
  buildWordLookupCacheKey,
  buildWordLookupPrompt,
  extractSurroundingSentence,
  isValidLookupText,
  normalizeWordLookupResult,
  parseWiktionaryDefinitions,
  sanitizeLookupText,
} from "../shared/wordLookup.ts";

test("sanitizeLookupText strips surrounding punctuation and normalizes whitespace", () => {
  assert.equal(sanitizeLookupText('  „Antrag,“  '), "Antrag");
  assert.equal(sanitizeLookupText("(einladen!)"), "einladen");
  assert.equal(sanitizeLookupText("  auf\n  dem   Tisch. "), "auf dem Tisch");
  assert.equal(sanitizeLookupText("B1-Prüfung"), "B1-Prüfung");
  assert.equal(sanitizeLookupText("..."), "");
});

test("isValidLookupText filters non-words, URLs, emails, and oversized blocks", () => {
  assert.equal(isValidLookupText("Straße"), true);
  assert.equal(isValidLookupText("einen Antrag stellen"), true);
  assert.equal(isValidLookupText("12345"), false);
  assert.equal(isValidLookupText("   !!!  "), false);
  assert.equal(isValidLookupText("https://example.com"), false);
  assert.equal(isValidLookupText("info@example.de"), false);
  assert.equal(isValidLookupText("a ".repeat(15)), false);
  assert.equal(isValidLookupText("x".repeat(121)), false);
});

test("extractSurroundingSentence snaps to nearby sentence boundaries", () => {
  const passage =
    "Guten Tag. Sie müssen den Antrag bis Freitag abgeben. Danach bekommen Sie eine Antwort.";
  const target = "Antrag";
  const start = passage.indexOf(target);
  const end = start + target.length;
  const sentence = extractSurroundingSentence(passage, start, end);
  assert.equal(sentence, "Sie müssen den Antrag bis Freitag abgeben.");
});

test("buildWordLookupCacheKey preserves German case and distinguishes context", () => {
  assert.notEqual(
    buildWordLookupCacheKey("Sie"),
    buildWordLookupCacheKey("sie"),
  );
  assert.notEqual(
    buildWordLookupCacheKey("freuen", "Ich freue mich auf das Fest."),
    buildWordLookupCacheKey("freuen", "Ich freue mich über das Geschenk."),
  );
  assert.equal(
    buildWordLookupCacheKey("Antrag", "Antrag"),
    buildWordLookupCacheKey("Antrag"),
  );
});

test("buildWordLookupPrompt requests English explanations and includes context", () => {
  const prompt = buildWordLookupPrompt("abgegeben", "Er hat den Brief gestern abgegeben.");
  assert.match(prompt, /ENGLISH/i);
  assert.match(prompt, /abgegeben/);
  assert.match(prompt, /Er hat den Brief gestern abgegeben\./);
});

test("normalizeWordLookupResult sanitizes fields and filters invalid metadata", () => {
  const res = normalizeWordLookupResult(
    "Antrag,",
    {
      lemma: "  der Antrag ",
      translationEn: "application, request",
      partOfSpeech: "Noun",
      article: "DER",
      plural: "die Anträge",
      cefrLevel: "b1",
      synonymsDe: ["Antrag", "Gesuch", "Bewerbung", "Anfrage", "extra"],
    },
    "ai",
  );
  assert.equal(res.word, "Antrag");
  assert.equal(res.lemma, "der Antrag");
  assert.equal(res.article, "der");
  assert.equal(res.cefrLevel, "B1");
  assert.equal(res.source, "ai");
  assert.deepEqual(res.synonymsDe, ["Gesuch", "Bewerbung", "Anfrage"]);
});

test("parseWiktionaryDefinitions parses German nouns with gender and strips HTML", () => {
  const payload = {
    de: [
      {
        partOfSpeech: "Noun",
        language: "German",
        definitions: [
          {
            definition: "<i>masculine</i> <a href='/wiki/application'>application</a>, proposal",
            examples: ["einen <b>Antrag</b> stellen"],
          },
          {
            definition: "motion (parliamentary)",
          },
        ],
      },
    ],
  };
  const parsed = parseWiktionaryDefinitions("Antrag", payload);
  assert.ok(parsed);
  assert.equal(parsed.article, "der");
  assert.equal(parsed.lemma, "der Antrag");
  assert.equal(parsed.partOfSpeech, "Noun");
  assert.match(parsed.translationEn, /application, proposal/);
  assert.equal(parsed.exampleDe, "einen Antrag stellen");
  assert.equal(parsed.source, "wiktionary");
});
