import React, { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw, Shuffle, Sparkles } from "lucide-react";
import { getVisualForSpark } from "../data/visualCatalog.ts";
import { assetUrl } from "../lib/assets.ts";
import { useStudyVisualsEnabled } from "../lib/visualPrefs.ts";
import { useI18n } from "../lib/i18n.tsx";

interface SparkItem {
  id: string;
  tag: string;
  pattern: string;
  cloze: string;
  answer: string;
  example: string;
  meaning: string;
  tip: string;
}

const SPARK_DECK: readonly SparkItem[] = [
  { id: "obwohl", tag: "Nebensatz", pattern: "obwohl + Verb am Ende", cloze: "Ich gehe spazieren, ___ es stark regnet.", answer: "obwohl", example: "Ich gehe spazieren, obwohl es stark regnet.", meaning: "Her ne kadar ... olsa da / even though", tip: "Verb goes to the very end of the obwohl-clause." },
  { id: "trotzdem", tag: "Konnektoren", pattern: "trotzdem + Inversion (Verb Pos. 2)", cloze: "Es regnet stark. ___ gehe ich spazieren.", answer: "Trotzdem", example: "Es regnet stark. Trotzdem gehe ich spazieren.", meaning: "Yine de / nevertheless", tip: "Unlike 'obwohl', 'trotzdem' puts the conjugated verb right after it." },
  { id: "einerseits", tag: "Sprechen T2", pattern: "einerseits …, andererseits …", cloze: "___ ist Homeoffice bequem, ___ fehlt der Kontakt.", answer: "Einerseits … andererseits", example: "Einerseits ist Homeoffice bequem, andererseits fehlt der persönliche Kontakt.", meaning: "Bir yandan ..., diğer yandan ...", tip: "Instant B1+ bonus points in Sprechen Teil 2 & Schreiben." },
  { id: "vorschlag", tag: "Sprechen T3", pattern: "Ich schlage vor, dass …", cloze: "Ich ___ vor, dass wir uns am Samstag treffen.", answer: "schlage", example: "Ich schlage vor, dass wir uns am Samstag um 15 Uhr treffen.", meaning: "… yapmamızı öneriyorum", tip: "Separable verb 'vorschlagen' + dass + verb at end." },
  { id: "meinung", tag: "Meinung", pattern: "Meiner Meinung nach + Verb", cloze: "___ Meinung nach sollte man mehr Sport machen.", answer: "Meiner", example: "Meiner Meinung nach sollte man mehr Sport machen.", meaning: "Bence / in my opinion", tip: "Fem. Dativ 'meiner' + no comma + verb directly in Pos. 2!" },
  { id: "konjunktiv", tag: "Konjunktiv II", pattern: "Könnten / Würden Sie bitte …?", cloze: "___ Sie mir bitte den Weg zum Bahnhof zeigen?", answer: "Könnten", example: "Könnten Sie mir bitte den Weg zum Bahnhof zeigen?", meaning: "Kibarca rica / polite request", tip: "Mandatory tone for formal telc B1 Schreiben letters." },
  { id: "weil", tag: "Nebensatz", pattern: "weil + Verb am Ende", cloze: "Ich lerne Deutsch, ___ ich in München arbeite.", answer: "weil", example: "Ich lerne Deutsch, weil ich in München arbeite.", meaning: "Çünkü / because", tip: "If you start with 'weil', follow immediately with Verb-Verb." },
  { id: "deshalb", tag: "Konnektoren", pattern: "deshalb + Verb Pos. 2", cloze: "Ich bin müde, ___ gehe ich früh ins Bett.", answer: "deshalb", example: "Ich bin müde, deshalb gehe ich früh ins Bett.", meaning: "Bu yüzden / therefore", tip: "Cause comes FIRST, result after 'deshalb'." },
  { id: "damit", tag: "Nebensatz", pattern: "damit vs. um … zu", cloze: "Ich spare Geld, ___ ich mir ein Fahrrad kaufen kann.", answer: "damit", example: "Ich spare Geld, damit ich in Urlaub fahren kann.", meaning: "… -sın diye / so that", tip: "Same subject? 'um … zu' sounds crisp and natural in B1." },
  { id: "passiv", tag: "Passiv", pattern: "werden + Partizip II", cloze: "Die Wohnung ___ nächsten Monat renoviert.", answer: "wird", example: "Die Wohnung wird nächsten Monat renoviert.", meaning: "Edilgen çatı / passive voice", tip: "Often tested in Sprachbausteine Teil 2 & formal notices." },
  { id: "relativ", tag: "Relativsatz", pattern: "der / die / das / dem / denen", cloze: "Das ist die Kollegin, mit ___ ich arbeite.", answer: "der", example: "Das ist die Kollegin, mit der ich zusammenarbeite.", meaning: "… ki onunla / relative pronoun", tip: "Gender from noun, case from preposition/verb inside clause." },
  { id: "wegen", tag: "Genitiv", pattern: "wegen + Genitiv (der/des)", cloze: "___ des Staus komme ich leider zu spät.", answer: "Wegen", example: "Wegen des Staus komme ich leider zehn Minuten zu spät.", meaning: "… nedeniyle / because of", tip: "Classic Sprachbausteine trap: masc./neut. takes '-s' ending." },
  { id: "als_wenn", tag: "Temporal", pattern: "als (einmalig) vs. wenn", cloze: "___ ich ein Kind war, lebte ich in Izmir.", answer: "Als", example: "Als ich ein Kind war, lebte ich in Izmir.", meaning: "… iken (geçmişte tek kez)", tip: "One-time past event = als. Repeated / present / future = wenn." },
  { id: "beschwerde", tag: "Schreiben", pattern: "Deshalb bitte ich Sie …", cloze: "Deshalb ___ ich Sie, das Gerät umzutauschen.", answer: "bitte", example: "Deshalb bitte ich Sie, mir den Betrag innerhalb von 14 Tagen zu erstatten.", meaning: "Bu nedenle sizden … rica ederim", tip: "Gold-standard closing sentence for B1 complaint emails." },
  { id: "verbinden", tag: "Präposition", pattern: "sich freuen auf (+Akk)", cloze: "Ich freue mich schon sehr ___ Ihren Besuch!", answer: "auf", example: "Ich freue mich schon sehr auf Ihre baldige Antwort.", meaning: "Gelecekteki bir şeye sevinmek", tip: "Future = freuen AUF. Already received = freuen ÜBER." },
  { id: "waehrend", tag: "Nebensatz", pattern: "während + Verb am Ende", cloze: "___ er kocht, höre ich einen Podcast.", answer: "Während", example: "Während er kocht, höre ich einen deutschen Podcast.", meaning: "… yaparken / while", tip: "Two simultaneous actions; remember comma + verb at end." },
];

