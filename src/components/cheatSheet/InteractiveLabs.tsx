import React, { useMemo, useState } from "react";
import { ArrowRight, Eye, EyeOff, RotateCcw, Search, Volume2, Zap } from "lucide-react";
import {
  DOPPEL_PAIRS,
  IRREGULAR_VERBS,
  WECHSEL_VERB_PAIRS,
  type ExplainLang,
  type InteractiveLabId,
} from "../../data/cheatSheet/index.ts";
import { speakGerman } from "../../lib/cheatSheetProgress.ts";

interface LabProps {
  lang: ExplainLang;
  onQuickQuiz?: () => void;
}

/* ---------------------------------------------------------------------- */
/* 1. CASE & ARTICLE MATRIX HIGHLIGHTER                                   */
/* ---------------------------------------------------------------------- */
const CASES = ["Nominativ", "Akkusativ", "Dativ", "Genitiv"] as const;
const GENDERS = ["Maskulin", "Feminin", "Neutral", "Plural"] as const;

const MATRIX_DATA: Record<
  "def" | "indef" | "rel" | "poss",
  { label: string; cells: string[][] }
> = {
  def: {
    label: "der / die / das",
    cells: [
      ["der", "die", "das", "die"],
      ["den", "die", "das", "die"],
      ["dem", "der", "dem", "den (+n)"],
      ["des (+s/es)", "der", "des (+s/es)", "der"],
    ],
  },
  indef: {
    label: "ein / kein",
    cells: [
      ["ein / kein", "eine / keine", "ein / kein", "— / keine"],
      ["einen / keinen", "eine / keine", "ein / kein", "— / keine"],
      ["einem / keinem", "einer / keiner", "einem / keinem", "— / keinen (+n)"],
      ["eines / keines", "einer / keiner", "eines / keines", "— / keiner"],
    ],
  },
  rel: {
    label: "Relativpronomen",
    cells: [
      ["der", "die", "das", "die"],
      ["den", "die", "das", "die"],
      ["dem", "der", "dem", "denen ★"],
      ["dessen ★", "deren ★", "dessen ★", "deren ★"],
    ],
  },
  poss: {
    label: "mein / dein / ihr",
    cells: [
      ["mein", "meine", "mein", "meine"],
      ["meinen", "meine", "mein", "meine"],
      ["meinem", "meiner", "meinem", "meinen (+n)"],
      ["meines (+s/es)", "meiner", "meines (+s/es)", "meiner"],
    ],
  },
};

const CASE_EXAMPLES: Record<number, Record<number, { de: string; tr: string; en: string }>> = {
  0: {
    0: { de: "Der Lehrer erklärt die Regel.", tr: "Öğretmen (özne) kuralı açıklıyor.", en: "The teacher explains the rule." },
    1: { de: "Die Frau liest ein Buch.", tr: "Kadın (özne) kitap okuyor.", en: "The woman reads a book." },
    2: { de: "Das Kind spielt im Garten.", tr: "Çocuk (özne) bahçede oynuyor.", en: "The child plays in the garden." },
    3: { de: "Die Freunde warten draußen.", tr: "Arkadaşlar (özne) dışarıda bekliyor.", en: "The friends wait outside." },
  },
  1: {
    0: { de: "Ich sehe den neuen Kollegen.", tr: "Yeni iş arkadaşını (Akk.m!) görüyorum.", en: "I see the new colleague." },
    1: { de: "Sie kauft die rote Jacke.", tr: "Kırmızı ceketi alıyor.", en: "She buys the red jacket." },
    2: { de: "Wir öffnen das Fenster.", tr: "Pencereyi açıyoruz.", en: "We open the window." },
    3: { de: "Er besucht die Eltern.", tr: "Ebeveynlerini ziyaret ediyor.", en: "He visits the parents." },
  },
  2: {
    0: { de: "Ich helfe dem Patienten.", tr: "Hastaya (Dat.m + n-Dekl.) yardım ediyorum.", en: "I help the patient." },
    1: { de: "Er dankt der Ärztin.", tr: "Kadın doktora teşekkür ediyor.", en: "He thanks the doctor." },
    2: { de: "Das Buch gehört dem Kind.", tr: "Kitap çocuğa ait.", en: "The book belongs to the child." },
    3: { de: "Ich spiele mit den Kindern.", tr: "Çocuklarla (Dat.Pl +n!) oynuyorum.", en: "I play with the children." },
  },
  3: {
    0: { de: "Trotz des Regens gehen wir raus.", tr: "Yağmura rağmen dışarı çıkıyoruz.", en: "Despite the rain we go out." },
    1: { de: "Während der Pause trinken wir Tee.", tr: "Molada çay içeriz.", en: "During the break we drink tea." },
    2: { de: "Die Farbe des Autos ist schön.", tr: "Arabanın rengi güzel.", en: "The color of the car is nice." },
    3: { de: "Das Zimmer der Kinder ist sauber.", tr: "Çocukların odası temiz.", en: "The children's room is clean." },
  },
};

