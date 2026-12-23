import type {
  DrillSet,
  SprachbausteineT1Block,
  SprachbausteineT2Block,
} from "../../shared/types.ts";

const t1Block1: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb2-t1-01-block",
  title: "Bewerbungsgespräch vorbereiten",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb2-t1-01-letter",
    title: "E-Mail an eine Freundin",
    body: `Liebe Sara,

du hast bestimmt schon gehört, dass ich mich seit zwei Tagen intensiv ___1___ das Bewerbungsgespräch bei der Firma Keller in München vorbereite. Ich bin ziemlich nervös, weil es meine erste richtige Vollzeitstelle nach dem Studium wäre.

Kannst du mir vielleicht sagen, ___2___ ich einen dunklen Anzug oder lieber ein einfaches Hemd mit Sakko tragen soll? Du würdest wahrscheinlich sagen: „An deiner Stelle ___3___ ich ja wahrscheinlich noch einmal auf der Website der Firma nachschauen, wie sich die Mitarbeiter dort kleiden.“ Außerdem weiß ich nicht genau, ___4___ lange das Gespräch normalerweise dauert.

Ich hoffe sehr, dass ich ruhig bleibe und gut ___5___ die Fragen zur Teamarbeit antworten kann. Es ___6___ wirklich sehr lieb von dir, wenn wir heute Abend kurz telefonieren könnten. Ich möchte auch noch herausfinden, ___7___ ich dort am besten mit dem Fahrrad oder mit der U-Bahn hinfahre.

Schließlich interessiere ich mich schon lange ___8___ diese Stelle im Bereich Projektplanung. Wenn du morgen Abend etwas Zeit hättest, ___9___ wir meine Antworten einmal zusammen üben. Ich bedanke mich schon im Voraus ___10___ deine Unterstützung und freue mich auf deine Nachricht!

Liebe Grüße
Lukas`,
  },
  items: [
    {
      id: "dsb2-t1-01-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "für" },
        { key: "b", text: "auf" },
        { key: "c", text: "über" },
      ],
      answer: "b",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["bewerbung", "beruf"],
      explanationDe:
        "Die feste Verb-Präposition-Verbindung lautet „sich vorbereiten auf“ + Akkusativ.",
      explanationEn:
        "The fixed verb-preposition phrase is 'sich vorbereiten auf' + accusative ('to prepare for').",
      evidenceQuote:
        "seit zwei Tagen intensiv ___1___ das Bewerbungsgespräch bei der Firma Keller in München vorbereite.",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "dass" },
        { key: "b", text: "was" },
        { key: "c", text: "ob" },
      ],
      answer: "c",
      grammarTags: ["indirekte_fragen"],
      topicTags: ["bewerbung", "kleidung"],
      explanationDe:
        "Eine indirekte Entscheidungsfrage (hier mit „oder“) wird mit „ob“ eingeleitet.",
      explanationEn:
        "An indirect yes/no or alternative question (here with 'oder') is introduced by 'ob' ('whether').",
      evidenceQuote:
        "Kannst du mir vielleicht sagen, ___2___ ich einen dunklen Anzug oder lieber ein einfaches Hemd mit Sakko tragen soll?",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "würde" },
        { key: "b", text: "werde" },
        { key: "c", text: "wollte" },
      ],
      answer: "a",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["bewerbung", "rat"],
      explanationDe:
        "Für Ratschläge mit „An deiner Stelle …“ verwendet man den Konjunktiv II: „würde ich … nachschauen“.",
      explanationEn:
        "Giving advice with 'An deiner Stelle' ('If I were you') requires Konjunktiv II: 'würde ich ... nachschauen'.",
      evidenceQuote:
        "An deiner Stelle ___3___ ich ja wahrscheinlich noch einmal auf der Website der Firma nachschauen,",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "was" },
        { key: "b", text: "wie" },
        { key: "c", text: "wann" },
      ],
      answer: "b",
      grammarTags: ["indirekte_fragen"],
      topicTags: ["bewerbung", "zeit"],
      explanationDe:
        "Vor dem Adjektiv „lange“ steht in der indirekten Frage das Fragewort „wie“ („wie lange“).",
      explanationEn:
        "In front of 'lange' to ask about duration in an indirect question, only 'wie' fits ('wie lange' = how long).",
      evidenceQuote:
        "Außerdem weiß ich nicht genau, ___4___ lange das Gespräch normalerweise dauert.",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "auf" },
        { key: "b", text: "über" },
        { key: "c", text: "an" },
      ],
      answer: "a",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["bewerbung", "kommunikation"],
      explanationDe:
        "Das Verb „antworten“ verbindet sich mit der Präposition „auf“ + Akkusativ („auf die Fragen antworten“).",
      explanationEn:
        "The verb 'antworten' takes the preposition 'auf' + accusative ('auf die Fragen antworten' = to answer the questions).",
      evidenceQuote:
        "und gut ___5___ die Fragen zur Teamarbeit antworten kann.",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "war" },
        { key: "b", text: "wäre" },
        { key: "c", text: "sei" },
      ],
      answer: "b",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["freunde", "hoeflichkeit"],
      explanationDe:
        "Im höflichen Wunsch mit „wenn … könnten“ braucht der Hauptsatz den Konjunktiv II „wäre“.",
      explanationEn:
        "A polite request paired with 'wenn ... könnten' requires the Konjunktiv II form 'wäre' ('It would be very kind').",
      evidenceQuote:
        "Es ___6___ wirklich sehr lieb von dir, wenn wir heute Abend kurz telefonieren könnten.",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "dass" },
        { key: "b", text: "weil" },
        { key: "c", text: "ob" },
      ],
      answer: "c",
      grammarTags: ["indirekte_fragen"],
      topicTags: ["verkehr", "bewerbung"],
      explanationDe:
        "Nach „herausfinden“ folgt hier eine indirekte Doppelfrage mit „oder“ → „ob“.",
      explanationEn:
        "After 'herausfinden' ('find out'), the alternative 'or' signals an indirect yes/no question using 'ob' ('whether').",
      evidenceQuote:
        "Ich möchte auch noch herausfinden, ___7___ ich dort am besten mit dem Fahrrad oder mit der U-Bahn hinfahre.",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "für" },
        { key: "b", text: "an" },
        { key: "c", text: "über" },
      ],
      answer: "a",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["beruf", "bewerbung"],
      explanationDe:
        "Die feste Verbindung lautet „sich interessieren für“ + Akkusativ.",
      explanationEn:
        "The fixed reflexive verb phrase is 'sich interessieren für' + accusative ('to be interested in').",
      evidenceQuote:
        "Schließlich interessiere ich mich schon lange ___8___ diese Stelle im Bereich Projektplanung.",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "konnten" },
        { key: "b", text: "können" },
        { key: "c", text: "könnten" },
      ],
      answer: "c",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["bewerbung", "planung"],
      explanationDe:
        "Nach dem irrealen/höflichen Bedingungssatz „Wenn du … hättest“ folgt im Hauptsatz der Konjunktiv II „könnten“.",
      explanationEn:
        "Following the Konjunktiv II condition 'Wenn du ... hättest', the main clause requires Konjunktiv II 'könnten' ('we could').",
      evidenceQuote:
        "Wenn du morgen Abend etwas Zeit hättest, ___9___ wir meine Antworten einmal zusammen üben.",
      passageId: "dsb2-t1-01-letter",
    },
    {
      id: "dsb2-t1-01-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "auf" },
        { key: "b", text: "für" },
        { key: "c", text: "über" },
      ],
      answer: "b",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["freunde", "hoeflichkeit"],
      explanationDe:
        "Man bedankt sich „für“ etwas (+ Akkusativ): „sich bedanken für deine Unterstützung“.",
      explanationEn:
        "The verb phrase is 'sich bedanken für' + accusative ('to thank for').",
      evidenceQuote:
        "Ich bedanke mich schon im Voraus ___10___ deine Unterstützung und freue mich auf deine Nachricht!",
      passageId: "dsb2-t1-01-letter",
    },
  ],
};