interface QuickSparkCardProps {
  weakestGrammarTags?: string[];
  onOpenGrammar: () => void;
}

export const QuickSparkCard: React.FC<QuickSparkCardProps> = ({
  weakestGrammarTags = [],
  onOpenGrammar,
}) => {
  const { tx } = useI18n();
  const orderedDeck = useMemo(() => {
    const weakLower = weakestGrammarTags.map((t) => t.toLowerCase());
    return [...SPARK_DECK].sort((a, b) => {
      const aHit = weakLower.some((w) => a.tag.toLowerCase().includes(w) || a.id.includes(w));
      const bHit = weakLower.some((w) => b.tag.toLowerCase().includes(w) || b.id.includes(w));
      return Number(bHit) - Number(aHit);
    });
  }, [weakestGrammarTags]);

  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [visualsEnabled] = useStudyVisualsEnabled();

  const card = orderedDeck[idx % orderedDeck.length];
  const cardVisual = visualsEnabled ? getVisualForSpark(card.id) : undefined;
  const isWeakMatch = weakestGrammarTags.some(
    (w) => card.tag.toLowerCase().includes(w.toLowerCase()) || card.id.includes(w.toLowerCase()),
  );

  const move = (delta: number) => {
    setFlipped(false);
    setIdx((prev) => (prev + delta + orderedDeck.length) % orderedDeck.length);
  };

  const shuffle = () => {
    setFlipped(false);
    setIdx((prev) => {
      const next = Math.floor(Math.random() * orderedDeck.length);
      return next === prev ? (next + 1) % orderedDeck.length : next;
    });
  };

  return (
    <section className="card dd-spark-card stack-sm" aria-label={tx("Hızlı B1 Redemittel Bilgi Kartı", "Quick B1 Redemittel Flashcard")}>
      <div className="row-between">
        <div className="row" style={{ gap: "0.45rem" }}>
          <Sparkles size={16} style={{ color: "var(--accent-gold)" }} aria-hidden="true" />
          <h2 className="card-title" style={{ fontSize: "var(--text-base)" }}>
            B1 Quick-Spark
          </h2>
          <span className="badge mono">{idx + 1} / {orderedDeck.length}</span>
          {isWeakMatch && <span className="badge badge-gold">{tx("Zayıf Konu Önerisi", "Weak-Tag Boost")}</span>}
        </div>
        <div className="row" style={{ gap: "0.35rem" }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={shuffle} title={tx("Kartı karıştır", "Shuffle card")} aria-label={tx("Kartı karıştır", "Shuffle card")}>
            <Shuffle size={13} />
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(-1)} title={tx("Önceki", "Previous")} aria-label={tx("Önceki kart", "Previous card")}>
            <ChevronLeft size={14} />
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => move(1)} title={tx("Sonraki", "Next")} aria-label={tx("Sonraki kart", "Next card")}>
            <ChevronRight size={14} />
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onOpenGrammar}>
            {tx("Gramer Stüdyosu →", "Grammar Studio →")}
          </button>
        </div>
      </div>

      <div
        className={`dd-flip-scene${flipped ? " is-flipped" : ""}`}
        role="button"
        tabIndex={0}
        aria-pressed={flipped}
        aria-label={flipped ? "Flip card to prompt" : "Reveal B1 answer and exam tip"}
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
      >
        <div className="dd-flip-inner">
          <div className="dd-flip-face dd-flip-front">
            <div className="dd-spark-layout">
              {cardVisual && (
                <div className="dd-spark-thumb">
                  <img
                    src={assetUrl(cardVisual.path)}
                    alt={cardVisual.alt}
                    width={112}
                    height={63}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              )}
              <div className="dd-spark-copy">
                <div className="row-between" style={{ width: "100%" }}>
                  <span className="badge badge-primary">{card.tag}</span>
                  <span className="dd-flip-hint mono"><RotateCw size={11} /> {tx("Cevap için tıkla / Space", "Click / Space to reveal")}</span>
                </div>
                <p className="dd-spark-cloze">{card.cloze}</p>
                <span className="dd-spark-pattern mono">{card.pattern}</span>
              </div>
            </div>
          </div>
          <div className="dd-flip-face dd-flip-back">
            <div className="row-between" style={{ width: "100%" }}>
              <span className="badge badge-success">{tx(`Yanıt: ${card.answer}`, `Answer: ${card.answer}`)}</span>
              <span className="dd-flip-hint mono">{card.tag}</span>
            </div>
            <p className="dd-spark-example">{card.example}</p>
            <div className="dd-spark-notes">
              <span><strong>TR/EN:</strong> {card.meaning}</span>
              <span><strong>{tx("telc İpucu:", "telc Tip:")}</strong> {card.tip}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
