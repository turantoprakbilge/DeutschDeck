import type { DrillSet, SprachbausteineT1Block, SprachbausteineT2Block } from "../../shared/types.ts";

const t1Block1: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb-t1-01-block",
  title: "Umzug und neue Wohnung",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb-t1-01-letter",
    title: "E-Mail an eine Freundin",
    body: `Liebe Hannah,

endlich habe ich es geschafft: Vor zwei Wochen bin ich in eine kleine, aber sehr helle Wohnung ___1___ der Nähe des Hauptbahnhofs eingezogen. Die Miete ist zwar nicht besonders niedrig, ___2___ ich habe zum ersten Mal einen eigenen Balkon mit Blick in einen ruhigen Innenhof.

Am ersten Wochenende ___3___ mir mein Bruder und zwei Freunde beim Streichen geholfen. Wir haben alle Kartons ausgepackt und das große Bücherregal direkt ___4___ die Wand neben dem Fenster gestellt. Danach ___5___ wir noch alle zusammen Pizza gegessen, weil die Küche noch nicht angeschlossen war.

Das Einzige, ___6___ mich im Moment noch etwas stört, ist der fehlende Kleiderschrank. Der Tischler hat mir versprochen, ihn bis Freitag ___7___ liefern. Wenn alles klappt, ___8___ ich am liebsten schon nächstes Wochenende eine kleine Einweihungsfeier veranstalten.

Hast du am Samstagabend Zeit? Es wäre toll, wenn du auch vorbeikommen ___9___. Sag mir bitte bis Mittwoch Bescheid, wie viele Freunde du mitbringst, ___10___ ich genug Getränke einkaufen kann!

Liebe Grüße
Miriam`,
  },
  items: [
    {
      id: "dsb-t1-01-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "in" },
        { key: "b", text: "an" },
        { key: "c", text: "auf" },
      ],
      answer: "a",
      grammarTags: ["wechselpraepositionen", "wortschatz_alltag"],
      topicTags: ["wohnen", "umzug"],
      explanationDe:
        "Die feste Wendung lautet „in der Nähe von/des …“ (Dativ, Ort).",
      explanationEn:
        "The fixed expression is 'in der Nähe' (near/close to), using the preposition 'in' + dative.",
      evidenceQuote: "Wohnung ___1___ der Nähe des Hauptbahnhofs eingezogen.",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "obwohl" },
        { key: "b", text: "weil" },
        { key: "c", text: "aber" },
      ],
      answer: "c",
      grammarTags: ["konnektoren", "wortschatz_alltag"],
      topicTags: ["wohnen", "umzug"],
      explanationDe:
        "Nach dem Komma folgt ein Hauptsatz („ich habe …“). Nur der Konnektor „aber“ steht auf Position 0 und drückt einen Gegensatz aus.",
      explanationEn:
        "The clause after the comma has normal main-clause word order ('ich habe'). Only 'aber' (but) occupies position 0 and expresses contrast.",
      evidenceQuote: "nicht besonders niedrig, ___2___ ich habe zum ersten Mal",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "haben" },
        { key: "b", text: "sind" },
        { key: "c", text: "ist" },
      ],
      answer: "a",
      grammarTags: ["tempus_perfekt_praeteritum", "wortschatz_alltag"],
      topicTags: ["umzug", "freunde"],
      explanationDe:
        "Das Perfekt von „helfen“ bildet man mit „haben“. Das Subjekt ist Plural („mein Bruder und zwei Freunde“), also „haben“.",
      explanationEn:
        "The Perfekt tense of 'helfen' takes 'haben'. The compound subject 'mein Bruder und zwei Freunde' is plural, requiring 'haben'.",
      evidenceQuote: "Am ersten Wochenende ___3___ mir mein Bruder und zwei Freunde",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "an" },
        { key: "b", text: "auf" },
        { key: "c", text: "unter" },
      ],
      answer: "a",
      grammarTags: ["wechselpraepositionen", "wortschatz_alltag"],
      topicTags: ["wohnen", "moebel"],
      explanationDe:
        "Ein Regal stellt man seitlich dicht neben eine senkrechte Fläche: „an die Wand stellen“ (Akkusativ, Richtung).",
      explanationEn:
        "You place a shelf vertically against a wall using 'an + accusative' ('an die Wand stellen').",
      evidenceQuote: "das große Bücherregal direkt ___4___ die Wand neben dem Fenster gestellt.",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "waren" },
        { key: "b", text: "wurden" },
        { key: "c", text: "haben" },
      ],
      answer: "c",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["alltag", "umzug"],
      explanationDe:
        "Das Perfekt von „essen“ wird mit dem Hilfsverb „haben“ gebildet („haben … gegessen“).",
      explanationEn:
        "The Perfekt tense of 'essen' requires the auxiliary 'haben' ('haben … gegessen').",
      evidenceQuote: "Danach ___5___ wir noch alle zusammen Pizza gegessen,",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "was" },
        { key: "b", text: "das" },
        { key: "c", text: "welches" },
      ],
      answer: "a",
      grammarTags: ["relativsaetze"],
      topicTags: ["wohnen", "alltag"],
      explanationDe:
        "Nach substantivierten Indefinitpronomen wie „das Einzige“, „alles“, „nichts“ oder „etwas“ verwendet man im Relativsatz das Relativpronomen „was“.",
      explanationEn:
        "After nominalized indefinite words like 'das Einzige', 'alles', 'nichts', or 'etwas', the relative pronoun is 'was'.",
      evidenceQuote: "Das Einzige, ___6___ mich im Moment noch etwas stört,",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "zu" },
        { key: "b", text: "um" },
        { key: "c", text: "dass" },
      ],
      answer: "a",
      grammarTags: ["infinitiv_mit_zu"],
      topicTags: ["wohnen", "handwerker"],
      explanationDe:
        "Nach dem Verb „versprechen“ folgt eine Infinitivkonstruktion mit „zu“ („versprochen, ihn … zu liefern“).",
      explanationEn:
        "The verb 'versprechen' takes an infinitive clause with 'zu' ('to promise to deliver').",
      evidenceQuote: "Der Tischler hat mir versprochen, ihn bis Freitag ___7___ liefern.",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "werde" },
        { key: "b", text: "würde" },
        { key: "c", text: "wollte" },
      ],
      answer: "b",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["einladung", "wohnen"],
      explanationDe:
        "Zusammen mit „am liebsten“ und dem Infinitiv „veranstalten“ am Satzende drückt „würde“ im Konjunktiv II einen Wunsch aus.",
      explanationEn:
        "With 'am liebsten' and an infinitive at the end ('veranstalten'), 'würde' forms Konjunktiv II to express a wish.",
      evidenceQuote: "Wenn alles klappt, ___8___ ich am liebsten schon nächstes Wochenende",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "könntest" },
        { key: "b", text: "kannst" },
        { key: "c", text: "konntest" },
      ],
      answer: "a",
      grammarTags: ["konjunktiv_ii", "nebensaetze"],
      topicTags: ["einladung", "freunde"],
      explanationDe:
        "Der irreal-höfliche Bedingungssatz „Es wäre toll, wenn …“ verlangt im Nebensatz den Konjunktiv II („könntest“).",
      explanationEn:
        "Following 'Es wäre toll, wenn …', the verb uses Konjunktiv II ('könntest') to keep the invitation polite and hypothetical.",
      evidenceQuote: "Es wäre toll, wenn du auch vorbeikommen ___9___.",
      passageId: "dsb-t1-01-letter",
    },
    {
      id: "dsb-t1-01-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 1,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "weil" },
        { key: "b", text: "obwohl" },
        { key: "c", text: "damit" },
      ],
      answer: "c",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["einladung", "alltag"],
      explanationDe:
        "Hier wird ein Zweck bzw. Ziel ausgedrückt („… Bescheid, damit ich genug Getränke einkaufen kann“).",
      explanationEn:
        "'damit' (so that) introduces a purpose clause explaining why Miriam needs to know how many guests are coming.",
      evidenceQuote: "wie viele Freunde du mitbringst, ___10___ ich genug Getränke einkaufen kann!",
      passageId: "dsb-t1-01-letter",
    },
  ],
};