const t1Block2: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb2-t1-02-block",
  title: "Fahrradurlaub an der Donau",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb2-t1-02-letter",
    title: "Urlaubsmail an einen Bruder",
    body: `Lieber Jonas,

viele Grüße aus Österreich! Letzten Samstag ___1___ wir endlich mit dem Fahrrad von Passau nach Wien losgefahren. Gleich am ersten Abend haben wir ___2___ einem kleinen Campingplatz direkt am Fluss übernachtet.

___3___ es am Sonntagmorgen ziemlich kühl war, schien ab Mittag die Sonne. Am Montag ___4___ wir über fünfzig Kilometer durch das schöne Donautal bis nach Linz. Abends stellten wir unsere Räder sicher ___5___ die Garage unserer kleinen Pension.

Wir blieben dort gleich zwei Nächte, ___6___ wir uns einmal richtig ausruhen konnten. In der Wachau ___7___ wir zum ersten Mal frische Marillenknödel probiert – sie waren unglaublich lecker! Danach lagen wir noch eine ganze Stunde ___8___ einer großen Wiese und schauten den Schiffen zu.

___9___ wir heute Nachmittag in Wien ankamen, begann es leider leicht zu regnen. Trotzdem ___10___ unser ganzer Urlaub bis jetzt einfach wunderbar gewesen, und ich schicke dir morgen alle Fotos!

Bis bald
Elena`,
  },
  items: [
    {
      id: "dsb2-t1-02-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "haben" },
        { key: "b", text: "sind" },
        { key: "c", text: "waren" },
      ],
      answer: "b",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["urlaub", "fahrrad"],
      explanationDe:
        "Das Bewegungsverb „losfahren“ bildet das Perfekt mit dem Hilfsverb „sein“ („sind … losgefahren“).",
      explanationEn:
        "The motion verb 'losfahren' forms the Perfekt tense with the auxiliary 'sein' ('sind ... losgefahren').",
      evidenceQuote:
        "Letzten Samstag ___1___ wir endlich mit dem Fahrrad von Passau nach Wien losgefahren.",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "auf" },
        { key: "b", text: "in" },
        { key: "c", text: "an" },
      ],
      answer: "a",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["urlaub", "camping"],
      explanationDe:
        "Bei „Campingplatz“ verwendet man die Präposition „auf“ (Ort, Dativ: „auf einem kleinen Campingplatz“).",
      explanationEn:
        "With 'Campingplatz', German uses the preposition 'auf' + dative for location ('auf einem Campingplatz').",
      evidenceQuote:
        "Gleich am ersten Abend haben wir ___2___ einem kleinen Campingplatz direkt am Fluss übernachtet.",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "Weil" },
        { key: "b", text: "Damit" },
        { key: "c", text: "Obwohl" },
      ],
      answer: "c",
      grammarTags: ["nebensaetze"],
      topicTags: ["wetter", "urlaub"],
      explanationDe:
        "„Ziemlich kühl“ und „schien die Sonne“ stehen im Gegensatz zueinander → Konzessivsatz mit „Obwohl“.",
      explanationEn:
        "'Pretty cool' and 'the sun shone' express contrast, requiring the concessive conjunction 'Obwohl' ('although').",
      evidenceQuote:
        "___3___ es am Sonntagmorgen ziemlich kühl war, schien ab Mittag die Sonne.",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "fuhren" },
        { key: "b", text: "fahren" },
        { key: "c", text: "fährt" },
      ],
      answer: "a",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["urlaub", "fahrrad"],
      explanationDe:
        "Wegen der Zeitangabe „Gestern“ muss hier die Vergangenheit (Präteritum) stehen: „wir fuhren“.",
      explanationEn:
        "The past time marker 'Gestern' ('yesterday') requires the simple past (Präteritum): 'fuhren'.",
      evidenceQuote:
        "Am Montag ___4___ wir über fünfzig Kilometer durch das schöne Donautal bis nach Linz.",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "im" },
        { key: "b", text: "in" },
        { key: "c", text: "auf" },
      ],
      answer: "b",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["fahrrad", "unterkunft"],
      explanationDe:
        "Das Verb „stellen“ beschreibt eine Richtung (Wohin?) → Wechselpräposition „in“ + Akkusativ („in die Garage“).",
      explanationEn:
        "'stellen' indicates movement into a space (Wohin?), requiring 'in' + accusative ('in die Garage'). 'im' is dative.",
      evidenceQuote:
        "Abends stellten wir unsere Räder sicher ___5___ die Garage unserer kleinen Pension.",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "damit" },
        { key: "b", text: "obwohl" },
        { key: "c", text: "als" },
      ],
      answer: "a",
      grammarTags: ["nebensaetze"],
      topicTags: ["urlaub", "erholung"],
      explanationDe:
        "Der Nebensatz nennt den Zweck des längeren Aufenthalts → Finalsatz mit „damit“.",
      explanationEn:
        "The subordinate clause states the purpose of staying two nights, requiring 'damit' ('so that').",
      evidenceQuote:
        "Wir blieben dort gleich zwei Nächte, ___6___ wir uns einmal richtig ausruhen konnten.",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "sind" },
        { key: "b", text: "haben" },
        { key: "c", text: "wurden" },
      ],
      answer: "b",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["essen", "oesterreich"],
      explanationDe:
        "Das transitive Verb „probieren“ bildet das Perfekt mit dem Hilfsverb „haben“ („haben … probiert“).",
      explanationEn:
        "The transitive verb 'probieren' ('to try/taste') forms the Perfekt with 'haben' ('haben ... probiert').",
      evidenceQuote:
        "In der Wachau ___7___ wir zum ersten Mal frische Marillenknödel probiert",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "in" },
        { key: "b", text: "unter" },
        { key: "c", text: "auf" },
      ],
      answer: "c",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["natur", "freizeit"],
      explanationDe:
        "Bei „liegen“ (Ort, Dativ) und einer offenen Fläche wie „Wiese“ verwendet man „auf“ („auf einer großen Wiese“).",
      explanationEn:
        "For location (Wo?) on an open area like a meadow ('Wiese'), use 'auf' + dative ('auf einer großen Wiese').",
      evidenceQuote:
        "Danach lagen wir noch eine ganze Stunde ___8___ einer großen Wiese und schauten den Schiffen zu.",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "Als" },
        { key: "b", text: "Wenn" },
        { key: "c", text: "Ob" },
      ],
      answer: "a",
      grammarTags: ["nebensaetze"],
      topicTags: ["reise", "wien"],
      explanationDe:
        "Für ein einmaliges Ereignis in der Vergangenheit („heute Nachmittag … ankamen“) verwendet man „Als“.",
      explanationEn:
        "For a single completed event in the past ('when we arrived this afternoon'), use 'Als', not 'Wenn'.",
      evidenceQuote:
        "___9___ wir heute Nachmittag in Wien ankamen, begann es leider leicht zu regnen.",
      passageId: "dsb2-t1-02-letter",
    },
    {
      id: "dsb2-t1-02-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 2,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "hat" },
        { key: "b", text: "wurde" },
        { key: "c", text: "ist" },
      ],
      answer: "c",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["urlaub", "fazit"],
      explanationDe:
        "Das Perfekt von „sein“ bildet man mit „sein“: „ist … gewesen“.",
      explanationEn:
        "The Perfekt tense of 'sein' ('to be') takes the auxiliary 'sein' ('ist ... gewesen').",
      evidenceQuote:
        "Trotzdem ___10___ unser ganzer Urlaub bis jetzt einfach wunderbar gewesen,",
      passageId: "dsb2-t1-02-letter",
    },
  ],
};

const t1Block3: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb2-t1-03-block",
  title: "Renovierung in der Altbauwohnung",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb2-t1-03-letter",
    title: "E-Mail an eine Cousine",
    body: `Liebe Katrin,

endlich hat die große Renovierung begonnen! Seit Montag ___1___ in der Küche die alten Fliesen entfernt. Am Wochenende habe ich mir im Baumarkt einen ___2___ Eimer weiße Wandfarbe gekauft, und der Malermeister hat uns geraten, das Wohnzimmer zweimal ___3___ streichen.

Zum Glück ___4___ die kaputte Heizung schon gestern vom Installateur repariert. Die neuen Fenster sind aus ___5___ Holz, weil ich den klassischen Altbaustil unbedingt erhalten wollte. Wir haben die ganze Woche über sehr hart gearbeitet, ___6___ bis Ende des Monats fertig zu werden.

Alle Möbel mussten vorübergehend ins Schlafzimmer ___7___ werden, deshalb gibt es dort im Moment kaum noch Platz. Meine nette Nachbarin hat mir gestern sogar einen ___8___ Kuchen gebracht, weil wir mit der Bohrmaschine so laut waren.

Es ist gar nicht so einfach, alle Handwerker für die nächste Woche ___9___ koordinieren. Wenn aber alles fertig ist, lade ich dich zu einem ___10___ Abendessen in der neuen Küche ein!

Liebe Grüße
Thomas`,
  },
  items: [
    {
      id: "dsb2-t1-03-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "wird" },
        { key: "b", text: "werden" },
        { key: "c", text: "sind" },
      ],
      answer: "b",
      grammarTags: ["passiv"],
      topicTags: ["wohnen", "renovierung"],
      explanationDe:
        "Im Vorgangspassiv Präsens richtet sich „werden“ nach dem Plural-Subjekt „die alten Fliesen“ → „werden … entfernt“.",
      explanationEn:
        "In the present passive voice, the auxiliary must agree with the plural subject 'die alten Fliesen': 'werden ... entfernt'.",
      evidenceQuote:
        "Seit Montag ___1___ in der Küche die alten Fliesen entfernt.",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "großer" },
        { key: "b", text: "großen" },
        { key: "c", text: "großes" },
      ],
      answer: "b",
      grammarTags: ["adjektivdeklination"],
      topicTags: ["renovierung", "einkaufen"],
      explanationDe:
        "„Eimer“ ist maskulin und steht hier im Akkusativ nach „einen“ → Adjektivendung „-en“ („einen großen Eimer“).",
      explanationEn:
        "'Eimer' is masculine accusative after the indefinite article 'einen', so the adjective takes '-en': 'einen großen Eimer'.",
      evidenceQuote:
        "Am Wochenende habe ich mir im Baumarkt einen ___2___ Eimer weiße Wandfarbe gekauft,",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "zu" },
        { key: "b", text: "um" },
        { key: "c", text: "dass" },
      ],
      answer: "a",
      grammarTags: ["infinitiv_mit_zu"],
      topicTags: ["renovierung", "handwerker"],
      explanationDe:
        "Nach dem Verb „raten“ folgt ein Infinitivsatz mit „zu“ („hat uns geraten, … zu streichen“).",
      explanationEn:
        "After the verb 'raten' ('to advise'), use an infinitive clause with 'zu' ('... zweimal zu streichen').",
      evidenceQuote:
        "und der Malermeister hat uns geraten, das Wohnzimmer zweimal ___3___ streichen.",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "wird" },
        { key: "b", text: "hat" },
        { key: "c", text: "wurde" },
      ],
      answer: "c",
      grammarTags: ["passiv"],
      topicTags: ["wohnen", "handwerker"],
      explanationDe:
        "Die Kombination aus „schon gestern“ und „vom Installateur“ verlangt das Vorgangspassiv im Präteritum: „wurde … repariert“.",
      explanationEn:
        "The past time marker 'schon gestern' together with the passive agent 'vom Installateur' requires simple past passive: 'wurde ... repariert'.",
      evidenceQuote:
        "Zum Glück ___4___ die kaputte Heizung schon gestern vom Installateur repariert.",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "hellem" },
        { key: "b", text: "helles" },
        { key: "c", text: "hellen" },
      ],
      answer: "a",
      grammarTags: ["adjektivdeklination"],
      topicTags: ["wohnen", "material"],
      explanationDe:
        "Nach „aus“ (Dativ) steht das neutrale Nomen „Holz“ ohne Artikel. Das Adjektiv übernimmt die starke Dativ-Endung „-em“ („aus hellem Holz“).",
      explanationEn:
        "With no article after the dative preposition 'aus', the adjective before neuter 'Holz' takes the strong dative ending '-em' ('aus hellem Holz').",
      evidenceQuote:
        "Die neuen Fenster sind aus ___5___ Holz,",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "zu" },
        { key: "b", text: "um" },
        { key: "c", text: "damit" },
      ],
      answer: "b",
      grammarTags: ["infinitiv_mit_zu"],
      topicTags: ["renovierung", "planung"],
      explanationDe:
        "Bei gleichem Subjekt und einem Infinitiv mit „zu“ („fertig zu werden“) drückt „um … zu“ den Zweck aus.",
      explanationEn:
        "To express purpose with the same subject and an infinitive ('fertig zu werden'), use 'um ... zu'. 'damit' requires a conjugated verb.",
      evidenceQuote:
        "Wir haben die ganze Woche über sehr hart gearbeitet, ___6___ bis Ende des Monats fertig zu werden.",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "stellen" },
        { key: "b", text: "stellt" },
        { key: "c", text: "gestellt" },
      ],
      answer: "c",
      grammarTags: ["passiv"],
      topicTags: ["moebel", "renovierung"],
      explanationDe:
        "Beim Passiv mit Modalverb („mussten … werden“) steht das Vollverb als Partizip II: „gestellt werden“.",
      explanationEn:
        "The passive with a modal verb ('mussten ... werden') requires the past participle (Partizip II): 'gestellt'.",
      evidenceQuote:
        "Alle Möbel mussten vorübergehend ins Schlafzimmer ___7___ werden,",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "selbstgebackener" },
        { key: "b", text: "selbstgebackenes" },
        { key: "c", text: "selbstgebackenen" },
      ],
      answer: "c",
      grammarTags: ["adjektivdeklination"],
      topicTags: ["nachbarschaft", "essen"],
      explanationDe:
        "„Kuchen“ ist maskulin im Akkusativ („einen … Kuchen“), deshalb endet das Adjektiv auf „-en“.",
      explanationEn:
        "'Kuchen' is masculine accusative after 'einen', so the adjective takes the ending '-en': 'einen selbstgebackenen Kuchen'.",
      evidenceQuote:
        "Meine nette Nachbarin hat mir gestern sogar einen ___8___ Kuchen gebracht,",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "zu" },
        { key: "b", text: "um" },
        { key: "c", text: "für" },
      ],
      answer: "a",
      grammarTags: ["infinitiv_mit_zu"],
      topicTags: ["handwerker", "planung"],
      explanationDe:
        "Nach der Wendung „Es ist (nicht) einfach, …“ folgt ein Infinitiv mit „zu“ („zu koordinieren“).",
      explanationEn:
        "After the impersonal structure 'Es ist gar nicht so einfach, ...', the infinitive requires 'zu' ('zu koordinieren').",
      evidenceQuote:
        "Es ist gar nicht so einfach, alle Handwerker für die nächste Woche ___9___ koordinieren.",
      passageId: "dsb2-t1-03-letter",
    },
    {
      id: "dsb2-t1-03-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "gemütliches" },
        { key: "b", text: "gemütlichen" },
        { key: "c", text: "gemütlicher" },
      ],
      answer: "b",
      grammarTags: ["adjektivdeklination"],
      topicTags: ["einladung", "freunde"],
      explanationDe:
        "Nach „zu einem“ (Dativ Neutrum) erhält das Adjektiv im gemischten Deklinationsmuster immer die Endung „-en“.",
      explanationEn:
        "After the dative article 'einem' ('zu einem ... Abendessen'), the adjective always takes the ending '-en'.",
      evidenceQuote:
        "lade ich dich zu einem ___10___ Abendessen in der neuen Küche ein!",
      passageId: "dsb2-t1-03-letter",
    },
  ],
};