export const CaseMatrixLab: React.FC<LabProps> = ({ lang, onQuickQuiz }) => {
  const [mode, setMode] = useState<"def" | "indef" | "rel" | "poss">("def");
  const [selCase, setSelCase] = useState<number>(2);
  const [selGender, setSelGender] = useState<number>(0);

  const activeExample = CASE_EXAMPLES[selCase]?.[selGender];
  const dataset = MATRIX_DATA[mode];

  return (
    <div className="cs-lab-card">
      <div className="cs-lab-header">
        <div>
          <span className="badge badge-primary">Interaktif Laboratuvar</span>
          <h3 className="cs-lab-title">Kasus &amp; Artikel Matrix</h3>
          <p className="cs-lab-sub">
            {lang === "tr"
              ? "Herhangi bir hücreye dokun → 4 tabloda birden eşleşen hâl/cinsiyeti gör ve sesli dinle."
              : lang === "en"
                ? "Tap any cell to highlight that case & gender and hear a live B1 example."
                : "Tippe auf eine Zelle, um Kasus & Genus mit Beispiel zu prüfen."}
          </p>
        </div>
        <div className="cs-pill-group">
          {(Object.keys(MATRIX_DATA) as Array<keyof typeof MATRIX_DATA>).map((k) => (
            <button
              key={k}
              type="button"
              className={`cs-mini-pill ${mode === k ? "is-active" : ""}`}
              onClick={() => setMode(k)}
            >
              {MATRIX_DATA[k].label}
            </button>
          ))}
        </div>
      </div>

      <div className="table-wrapper cs-table-wrap" tabIndex={0} role="region" aria-label="Interactive Case Matrix">
        <table className="cs-table cs-matrix-table">
          <thead>
            <tr>
              <th>Kasus</th>
              {GENDERS.map((g, gi) => (
                <th
                  key={g}
                  className={gi === selGender ? "is-col-active" : undefined}
                >
                  <button
                    type="button"
                    className="cs-col-btn"
                    onClick={() => setSelGender(gi)}
                  >
                    {g}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CASES.map((cName, ci) => (
              <tr key={cName} className={ci === selCase ? "is-row-active" : undefined}>
                <th scope="row">
                  <button
                    type="button"
                    className="cs-col-btn"
                    onClick={() => setSelCase(ci)}
                  >
                    <span className={`cs-case-dot cs-case-${ci}`} />
                    {cName}
                  </button>
                </th>
                {dataset.cells[ci].map((val, gi) => {
                  const isExact = ci === selCase && gi === selGender;
                  const isCross = ci === selCase || gi === selGender;
                  return (
                    <td
                      key={`${ci}-${gi}`}
                      className={isExact ? "is-cell-exact" : isCross ? "is-cell-cross" : undefined}
                    >
                      <button
                        type="button"
                        className="cs-cell-btn mono"
                        onClick={() => {
                          setSelCase(ci);
                          setSelGender(gi);
                        }}
                      >
                        {val}
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {activeExample && (
        <div className="cs-lab-output">
          <div className="cs-lab-output-main">
            <div className="row" style={{ gap: "0.4rem" }}>
              <span className={`badge cs-case-badge-${selCase}`}>{CASES[selCase]}</span>
              <span className="badge">{GENDERS[selGender]}</span>
              <span className="badge badge-gold mono">{dataset.cells[selCase][selGender]}</span>
            </div>
            <p lang="de" className="cs-lab-de">
              {activeExample.de}
            </p>
            <p className="cs-lab-trans">
              {lang === "en" ? activeExample.en : activeExample.tr}
              {lang !== "en" && (
                <span style={{ display: "block", color: "var(--accent-sky)", fontWeight: 600 }}>
                  EN: {activeExample.en}
                </span>
              )}
            </p>
          </div>
          <div className="row" style={{ gap: "0.4rem" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => speakGerman(activeExample.de)}
            >
              <Volume2 size={14} /> Dinle
            </button>
            {onQuickQuiz && (
              <button type="button" className="btn btn-primary btn-sm" onClick={onQuickQuiz}>
                <Zap size={14} /> Test et
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 2. DOPPELKONNEKTOREN PAIR EXPLORER                                     */
/* ---------------------------------------------------------------------- */
export const DoppelKonnektorLab: React.FC<LabProps> = ({ lang, onQuickQuiz }) => {
  const [selectedId, setSelectedId] = useState(DOPPEL_PAIRS[6].id); // je ... desto default!
  const pair = DOPPEL_PAIRS.find((p) => p.id === selectedId) ?? DOPPEL_PAIRS[0];

  return (
    <div className="cs-lab-card">
      <div className="cs-lab-header">
        <div>
          <span className="badge badge-gold">Interaktif Laboratuvar</span>
          <h3 className="cs-lab-title">10 Doppelkonnektoren Gezgini</h3>
          <p className="cs-lab-sub">
            {lang === "tr"
              ? "Herhangi bir çift bağlaca dokun → fiil kuralı, tuzak uyarısı ve canlı örneği incele."
              : lang === "en"
                ? "Click any double connector pair to inspect verb position rules, traps, and audio."
                : "Wähle ein Paar, um Verbstellung und typische Fehler zu sehen."}
          </p>
        </div>
      </div>

      <div className="cs-doppel-grid">
        {DOPPEL_PAIRS.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`cs-doppel-chip ${p.id === selectedId ? "is-active" : ""}`}
            onClick={() => setSelectedId(p.id)}
          >
            <span className="cs-doppel-chip-cat">{p.category}</span>
            <span className="cs-doppel-chip-pair mono" lang="de">
              {p.first} <em>...</em> {p.second}
            </span>
          </button>
        ))}
      </div>

      <div className="cs-doppel-stage">
        <div className="cs-doppel-formula">
          <span className="cs-tok cs-tok-conj">{pair.first}</span>
          <span className="cs-tok cs-tok-plain">Teil 1</span>
          <ArrowRight size={16} aria-hidden="true" style={{ color: "var(--ink-subtle)" }} />
          <span className="cs-tok cs-tok-pos1">{pair.second}</span>
          <span className="cs-tok cs-tok-verb">Teil 2</span>
        </div>

        <div className="row" style={{ gap: "0.45rem" }}>
          <span className="badge badge-primary">{pair.category}</span>
          <span className="badge">{lang === "en" ? pair.en : pair.tr}</span>
        </div>

        <div className="cs-lab-output" style={{ marginTop: 0 }}>
          <div className="cs-lab-output-main">
            <p lang="de" className="cs-lab-de">
              {pair.example}
            </p>
            <p className="cs-lab-trans">
              <strong>Kural:</strong> {pair.verbRule[lang]}
              {lang !== "en" && (
                <span style={{ display: "block", color: "var(--accent-sky)", fontWeight: 600 }}>
                  EN: {pair.en} — {pair.verbRule.en}
                </span>
              )}
            </p>
            <p className="cs-pitfall-inline">
              <strong>Tuzak:</strong> {pair.trap[lang]}
            </p>
          </div>
          <div className="row" style={{ gap: "0.4rem" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => speakGerman(pair.example)}
            >
              <Volume2 size={14} /> Dinle
            </button>
            {onQuickQuiz && (
              <button type="button" className="btn btn-primary btn-sm" onClick={onQuickQuiz}>
                <Zap size={14} /> Quiz
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 3. WECHSELPRÄPOSITIONEN WO vs WOHIN LAB                                */
/* ---------------------------------------------------------------------- */
const WECHSEL_PREPS = [
  { p: "in", tr: "içinde / içine", en: "in / into" },
  { p: "an", tr: "kenarında/duvarda", en: "at / onto (vertical)" },
  { p: "auf", tr: "üstünde / üstüne", en: "on / onto (horizontal)" },
  { p: "über", tr: "üzerinde (temassız)", en: "above / over" },
  { p: "unter", tr: "altında / altına", en: "under" },
  { p: "vor", tr: "önünde / önüne", en: "in front of" },
  { p: "hinter", tr: "arkasında / arkasına", en: "behind" },
  { p: "neben", tr: "yanında / yanına", en: "next to" },
  { p: "zwischen", tr: "arasında / arasına", en: "between" },
];

export const WechselpraepLab: React.FC<LabProps> = ({ lang, onQuickQuiz }) => {
  const [dir, setDir] = useState<"wo" | "wohin">("wo");
  const [prepIdx, setPrepIdx] = useState(2); // auf

  const activePrep = WECHSEL_PREPS[prepIdx];
  const isWo = dir === "wo";

  return (
    <div className="cs-lab-card">
      <div className="cs-lab-header">
        <div>
          <span className="badge badge-sky">Interaktif Laboratuvar</span>
          <h3 className="cs-lab-title">Wechselpräpositionen: Wo? vs Wohin?</h3>
          <p className="cs-lab-sub">
            {lang === "tr"
              ? "Durum (Dativ) ↔ Hareket/Yön (Akkusativ) anahtarını çevir ve fiil ikizlerini karşılaştır."
              : lang === "en"
                ? "Toggle Static (Dative) vs Motion (Accusative) across all 9 prepositions and verb twins."
                : "Schalte zwischen Ruhe (Wo? = Dativ) und Richtung (Wohin? = Akkusativ) um."}
          </p>
        </div>
        <div className="cs-toggle-switch" role="group" aria-label="Direction toggle">
          <button
            type="button"
            className={isWo ? "is-active cs-sw-dat" : ""}
            onClick={() => setDir("wo")}
          >
            Wo? → Dativ (Durum)
          </button>
          <button
            type="button"
            className={!isWo ? "is-active cs-sw-akk" : ""}
            onClick={() => setDir("wohin")}
          >
            Wohin? → Akkusativ (Yön)
          </button>
        </div>
      </div>

      <div className="row" style={{ gap: "0.35rem" }}>
        {WECHSEL_PREPS.map((item, idx) => (
          <button
            key={item.p}
            type="button"
            className={`cs-mini-pill ${prepIdx === idx ? "is-active" : ""}`}
            onClick={() => setPrepIdx(idx)}
          >
            {item.p}
          </button>
        ))}
      </div>

      <div className="cs-wechsel-banner" data-mode={dir}>
        <span className="mono" style={{ fontWeight: 800, fontSize: "1.05rem" }}>
          {activePrep.p} + {isWo ? "dem / der / dem / den (+n)" : "den / die / das / die"}
        </span>
        <span>
          {isWo ? "DATIV · Sabit Konum" : "AKKUSATIV · Yön / Hareket"} — {lang === "en" ? activePrep.en : activePrep.tr}
        </span>
      </div>

      <div className="cs-pair-grid">
        {WECHSEL_VERB_PAIRS.map((vp) => (
          <div key={vp.id} className="cs-pair-item" data-mode={dir}>
            <div className="row-between">
              <strong className="mono" lang="de">
                {isWo ? vp.woVerb : vp.wohinVerb}
              </strong>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                aria-label={`Listen to ${isWo ? vp.woEx : vp.wohinEx}`}
                onClick={() => speakGerman(isWo ? vp.woEx : vp.wohinEx)}
                style={{ padding: "0.2rem 0.4rem" }}
              >
                <Volume2 size={14} />
              </button>
            </div>
            <p lang="de" style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
              {isWo ? vp.woEx : vp.wohinEx}
            </p>
            <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
              {lang === "en" ? vp.en : `${vp.tr} · EN: ${vp.en}`}
            </span>
          </div>
        ))}
      </div>

      {onQuickQuiz && (
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn btn-primary btn-sm" onClick={onQuickQuiz}>
            <Zap size={14} /> Wechselpräpositionen Testi
          </button>
        </div>
      )}
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 4. ADJEKTIVDEKLINATION 3-STEP CALCULATOR                               */
/* ---------------------------------------------------------------------- */
const ADJ_ENDINGS: Record<"der" | "ein" | "null", string[][]> = {
  der: [
    ["-e", "-e", "-e", "-en"],
    ["-en", "-e", "-e", "-en"],
    ["-en", "-en", "-en", "-en"],
    ["-en", "-en", "-en", "-en"],
  ],
  ein: [
    ["-er", "-e", "-es", "-en"],
    ["-en", "-e", "-es", "-en"],
    ["-en", "-en", "-en", "-en"],
    ["-en", "-en", "-en", "-en"],
  ],
  null: [
    ["-er", "-e", "-es", "-e"],
    ["-en", "-e", "-es", "-e"],
    ["-em", "-er", "-em", "-en"],
    ["-en", "-er", "-en", "-er"],
  ],
};

const ADJ_ARTICLES: Record<"der" | "ein" | "null", string[][]> = {
  der: [
    ["der", "die", "das", "die"],
    ["den", "die", "das", "die"],
    ["dem", "der", "dem", "den"],
    ["des", "der", "des", "der"],
  ],
  ein: [
    ["ein", "eine", "ein", "keine"],
    ["einen", "eine", "ein", "keine"],
    ["einem", "einer", "einem", "keinen"],
    ["eines", "einer", "eines", "keiner"],
  ],
  null: [
    ["", "", "", "viele"],
    ["", "", "", "viele"],
    ["", "", "", "vielen"],
    ["", "", "", "vieler"],
  ],
};

const ADJ_NOUNS = [
  ["Kaffee", "Kaffee", "Kaffee", "Kaffees"],
  ["Suppe", "Suppe", "Suppe", "Suppen"],
  ["Buch", "Buch", "Buchs", "Bücher"],
  ["Freunde", "Freunde", "Freunden", "Freunde"],
];
const ADJ_STEM = ["gut", "frisch", "neu", "nett"];

export const AdjectiveFlowLab: React.FC<LabProps> = ({ lang, onQuickQuiz }) => {
  const [artType, setArtType] = useState<"der" | "ein" | "null">("ein");
  const [kasus, setKasus] = useState(0);
  const [genus, setGenus] = useState(2);

  const article = ADJ_ARTICLES[artType][kasus][genus];
  const ending = ADJ_ENDINGS[artType][kasus][genus];
  const stem = ADJ_STEM[genus];
  const rawNoun = ADJ_NOUNS[genus][kasus === 3 ? 2 : kasus === 2 ? 2 : 0];
  const noun =
    genus === 0 && kasus === 3
      ? "Kaffees"
      : genus === 2 && kasus === 3
        ? "Buches"
        : genus === 3 && kasus === 2
          ? "Freunden"
          : genus === 3
            ? "Freunde"
            : genus === 2
              ? "Buch"
              : genus === 1
                ? "Suppe"
                : rawNoun;

  const phrase = `${article ? article + " " : ""}${stem}${ending.replace("-", "")} ${noun}`;

  const whyText = (() => {
    if (artType === "der") {
      return ending === "-e"
        ? lang === "en"
          ? "Definite article in Nom Sg or Akk f/n → one of the 5 '-e' cells!"
          : "Belirli artikel: 5 özel hücreden biri (Nom.Sg veya Akk.f/n) → '-e'!"
        : lang === "en"
          ? "Definite article outside the 5 '-e' cells → ALWAYS '-en'!"
          : "Belirli artikel: 5 özel hücre dışı (Dat/Gen/Pl/Akk.m) → HER ZAMAN '-en'!";
    }
    if (artType === "ein") {
      return ending === "-en"
        ? lang === "en"
          ? "Indefinite article in Akk.m, Dat, Gen, or Plural → ALWAYS '-en'!"
          : "Belirsiz/iyelik artikel: Akk.m, Dat, Gen veya Plural → DAİMA '-en'!"
        : lang === "en"
          ? "Article lacks clear gender ending here → adjective carries the signal!"
          : "ein/mein/kein burada cinsiyeti gösteremiyor → sıfat sinyali devralır!";
    }
    return kasus === 3 && (genus === 0 || genus === 2)
      ? lang === "en"
        ? "Strong Genitive m/n: the noun already shows '-s', so adjective takes '-en'!"
        : "Nullartikel Genitiv m/n: İsim '-s' aldığı için sıfat '-en' alır!"
      : lang === "en"
        ? "No article present → adjective mimics the definite article ending!"
        : "Artikel yok → sıfat, der/die/das artikelinin sonunu doğrudan taşır!";
  })();

  return (
    <div className="cs-lab-card">
      <div className="cs-lab-header">
        <div>
          <span className="badge badge-success">3 Adım Hesaplayıcı</span>
          <h3 className="cs-lab-title">Adjektivdeklination Karar Makinesi</h3>
          <p className="cs-lab-sub">
            {lang === "tr"
              ? "Artikel tipini, hâli ve cinsiyeti seç → tam sıfat ekini ve sebebini anında gör!"
              : "Pick article type, case, and gender to compute the exact ending and rule."}
          </p>
        </div>
      </div>

      <div className="cs-flow-steps">
        <div className="cs-flow-step">
          <span className="cs-step-num">1. Artikel tipi</span>
          <div className="cs-pill-group">
            {(
              [
                ["der", "Belirli (der/dieser)"],
                ["ein", "Belirsiz (ein/mein)"],
                ["null", "Nullartikel (Ø/viele)"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`cs-mini-pill ${artType === id ? "is-active" : ""}`}
                onClick={() => setArtType(id)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="cs-flow-step">
          <span className="cs-step-num">2. Kasus</span>
          <div className="cs-pill-group">
            {CASES.map((c, idx) => (
              <button
                key={c}
                type="button"
                className={`cs-mini-pill ${kasus === idx ? "is-active" : ""}`}
                onClick={() => setKasus(idx)}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="cs-flow-step">
          <span className="cs-step-num">3. Genus</span>
          <div className="cs-pill-group">
            {GENDERS.map((g, idx) => (
              <button
                key={g}
                type="button"
                className={`cs-mini-pill ${genus === idx ? "is-active" : ""}`}
                onClick={() => setGenus(idx)}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="cs-lab-output">
        <div className="cs-lab-output-main">
          <div className="cs-adj-result" lang="de">
            {article && <span className="cs-tok cs-tok-plain">{article}</span>}
            <span className="cs-tok cs-tok-adj">
              {stem}
              <strong className="cs-adj-hl">{ending.replace("-", "")}</strong>
            </span>
            <span className="cs-tok cs-tok-nom">{noun}</span>
          </div>
          <p className="cs-lab-trans">{whyText}</p>
        </div>
        <div className="row" style={{ gap: "0.4rem" }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => speakGerman(phrase)}>
            <Volume2 size={14} /> Dinle
          </button>
          {onQuickQuiz && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onQuickQuiz}>
              <Zap size={14} /> Sıfat Testi
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 5. TOP 50 IRREGULAR VERBS SEARCH & MASK LAB                            */
/* ---------------------------------------------------------------------- */
const VOWEL_GROUPS = ["all", "ei-ie-ie", "ei-i-i", "i-a-u", "e-a-o", "e-a-e", "a-u-a", "a-ie-a", "mixed"] as const;

export const IrregularVerbsLab: React.FC<LabProps> = ({ lang }) => {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<string>("all");
  const [auxFilter, setAuxFilter] = useState<"all" | "sein" | "haben">("all");
  const [masked, setMasked] = useState(false);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return IRREGULAR_VERBS.filter((v) => {
      if (group !== "all" && v.group !== group) return false;
      if (auxFilter === "sein" && v.aux !== "sein" && v.aux !== "h/s") return false;
      if (auxFilter === "haben" && v.aux !== "haben" && v.aux !== "h/s") return false;
      if (!q) return true;
      return `${v.infinitiv} ${v.praeteritum} ${v.partizipII} ${v.tr} ${v.en}`.toLowerCase().includes(q);
    });
  }, [query, group, auxFilter]);

  const toggleCell = (key: string) => {
    setRevealed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="cs-lab-card">
      <div className="cs-lab-header">
        <div>
          <span className="badge badge-primary">50 Kritik Fiil</span>
          <h3 className="cs-lab-title">Unregelmäßige Verben Laboratuvarı</h3>
          <p className="cs-lab-sub">
            {lang === "tr"
              ? "Ünlü değişim grubuna göre filtrele, 'Maskele'yi açıp kendini dene!"
              : "Filter by vowel group, toggle Mask Mode to hide answers, and click to reveal & hear."}
          </p>
        </div>
        <button
          type="button"
          className={`btn btn-sm ${masked ? "btn-gold" : "btn-secondary"}`}
          onClick={() => {
            setMasked((m) => !m);
            setRevealed(new Set());
          }}
        >
          {masked ? <Eye size={14} /> : <EyeOff size={14} />}
          {masked ? "Maskeyi Kapat" : "Maskele (Kendini Test Et)"}
        </button>
      </div>

      <div className="cs-verb-controls">
        <div className="cs-search-inline">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Fiil ara (ör: nehmen, almak, fuhr)..."
            aria-label="Filter irregular verbs"
          />
        </div>
        <div className="cs-pill-group">
          {(["all", "sein", "haben"] as const).map((a) => (
            <button
              key={a}
              type="button"
              className={`cs-mini-pill ${auxFilter === a ? "is-active" : ""}`}
              onClick={() => setAuxFilter(a)}
            >
              {a === "all" ? "Tümü (50)" : a}
            </button>
          ))}
        </div>
      </div>

      <div className="row" style={{ gap: "0.3rem" }}>
        {VOWEL_GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            className={`cs-mini-pill mono ${group === g ? "is-active" : ""}`}
            onClick={() => setGroup(g)}
          >
            {g === "all" ? "Tüm Gruplar" : g}
          </button>
        ))}
      </div>

      <div className="table-wrapper cs-table-wrap cs-verb-table-wrap" tabIndex={0} role="region" aria-label="Top 50 irregular verbs">
        <table className="cs-table">
          <thead>
            <tr>
              <th>Infinitiv</th>
              <th>er/sie (Präsens)</th>
              <th>Präteritum</th>
              <th>Partizip II</th>
              <th>Aux</th>
              <th>{lang === "en" ? "Meaning" : "Anlam"}</th>
              <th aria-label="Audio">Ses</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => {
              const pKey = `${v.infinitiv}-prat`;
              const p2Key = `${v.infinitiv}-p2`;
              const hideP = masked && !revealed.has(pKey);
              const hideP2 = masked && !revealed.has(p2Key);
              return (
                <tr key={v.infinitiv}>
                  <th scope="row" lang="de" className="mono">{v.infinitiv}</th>
                  <td lang="de">{v.praesens}</td>
                  <td>
                    <button
                      type="button"
                      className={`cs-mask-cell mono ${hideP ? "is-masked" : ""}`}
                      onClick={() => masked && toggleCell(pKey)}
                      aria-label={hideP ? `Reveal Präteritum of ${v.infinitiv}` : v.praeteritum}
                    >
                      {hideP ? "???" : v.praeteritum}
                    </button>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={`cs-mask-cell mono ${hideP2 ? "is-masked" : ""}`}
                      onClick={() => masked && toggleCell(p2Key)}
                      aria-label={hideP2 ? `Reveal Partizip II of ${v.infinitiv}` : v.partizipII}
                    >
                      {hideP2 ? "???" : v.partizipII}
                    </button>
                  </td>
                  <td>
                    <span className={`badge ${v.aux === "sein" ? "badge-sky" : ""}`}>{v.aux}</span>
                  </td>
                  <td style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                    {lang === "en" ? v.en : `${v.tr} · EN: ${v.en}`}
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      style={{ padding: "0.2rem 0.35rem" }}
                      aria-label={`Pronounce ${v.infinitiv}`}
                      onClick={() => {
                        const auxWord = v.aux === "sein" || (v.aux === "h/s" && /\bist\b/.test(v.example)) ? "ist" : "hat";
                        speakGerman(`${v.infinitiv}, ${v.praeteritum}, ${auxWord} ${v.partizipII}. ${v.example}`);
                      }}
                    >
                      <Volume2 size={14} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

/* ---------------------------------------------------------------------- */
/* 6. PASSIV TRANSFORMER LAB                                              */
/* ---------------------------------------------------------------------- */
const PASSIV_TEMPLATES: Record<
  "praesens" | "praet" | "perfekt" | "modal" | "zustand",
  { label: string; aktiv: string; passiv: string; note: { tr: string; en: string; de: string } }
> = {
  praesens: {
    label: "Präsens",
    aktiv: "Der Mechaniker repariert das Auto.",
    passiv: "Das Auto wird (vom Mechaniker) repariert.",
    note: {
      tr: "Aktiv Akkusativ ('das Auto') → Passiv Özne (Nom). Fiil: wird + P.II.",
      en: "Active Accusative object becomes Passive Nominative subject: wird + P.II.",
      de: "Vorgangspassiv Präsens: werden + Partizip II.",
    },
  },
  praet: {
    label: "Präteritum",
    aktiv: "Der Mechaniker reparierte das Auto.",
    passiv: "Das Auto wurde (vom Mechaniker) repariert.",
    note: {
      tr: "Tekil özne: wurde | Çoğul özne: wurden + Partizip II!",
      en: "Singular: wurde | Plural: wurden + Partizip II.",
      de: "Präteritum Passiv: wurde(n) + Partizip II.",
    },
  },
  perfekt: {
    label: "Perfekt ★",
    aktiv: "Der Mechaniker hat das Auto repariert.",
    passiv: "Das Auto ist (vom Mechaniker) repariert worden.",
    note: {
      tr: "ALTIN TUZAK: 'geworden' DEĞİL, daima 'WORDEN'!",
      en: "Classic trap: ALWAYS 'worden' (never 'geworden')!",
      de: "Passiv Perfekt immer mit 'worden' (ohne 'ge-')!",
    },
  },
  modal: {
    label: "Modalverb",
    aktiv: "Man muss das Auto sofort reparieren.",
    passiv: "Das Auto muss sofort repariert werden.",
    note: {
      tr: "Modal (muss/kann/darf) + ... + Partizip II + 'werden'!",
      en: "Modal + ... + Partizip II + werden (infinitive).",
      de: "Passiv mit Modalverb: muss + ... + Partizip II + werden.",
    },
  },
  zustand: {
    label: "Zustandspassiv",
    aktiv: "(Aksiyon bitti — sonuç:)",
    passiv: "Das Auto ist jetzt repariert!",
    note: {
      tr: "Durum/sonuç vurgusu: 'sein + Partizip II' (Tamir edilmiş durumda!).",
      en: "State passive emphasizes the finished result ('sein + P.II').",
      de: "Zustandspassiv betont das Ergebnis: sein + Partizip II.",
    },
  },
};

export const PassivTransformerLab: React.FC<LabProps> = ({ lang, onQuickQuiz }) => {
  const [tense, setTense] = useState<keyof typeof PASSIV_TEMPLATES>("perfekt");
  const item = PASSIV_TEMPLATES[tense];

  return (
    <div className="cs-lab-card">
      <div className="cs-lab-header">
        <div>
          <span className="badge badge-gold">Dönüşüm Laboratuvarı</span>
          <h3 className="cs-lab-title">Aktiv ↔ Passiv Dönüştürücü</h3>
          <p className="cs-lab-sub">
            {lang === "tr" ? "Zamanı seç → Aktiv cümlenin nasıl Passiv'e dönüştüğünü canlı izle!" : "Switch tenses to compare Active vs Passive voice transformations."}
          </p>
        </div>
        <div className="cs-pill-group">
          {(Object.keys(PASSIV_TEMPLATES) as Array<keyof typeof PASSIV_TEMPLATES>).map((k) => (
            <button
              key={k}
              type="button"
              className={`cs-mini-pill ${tense === k ? "is-active" : ""}`}
              onClick={() => setTense(k)}
            >
              {PASSIV_TEMPLATES[k].label}
            </button>
          ))}
        </div>
      </div>

      <div className="cs-transform-box">
        <div className="cs-transform-side">
          <span className="badge">AKTIV</span>
          <p lang="de" className="cs-lab-de">{item.aktiv}</p>
        </div>
        <div className="cs-transform-arrow" aria-hidden="true">
          <RotateCcw size={18} />
        </div>
        <div className="cs-transform-side is-target">
          <span className="badge badge-primary">PASSIV · {item.label}</span>
          <p lang="de" className="cs-lab-de">{item.passiv}</p>
        </div>
      </div>

      <div className="cs-lab-output">
        <p className="cs-lab-trans" style={{ margin: 0 }}>
          {item.note[lang]}
          {lang !== "en" && (
            <span style={{ display: "block", color: "var(--accent-sky)", fontWeight: 600 }}>
              EN: {item.note.en}
            </span>
          )}
        </p>
        <div className="row" style={{ gap: "0.4rem" }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => speakGerman(item.passiv)}>
            <Volume2 size={14} /> Dinle
          </button>
          {onQuickQuiz && (
            <button type="button" className="btn btn-primary btn-sm" onClick={onQuickQuiz}>
              <Zap size={14} /> Passiv Testi
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export const TopicLabRenderer: React.FC<{
  labId: InteractiveLabId;
  lang: ExplainLang;
  onQuickQuiz: () => void;
}> = ({ labId, lang, onQuickQuiz }) => {
  switch (labId) {
    case "cases":
      return <CaseMatrixLab lang={lang} onQuickQuiz={onQuickQuiz} />;
    case "doppel":
      return <DoppelKonnektorLab lang={lang} onQuickQuiz={onQuickQuiz} />;
    case "wechsel":
      return <WechselpraepLab lang={lang} onQuickQuiz={onQuickQuiz} />;
    case "adj":
      return <AdjectiveFlowLab lang={lang} onQuickQuiz={onQuickQuiz} />;
    case "verbs":
      return <IrregularVerbsLab lang={lang} />;
    case "passiv":
      return <PassivTransformerLab lang={lang} onQuickQuiz={onQuickQuiz} />;
  }
};