const t1Block2: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb-t1-02-block",
  title: "Praktikum und Büroalltag",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb-t1-02-letter",
    title: "E-Mail an einen Kollegen",
    body: `Lieber Lukas,

wie läuft es bei dir im neuen Projekt? Ich wollte dir kurz erzählen, dass ich seit Montag mein Praktikum in einem ___1___ Architekturbüro in Graz mache. Schon am ersten Tag wurde ich herzlich empfangen, und alle kümmern sich wirklich gut ___2___ die neuen Praktikanten.

Besonders gut gefällt mir die Zusammenarbeit mit einem erfahrenen ___3___, der schon seit zwölf Jahren in der Firma arbeitet. Er hat mich gestern gefragt, ___4___ ich an der Besprechung mit den Kunden teilnehmen möchte. Natürlich habe ich sofort zugesagt!

In den ersten Tagen musste ich mich allerdings noch ___5___ die frühe Arbeitszeit gewöhnen, ___6___ wir schon um halb acht anfangen. Zum Glück liegt das Büro nicht weit von meiner Haltestelle entfernt, sodass ich meistens mit der Straßenbahn fahre.

Heute Nachmittag ___7___ alle neuen Entwürfe noch einmal gemeinsam überprüft. Ich freue mich schon sehr ___8___ das nächste Meeting, weil ich dort meine eigene Zeichnung vorstellen darf. Wenn ich mehr Zeit ___9___, würde ich mir sogar noch ein paar zusätzliche Kurse für das Zeichenprogramm ansehen.

Hast du nächste Woche Lust auf einen ___10___ Kaffee nach Feierabend? Dann erzähle ich dir mehr!

Viele Grüße
David`,
  },
  items: [
    {
      id: "dsb-t1-02-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "modernes" },
        { key: "b", text: "moderner" },
        { key: "c", text: "modernen" },
      ],
      answer: "c",
      grammarTags: ["adjektivdeklination", "wortschatz_beruf"],
      topicTags: ["arbeit", "praktikum"],
      explanationDe:
        "„in“ steht hier lokal mit Dativ („das Architekturbüro“ → „in einem modernen Architekturbüro“). Nach unbestimmtem Artikel im Dativ endet das Adjektiv auf „-en“.",
      explanationEn:
        "'in' requires dative for location ('das Architekturbüro' → 'einem'). After an indefinite article in dative singular, the adjective takes '-en'.",
      evidenceQuote: "mein Praktikum in einem ___1___ Architekturbüro in Graz mache.",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "für" },
        { key: "b", text: "um" },
        { key: "c", text: "über" },
      ],
      answer: "b",
      grammarTags: ["verben_mit_praepositionen", "wortschatz_beruf"],
      topicTags: ["arbeit", "praktikum"],
      explanationDe:
        "Das reflexive Verb „sich kümmern“ verlangt die Präposition „um“ + Akkusativ.",
      explanationEn:
        "The reflexive verb 'sich kümmern' always takes the preposition 'um' + accusative ('to take care of').",
      evidenceQuote: "und alle kümmern sich wirklich gut ___2___ die neuen Praktikanten.",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "Kollege" },
        { key: "b", text: "Kolleg" },
        { key: "c", text: "Kollegen" },
      ],
      answer: "c",
      grammarTags: ["n_deklination", "wortschatz_beruf"],
      topicTags: ["arbeit", "team"],
      explanationDe:
        "„der Kollege“ gehört zur n-Deklination. Im Dativ (nach „mit“) erhält das Nomen die Endung „-n“: „mit einem erfahrenen Kollegen“.",
      explanationEn:
        "'der Kollege' follows weak (n-) declension. In the dative after 'mit', it must end in '-n': 'Kollegen'.",
      evidenceQuote: "die Zusammenarbeit mit einem erfahrenen ___3___, der schon seit zwölf Jahren",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "dass" },
        { key: "b", text: "wann" },
        { key: "c", text: "ob" },
      ],
      answer: "c",
      grammarTags: ["indirekte_fragen", "nebensaetze"],
      topicTags: ["arbeit", "besprechung"],
      explanationDe:
        "Eine indirekte Ja/Nein-Frage („Möchtest du teilnehmen?“) wird mit „ob“ eingeleitet.",
      explanationEn:
        "An indirect yes/no question ('Would you like to attend?') is introduced by 'ob' (whether/if).",
      evidenceQuote: "Er hat mich gestern gefragt, ___4___ ich an der Besprechung mit den Kunden teilnehmen möchte.",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "auf" },
        { key: "b", text: "an" },
        { key: "c", text: "mit" },
      ],
      answer: "b",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["arbeit", "alltag"],
      explanationDe:
        "Die feste Verbindung lautet „sich gewöhnen an“ + Akkusativ.",
      explanationEn:
        "The verb 'sich gewöhnen' takes the preposition 'an' + accusative ('to get used to').",
      evidenceQuote: "musste ich mich allerdings noch ___5___ die frühe Arbeitszeit gewöhnen,",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "denn" },
        { key: "b", text: "weil" },
        { key: "c", text: "trotzdem" },
      ],
      answer: "b",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["arbeit", "alltag"],
      explanationDe:
        "Das konjugierte Verb „anfangen“ steht ganz am Ende des Satzes. Deshalb ist ein Nebensatz-Konnektor nötig: „weil“.",
      explanationEn:
        "The conjugated verb 'anfangen' is pushed to the end of the clause, so a subordinating conjunction is needed: 'weil' (because).",
      evidenceQuote: "Arbeitszeit gewöhnen, ___6___ wir schon um halb acht anfangen.",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "werden" },
        { key: "b", text: "haben" },
        { key: "c", text: "sind" },
      ],
      answer: "a",
      grammarTags: ["passiv", "wortschatz_beruf"],
      topicTags: ["arbeit", "projekt"],
      explanationDe:
        "Hier wird das Vorgangspassiv Präsens gebildet: „werden … überprüft“. Die Entwürfe (Plural) werden von jemandem geprüft.",
      explanationEn:
        "This sentence uses the present passive ('werden + Partizip II'): the designs are being reviewed.",
      evidenceQuote: "Heute Nachmittag ___7___ alle neuen Entwürfe noch einmal gemeinsam überprüft.",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "auf" },
        { key: "b", text: "über" },
        { key: "c", text: "für" },
      ],
      answer: "a",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["arbeit", "meeting"],
      explanationDe:
        "Bei Vorfreude auf etwas Zukünftiges heißt es „sich freuen auf“ + Akkusativ. („sich freuen über“ verwendet man für etwas, das bereits passiert ist oder gerade geschieht.)",
      explanationEn:
        "Looking forward to a future event uses 'sich freuen auf' + accusative. ('über' is for current or past events.)",
      evidenceQuote: "Ich freue mich schon sehr ___8___ das nächste Meeting,",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "habe" },
        { key: "b", text: "hätte" },
        { key: "c", text: "hatte" },
      ],
      answer: "b",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["arbeit", "weiterbildung"],
      explanationDe:
        "Im irrealen Wenn-Satz mit „würde“ im Hauptsatz steht das Verb im Konjunktiv II („hätte“).",
      explanationEn:
        "An unreal conditional clause paired with 'würde' in the main clause requires Konjunktiv II: 'hätte'.",
      evidenceQuote: "Wenn ich mehr Zeit ___9___, würde ich mir sogar noch ein paar zusätzliche Kurse",
      passageId: "dsb-t1-02-letter",
    },
    {
      id: "dsb-t1-02-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 3,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "schneller" },
        { key: "b", text: "schnellem" },
        { key: "c", text: "schnellen" },
      ],
      answer: "c",
      grammarTags: ["adjektivdeklination", "wortschatz_alltag"],
      topicTags: ["freizeit", "arbeit"],
      explanationDe:
        "Die Präposition „auf“ regiert hier den Akkusativ. „der Kaffee“ ist maskulin → „auf einen schnellen Kaffee“ (Endung „-en“).",
      explanationEn:
        "'auf' takes accusative here. 'der Kaffee' is masculine, so 'einen' + adjective takes '-en': 'einen schnellen Kaffee'.",
      evidenceQuote: "Hast du nächste Woche Lust auf einen ___10___ Kaffee nach Feierabend?",
      passageId: "dsb-t1-02-letter",
    },
  ],
};