const t1Block4: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb2-t1-04-block",
  title: "Neue Kollegen im Büro",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb2-t1-04-letter",
    title: "E-Mail an einen Freund",
    body: `Lieber Daniel,

wie versprochen berichte ich dir von meiner ersten Arbeitswoche in Hamburg! Am ersten Tag habe ich sofort den neuen ___1___ unserer Abteilung kennengelernt. Er kommt aus Zürich und teilt sich das Büro mit der Projektleiterin, ___2___ mich am Montag sehr freundlich eingearbeitet hat.

Die Arbeit macht mir großen Spaß, ___3___ ich in den ersten Tagen viele neue Programme lernen musste. Unser Team arbeitet zurzeit eng mit einem bekannten ___4___ aus Berlin zusammen. Besonders nett ist auch mein Kollege Markus, ___5___ Schreibtisch direkt neben meinem steht.

Mittags gehen wir fast immer gemeinsam in die Kantine. ___6___ haben wir schnell eine tolle Atmosphäre im Team aufgebaut. Am Donnerstag hatten wir ein wichtiges Meeting mit zwei neuen Kundinnen, ___7___ wir unsere erste Idee präsentiert haben. Nach der Sitzung habe ich mich noch kurz mit dem ___8___ aus dem Nachbarbüro unterhalten.

Ich muss morgen leider sehr früh aufstehen, ___9___ unser Team hat bereits um acht Uhr eine Besprechung. Trotzdem bin ich rundum zufrieden: Es gibt eigentlich nichts, ___10___ mir an der neuen Stelle nicht gefällt!

Viele Grüße
Sofia`,
  },
  items: [
    {
      id: "dsb2-t1-04-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "Praktikant" },
        { key: "b", text: "Praktikante" },
        { key: "c", text: "Praktikanten" },
      ],
      answer: "c",
      grammarTags: ["n_deklination"],
      topicTags: ["arbeit", "kollegen"],
      explanationDe:
        "„Der Praktikant“ gehört zur n-Deklination und bekommt im Akkusativ Singular die Endung „-en“ („den neuen Praktikanten“).",
      explanationEn:
        "'der Praktikant' follows n-declension and takes the ending '-en' in the accusative singular ('den neuen Praktikanten').",
      evidenceQuote:
        "Am ersten Tag habe ich sofort den neuen ___1___ unserer Abteilung kennengelernt.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "die" },
        { key: "b", text: "der" },
        { key: "c", text: "den" },
      ],
      answer: "a",
      grammarTags: ["relativsaetze"],
      topicTags: ["arbeit", "einarbeitung"],
      explanationDe:
        "Das Bezugswort „die Projektleiterin“ ist feminin und im Relativsatz das Subjekt (Nominativ) → Relativpronomen „die“.",
      explanationEn:
        "The antecedent 'die Projektleiterin' is feminine, and it functions as the subject (nominative) of the relative clause → 'die'.",
      evidenceQuote:
        "mit der Projektleiterin, ___2___ mich am Montag sehr freundlich eingearbeitet hat.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "weil" },
        { key: "b", text: "deshalb" },
        { key: "c", text: "obwohl" },
      ],
      answer: "c",
      grammarTags: ["konnektoren"],
      topicTags: ["arbeit", "alltag"],
      explanationDe:
        "„Macht großen Spaß“ und „viele neue Programme lernen musste“ drücken einen Gegensatz aus → Konzessivkonjunktion „obwohl“ (Verb am Ende).",
      explanationEn:
        "Enjoying work despite having to learn many new programs expresses contrast, requiring verb-final 'obwohl' ('although').",
      evidenceQuote:
        "Die Arbeit macht mir großen Spaß, ___3___ ich in den ersten Tagen viele neue Programme lernen musste.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "Architekt" },
        { key: "b", text: "Architekten" },
        { key: "c", text: "Architekts" },
      ],
      answer: "b",
      grammarTags: ["n_deklination"],
      topicTags: ["beruf", "projekt"],
      explanationDe:
        "„Der Architekt“ ist ein Nomen der n-Deklination. Nach „mit“ (Dativ) lautet die Singularform „Architekten“.",
      explanationEn:
        "'der Architekt' is an n-declension noun, taking '-en' in the dative singular after 'mit' ('einem bekannten Architekten').",
      evidenceQuote:
        "Unser Team arbeitet zurzeit eng mit einem bekannten ___4___ aus Berlin zusammen.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "deren" },
        { key: "b", text: "dem" },
        { key: "c", text: "dessen" },
      ],
      answer: "c",
      grammarTags: ["relativsaetze"],
      topicTags: ["buero", "kollegen"],
      explanationDe:
        "Hier wird Besitz ausgedrückt („der Schreibtisch von Markus“). Für maskuline Bezugswörter lautet das Relativpronomen im Genitiv „dessen“.",
      explanationEn:
        "This expresses possession ('Markus's desk'). The masculine genitive relative pronoun is 'dessen' ('whose').",
      evidenceQuote:
        "Besonders nett ist auch mein Kollege Markus, ___5___ Schreibtisch direkt neben meinem steht.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "Dadurch" },
        { key: "b", text: "Trotzdem" },
        { key: "c", text: "Obwohl" },
      ],
      answer: "a",
      grammarTags: ["konnektoren"],
      topicTags: ["team", "buero"],
      explanationDe:
        "„Dadurch“ verweist auf das gemeinsame Mittagessen als Mittel für die gute Atmosphäre und steht auf Position 1 vor „haben wir“.",
      explanationEn:
        "'Dadurch' ('thereby / as a result of that') refers to eating lunch together as the reason for the great team atmosphere.",
      evidenceQuote:
        "___6___ haben wir schnell eine tolle Atmosphäre im Team aufgebaut.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "die" },
        { key: "b", text: "deren" },
        { key: "c", text: "denen" },
      ],
      answer: "c",
      grammarTags: ["relativsaetze"],
      topicTags: ["meeting", "kunden"],
      explanationDe:
        "Man präsentiert „jemandem“ (Dativ) etwas. Das Bezugswort „zwei neuen Kundinnen“ steht im Plural → Relativpronomen Dativ Plural „denen“.",
      explanationEn:
        "The verb 'präsentieren' takes a dative recipient ('to whom'). Referring to plural 'Kundinnen', the dative plural relative pronoun is 'denen'.",
      evidenceQuote:
        "ein wichtiges Meeting mit zwei neuen Kundinnen, ___7___ wir unsere erste Idee präsentiert haben.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "Kunden" },
        { key: "b", text: "Kunde" },
        { key: "c", text: "Kundes" },
      ],
      answer: "a",
      grammarTags: ["n_deklination"],
      topicTags: ["kunden", "arbeit"],
      explanationDe:
        "„Der Kunde“ folgt der n-Deklination: Nach „mit dem“ (Dativ) lautet die Form „Kunden“.",
      explanationEn:
        "'der Kunde' follows n-declension, taking '-n' in the dative singular after 'mit dem' ('mit dem Kunden').",
      evidenceQuote:
        "habe ich mich noch kurz mit dem ___8___ aus dem Nachbarbüro unterhalten.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "weil" },
        { key: "b", text: "deshalb" },
        { key: "c", text: "denn" },
      ],
      answer: "c",
      grammarTags: ["konnektoren"],
      topicTags: ["arbeit", "alltag"],
      explanationDe:
        "Das Verb „hat“ steht auf Position 2 („unser Team hat …“) und es wird ein Grund genannt → nur „denn“ (Position 0) ist richtig.",
      explanationEn:
        "Because the clause expresses a reason with normal main-clause word order ('unser Team hat ...' in position 2), only 'denn' works. 'weil' requires the verb at the end.",
      evidenceQuote:
        "Ich muss morgen leider sehr früh aufstehen, ___9___ unser Team hat bereits um acht Uhr eine Besprechung.",
      passageId: "dsb2-t1-04-letter",
    },
    {
      id: "dsb2-t1-04-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "das" },
        { key: "b", text: "was" },
        { key: "c", text: "welches" },
      ],
      answer: "b",
      grammarTags: ["relativsaetze"],
      topicTags: ["arbeit", "zufriedenheit"],
      explanationDe:
        "Nach Indefinitpronomen wie „nichts“, „alles“ oder „etwas“ verwendet man immer das Relativpronomen „was“.",
      explanationEn:
        "After indefinite pronouns like 'nichts' ('nothing'), 'alles', or 'etwas', always use the relative pronoun 'was'.",
      evidenceQuote:
        "Es gibt eigentlich nichts, ___10___ mir an der neuen Stelle nicht gefällt!",
      passageId: "dsb2-t1-04-letter",
    },
  ],
};

const t1Block5: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb2-t1-05-block",
  title: "Einladung zum Sommerfest im Garten",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb2-t1-05-letter",
    title: "E-Mail an Freunde",
    body: `Liebe Freunde,

der Sommer ist endlich da, und wir möchten das feiern! Wir ___1___ uns riesig freuen, wenn ihr alle am nächsten Samstag ab 16 Uhr zu uns in den Garten kommt. Bei gutem Wetter stellen wir den langen Holztisch einfach ___2___ den alten Apfelbaum.

___3___ es am Nachmittag plötzlich regnen sollte, feiern wir einfach auf der überdachten Terrasse weiter. Die Getränke stehen dann schon kühl ___4___ der kleinen Hütte hinter dem Gemüsebeet. Es ___5___ außerdem super praktisch, wenn jemand noch eine zweite Kühlbox mitbringen könnte.

Sagt uns bitte bis Donnerstag Bescheid, ___6___ ihr auch vegetarische Würstchen esst. Für die Gemütlichkeit hängen wir am Abend noch eine bunte Lichterkette ___7___ den Zaun entlang der Hecke. Wenn wir genug Klappstühle ___8___, bräuchte niemand auf einer Decke zu sitzen.

Wir warten mit dem Essen, ___9___ alle Gäste in Ruhe angekommen sind. Kommt doch am besten mit dem Bus, ___10___ ihr abends entspannt ein Glas Wein trinken könnt!

Liebe Grüße
Markus und Julia`,
  },
  items: [
    {
      id: "dsb2-t1-05-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "werden" },
        { key: "b", text: "würden" },
        { key: "c", text: "wollten" },
      ],
      answer: "b",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["einladung", "freunde"],
      explanationDe:
        "Die höfliche Einladungsformel lautet im Konjunktiv II: „Wir würden uns riesig freuen, wenn …“.",
      explanationEn:
        "The polite invitation formula uses Konjunktiv II: 'Wir würden uns riesig freuen, wenn ...' ('We would be delighted if').",
      evidenceQuote:
        "Wir ___1___ uns riesig freuen, wenn ihr alle am nächsten Samstag ab 16 Uhr zu uns in den Garten kommt.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "auf" },
        { key: "b", text: "in" },
        { key: "c", text: "unter" },
      ],
      answer: "c",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["garten", "fest"],
      explanationDe:
        "Ein Tisch wird in den Schatten unter die Äste gestellt → „unter“ + Akkusativ („unter den alten Apfelbaum“).",
      explanationEn:
        "You place a table beneath a tree using 'unter' + accusative ('unter den alten Apfelbaum').",
      evidenceQuote:
        "stellen wir den langen Holztisch einfach ___2___ den alten Apfelbaum.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "Falls" },
        { key: "b", text: "Weil" },
        { key: "c", text: "Obwohl" },
      ],
      answer: "a",
      grammarTags: ["nebensaetze"],
      topicTags: ["wetter", "planung"],
      explanationDe:
        "„Falls“ (+ Konjunktiv „sollte“) drückt eine mögliche Bedingung aus („für den Fall, dass es regnet“).",
      explanationEn:
        "'Falls' ('in case / if') expresses a possible condition, fitting smoothly with 'regnen sollte'.",
      evidenceQuote:
        "___3___ es am Nachmittag plötzlich regnen sollte, feiern wir einfach auf der überdachten Terrasse weiter.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "in" },
        { key: "b", text: "auf" },
        { key: "c", text: "an" },
      ],
      answer: "a",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["garten", "getraenke"],
      explanationDe:
        "„stehen“ beschreibt einen Ort (Wo?): Die Getränke befinden sich drinnen → „in“ + Dativ („in der kleinen Hütte“).",
      explanationEn:
        "'stehen' describes a static location inside a shed (Wo?), requiring 'in' + dative ('in der kleinen Hütte').",
      evidenceQuote:
        "Die Getränke stehen dann schon kühl ___4___ der kleinen Hütte hinter dem Gemüsebeet.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "ist" },
        { key: "b", text: "war" },
        { key: "c", text: "wäre" },
      ],
      answer: "c",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["planung", "hoeflichkeit"],
      explanationDe:
        "Passend zum Konjunktiv II im Nebensatz („mitbringen könnte“) steht im Hauptsatz „Es wäre … praktisch“.",
      explanationEn:
        "Matching the Konjunktiv II in the 'wenn'-clause ('mitbringen könnte'), the main clause takes 'wäre' ('It would be practical').",
      evidenceQuote:
        "Es ___5___ außerdem super praktisch, wenn jemand noch eine zweite Kühlbox mitbringen könnte.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "dass" },
        { key: "b", text: "ob" },
        { key: "c", text: "weil" },
      ],
      answer: "b",
      grammarTags: ["nebensaetze"],
      topicTags: ["essen", "einladung"],
      explanationDe:
        "Nach „Bescheid sagen“ folgt eine offene Ja/Nein-Frage → Konjunktion „ob“.",
      explanationEn:
        "This indirect yes/no question ('let us know whether you eat vegetarian sausages') requires 'ob'.",
      evidenceQuote:
        "Sagt uns bitte bis Donnerstag Bescheid, ___6___ ihr auch vegetarische Würstchen esst.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "auf" },
        { key: "b", text: "unter" },
        { key: "c", text: "an" },
      ],
      answer: "c",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["garten", "dekoration"],
      explanationDe:
        "Eine Lichterkette wird seitlich an einer senkrechten Fläche befestigt: „an den Zaun hängen“ (Akkusativ, Richtung).",
      explanationEn:
        "Hanging fairy lights along a vertical fence uses 'an' + accusative ('an den Zaun hängen').",
      evidenceQuote:
        "hängen wir am Abend noch eine bunte Lichterkette ___7___ den Zaun entlang der Hecke.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "haben" },
        { key: "b", text: "hätten" },
        { key: "c", text: "hatten" },
      ],
      answer: "b",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["garten", "fest"],
      explanationDe:
        "Im irrealen Bedingungssatz mit „bräuchte“ im Hauptsatz steht im „Wenn“-Satz der Konjunktiv II: „hätten“.",
      explanationEn:
        "Paired with the Konjunktiv II verb 'bräuchte' in the main clause, the 'wenn'-clause requires 'hätten'.",
      evidenceQuote:
        "Wenn wir genug Klappstühle ___8___, bräuchte niemand auf einer Decke zu sitzen.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "bis" },
        { key: "b", text: "als" },
        { key: "c", text: "obwohl" },
      ],
      answer: "a",
      grammarTags: ["nebensaetze"],
      topicTags: ["zeit", "fest"],
      explanationDe:
        "Das Verb „warten“ verbindet sich temporal mit „bis“ („Wir warten …, bis alle Gäste angekommen sind“).",
      explanationEn:
        "The verb 'warten' pairs temporally with 'bis' ('until all guests have arrived').",
      evidenceQuote:
        "Wir warten mit dem Essen, ___9___ alle Gäste in Ruhe angekommen sind.",
      passageId: "dsb2-t1-05-letter",
    },
    {
      id: "dsb2-t1-05-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "weil" },
        { key: "b", text: "ob" },
        { key: "c", text: "damit" },
      ],
      answer: "c",
      grammarTags: ["nebensaetze"],
      topicTags: ["verkehr", "einladung"],
      explanationDe:
        "Der Nebensatz nennt die Absicht bzw. den Zweck des Vorschlags → „damit“.",
      explanationEn:
        "The subordinate clause gives the purpose for taking the bus ('so that you can relax and drink a glass of wine') → 'damit'.",
      evidenceQuote:
        "Kommt doch am besten mit dem Bus, ___10___ ihr abends entspannt ein Glas Wein trinken könnt!",
      passageId: "dsb2-t1-05-letter",
    },
  ],
};