const t1Block3: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb-t1-03-block",
  title: "Wochenendausflug in die Berge",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb-t1-03-letter",
    title: "E-Mail an einen Freund",
    body: `Hallo Marco,

weißt du noch, dass wir im letzten Monat einen Ausflug in die Alpen geplant haben? Am Samstag war es endlich so weit! Wir ___1___ schon um sechs Uhr morgens am Bahnhof getroffen, damit wir den ersten Zug erreichen.

Als wir oben ankamen, lag noch ein bisschen Schnee ___2___ den Wegen, aber die Sonne schien richtig warm. Die Wanderkarte ___3___ zum Glück vorher genau studiert, deshalb haben wir uns kein einziges Mal verlaufen. Nach zwei Stunden machten wir eine Pause in einer kleinen Hütte, in der frische Suppe und Apfelsaft serviert ___4___.

Ich möchte gerne wissen, ___5___ du im Herbst auch Lust hast, noch einmal dorthin zu fahren. Meine Schwester hat gefragt, ___6___ wir dann vielleicht zwei Nächte in einer Pension bleiben wollen. Ich habe ihr gesagt, dass das eine großartige Idee ist, ___7___ wir dann nicht so früh aufstehen müssen.

Wir müssen aber noch überlegen, wo wir unsere Jacken und Rucksäcke trocknen, falls es regnet. Letztes Mal haben wir alles einfach ___8___ die Heizung gelegt, und am nächsten Morgen war alles wieder trocken.

Übrigens hat der Wirt der Hütte mir erzählt, ___9___ der Weg zur Aussichtsplattform ab Oktober renoviert wird. Deshalb ___10___ wir den Ausflug am besten schon im September machen.

Schreib mir bald!
Tobias`,
  },
  items: [
    {
      id: "dsb-t1-03-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "haben uns" },
        { key: "b", text: "sind uns" },
        { key: "c", text: "wurden uns" },
      ],
      answer: "a",
      grammarTags: ["tempus_perfekt_praeteritum"],
      topicTags: ["reisen", "wandern"],
      explanationDe:
        "Das reflexive Verb „sich treffen“ bildet das Perfekt mit „haben“: „Wir haben uns … getroffen“.",
      explanationEn:
        "The reflexive verb 'sich treffen' always forms the Perfekt tense with 'haben' ('haben uns getroffen').",
      evidenceQuote: "Wir ___1___ schon um sechs Uhr morgens am Bahnhof getroffen,",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "an" },
        { key: "b", text: "auf" },
        { key: "c", text: "in" },
      ],
      answer: "b",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["natur", "wandern"],
      explanationDe:
        "Schnee liegt oben auf einer Fläche: „auf den Wegen“ (Dativ Plural, Position).",
      explanationEn:
        "Snow lies on top of a surface, so 'auf' + dative plural ('auf den Wegen') is required.",
      evidenceQuote: "lag noch ein bisschen Schnee ___2___ den Wegen,",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "war" },
        { key: "b", text: "hatte" },
        { key: "c", text: "wurde" },
      ],
      answer: "c",
      grammarTags: ["passiv", "tempus_perfekt_praeteritum"],
      topicTags: ["wandern", "vorbereitung"],
      explanationDe:
        "Die Handlung („jemand hat die Karte studiert“) liegt in der Vergangenheit und wird hier im Vorgangspassiv Präteritum ausgedrückt: „wurde … studiert“.",
      explanationEn:
        "The action happened in the past and is presented in the simple past passive ('wurde … studiert' = was studied).",
      evidenceQuote: "Die Wanderkarte ___3___ zum Glück vorher genau studiert,",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "waren" },
        { key: "b", text: "wurden" },
        { key: "c", text: "hatten" },
      ],
      answer: "b",
      grammarTags: ["passiv", "tempus_perfekt_praeteritum"],
      topicTags: ["reisen", "essen"],
      explanationDe:
        "Im Nebensatz steht ein Vorgangspassiv Präteritum. Das Subjekt „frische Suppe und Apfelsaft“ ist Plural → „serviert wurden“.",
      explanationEn:
        "This subordinate clause uses simple past passive. 'frische Suppe und Apfelsaft' is plural, so 'wurden' is correct.",
      evidenceQuote: "in der frische Suppe und Apfelsaft serviert ___4___.",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "dass" },
        { key: "b", text: "ob" },
        { key: "c", text: "wie" },
      ],
      answer: "b",
      grammarTags: ["indirekte_fragen"],
      topicTags: ["reisen", "planung"],
      explanationDe:
        "Nach „Ich möchte wissen“ folgt eine indirekte Ja/Nein-Frage („Hast du Lust?“), deshalb steht „ob“.",
      explanationEn:
        "'Ich möchte wissen' introduces an indirect yes/no question ('Do you feel like going?'), which requires 'ob'.",
      evidenceQuote: "Ich möchte gerne wissen, ___5___ du im Herbst auch Lust hast,",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "warum" },
        { key: "b", text: "wann" },
        { key: "c", text: "ob" },
      ],
      answer: "c",
      grammarTags: ["indirekte_fragen", "nebensaetze"],
      topicTags: ["reisen", "unterkunft"],
      explanationDe:
        "Die direkte Frage war eine Ja/Nein-Frage („Wollen wir zwei Nächte bleiben?“). Als indirekte Frage beginnt sie mit „ob“.",
      explanationEn:
        "The underlying direct question is a yes/no question, so the indirect question is introduced by 'ob' (whether).",
      evidenceQuote: "Meine Schwester hat gefragt, ___6___ wir dann vielleicht zwei Nächte in einer Pension bleiben wollen.",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "weil" },
        { key: "b", text: "obwohl" },
        { key: "c", text: "trotzdem" },
      ],
      answer: "a",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["reisen", "planung"],
      explanationDe:
        "Hier wird ein Grund genannt (keinen frühen Wecker stellen müssen) und das Verb steht am Satzende → „weil“.",
      explanationEn:
        "The clause explains the reason why it is a great idea, with verb-final order, so 'weil' (because) fits.",
      evidenceQuote: "dass das eine großartige Idee ist, ___7___ wir dann nicht so früh aufstehen müssen.",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "auf" },
        { key: "b", text: "zwischen" },
        { key: "c", text: "unter" },
      ],
      answer: "a",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["alltag", "reisen"],
      explanationDe:
        "Mit dem Verb „legen“ (Richtung → Akkusativ) und einer Oberfläche („die Heizung“) benutzt man „auf“.",
      explanationEn:
        "With the directional verb 'legen' (+ accusative) placing items onto a heater surface, 'auf' is used.",
      evidenceQuote: "haben wir alles einfach ___8___ die Heizung gelegt,",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "ob" },
        { key: "b", text: "wenn" },
        { key: "c", text: "dass" },
      ],
      answer: "c",
      grammarTags: ["nebensaetze"],
      topicTags: ["reisen", "informationen"],
      explanationDe:
        "Nach „erzählen“ gibt man eine Tatsache in indirekter Aussage wieder. Dafür braucht man die Konjunktion „dass“.",
      explanationEn:
        "After 'erzählen', a factual statement is reported with the conjunction 'dass' (that).",
      evidenceQuote: "hat der Wirt der Hütte mir erzählt, ___9___ der Weg zur Aussichtsplattform ab Oktober renoviert wird.",
      passageId: "dsb-t1-03-letter",
    },
    {
      id: "dsb-t1-03-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 4,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "sollen" },
        { key: "b", text: "sollten" },
        { key: "c", text: "müssten" },
      ],
      answer: "b",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["planung", "reisen"],
      explanationDe:
        "Für eine freundliche Empfehlung oder einen gemeinsamen Vorschlag verwendet man im Deutschen „sollten“ (Konjunktiv II von „sollen“).",
      explanationEn:
        "'sollten' (should) is used in Konjunktiv II to give a friendly recommendation or suggestion.",
      evidenceQuote: "Deshalb ___10___ wir den Ausflug am besten schon im September machen.",
      passageId: "dsb-t1-03-letter",
    },
  ],
};