const t1Block6: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb2-t1-06-block",
  title: "Arzttermin und Krankmeldung",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb2-t1-06-letter",
    title: "E-Mail an einen Kollegen",
    body: `Lieber Ben,

wie du vielleicht schon gehört hast, ___1___ ich gestern leider nicht ins Büro kommen. Am Mittwochabend ___2___ ich plötzlich starkes Fieber und Halsschmerzen bekommen. ___3___ bin ich gleich am nächsten Morgen zur Hausärztin gegangen.

In der Praxis ___4___ ich zum Glück sehr schnell untersucht, weil ich vorher angerufen hatte. Die Ärztin hat mir empfohlen, bis Freitag zu Hause ___5___ bleiben und viel Tee zu trinken. Ich wollte eigentlich noch eine wichtige Präsentation fertigstellen, ___6___ die Ärztin hat mir das Arbeiten streng verboten.

Meine Krankmeldung ___7___ heute früh direkt elektronisch an unsere Personalabteilung geschickt. Ich schreibe dir diese kurze E-Mail, ___8___ dich über den aktuellen Stand des Projekts zu informieren. Die Unterlagen für den Kunden ___9___ ich schon am Dienstagabend in den gemeinsamen Ordner hochgeladen.

Mir geht es heute schon etwas besser, ___10___ ich mich noch ziemlich müde fühle. Ich melde mich wieder, sobald ich weiß, ob ich Montag wieder fit bin!

Viele Grüße
Jana`,
  },
  items: [
    {
      id: "dsb2-t1-06-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "kann" },
        { key: "b", text: "konnte" },
        { key: "c", text: "könnte" },
      ],
      answer: "b",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["gesundheit", "arbeit"],
      explanationDe:
        "Wegen „gestern“ steht das Modalverb „können“ im Präteritum: „konnte ich … nicht … kommen“.",
      explanationEn:
        "Because of the past marker 'gestern', the modal verb 'können' must be in the simple past (Präteritum): 'konnte'.",
      evidenceQuote:
        "wie du vielleicht schon gehört hast, ___1___ ich gestern leider nicht ins Büro kommen.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "bin" },
        { key: "b", text: "war" },
        { key: "c", text: "habe" },
      ],
      answer: "c",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["gesundheit", "krankheit"],
      explanationDe:
        "Das Perfekt von „bekommen“ bildet man immer mit „haben“ („habe … bekommen“).",
      explanationEn:
        "The Perfekt tense of 'bekommen' ('to get') always uses the auxiliary 'haben' ('habe ... bekommen').",
      evidenceQuote:
        "Am Mittwochabend ___2___ ich plötzlich starkes Fieber und Halsschmerzen bekommen.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "Trotzdem" },
        { key: "b", text: "Obwohl" },
        { key: "c", text: "Deshalb" },
      ],
      answer: "c",
      grammarTags: ["konnektoren"],
      topicTags: ["arzt", "gesundheit"],
      explanationDe:
        "Der Arztbesuch ist die logische Folge des Fiebers → Konjunktionaladverb „Deshalb“ auf Position 1 vor „bin ich“.",
      explanationEn:
        "Going to the doctor is the logical consequence of having a fever, so 'Deshalb' ('therefore') stands in position 1 before 'bin ich'.",
      evidenceQuote:
        "___3___ bin ich gleich am nächsten Morgen zur Hausärztin gegangen.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "wurde" },
        { key: "b", text: "werde" },
        { key: "c", text: "bin" },
      ],
      answer: "a",
      grammarTags: ["passiv"],
      topicTags: ["arzt", "gesundheit"],
      explanationDe:
        "Der Arztbesuch liegt in der Vergangenheit (vgl. „vorher angerufen hatte“). Das Vorgangspassiv im Präteritum lautet „wurde … untersucht“.",
      explanationEn:
        "The doctor's visit took place in the past (cf. 'angerufen hatte'), requiring the simple past passive 'wurde ... untersucht' ('was examined').",
      evidenceQuote:
        "In der Praxis ___4___ ich zum Glück sehr schnell untersucht, weil ich vorher angerufen hatte.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "um" },
        { key: "b", text: "zu" },
        { key: "c", text: "für" },
      ],
      answer: "b",
      grammarTags: ["infinitiv_mit_zu"],
      topicTags: ["arzt", "erholung"],
      explanationDe:
        "Nach dem Verb „empfehlen“ steht eine Infinitivkonstruktion mit „zu“ („zu Hause zu bleiben“).",
      explanationEn:
        "The verb 'empfehlen' ('to recommend') takes an infinitive clause with 'zu' ('zu Hause zu bleiben').",
      evidenceQuote:
        "Die Ärztin hat mir empfohlen, bis Freitag zu Hause ___5___ bleiben und viel Tee zu trinken.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "aber" },
        { key: "b", text: "obwohl" },
        { key: "c", text: "deshalb" },
      ],
      answer: "a",
      grammarTags: ["konnektoren"],
      topicTags: ["arbeit", "krankheit"],
      explanationDe:
        "Nach dem Komma folgt ein Hauptsatz („die Ärztin hat … verboten“). Nur „aber“ steht auf Position 0 und drückt den Gegensatz aus.",
      explanationEn:
        "The clause after the comma has normal main-clause word order ('die Ärztin hat ...') and expresses contrast, so only 'aber' ('but') fits.",
      evidenceQuote:
        "wichtige Präsentation fertigstellen, ___6___ die Ärztin hat mir das Arbeiten streng verboten.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "hat" },
        { key: "b", text: "war" },
        { key: "c", text: "wurde" },
      ],
      answer: "c",
      grammarTags: ["passiv"],
      topicTags: ["krankmeldung", "arbeit"],
      explanationDe:
        "Die Krankmeldung schickt sich nicht selbst, sondern es handelt sich um eine Handlung im Präteritum Passiv: „wurde … geschickt“.",
      explanationEn:
        "The sick note cannot send itself; this past action ('heute früh') requires the simple past passive 'wurde ... geschickt'.",
      evidenceQuote:
        "Meine Krankmeldung ___7___ heute früh direkt elektronisch an unsere Personalabteilung geschickt.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "damit" },
        { key: "b", text: "dass" },
        { key: "c", text: "um" },
      ],
      answer: "c",
      grammarTags: ["infinitiv_mit_zu"],
      topicTags: ["arbeit", "kommunikation"],
      explanationDe:
        "Der Zweck wird hier mit einer Infinitivkonstruktion („… zu informieren“) ausgedrückt → „um … zu“.",
      explanationEn:
        "Purpose expressed with an infinitive phrase ('... zu informieren') requires 'um ... zu'. 'damit' needs a conjugated verb.",
      evidenceQuote:
        "Ich schreibe dir diese kurze E-Mail, ___8___ dich über den aktuellen Stand des Projekts zu informieren.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "habe" },
        { key: "b", text: "bin" },
        { key: "c", text: "wurde" },
      ],
      answer: "a",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["arbeit", "buero"],
      explanationDe:
        "Es liegt ein aktiver Satz im Perfekt mit dem Subjekt „ich“ und dem Objekt „die Unterlagen“ vor → „habe … hochgeladen“.",
      explanationEn:
        "This is an active Perfekt sentence with subject 'ich' and direct object 'Die Unterlagen', so it takes 'habe' ('habe ... hochgeladen').",
      evidenceQuote:
        "Die Unterlagen für den Kunden ___9___ ich schon am Dienstagabend in den gemeinsamen Ordner hochgeladen.",
      passageId: "dsb2-t1-06-letter",
    },
    {
      id: "dsb2-t1-06-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 5,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "weil" },
        { key: "b", text: "deshalb" },
        { key: "c", text: "obwohl" },
      ],
      answer: "c",
      grammarTags: ["konnektoren"],
      topicTags: ["gesundheit", "befinden"],
      explanationDe:
        "„besser gehen“ und „noch ziemlich müde“ stehen im Gegensatz zueinander → Nebensatz mit „obwohl“ (Verb „fühle“ am Ende).",
      explanationEn:
        "Feeling better yet still quite tired expresses a contrast, requiring the verb-final conjunction 'obwohl' ('although').",
      evidenceQuote:
        "Mir geht es heute schon etwas besser, ___10___ ich mich noch ziemlich müde fühle.",
      passageId: "dsb2-t1-06-letter",
    },
  ],
};

const t2Block1WordBank = [
  { key: "a", text: "AB" },
  { key: "b", text: "ALS" },
  { key: "c", text: "AUF" },
  { key: "d", text: "BEI" },
  { key: "e", text: "DAMIT" },
  { key: "f", text: "DASS" },
  { key: "g", text: "DESHALB" },
  { key: "h", text: "FÜR" },
  { key: "i", text: "KÖNNTEN" },
  { key: "j", text: "NACH" },
  { key: "k", text: "OB" },
  { key: "l", text: "OBWOHL" },
  { key: "m", text: "SEIT" },
  { key: "n", text: "VON" },
  { key: "o", text: "WÄRE" },
];

const t2Block1: SprachbausteineT2Block = {
  subtest: "sprachbausteine_t2",
  id: "dsb2-t2-01-block",
  title: "Anfrage an eine Sprachschule in Wien",
  instructionsDe:
    "Lesen Sie den folgenden Text und wählen Sie für jede Lücke das passende Wort aus dem Wortkasten (a–o). Jedes Wort darf nur einmal verwendet werden.",
  letter: {
    id: "dsb2-t2-01-letter",
    title: "Formelle E-Mail an eine Sprachschule",
    body: `Sehr geehrte Damen und Herren,

ich habe im Internet gelesen, ___1___ Ihr Institut im Herbst einen Abendkurs für Berufstätige anbietet. Der Kurs dauert, wie auf Ihrer Website steht, ___2___ Anfang Oktober bis Ende Januar.

___3___ ich schon ziemlich gut Deutsch spreche, möchte ich meinen schriftlichen Ausdruck für den Beruf weiter verbessern. Besonders interessiere ich mich ___4___ den Kurs auf dem Niveau B1/B2. ___5___ Sie mir bitte mitteilen, wie hoch die gesamte Kursgebühr ist? Außerdem möchte ich wissen, ___6___ die Lehrmaterialien schon im Preis enthalten sind oder extra bezahlt werden müssen.

Mein Arbeitgeber unterstützt mich finanziell, ___7___ ich meine Sprachkenntnisse schnell ausbauen kann. Es ___8___ sehr hilfreich, wenn ich vor Kursbeginn an einem kurzen Einstufungstest teilnehmen könnte. Da ich ___9___ nächster Woche in Wien wohne, kann ich auch persönlich zu einem Beratungsgespräch vorbeikommen.

Ich freue mich ___10___ Ihre baldige Antwort und bedanke mich im Voraus für Ihre Mühe.

Mit freundlichen Grüßen
Mateo Silva`,
  },
  wordBank: t2Block1WordBank,
  items: [
    {
      id: "dsb2-t2-01-q01",
      number: 1,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 1",
      options: t2Block1WordBank,
      answer: "f",
      grammarTags: ["wortschatz_alltag", "nebensaetze"],
      topicTags: ["sprachkurs", "anfrage"],
      explanationDe:
        "Nach „ich habe im Internet gelesen“ folgt ein Inhaltssatz mit der Konjunktion „dass“.",
      explanationEn:
        "After 'ich habe gelesen', a content clause is introduced by 'dass' ('that').",
      evidenceQuote:
        "ich habe im Internet gelesen, ___1___ Ihr Institut im Herbst einen Abendkurs für Berufstätige anbietet.",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q02",
      number: 2,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 2",
      options: t2Block1WordBank,
      answer: "n",
      grammarTags: ["wortschatz_alltag"],
      topicTags: ["sprachkurs", "zeit"],
      explanationDe:
        "Zusammen mit „bis“ bildet „von“ die feste Zeitangabe „von Anfang Oktober bis Ende Januar“.",
      explanationEn:
        "Paired with 'bis', the preposition 'von' expresses a time span ('from early October until the end of January').",
      evidenceQuote:
        "Der Kurs dauert, wie auf Ihrer Website steht, ___2___ Anfang Oktober bis Ende Januar.",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q03",
      number: 3,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 3",
      options: t2Block1WordBank,
      answer: "l",
      grammarTags: ["wortschatz_alltag", "nebensaetze"],
      topicTags: ["sprachkurs", "beruf"],
      explanationDe:
        "Hier besteht ein Gegensatz zwischen „schon gut Deutsch sprechen“ und „weiter verbessern möchten“ → „Obwohl“.",
      explanationEn:
        "Already speaking German well contrasts with wanting to improve further, requiring 'Obwohl' ('although').",
      evidenceQuote:
        "___3___ ich schon ziemlich gut Deutsch spreche, möchte ich meinen schriftlichen Ausdruck für den Beruf weiter verbessern.",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q04",
      number: 4,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 4",
      options: t2Block1WordBank,
      answer: "h",
      grammarTags: ["wortschatz_beruf", "verben_mit_praepositionen"],
      topicTags: ["sprachkurs", "anfrage"],
      explanationDe:
        "Die feste Verbindung lautet „sich interessieren für“ + Akkusativ.",
      explanationEn:
        "The fixed expression is 'sich interessieren für' + accusative ('to be interested in').",
      evidenceQuote:
        "Besonders interessiere ich mich ___4___ den Kurs auf dem Niveau B1/B2.",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q05",
      number: 5,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 5",
      options: t2Block1WordBank,
      answer: "i",
      grammarTags: ["wortschatz_beruf", "konjunktiv_ii"],
      topicTags: ["hoeflichkeit", "anfrage"],
      explanationDe:
        "Eine höfliche formelle Frage mit „Sie“ beginnt im Konjunktiv II mit „Könnten Sie mir bitte mitteilen …?“.",
      explanationEn:
        "A polite formal request addressed to 'Sie' starts with Konjunktiv II 'Könnten' ('Could you please let me know').",
      evidenceQuote:
        "___5___ Sie mir bitte mitteilen, wie hoch die gesamte Kursgebühr ist?",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q06",
      number: 6,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 6",
      options: t2Block1WordBank,
      answer: "k",
      grammarTags: ["wortschatz_alltag", "indirekte_fragen"],
      topicTags: ["sprachkurs", "kosten"],
      explanationDe:
        "Das nachfolgende „oder“ zeigt eine indirekte Alternativfrage an → „ob“.",
      explanationEn:
        "The following 'oder' marks an indirect yes/no alternative question, requiring 'ob' ('whether').",
      evidenceQuote:
        "Außerdem möchte ich wissen, ___6___ die Lehrmaterialien schon im Preis enthalten sind oder extra bezahlt werden müssen.",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q07",
      number: 7,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 7",
      options: t2Block1WordBank,
      answer: "e",
      grammarTags: ["wortschatz_beruf", "nebensaetze"],
      topicTags: ["beruf", "weiterbildung"],
      explanationDe:
        "Die Konjunktion „damit“ drückt den Zweck der finanziellen Unterstützung durch den Arbeitgeber aus.",
      explanationEn:
        "'damit' ('so that') introduces the purpose clause explaining why the employer supports the course.",
      evidenceQuote:
        "Mein Arbeitgeber unterstützt mich finanziell, ___7___ ich meine Sprachkenntnisse schnell ausbauen kann.",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q08",
      number: 8,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 8",
      options: t2Block1WordBank,
      answer: "o",
      grammarTags: ["wortschatz_beruf", "konjunktiv_ii"],
      topicTags: ["hoeflichkeit", "sprachkurs"],
      explanationDe:
        "Zusammen mit „wenn ich … teilnehmen könnte“ lautet die höfliche Formulierung „Es wäre sehr hilfreich“.",
      explanationEn:
        "Paired with 'wenn ich ... teilnehmen könnte', the polite phrasing uses Konjunktiv II: 'Es wäre sehr hilfreich'.",
      evidenceQuote:
        "Es ___8___ sehr hilfreich, wenn ich vor Kursbeginn an einem kurzen Einstufungstest teilnehmen könnte.",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q09",
      number: 9,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 9",
      options: t2Block1WordBank,
      answer: "a",
      grammarTags: ["wortschatz_alltag"],
      topicTags: ["wien", "zeit"],
      explanationDe:
        "Für einen zukünftigen Zeitpunkt, an dem ein Zustand beginnt, verwendet man „ab“ („ab nächster Woche“).",
      explanationEn:
        "To mark a future starting point ('starting next week'), use the preposition 'ab'.",
      evidenceQuote:
        "Da ich ___9___ nächster Woche in Wien wohne, kann ich auch persönlich zu einem Beratungsgespräch vorbeikommen.",
      passageId: "dsb2-t2-01-letter",
    },
    {
      id: "dsb2-t2-01-q10",
      number: 10,
      subtest: "sprachbausteine_t2",
      realmId: 4,
      prompt: "Lücke 10",
      options: t2Block1WordBank,
      answer: "c",
      grammarTags: ["wortschatz_beruf", "verben_mit_praepositionen"],
      topicTags: ["hoeflichkeit", "korrespondenz"],
      explanationDe:
        "In Briefen und E-Mails freut man sich „auf“ eine zukünftige Antwort („Ich freue mich auf Ihre baldige Antwort“).",
      explanationEn:
        "Looking forward to a future event or reply uses 'sich freuen auf' + accusative ('auf Ihre baldige Antwort').",
      evidenceQuote:
        "Ich freue mich ___10___ Ihre baldige Antwort und bedanke mich im Voraus für Ihre Mühe.",
      passageId: "dsb2-t2-01-letter",
    },
  ],
};