const t1Block4: SprachbausteineT1Block = {
  subtest: "sprachbausteine_t1",
  id: "dsb-t1-04-block",
  title: "Freiwilligenarbeit im Nachbarschaftstreff",
  instructionsDe:
    "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a, b oder c) in die jeweilige Lücke passt.",
  letter: {
    id: "dsb-t1-04-letter",
    title: "Bericht im Stadtteil-Blog",
    body: `Liebe Nachbarinnen und Nachbarn,

seit über einem Jahr gibt es unseren Nachbarschaftstreff in der Lindenstraße. Das Projekt richtet sich an alle Menschen, ___1___ im Viertel neue Kontakte knüpfen möchten. Jeden Dienstag treffen wir uns zum Sprachcafé, und donnerstags hilft ein ___2___ bei den Hausaufgaben für Grundschulkinder.

Viele Besucher freuen sich besonders ___3___ die offenen Kochabende am Freitag. Dabei haben wir auch die Möglichkeit, Rezepte aus verschiedenen Ländern ___4___ teilen. Wer selbst einmal mitkochen möchte, braucht sich nicht vorher anzumelden – einfach vorbeikommen!

Letzten Monat haben wir einen ___5___ Ausflug in den Botanischen Garten organisiert. Der Leiter des Vereins, ___6___ wir die Eintrittskarten zu verdanken haben, hat uns persönlich begrüßt. Ohne seine Hilfe ___7___ dieser Tag sicher nicht so günstig gewesen.

Aktuell suchen wir noch zwei Freiwillige, die Lust haben, sich ___8___ dem Aufbau unserer kleinen Stadtteil-Bibliothek zu beteiligen. Wenn Sie Interesse haben, würden wir uns sehr freuen, bald von Ihnen ___9___ hören.

Kommen Sie doch einfach einmal vorbei – unsere Tür steht für jeden ___10___ offen, der Lust auf gute Gespräche hat!

Herzliche Grüße
Das Team vom Nachbarschaftstreff`,
  },
  items: [
    {
      id: "dsb-t1-04-q01",
      number: 1,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 1",
      options: [
        { key: "a", text: "denen" },
        { key: "b", text: "die" },
        { key: "c", text: "deren" },
      ],
      answer: "b",
      grammarTags: ["relativsaetze"],
      topicTags: ["gesellschaft", "nachbarschaft"],
      explanationDe:
        "Das Bezugswort „alle Menschen“ steht im Plural, und im Relativsatz wird das Subjekt (Nominativ) gebraucht → „die“.",
      explanationEn:
        "'alle Menschen' is plural and the relative pronoun functions as the subject (nominative) of the relative clause: 'die'.",
      evidenceQuote: "richtet sich an alle Menschen, ___1___ im Viertel neue Kontakte knüpfen möchten.",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q02",
      number: 2,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 2",
      options: [
        { key: "a", text: "Student" },
        { key: "b", text: "Studenten" },
        { key: "c", text: "Studentes" },
      ],
      answer: "a",
      grammarTags: ["n_deklination"],
      topicTags: ["ehrenamt", "bildung"],
      explanationDe:
        "„der Student“ ist zwar ein Nomen der n-Deklination, steht hier aber im Nominativ Singular als Subjekt („hilft ein Student“). Im Nominativ gibt es keine Endung „-en“.",
      explanationEn:
        "Although 'der Student' follows n-declension in oblique cases, here it is the nominative singular subject ('ein Student'), so it takes no '-en' ending.",
      evidenceQuote: "donnerstags hilft ein ___2___ bei den Hausaufgaben für Grundschulkinder.",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q03",
      number: 3,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 3",
      options: [
        { key: "a", text: "an" },
        { key: "b", text: "über" },
        { key: "c", text: "mit" },
      ],
      answer: "b",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["nachbarschaft", "freizeit"],
      explanationDe:
        "Die offenen Kochabende finden regelmäßig statt (Gegenwart/Erfahrung), deshalb heißt es „sich freuen über“ + Akkusativ.",
      explanationEn:
        "The cooking evenings already happen regularly, so 'sich freuen über' + accusative is used (not 'auf', which is for a specific anticipated future event).",
      evidenceQuote: "Viele Besucher freuen sich besonders ___3___ die offenen Kochabende am Freitag.",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q04",
      number: 4,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 4",
      options: [
        { key: "a", text: "um" },
        { key: "b", text: "zu" },
        { key: "c", text: "für" },
      ],
      answer: "b",
      grammarTags: ["infinitiv_mit_zu"],
      topicTags: ["kultur", "essen"],
      explanationDe:
        "Nach dem Nomen „die Möglichkeit“ steht ein Infinitivsatz mit „zu“ („die Möglichkeit, Rezepte … zu teilen“).",
      explanationEn:
        "The noun phrase 'die Möglichkeit haben' is followed by an infinitive clause with 'zu' ('the opportunity to share recipes').",
      evidenceQuote: "haben wir auch die Möglichkeit, Rezepte aus verschiedenen Ländern ___4___ teilen.",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q05",
      number: 5,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 5",
      options: [
        { key: "a", text: "gemeinsamer" },
        { key: "b", text: "gemeinsame" },
        { key: "c", text: "gemeinsamen" },
      ],
      answer: "c",
      grammarTags: ["adjektivdeklination"],
      topicTags: ["nachbarschaft", "ausflug"],
      explanationDe:
        "„organisieren“ verlangt den Akkusativ. Bei „der Ausflug“ (maskulin) lautet der Akkusativ „einen gemeinsamen Ausflug“.",
      explanationEn:
        "'organisieren' takes a direct object in the accusative. 'der Ausflug' is masculine, so 'einen gemeinsamen Ausflug' takes '-en'.",
      evidenceQuote: "Letzten Monat haben wir einen ___5___ Ausflug in den Botanischen Garten organisiert.",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q06",
      number: 6,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 6",
      options: [
        { key: "a", text: "der" },
        { key: "b", text: "dem" },
        { key: "c", text: "den" },
      ],
      answer: "b",
      grammarTags: ["relativsaetze"],
      topicTags: ["ehrenamt", "nachbarschaft"],
      explanationDe:
        "„jemandem etwas zu verdanken haben“ verlangt den Dativ. Das Bezugswort ist „der Leiter“ (maskulin Singular) → „dem“.",
      explanationEn:
        "'zu verdanken haben' takes a dative person object. Referring to 'der Leiter' (masculine singular), the relative pronoun is 'dem'.",
      evidenceQuote: "Der Leiter des Vereins, ___6___ wir die Eintrittskarten zu verdanken haben,",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q07",
      number: 7,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 7",
      options: [
        { key: "a", text: "wäre" },
        { key: "b", text: "würde" },
        { key: "c", text: "war" },
      ],
      answer: "a",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["ehrenamt", "dank"],
      explanationDe:
        "Irrealer Vergleich in der Vergangenheit mit „sein“ („günstig gewesen“): Konjunktiv II Vergangenheit von „sein“ lautet „wäre … gewesen“.",
      explanationEn:
        "The unreal past condition uses Konjunktiv II of 'sein' ('wäre … gewesen' = would not have been).",
      evidenceQuote: "Ohne seine Hilfe ___7___ dieser Tag sicher nicht so günstig gewesen.",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q08",
      number: 8,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 8",
      options: [
        { key: "a", text: "für" },
        { key: "b", text: "mit" },
        { key: "c", text: "an" },
      ],
      answer: "c",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["ehrenamt", "bibliothek"],
      explanationDe:
        "Die feste Wendung lautet „sich beteiligen an“ + Dativ („an dem Aufbau“ = „am Aufbau“).",
      explanationEn:
        "The reflexive verb 'sich beteiligen' takes 'an' + dative ('to participate in').",
      evidenceQuote: "die Lust haben, sich ___8___ dem Aufbau unserer kleinen Stadtteil-Bibliothek zu beteiligen.",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q09",
      number: 9,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 9",
      options: [
        { key: "a", text: "zu" },
        { key: "b", text: "um" },
        { key: "c", text: "nach" },
      ],
      answer: "a",
      grammarTags: ["infinitiv_mit_zu"],
      topicTags: ["kontakt", "ehrenamt"],
      explanationDe:
        "Nach „würden wir uns freuen“ folgt eine Infinitivgruppe mit „zu“ („bald von Ihnen zu hören“).",
      explanationEn:
        "In formal German, 'sich freuen' is commonly followed by an infinitive clause with 'zu' ('bald von Ihnen zu hören').",
      evidenceQuote: "würden wir uns sehr freuen, bald von Ihnen ___9___ hören.",
      passageId: "dsb-t1-04-letter",
    },
    {
      id: "dsb-t1-04-q10",
      number: 10,
      subtest: "sprachbausteine_t1",
      realmId: 6,
      prompt: "Lücke 10",
      options: [
        { key: "a", text: "Nachbar" },
        { key: "b", text: "Nachbars" },
        { key: "c", text: "Nachbarn" },
      ],
      answer: "c",
      grammarTags: ["n_deklination"],
      topicTags: ["nachbarschaft", "gesellschaft"],
      explanationDe:
        "„der Nachbar“ gehört zur n-Deklination. Nach der Präposition „für“ steht der Akkusativ → „für jeden Nachbarn“.",
      explanationEn:
        "'der Nachbar' follows n-declension. After 'für' (accusative), it takes '-n': 'jeden Nachbarn'.",
      evidenceQuote: "unsere Tür steht für jeden ___10___ offen, der Lust auf gute Gespräche hat!",
      passageId: "dsb-t1-04-letter",
    },
  ],
};