const t2Block2WordBank = [
  { key: "a", text: "ABER" },
  { key: "b", text: "ALS" },
  { key: "c", text: "AN" },
  { key: "d", text: "AUF" },
  { key: "e", text: "DASS" },
  { key: "f", text: "DENN" },
  { key: "g", text: "DESHALB" },
  { key: "h", text: "FÜR" },
  { key: "i", text: "OB" },
  { key: "j", text: "OBWOHL" },
  { key: "k", text: "SONDERN" },
  { key: "l", text: "TROTZDEM" },
  { key: "m", text: "WEIL" },
  { key: "n", text: "WENN" },
  { key: "o", text: "WURDE" },
];

const t2Block2: SprachbausteineT2Block = {
  subtest: "sprachbausteine_t2",
  id: "dsb2-t2-02-block",
  title: "Reklamation eines Online-Einkaufs",
  instructionsDe:
    "Lesen Sie den folgenden Text und wählen Sie für jede Lücke das passende Wort aus dem Wortkasten (a–o). Jedes Wort darf nur einmal verwendet werden.",
  letter: {
    id: "dsb2-t2-02-letter",
    title: "Formeller Brief an einen Online-Shop",
    body: `Sehr geehrte Damen und Herren,

am 12. Mai habe ich bei Ihnen eine Kaffeemaschine (Bestellnummer 73504) bestellt, die drei Tage später geliefert ___1___. ___2___ ich den Karton öffnete, stellte ich sofort fest, dass der Wassertank einen langen Riss hat.

___3___ der Karton von außen unbeschädigt aussah, war das Gerät im Inneren nicht ausreichend verpackt. Leider kann ich die Maschine nicht benutzen, ___4___ dabei sofort Wasser auf den Tisch läuft. Ich habe nicht nur ein defektes Gerät erhalten, ___5___ es fehlte auch die gedruckte Bedienungsanleitung.

Ich habe Ihren Kundenservice bereits am Montag telefonisch kontaktiert, ___6___ leider ging niemand ans Telefon. ___7___ wende ich mich heute schriftlich an Sie. Bitte teilen Sie mir mit, ___8___ Sie mir kostenlos einen neuen Wassertank oder ein komplett neues Gerät schicken.

Ich wäre Ihnen sehr dankbar, ___9___ wir diese Angelegenheit noch in dieser Woche klären könnten. Bitte achten Sie in Zukunft besser ___10___ eine sichere Verpackung bei empfindlichen Haushaltsgeräten.

Mit freundlichen Grüßen
Hannah Weber`,
  },
  wordBank: t2Block2WordBank,
  items: [
    {
      id: "dsb2-t2-02-q01",
      number: 1,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 1",
      options: t2Block2WordBank,
      answer: "o",
      grammarTags: ["wortschatz_alltag", "passiv"],
      topicTags: ["reklamation", "einkaufen"],
      explanationDe:
        "Am Ende des Relativsatzes steht das Vorgangspassiv im Präteritum: „geliefert wurde“.",
      explanationEn:
        "The relative clause ends with simple past passive: 'geliefert wurde' ('was delivered').",
      evidenceQuote:
        "die drei Tage später geliefert ___1___.",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q02",
      number: 2,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 2",
      options: t2Block2WordBank,
      answer: "b",
      grammarTags: ["wortschatz_alltag", "nebensaetze"],
      topicTags: ["reklamation", "paket"],
      explanationDe:
        "Für ein einmaliges Ereignis in der Vergangenheit („den Karton öffnete“) verwendet man „Als“.",
      explanationEn:
        "For a single event in the past ('when I opened the box'), use 'Als', not 'Wenn'.",
      evidenceQuote:
        "___2___ ich den Karton öffnete, stellte ich sofort fest,",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q03",
      number: 3,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 3",
      options: t2Block2WordBank,
      answer: "j",
      grammarTags: ["konnektoren", "nebensaetze"],
      topicTags: ["reklamation", "verpackung"],
      explanationDe:
        "Zwischen „von außen unbeschädigt“ und „im Inneren nicht ausreichend verpackt“ besteht ein Gegensatz → „Obwohl“.",
      explanationEn:
        "The undamaged outside contrasts with insufficient inner packaging, requiring 'Obwohl' ('although').",
      evidenceQuote:
        "___3___ der Karton von außen unbeschädigt aussah, war das Gerät im Inneren nicht ausreichend verpackt.",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q04",
      number: 4,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 4",
      options: t2Block2WordBank,
      answer: "m",
      grammarTags: ["konnektoren", "nebensaetze"],
      topicTags: ["reklamation", "defekt"],
      explanationDe:
        "Das Verb „läuft“ steht am Satzende des Grundes → Kausalkonjunktion „weil“ (nicht „denn“).",
      explanationEn:
        "Because the verb 'läuft' is at the end of the causal clause, only 'weil' fits ('denn' keeps the verb in position 2).",
      evidenceQuote:
        "Leider kann ich die Maschine nicht benutzen, ___4___ dabei sofort Wasser auf den Tisch läuft.",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q05",
      number: 5,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 5",
      options: t2Block2WordBank,
      answer: "k",
      grammarTags: ["konnektoren"],
      topicTags: ["reklamation", "mangel"],
      explanationDe:
        "Der zweiteilige Konnektor lautet „nicht nur …, sondern (auch) …“.",
      explanationEn:
        "The correlative conjunction pair is 'nicht nur ..., sondern ... auch' ('not only ..., but also').",
      evidenceQuote:
        "Ich habe nicht nur ein defektes Gerät erhalten, ___5___ es fehlte auch die gedruckte Bedienungsanleitung.",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q06",
      number: 6,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 6",
      options: t2Block2WordBank,
      answer: "a",
      grammarTags: ["konnektoren"],
      topicTags: ["kundenservice", "reklamation"],
      explanationDe:
        "Nach dem Komma folgt ein Hauptsatz mit Gegensatz („leider ging niemand ans Telefon“) → Position-0-Konnektor „aber“.",
      explanationEn:
        "'aber' ('but') occupies position 0 and connects the two contrasting main clauses.",
      evidenceQuote:
        "bereits am Montag telefonisch kontaktiert, ___6___ leider ging niemand ans Telefon.",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q07",
      number: 7,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 7",
      options: t2Block2WordBank,
      answer: "g",
      grammarTags: ["konnektoren"],
      topicTags: ["reklamation", "kommunikation"],
      explanationDe:
        "Die schriftliche Nachricht ist die Folge des erfolglosen Anrufs → Konjunktionaladverb „Deshalb“ vor dem Verb „wende“.",
      explanationEn:
        "Writing is the consequence of nobody answering the phone → 'Deshalb' ('therefore') in position 1 before 'wende'.",
      evidenceQuote:
        "___7___ wende ich mich heute schriftlich an Sie.",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q08",
      number: 8,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 8",
      options: t2Block2WordBank,
      answer: "i",
      grammarTags: ["wortschatz_alltag", "indirekte_fragen"],
      topicTags: ["reklamation", "ersatz"],
      explanationDe:
        "In einer indirekten Frage mit „oder“ verwendet man „ob“.",
      explanationEn:
        "An indirect alternative question with 'oder' requires 'ob' ('whether').",
      evidenceQuote:
        "Bitte teilen Sie mir mit, ___8___ Sie mir kostenlos einen neuen Wassertank oder ein komplett neues Gerät schicken.",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q09",
      number: 9,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 9",
      options: t2Block2WordBank,
      answer: "n",
      grammarTags: ["konnektoren", "konjunktiv_ii"],
      topicTags: ["hoeflichkeit", "reklamation"],
      explanationDe:
        "Die höfliche Bedingungsformel mit Konjunktiv II lautet „Ich wäre Ihnen sehr dankbar, wenn … könnten“.",
      explanationEn:
        "The polite request pattern with Konjunktiv II uses 'wenn' ('I would be very grateful if we could ...').",
      evidenceQuote:
        "Ich wäre Ihnen sehr dankbar, ___9___ wir diese Angelegenheit noch in dieser Woche klären könnten.",
      passageId: "dsb2-t2-02-letter",
    },
    {
      id: "dsb2-t2-02-q10",
      number: 10,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 10",
      options: t2Block2WordBank,
      answer: "d",
      grammarTags: ["wortschatz_alltag", "verben_mit_praepositionen"],
      topicTags: ["verpackung", "kritik"],
      explanationDe:
        "Die feste Verb-Präposition-Verbindung lautet „achten auf“ + Akkusativ.",
      explanationEn:
        "The fixed expression is 'achten auf' + accusative ('to pay attention to / ensure').",
      evidenceQuote:
        "Bitte achten Sie in Zukunft besser ___10___ eine sichere Verpackung bei empfindlichen Haushaltsgeräten.",
      passageId: "dsb2-t2-02-letter",
    },
  ],
};