const t2Block1WordBank = [
  { key: "a", text: "ABER" },
  { key: "b", text: "ALS" },
  { key: "c", text: "AN" },
  { key: "d", text: "AUF" },
  { key: "e", text: "DAMIT" },
  { key: "f", text: "DASS" },
  { key: "g", text: "DEN" },
  { key: "h", text: "DESHALB" },
  { key: "i", text: "OB" },
  { key: "j", text: "OBWOHL" },
  { key: "k", text: "TROTZDEM" },
  { key: "l", text: "VON" },
  { key: "m", text: "WÄRE" },
  { key: "n", text: "WENN" },
  { key: "o", text: "WURDE" },
];

const t2Block1: SprachbausteineT2Block = {
  subtest: "sprachbausteine_t2",
  id: "dsb-t2-01-block",
  title: "Reklamation eines Fahrrads",
  instructionsDe:
    "Lesen Sie den folgenden Text und wählen Sie für jede Lücke das passende Wort aus dem Wortkasten (a–o). Jedes Wort darf nur einmal verwendet werden.",
  letter: {
    id: "dsb-t2-01-letter",
    title: "Formeller Brief an einen Fahrradhändler",
    body: `Sehr geehrte Damen und Herren,

vor drei Wochen habe ich in Ihrem Online-Shop ein Trekkingrad (Bestellnummer 48291) gekauft. Leider ___1___ das Fahrrad schon nach wenigen Tagen mit einem Defekt an der Gangschaltung geliefert. Zuerst dachte ich, ___2___ es sich nur um eine kleine Einstellung handelt.

___3___ ich das Rad gestern in einer Werkstatt überprüfen ließ, teilte mir der Mechaniker mit, dass ein Teil der Gangschaltung komplett verbogen ist. ___4___ wir keine schnelle Lösung finden, muss ich die ganze Woche mit dem Bus zur Arbeit fahren.

Ich habe bereits zweimal versucht, Ihren Kundenservice telefonisch zu erreichen, ___5___ leider war die Leitung jedes Mal besetzt. ___6___ schreibe ich Ihnen heute diese E-Mail. Ich möchte mich nicht ___7___ eine lange Wartezeit einlassen, denn es ist Frühling und das Wetter ist ideal zum Radfahren.

Bitte teilen Sie mir mit, ___8___ ich das Fahrrad kostenlos zurücksenden kann oder ob ein Partnergeschäft in meiner Stadt die Reparatur übernimmt. Es ___9___ mir sehr wichtig, bis zum Ende dieser Woche eine Antwort zu erhalten, ___10___ ich mich rechtzeitig um einen Ersatz kümmern kann.

Vielen Dank im Voraus für Ihre Mühe.

Mit freundlichen Grüßen
Martin Berger`,
  },
  wordBank: t2Block1WordBank,
  items: [
    {
      id: "dsb-t2-01-q01",
      number: 1,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 1",
      options: t2Block1WordBank,
      answer: "o",
      grammarTags: ["passiv", "tempus_perfekt_praeteritum"],
      topicTags: ["reklamation", "einkaufen"],
      explanationDe:
        "Hier steht das Vorgangspassiv im Präteritum: „wurde … geliefert“.",
      explanationEn:
        "Simple past passive is formed with 'wurde + Partizip II': 'wurde … geliefert' (was delivered).",
      evidenceQuote: "Leider ___1___ das Fahrrad schon nach wenigen Tagen mit einem Defekt",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q02",
      number: 2,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 2",
      options: t2Block1WordBank,
      answer: "f",
      grammarTags: ["nebensaetze"],
      topicTags: ["reklamation", "kommunikation"],
      explanationDe:
        "Nach „Zuerst dachte ich“ folgt ein Nebensatz mit „dass“ und dem Verb am Ende.",
      explanationEn:
        "After 'dachte ich', the conjunction 'dass' (that) introduces a verb-final clause.",
      evidenceQuote: "Zuerst dachte ich, ___2___ es sich nur um eine kleine Einstellung handelt.",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q03",
      number: 3,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 3",
      options: t2Block1WordBank,
      answer: "b",
      grammarTags: ["nebensaetze", "tempus_perfekt_praeteritum"],
      topicTags: ["reklamation", "werkstatt"],
      explanationDe:
        "Für ein einmaliges Ereignis in der Vergangenheit („gestern“) verwendet man die temporale Konjunktion „als“.",
      explanationEn:
        "For a single event in the past ('yesterday'), use 'als' (when), not 'wenn'.",
      evidenceQuote: "___3___ ich das Rad gestern in einer Werkstatt überprüfen ließ,",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q04",
      number: 4,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 4",
      options: t2Block1WordBank,
      answer: "n",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["reklamation", "arbeit"],
      explanationDe:
        "Hier wird eine Bedingung für die Folge („muss ich … mit dem Bus fahren“) ausgedrückt → „Wenn“.",
      explanationEn:
        "'WENN' (if) introduces the condition leading to having to take the bus to work.",
      evidenceQuote: "___4___ wir keine schnelle Lösung finden, muss ich die ganze Woche mit dem Bus zur Arbeit fahren.",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q05",
      number: 5,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 5",
      options: t2Block1WordBank,
      answer: "a",
      grammarTags: ["konnektoren"],
      topicTags: ["kundenservice", "reklamation"],
      explanationDe:
        "Nach dem Komma folgt ein Hauptsatz mit Gegensatz zur Aussage davor → „aber“.",
      explanationEn:
        "'ABER' (but) connects the two contrasting main clauses ('I tried calling, but the line was busy').",
      evidenceQuote: "telefonisch zu erreichen, ___5___ leider war die Leitung jedes Mal besetzt.",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q06",
      number: 6,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 6",
      options: t2Block1WordBank,
      answer: "h",
      grammarTags: ["konnektoren"],
      topicTags: ["reklamation", "kommunikation"],
      explanationDe:
        "Am Satzanfang vor dem finiten Verb („schreibe ich“) steht ein Konjunktionaladverb der Folge: „Deshalb“.",
      explanationEn:
        "'DESHALB' (therefore) stands in position 1 before the verb 'schreibe' and expresses the consequence.",
      evidenceQuote: "___6___ schreibe ich Ihnen heute diese E-Mail.",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q07",
      number: 7,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 7",
      options: t2Block1WordBank,
      answer: "d",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["reklamation", "warten"],
      explanationDe:
        "Die feste Verb-Präposition-Verbindung lautet „sich einlassen auf“ + Akkusativ.",
      explanationEn:
        "The idiomatic verb-preposition combination is 'sich einlassen auf' + accusative ('to agree to / put up with').",
      evidenceQuote: "Ich möchte mich nicht ___7___ eine lange Wartezeit einlassen,",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q08",
      number: 8,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 8",
      options: t2Block1WordBank,
      answer: "i",
      grammarTags: ["indirekte_fragen"],
      topicTags: ["reklamation", "versand"],
      explanationDe:
        "Das folgende „oder ob …“ zeigt deutlich, dass eine indirekte Doppelfrage vorliegt → „ob … oder ob …“.",
      explanationEn:
        "Paired with 'oder ob', this indirect yes/no alternative question requires 'ob' (whether).",
      evidenceQuote: "Bitte teilen Sie mir mit, ___8___ ich das Fahrrad kostenlos zurücksenden kann",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q09",
      number: 9,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 9",
      options: t2Block1WordBank,
      answer: "m",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["reklamation", "hoeflichkeit"],
      explanationDe:
        "Höfliche Formulierung im Konjunktiv II: „Es wäre mir sehr wichtig, …“.",
      explanationEn:
        "Polite formal request using Konjunktiv II of 'sein': 'Es wäre mir sehr wichtig'.",
      evidenceQuote: "Es ___9___ mir sehr wichtig, bis zum Ende dieser Woche eine Antwort zu erhalten,",
      passageId: "dsb-t2-01-letter",
    },
    {
      id: "dsb-t2-01-q10",
      number: 10,
      subtest: "sprachbausteine_t2",
      realmId: 3,
      prompt: "Lücke 10",
      options: t2Block1WordBank,
      answer: "e",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["reklamation", "planung"],
      explanationDe:
        "Die Konjunktion „damit“ drückt den Zweck aus, warum die Antwort bis Ende der Woche nötig ist.",
      explanationEn:
        "'DAMIT' (so that) introduces the purpose clause explaining why an answer is needed this week.",
      evidenceQuote: "eine Antwort zu erhalten, ___10___ ich mich rechtzeitig um einen Ersatz kümmern kann.",
      passageId: "dsb-t2-01-letter",
    },
  ],
};