const t2Block3WordBank = [
  { key: "a", text: "AN" },
  { key: "b", text: "AUF" },
  { key: "c", text: "BEI" },
  { key: "d", text: "DAMIT" },
  { key: "e", text: "DASS" },
  { key: "f", text: "DENN" },
  { key: "g", text: "OB" },
  { key: "h", text: "IN" },
  { key: "i", text: "MIT" },
  { key: "j", text: "NACH" },
  { key: "k", text: "SEIT" },
  { key: "l", text: "UM" },
  { key: "m", text: "VON" },
  { key: "n", text: "WÄRE" },
  { key: "o", text: "ZU" },
];

const t2Block3: SprachbausteineT2Block = {
  subtest: "sprachbausteine_t2",
  id: "dsb2-t2-03-block",
  title: "Bewerbung als Bibliotheksassistent",
  instructionsDe:
    "Lesen Sie den folgenden Text und wählen Sie für jede Lücke das passende Wort aus dem Wortkasten (a–o). Jedes Wort darf nur einmal verwendet werden.",
  letter: {
    id: "dsb2-t2-03-letter",
    title: "Bewerbungsschreiben an eine Stadtbibliothek",
    body: `Sehr geehrte Damen und Herren,

___1___ großem Interesse habe ich Ihre Stellenanzeige auf dem Stadtportal gelesen. Hiermit bewerbe ich mich ___2___ die ausgeschriebene Stelle als Bibliotheksassistent in der Stadtbibliothek.

___3___ drei Jahren arbeite ich bereits halbtags in einer Universitätsbibliothek. ___4___ meinen täglichen Aufgaben gehören die Ausleihe, die Beratung der Besucherinnen und Besucher sowie die Katalogisierung neuer Medien. Es macht mir besonders viel Freude, Menschen ___5___ der Suche nach passender Fachliteratur zu helfen.

Ich kann mir sehr gut vorstellen, langfristig ___6___ Ihrem Team mitzuarbeiten. Deshalb bin ich überzeugt, ___7___ ich gut zu den Anforderungen Ihrer Bibliothek passe. Gern nehme ich auch ___8___ Weiterbildungen und Abendveranstaltungen teil.

Im Anhang finden Sie meinen Lebenslauf sowie meine Zeugnisse. Ich ___9___ sehr dankbar, wenn Sie mir die Gelegenheit zu einem persönlichen Vorstellungsgespräch geben könnten. Ich warte gespannt ___10___ Ihre Rückmeldung.

Mit freundlichen Grüßen
David Hoffmann`,
  },
  wordBank: t2Block3WordBank,
  items: [
    {
      id: "dsb2-t2-03-q01",
      number: 1,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 1",
      options: t2Block3WordBank,
      answer: "i",
      grammarTags: ["wortschatz_beruf"],
      topicTags: ["bewerbung", "einleitung"],
      explanationDe:
        "Die klassische Einleitungsformel in Bewerbungen lautet „Mit großem Interesse …“.",
      explanationEn:
        "The standard formal application opening is 'Mit großem Interesse' ('With great interest').",
      evidenceQuote:
        "___1___ großem Interesse habe ich Ihre Stellenanzeige auf dem Stadtportal gelesen.",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q02",
      number: 2,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 2",
      options: t2Block3WordBank,
      answer: "l",
      grammarTags: ["wortschatz_beruf", "verben_mit_praepositionen"],
      topicTags: ["bewerbung", "stelle"],
      explanationDe:
        "Die standardsprachliche Verbindung lautet „sich bewerben um“ + Akkusativ („um die ausgeschriebene Stelle“).",
      explanationEn:
        "The standard German verb-preposition phrase is 'sich bewerben um' + accusative ('to apply for').",
      evidenceQuote:
        "Hiermit bewerbe ich mich ___2___ die ausgeschriebene Stelle als Bibliotheksassistent",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q03",
      number: 3,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 3",
      options: t2Block3WordBank,
      answer: "k",
      grammarTags: ["wortschatz_beruf"],
      topicTags: ["erfahrung", "zeit"],
      explanationDe:
        "Für eine Tätigkeit, die in der Vergangenheit begann und noch andauert („arbeite ich bereits“), verwendet man „Seit“.",
      explanationEn:
        "An activity that began in the past and continues into the present ('arbeite ich') uses 'Seit' ('for / since').",
      evidenceQuote:
        "___3___ drei Jahren arbeite ich bereits halbtags in einer Universitätsbibliothek.",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q04",
      number: 4,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 4",
      options: t2Block3WordBank,
      answer: "o",
      grammarTags: ["wortschatz_beruf", "verben_mit_praepositionen"],
      topicTags: ["aufgaben", "bibliothek"],
      explanationDe:
        "Die feste Verb-Präposition-Verbindung lautet „gehören zu“ + Dativ („Zu meinen täglichen Aufgaben gehören …“).",
      explanationEn:
        "The fixed combination is 'gehören zu' + dative ('to be part of / belong to').",
      evidenceQuote:
        "___4___ meinen täglichen Aufgaben gehören die Ausleihe,",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q05",
      number: 5,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 5",
      options: t2Block3WordBank,
      answer: "c",
      grammarTags: ["wortschatz_beruf", "verben_mit_praepositionen"],
      topicTags: ["beratung", "kunden"],
      explanationDe:
        "Man hilft jemandem „bei“ einer Tätigkeit (+ Dativ): „bei der Suche helfen“.",
      explanationEn:
        "Helping someone with an activity takes 'bei' + dative ('bei der Suche helfen').",
      evidenceQuote:
        "Menschen ___5___ der Suche nach passender Fachliteratur zu helfen.",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q06",
      number: 6,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 6",
      options: t2Block3WordBank,
      answer: "h",
      grammarTags: ["wortschatz_beruf"],
      topicTags: ["teamarbeit", "beruf"],
      explanationDe:
        "Man arbeitet „in einem / Ihrem Team“ mit (Dativ).",
      explanationEn:
        "To work together within a team takes 'in' + dative ('in Ihrem Team mitzuarbeiten').",
      evidenceQuote:
        "Ich kann mir sehr gut vorstellen, langfristig ___6___ Ihrem Team mitzuarbeiten.",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q07",
      number: 7,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 7",
      options: t2Block3WordBank,
      answer: "e",
      grammarTags: ["wortschatz_beruf", "nebensaetze"],
      topicTags: ["bewerbung", "motivation"],
      explanationDe:
        "Nach „Deshalb bin ich überzeugt“ folgt ein Nebensatz mit der Konjunktion „dass“.",
      explanationEn:
        "After 'ich bin überzeugt' ('I am convinced'), the clause is introduced by 'dass' ('that').",
      evidenceQuote:
        "Deshalb bin ich überzeugt, ___7___ ich gut zu den Anforderungen Ihrer Bibliothek passe.",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q08",
      number: 8,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 8",
      options: t2Block3WordBank,
      answer: "a",
      grammarTags: ["wortschatz_beruf", "verben_mit_praepositionen"],
      topicTags: ["weiterbildung", "beruf"],
      explanationDe:
        "Das trennbare Verb „teilnehmen“ verlangt die Präposition „an“ + Dativ.",
      explanationEn:
        "The separable verb 'teilnehmen' ('to participate') requires the preposition 'an' + dative.",
      evidenceQuote:
        "Gern nehme ich auch ___8___ Weiterbildungen und Abendveranstaltungen teil.",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q09",
      number: 9,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 9",
      options: t2Block3WordBank,
      answer: "n",
      grammarTags: ["wortschatz_beruf", "konjunktiv_ii"],
      topicTags: ["hoeflichkeit", "bewerbung"],
      explanationDe:
        "Passend zu „wenn Sie … geben könnten“ steht im Hauptsatz der Konjunktiv II: „Ich wäre sehr dankbar“.",
      explanationEn:
        "Paired with 'wenn Sie ... geben könnten', the main clause requires Konjunktiv II 'wäre' ('I would be very grateful').",
      evidenceQuote:
        "Ich ___9___ sehr dankbar, wenn Sie mir die Gelegenheit zu einem persönlichen Vorstellungsgespräch geben könnten.",
      passageId: "dsb2-t2-03-letter",
    },
    {
      id: "dsb2-t2-03-q10",
      number: 10,
      subtest: "sprachbausteine_t2",
      realmId: 7,
      prompt: "Lücke 10",
      options: t2Block3WordBank,
      answer: "b",
      grammarTags: ["wortschatz_beruf", "verben_mit_praepositionen"],
      topicTags: ["bewerbung", "schluss"],
      explanationDe:
        "Die feste Verb-Präposition-Verbindung lautet „warten auf“ + Akkusativ.",
      explanationEn:
        "The fixed expression is 'warten auf' + accusative ('to wait for your reply').",
      evidenceQuote:
        "Ich warte gespannt ___10___ Ihre Rückmeldung.",
      passageId: "dsb2-t2-03-letter",
    },
  ],
};

const t2Block4WordBank = [
  { key: "a", text: "AN" },
  { key: "b", text: "BIS" },
  { key: "c", text: "DAMIT" },
  { key: "d", text: "DASS" },
  { key: "e", text: "DER" },
  { key: "f", text: "DESHALB" },
  { key: "g", text: "DIE" },
  { key: "h", text: "IN" },
  { key: "i", text: "NACHDEM" },
  { key: "j", text: "OBWOHL" },
  { key: "k", text: "SEIT" },
  { key: "l", text: "UM" },
  { key: "m", text: "WEIL" },
  { key: "n", text: "WENN" },
  { key: "o", text: "WURDE" },
];

const t2Block4: SprachbausteineT2Block = {
  subtest: "sprachbausteine_t2",
  id: "dsb2-t2-04-block",
  title: "Mitteilung an die Hausverwaltung",
  instructionsDe:
    "Lesen Sie den folgenden Text und wählen Sie für jede Lücke das passende Wort aus dem Wortkasten (a–o). Jedes Wort darf nur einmal verwendet werden.",
  letter: {
    id: "dsb2-t2-04-letter",
    title: "Formelle E-Mail an die Hausverwaltung",
    body: `Sehr geehrte Damen und Herren,

ich schreibe Ihnen wegen eines Schadens in meiner Wohnung in der Gartenstraße 18 (2. OG links). ___1___ vergangener Woche tropft der Heizkörper in meinem Wohnzimmer ziemlich stark. ___2___ ich ein Handtuch und eine Schüssel daruntergestellt habe, bildet sich jeden Tag eine kleine Pfütze auf dem Parkett. Ich mache mir Sorgen, ___3___ der Holzboden dauerhaft beschädigt wird.

Außerdem schließt die Haustür im Erdgeschoss nicht mehr richtig, ___4___ die Dichtung auf der linken Seite locker ist. ___5___ es abends draußen kälter wird, zieht es im gesamten Treppenhaus unangenehm.

___6___ ich gestern keine telefonische Antwort von unserem Hausmeister erhalten habe, sende ich Ihnen heute diese schriftliche Mitteilung. Ich bitte Sie ___7___ um einen baldigen Termin mit einem Heizungstechniker. Es wäre gut, wenn die Reparatur ___8___ spätestens Ende nächster Woche durchgeführt werden könnte. Geben Sie mir bitte kurz Bescheid, ___9___ ich den Handwerker in meine Wohnung lassen kann.

Vielen Dank im Voraus! Die letzte Reparatur an der Gegensprechanlage ___10___ ja ebenfalls sehr schnell erledigt.

Mit freundlichen Grüßen
Nora Klein`,
  },
  wordBank: t2Block4WordBank,
  items: [
    {
      id: "dsb2-t2-04-q01",
      number: 1,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 1",
      options: t2Block4WordBank,
      answer: "k",
      grammarTags: ["wortschatz_alltag"],
      topicTags: ["wohnen", "schaden"],
      explanationDe:
        "Das Problem begann in der Vergangenheit und dauert im Präsens („tropft“) noch an → „Seit“.",
      explanationEn:
        "The leak started in the past and continues in the present ('tropft'), requiring 'Seit' ('since last week').",
      evidenceQuote:
        "___1___ vergangener Woche tropft der Heizkörper in meinem Wohnzimmer ziemlich stark.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q02",
      number: 2,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 2",
      options: t2Block4WordBank,
      answer: "j",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["wohnen", "heizung"],
      explanationDe:
        "Trotz Handtuch und Schüssel bildet sich eine Pfütze → Gegensatzkonjunktion „Obwohl“.",
      explanationEn:
        "A puddle forms in spite of the towel and bowl, requiring the concessive conjunction 'Obwohl' ('although').",
      evidenceQuote:
        "___2___ ich ein Handtuch und eine Schüssel daruntergestellt habe, bildet sich jeden Tag eine kleine Pfütze auf dem Parkett.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q03",
      number: 3,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 3",
      options: t2Block4WordBank,
      answer: "d",
      grammarTags: ["nebensaetze"],
      topicTags: ["wohnen", "schaden"],
      explanationDe:
        "Nach „Ich mache mir Sorgen“ folgt der Inhalt der Sorge als Nebensatz mit „dass“.",
      explanationEn:
        "After 'Ich mache mir Sorgen' ('I am worried'), the content clause begins with 'dass' ('that').",
      evidenceQuote:
        "Ich mache mir Sorgen, ___3___ der Holzboden dauerhaft beschädigt wird.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q04",
      number: 4,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 4",
      options: t2Block4WordBank,
      answer: "m",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["haus", "reparatur"],
      explanationDe:
        "Der Nebensatz nennt den Grund, warum die Haustür nicht richtig schließt → „weil“.",
      explanationEn:
        "The subordinate clause gives the cause for the door not closing properly → 'weil' ('because').",
      evidenceQuote:
        "Außerdem schließt die Haustür im Erdgeschoss nicht mehr richtig, ___4___ die Dichtung auf der linken Seite locker ist.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q05",
      number: 5,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 5",
      options: t2Block4WordBank,
      answer: "n",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["wetter", "treppenhaus"],
      explanationDe:
        "Für eine wiederholte Bedingung in der Gegenwart („immer …, wenn es kälter wird“) verwendet man „Wenn“.",
      explanationEn:
        "For a repeated or general condition in the present ('whenever it gets colder'), use 'Wenn'.",
      evidenceQuote:
        "___5___ es abends draußen kälter wird, zieht es im gesamten Treppenhaus unangenehm.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q06",
      number: 6,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 6",
      options: t2Block4WordBank,
      answer: "i",
      grammarTags: ["nebensaetze", "tempus_perfekt_praeteritum"],
      topicTags: ["hausmeister", "kommunikation"],
      explanationDe:
        "Der Nebensatz steht im Perfekt („erhalten habe“), der Hauptsatz im Präsens („sende ich“). Diese Vorzeitigkeit markiert „Nachdem“.",
      explanationEn:
        "The Perfekt ('erhalten habe') preceding the present main clause ('sende ich') marks anteriority, requiring 'Nachdem' ('after').",
      evidenceQuote:
        "___6___ ich gestern keine telefonische Antwort von unserem Hausmeister erhalten habe, sende ich Ihnen heute diese schriftliche Mitteilung.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q07",
      number: 7,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 7",
      options: t2Block4WordBank,
      answer: "f",
      grammarTags: ["wortschatz_alltag", "konnektoren"],
      topicTags: ["reparatur", "termin"],
      explanationDe:
        "Die Bitte um einen Termin ist die Folge der vorherigen Schilderung → Konjunktionaladverb „deshalb“.",
      explanationEn:
        "Asking for an appointment follows logically as a consequence → 'deshalb' ('therefore').",
      evidenceQuote:
        "Ich bitte Sie ___7___ um einen baldigen Termin mit einem Heizungstechniker.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q08",
      number: 8,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 8",
      options: t2Block4WordBank,
      answer: "b",
      grammarTags: ["wortschatz_alltag"],
      topicTags: ["termin", "frist"],
      explanationDe:
        "Zusammen mit „spätestens“ nennt „bis“ eine zeitliche Frist: „bis spätestens Ende nächster Woche“.",
      explanationEn:
        "Paired with 'spätestens' ('at the latest'), 'bis' specifies a deadline ('by the end of next week at the latest').",
      evidenceQuote:
        "Es wäre gut, wenn die Reparatur ___8___ spätestens Ende nächster Woche durchgeführt werden könnte.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q09",
      number: 9,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 9",
      options: t2Block4WordBank,
      answer: "c",
      grammarTags: ["nebensaetze"],
      topicTags: ["termin", "handwerker"],
      explanationDe:
        "Die Rückmeldung hat den Zweck, dass die Mieterin den Handwerker hereinlassen kann → Finalsatz mit „damit“.",
      explanationEn:
        "'damit' ('so that') expresses the purpose of letting her know in advance.",
      evidenceQuote:
        "Geben Sie mir bitte kurz Bescheid, ___9___ ich den Handwerker in meine Wohnung lassen kann.",
      passageId: "dsb2-t2-04-letter",
    },
    {
      id: "dsb2-t2-04-q10",
      number: 10,
      subtest: "sprachbausteine_t2",
      realmId: 1,
      prompt: "Lücke 10",
      options: t2Block4WordBank,
      answer: "o",
      grammarTags: ["passiv", "tempus_perfekt_praeteritum"],
      topicTags: ["reparatur", "lob"],
      explanationDe:
        "Die frühere Reparatur wird im Vorgangspassiv Präteritum beschrieben: „wurde … erledigt“.",
      explanationEn:
        "The previous repair is described in simple past passive: 'wurde ... erledigt' ('was taken care of').",
      evidenceQuote:
        "Die letzte Reparatur an der Gegensprechanlage ___10___ ja ebenfalls sehr schnell erledigt.",
      passageId: "dsb2-t2-04-letter",
    },
  ],
};

export const sprachbausteineDrills2: DrillSet[] = [
  {
    id: "dsb2-t1-01",
    title: "Bewerbungsgespräch vorbereiten (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 3,
    block: t1Block1,
  },
  {
    id: "dsb2-t1-02",
    title: "Fahrradurlaub an der Donau (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 2,
    block: t1Block2,
  },
  {
    id: "dsb2-t1-03",
    title: "Renovierung in der Altbauwohnung (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 6,
    block: t1Block3,
  },
  {
    id: "dsb2-t1-04",
    title: "Neue Kollegen im Büro (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 4,
    block: t1Block4,
  },
  {
    id: "dsb2-t1-05",
    title: "Einladung zum Sommerfest im Garten (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 1,
    block: t1Block5,
  },
  {
    id: "dsb2-t1-06",
    title: "Arzttermin und Krankmeldung (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 5,
    block: t1Block6,
  },
  {
    id: "dsb2-t2-01",
    title: "Anfrage an eine Sprachschule in Wien (SB T2)",
    subtest: "sprachbausteine_t2",
    realmId: 4,
    block: t2Block1,
  },
  {
    id: "dsb2-t2-02",
    title: "Reklamation eines Online-Einkaufs (SB T2)",
    subtest: "sprachbausteine_t2",
    realmId: 3,
    block: t2Block2,
  },
  {
    id: "dsb2-t2-03",
    title: "Bewerbung als Bibliotheksassistent (SB T2)",
    subtest: "sprachbausteine_t2",
    realmId: 7,
    block: t2Block3,
  },
  {
    id: "dsb2-t2-04",
    title: "Mitteilung an die Hausverwaltung (SB T2)",
    subtest: "sprachbausteine_t2",
    realmId: 1,
    block: t2Block4,
  },
];