const t2Block2WordBank = [
  { key: "a", text: "AN" },
  { key: "b", text: "AUF" },
  { key: "c", text: "BEI" },
  { key: "d", text: "DENEN" },
  { key: "e", text: "DIE" },
  { key: "f", text: "DIESEM" },
  { key: "g", text: "FÜR" },
  { key: "h", text: "IN" },
  { key: "i", text: "KÖNNTEN" },
  { key: "j", text: "MIT" },
  { key: "k", text: "OBWOHL" },
  { key: "l", text: "SONDERN" },
  { key: "m", text: "UM" },
  { key: "n", text: "WEIL" },
  { key: "o", text: "DAMIT" },
];

const t2Block2: SprachbausteineT2Block = {
  subtest: "sprachbausteine_t2",
  id: "dsb-t2-02-block",
  title: "Einladung zum Sommerfest der Sprachschule",
  instructionsDe:
    "Lesen Sie den folgenden Text und wählen Sie für jede Lücke das passende Wort aus dem Wortkasten (a–o). Jedes Wort darf nur einmal verwendet werden.",
  letter: {
    id: "dsb-t2-02-letter",
    title: "Rundmail der Sprachschule",
    body: `Liebe Teilnehmerinnen und Teilnehmer,

das Semester geht bald zu Ende, und wir möchten diesen Erfolg wieder gemeinsam feiern! Aus ___1___ Grund laden wir Sie herzlich zu unserem jährlichen Sommerfest am Freitag, dem 26. Juni, ab 17:00 Uhr in den Hof der Sprachschule ein.

Das Fest findet statt, ___2___ die Wettervorhersage noch nicht ganz sicher ist. Bei Regen ziehen wir einfach in den großen Seminarraum ___3___ der ersten Etage um. Alle Kursteilnehmer, ___4___ schon seit dem Winter bei uns lernen, dürfen natürlich auch gerne eine Begleitperson mitbringen.

Wir kümmern uns ___5___ die Getränke und den Grill. Es wäre wunderbar, wenn Sie eine Kleinigkeit für das internationale Buffet beisteuern ___6___. Das macht das Fest nicht nur abwechslungsreicher, ___7___ bietet auch Gelegenheit, neue Spezialitäten kennenzulernen.

Außerdem haben wir ein kleines Quiz vorbereitet, ___8___ dem Sie schöne Buchpreise gewinnen können. Bitte melden Sie sich bis zum 20. Juni im Sekretariat an, ___9___ wir besser planen können, wie viele Tische wir benötigen.

Wir freuen uns sehr ___10___ einen schönen Abend mit Ihnen allen!

Herzliche Grüße
Ihr Team der Sprachschule Meridian`,
  },
  wordBank: t2Block2WordBank,
  items: [
    {
      id: "dsb-t2-02-q01",
      number: 1,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 1",
      options: t2Block2WordBank,
      answer: "f",
      grammarTags: ["adjektivdeklination", "wortschatz_alltag"],
      topicTags: ["einladung", "sprachschule"],
      explanationDe:
        "Die feste Wendung lautet „aus diesem Grund“ (Dativ maskulin von „der Grund“).",
      explanationEn:
        "The fixed phrase is 'aus diesem Grund' (for this reason), using dative masculine 'diesem'.",
      evidenceQuote: "Aus ___1___ Grund laden wir Sie herzlich zu unserem jährlichen Sommerfest",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q02",
      number: 2,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 2",
      options: t2Block2WordBank,
      answer: "k",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["fest", "wetter"],
      explanationDe:
        "Hier wird ein konzessiver Gegensatz ausgedrückt: Das Fest findet trotzdem statt, „obwohl“ die Vorhersage unsicher ist.",
      explanationEn:
        "'OBWOHL' (although) expresses a concession: the party takes place even though the forecast is uncertain.",
      evidenceQuote: "Das Fest findet statt, ___2___ die Wettervorhersage noch nicht ganz sicher ist.",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q03",
      number: 3,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 3",
      options: t2Block2WordBank,
      answer: "h",
      grammarTags: ["wechselpraepositionen"],
      topicTags: ["sprachschule", "ort"],
      explanationDe:
        "Stockwerke gibt man mit „in“ (oder auch „auf“) + Dativ an; hier wird „auf“ aber für Lücke 10 („sich freuen auf“) gebraucht, daher „in der ersten Etage“.",
      explanationEn:
        "Floors inside a building use the preposition 'in' + dative ('in der ersten Etage').",
      evidenceQuote: "in den großen Seminarraum ___3___ der ersten Etage um.",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q04",
      number: 4,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 4",
      options: t2Block2WordBank,
      answer: "e",
      grammarTags: ["relativsaetze"],
      topicTags: ["sprachschule", "kurse"],
      explanationDe:
        "Das Bezugswort „Alle Kursteilnehmer“ steht im Plural, und das Relativpronomen ist das Subjekt (Nominativ) → „die“.",
      explanationEn:
        "Referring to 'Alle Kursteilnehmer' (plural) as the subject of the relative clause requires 'die'.",
      evidenceQuote: "Alle Kursteilnehmer, ___4___ schon seit dem Winter bei uns lernen,",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q05",
      number: 5,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 5",
      options: t2Block2WordBank,
      answer: "m",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["fest", "organisation"],
      explanationDe:
        "Das reflexive Verb „sich kümmern“ wird immer mit der Präposition „um“ + Akkusativ verbunden.",
      explanationEn:
        "'sich kümmern' requires the preposition 'um' + accusative ('to take care of').",
      evidenceQuote: "Wir kümmern uns ___5___ die Getränke und den Grill.",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q06",
      number: 6,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 6",
      options: t2Block2WordBank,
      answer: "i",
      grammarTags: ["konjunktiv_ii"],
      topicTags: ["einladung", "hoeflichkeit"],
      explanationDe:
        "Höfliche Bitte nach „Es wäre wunderbar, wenn …“: Im Nebensatz steht der Konjunktiv II „könnten“.",
      explanationEn:
        "After 'Es wäre wunderbar, wenn …', the verb uses Konjunktiv II ('könnten') for a polite request.",
      evidenceQuote: "eine Kleinigkeit für das internationale Buffet beisteuern ___6___.",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q07",
      number: 7,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 7",
      options: t2Block2WordBank,
      answer: "l",
      grammarTags: ["konnektoren"],
      topicTags: ["fest", "essen"],
      explanationDe:
        "Die zweiteilige Konjunktion lautet „nicht nur …, sondern (auch) …“.",
      explanationEn:
        "The correlative connector 'nicht nur …, sondern auch …' means 'not only …, but also …'.",
      evidenceQuote: "Das macht das Fest nicht nur abwechslungsreicher, ___7___ bietet auch Gelegenheit,",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q08",
      number: 8,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 8",
      options: t2Block2WordBank,
      answer: "c",
      grammarTags: ["relativsaetze", "wortschatz_alltag"],
      topicTags: ["fest", "programm"],
      explanationDe:
        "„bei einem Quiz etwas gewinnen“ → im Relativsatz „bei dem Sie … gewinnen können“.",
      explanationEn:
        "Winning prizes at/during a quiz uses 'bei' + dative ('bei dem').",
      evidenceQuote: "ein kleines Quiz vorbereitet, ___8___ dem Sie schöne Buchpreise gewinnen können.",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q09",
      number: 9,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 9",
      options: t2Block2WordBank,
      answer: "o",
      grammarTags: ["nebensaetze", "konnektoren"],
      topicTags: ["organisation", "anmeldung"],
      explanationDe:
        "Hier wird ein Zweck (besser planen können) mit unterschiedlichem Subjekt („Sie“ / „wir“) ausgedrückt → „damit“.",
      explanationEn:
        "With different subjects ('Sie' in the main clause, 'wir' in the subordinate clause), purpose is expressed with 'damit' (so that).",
      evidenceQuote: "im Sekretariat an, ___9___ wir besser planen können,",
      passageId: "dsb-t2-02-letter",
    },
    {
      id: "dsb-t2-02-q10",
      number: 10,
      subtest: "sprachbausteine_t2",
      realmId: 6,
      prompt: "Lücke 10",
      options: t2Block2WordBank,
      answer: "b",
      grammarTags: ["verben_mit_praepositionen"],
      topicTags: ["einladung", "freude"],
      explanationDe:
        "Der Abend liegt in der Zukunft, daher heißt die korrekte Präposition „sich freuen auf“ + Akkusativ.",
      explanationEn:
        "Looking forward to a future event uses 'sich freuen auf' + accusative.",
      evidenceQuote: "Wir freuen uns sehr ___10___ einen schönen Abend mit Ihnen allen!",
      passageId: "dsb-t2-02-letter",
    },
  ],
};

export const sprachbausteineDrills: DrillSet[] = [
  {
    id: "dsb-t1-01",
    title: "Umzug und neue Wohnung (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 1,
    block: t1Block1,
  },
  {
    id: "dsb-t1-02",
    title: "Praktikum und Büroalltag (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 3,
    block: t1Block2,
  },
  {
    id: "dsb-t1-03",
    title: "Wochenendausflug in die Berge (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 4,
    block: t1Block3,
  },
  {
    id: "dsb-t1-04",
    title: "Freiwilligenarbeit im Nachbarschaftstreff (SB T1)",
    subtest: "sprachbausteine_t1",
    realmId: 6,
    block: t1Block4,
  },
  {
    id: "dsb-t2-01",
    title: "Reklamation eines Fahrrads (SB T2)",
    subtest: "sprachbausteine_t2",
    realmId: 3,
    block: t2Block1,
  },
  {
    id: "dsb-t2-02",
    title: "Einladung zum Sommerfest (SB T2)",
    subtest: "sprachbausteine_t2",
    realmId: 6,
    block: t2Block2,
  },
];
