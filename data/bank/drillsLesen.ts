import type {
  DrillSet,
  LesenT1Block,
  LesenT2Block,
  LesenT3Block,
  TextOption,
} from "../../shared/types.ts";

const t1Set1Headings: TextOption[] = [
  { key: "a", text: "Ehrenamtliches Reparaturangebot in der Nachbarschaft" },
  { key: "b", text: "Neue Öffnungszeiten für die Stadtbibliothek" },
  { key: "c", text: "Kostenlose Fahrradkurse für Seniorinnen und Senioren" },
  { key: "d", text: "Ein Buchladen wird zum beliebten Abendtreffpunkt" },
  { key: "e", text: "Weniger Verpackungsmüll beim Wocheneinkauf" },
  { key: "f", text: "Günstige Bahnreisen für Familien im Sommer" },
  { key: "g", text: "Kleine Balkone einfach mit Kräutern bepflanzen" },
  { key: "h", text: "Umzug der Volkshochschule in ein modernes Gebäude" },
  { key: "i", text: "Sportvereine suchen dringend neue Trainer" },
  { key: "j", text: "Gemeinsames Frühstück gegen die Einsamkeit im Viertel" },
];

const t1Set1: LesenT1Block = {
  subtest: "lesen_t1",
  id: "dl-t1-01-block",
  title: "Alltag, Freizeit und Stadtleben",
  instructionsDe:
    "Lesen Sie die fünf Texte und ordnen Sie jedem Text die passende Überschrift (a–j) zu. Jede Überschrift darf nur einmal verwendet werden.",
  headings: t1Set1Headings,
  texts: [
    {
      id: "dl-t1-01-text1",
      label: "Text 1",
      body: "Jeden ersten Samstag im Monat öffnen sich die Türen des alten Gemeindesaals in der Bergstraße für alle, deren Toaster, Fahrrad oder Winterjacke kaputt ist. Rentnerinnen, Elektriker und Hobbynäherinnen helfen dort ohne Bezahlung beim Reparieren. Besucher zahlen höchstens die Kosten für ein neues Ersatzteil und trinken während der Wartezeit eine Tasse Kaffee. Die Organisatoren freuen sich besonders, dass immer mehr junge Leute vorbeikommen, um ihre Geräte zu retten, statt sie wegzuwerfen.",
    },
    {
      id: "dl-t1-01-text2",
      label: "Text 2",
      body: "Wer mittags auf dem Marktplatz einkauft, bemerkt immer häufiger einen neuen Trend: Viele Kundinnen bringen eigene Stoffbeutel, Schraubgläser und Vorratsdosen von zu Hause mit. Drei regionale Supermärkte im Zentrum haben inzwischen spezielle Regale eingerichtet, in denen Reis, Nüsse und Haferflocken lose abgefüllt werden können. Laut einer Umfrage spart ein durchschnittlicher Haushalt dadurch pro Monat bis zu zwei Kilogramm Plastik ein.",
    },
    {
      id: "dl-t1-01-text3",
      label: "Text 3",
      body: "Tagsüber verkauft die kleine Buchhandlung „Seite um Seite“ ganz klassisch Romane, Reiseführer und Kinderbücher. Doch sobald die Sonne untergeht, verwandelt sich der Laden zweimal in der Woche in ein kleines Kulturwohnzimmer. Dann stellen die Inhaber Sessel zusammen, servieren Tee und laden zu Lesungen, Diskussionsrunden oder ruhigen Musikabenden ein. Besonders Menschen, die neu in die Stadt gezogen sind, schätzen die entspannte Atmosphäre.",
    },
    {
      id: "dl-t1-01-text4",
      label: "Text 4",
      body: "Nicht jeder hat einen großen Garten, aber selbst zwei Quadratmeter reichen aus, um frisches Basilikum, Rosmarin oder Minze zu ziehen. Eine Gärtnerin aus Freiburg empfiehlt dafür stabile Blumenkästen mit Wasserablauf und eine nährstoffreiche Bio-Erde. Wichtig sei vor allem, den richtigen Platz für jede Pflanze zu wählen: Während Tomaten viel Sonne brauchen, fühlt sich Petersilie auch im Halbschatten wohl.",
    },
    {
      id: "dl-t1-01-text5",
      label: "Text 5",
      body: "In vielen Großstädten kennen sich Bewohner desselben Hauses oft nur vom kurzen Grüßen im Treppenhaus. Eine Bürgerinitiative in Hannover will das ändern und organisiert jeden Sonntagmorgen ein offenes Nachbarschaftsfrühstück im Stadtteilhaus. Brötchen und Marmelade werden gemeinsam geteilt, und jeder zahlt nur so viel, wie er kann. Vor allem ältere Menschen, die allein leben, berichten, dass sie sich dank der Treffen wieder stärker zugehörig fühlen.",
    },
  ],
  items: [
    {
      id: "dl-t1-01-q01",
      number: 1,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 1?",
      options: t1Set1Headings,
      answer: "a",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["ehrenamt", "nachhaltigkeit"],
      explanationDe:
        "Text 1 beschreibt Freiwillige, die im Gemeindesaal kostenlos kaputte Geräte und Kleidung reparieren.",
      explanationEn:
        "Text 1 describes volunteers repairing broken items for free in a community hall, matching heading (a).",
      evidenceQuote: "helfen dort ohne Bezahlung beim Reparieren.",
      passageId: "dl-t1-01-text1",
    },
    {
      id: "dl-t1-01-q02",
      number: 2,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 2?",
      options: t1Set1Headings,
      answer: "e",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["einkaufen", "umwelt"],
      explanationDe:
        "Text 2 handelt vom Einkaufen mit eigenen Behältern und losen Lebensmitteln, wodurch Plastikmüll reduziert wird.",
      explanationEn:
        "Text 2 is about shopping with reusable containers and bulk goods to save packaging waste, matching (e).",
      evidenceQuote: "spart ein durchschnittlicher Haushalt dadurch pro Monat bis zu zwei Kilogramm Plastik ein.",
      passageId: "dl-t1-01-text2",
    },
    {
      id: "dl-t1-01-q03",
      number: 3,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 3?",
      options: t1Set1Headings,
      answer: "d",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["kultur", "buecher"],
      explanationDe:
        "Im Zentrum von Text 3 steht die Buchhandlung, die abends zu Lesungen und Treffen einlädt.",
      explanationEn:
        "Text 3 focuses on a bookstore turning into a cozy cultural meeting spot in the evenings, matching (d).",
      evidenceQuote: "verwandelt sich der Laden zweimal in der Woche in ein kleines Kulturwohnzimmer.",
      passageId: "dl-t1-01-text3",
    },
    {
      id: "dl-t1-01-q04",
      number: 4,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 4?",
      options: t1Set1Headings,
      answer: "g",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["wohnen", "garten"],
      explanationDe:
        "Text 4 gibt praktische Tipps, wie man auf wenig Platz frische Kräuter wie Basilikum oder Rosmarin anbauen kann.",
      explanationEn:
        "Text 4 offers advice on growing fresh herbs on a small balcony, matching heading (g).",
      evidenceQuote: "selbst zwei Quadratmeter reichen aus, um frisches Basilikum, Rosmarin oder Minze zu ziehen.",
      passageId: "dl-t1-01-text4",
    },
    {
      id: "dl-t1-01-q05",
      number: 5,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 5?",
      options: t1Set1Headings,
      answer: "j",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["nachbarschaft", "gesellschaft"],
      explanationDe:
        "Das offene Sonntagsfrühstück soll Nachbarn zusammenbringen und Einsamkeit verringern.",
      explanationEn:
        "The open Sunday breakfast brings neighbors together and reduces loneliness, matching heading (j).",
      evidenceQuote: "organisiert jeden Sonntagmorgen ein offenes Nachbarschaftsfrühstück im Stadtteilhaus.",
      passageId: "dl-t1-01-text5",
    },
  ],
};

const t1Set2Headings: TextOption[] = [
  { key: "a", text: "Immer mehr Betriebe testen die Vier-Tage-Woche" },
  { key: "b", text: "Digitales Fasten am Abend verbessert den Schlaf" },
  { key: "c", text: "Wie man im Büro schneller Kaffee kocht" },
  { key: "d", text: "Sprachkurse am Arbeitsplatz werden beliebter" },
  { key: "e", text: "Warum zu langes Sitzen der Gesundheit schadet" },
  { key: "f", text: "Neue App erleichtert die Suche nach Parkplätzen" },
  { key: "g", text: "Bewerbungsgespräche finden häufiger per Video statt" },
  { key: "h", text: "Die Geschichte der ersten Schreibmaschinen" },
  { key: "i", text: "Pflanzen im Büro sorgen für bessere Konzentration" },
  { key: "j", text: "Freizeitparks verlängern ihre Sommersaison" },
];

const t1Set2: LesenT1Block = {
  subtest: "lesen_t1",
  id: "dl-t1-02-block",
  title: "Arbeit, Gesundheit und Technik",
  instructionsDe:
    "Lesen Sie die fünf Texte und ordnen Sie jedem Text die passende Überschrift (a–j) zu. Jede Überschrift darf nur einmal verwendet werden.",
  headings: t1Set2Headings,
  texts: [
    {
      id: "dl-t1-02-text1",
      label: "Text 1",
      body: "Ein mittelständisches Unternehmen in Linz hat vor einem Jahr ein spannendes Experiment gestartet: Die Mitarbeitenden arbeiten nur noch von Montag bis Donnerstag, erhalten aber weiterhin das volle Gehalt. Um die gleiche Leistung zu schaffen, wurden unnötige Besprechungen gestrichen und Abläufe vereinfacht. Das Ergebnis überraschte selbst den Chef: Die Kundenzufriedenheit blieb hoch, und die Zahl der Krankentage sank deutlich.",
    },
    {
      id: "dl-t1-02-text2",
      label: "Text 2",
      body: "Wer abends noch bis kurz vor dem Einschlafen auf das Smartphone oder Tablet schaut, wacht morgens oft müde auf. Schlafforscher empfehlen deshalb, alle Bildschirme mindestens eine Stunde vor dem Zubettgehen auszuschalten. Statt durch Nachrichten zu scrollen, sollte man lieber ein Buch lesen, ruhige Musik hören oder einen kurzen Spaziergang machen. Schon nach wenigen Tagen berichten viele Testpersonen, dass sie schneller einschlafen.",
    },
    {
      id: "dl-t1-02-text3",
      label: "Text 3",
      body: "Viele Firmen laden Kandidatinnen und Kandidaten für das erste Kennenlernen nicht mehr sofort ins Büro ein. Stattdessen treffen sich Personalabteilung und Bewerber zunächst in einer Videokonferenz. Das spart vor allem bei weiten Anreisen viel Zeit und Geld. Fachleute raten jedoch, sich auch vor der Kamera genauso sorgfältig vorzubereiten wie für ein persönliches Gespräch – inklusive ordentlicher Kleidung und ruhigem Hintergrund.",
    },
    {
      id: "dl-t1-02-text4",
      label: "Text 4",
      body: "Mehrere Psychologinnen aus Basel haben untersucht, wie sich Arbeitsräume auf die Stimmung auswirken. In Büros mit großen grünen Zimmerpflanzen fühlten sich die Beschäftigten weniger gestresst und konnten komplexe Aufgaben konzentrierter lösen als in kahlen Räumen. Außerdem verbessern bestimmte Pflanzen auf natürliche Weise die Luftfeuchtigkeit. Schon zwei bis drei Töpfe pro Teamraum zeigen nach wenigen Wochen eine spürbare Wirkung.",
    },
    {
      id: "dl-t1-02-text5",
      label: "Text 5",
      body: "Autofahrerinnen und Autofahrer in Stuttgart verlieren bei der Parkplatzsuche im Zentrum oft viel Zeit. Ein junges Start-up hat nun eine Anwendung entwickelt, die freie Plätze in Parkhäusern und an Straßenrändern in Echtzeit anzeigt. Über kleine Sensoren im Boden erkennt das System sofort, wenn ein Wagen wegfährt. Nutzer können den gewünschten Bereich filtern und sich direkt zur nächsten freien Lücke leiten lassen.",
    },
  ],
  items: [
    {
      id: "dl-t1-02-q01",
      number: 1,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 1?",
      options: t1Set2Headings,
      answer: "a",
      grammarTags: ["leseverstehen_global", "wortschatz_beruf"],
      topicTags: ["arbeit", "arbeitszeit"],
      explanationDe:
        "Text 1 berichtet von einer Firma, die erfolgreich eine Vier-Tage-Woche bei vollem Gehalt ausprobiert.",
      explanationEn:
        "Text 1 describes a company testing a four-day work week with full pay, matching (a).",
      evidenceQuote: "Die Mitarbeitenden arbeiten nur noch von Montag bis Donnerstag, erhalten aber weiterhin das volle Gehalt.",
      passageId: "dl-t1-02-text1",
    },
    {
      id: "dl-t1-02-q02",
      number: 2,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 2?",
      options: t1Set2Headings,
      answer: "b",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["gesundheit", "technik"],
      explanationDe:
        "Der Text empfiehlt, vor dem Schlafen auf Bildschirme zu verzichten, um besser zu schlafen.",
      explanationEn:
        "The text recommends turning off screens before bedtime for better sleep, matching (b).",
      evidenceQuote: "alle Bildschirme mindestens eine Stunde vor dem Zubettgehen auszuschalten.",
      passageId: "dl-t1-02-text2",
    },
    {
      id: "dl-t1-02-q03",
      number: 3,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 3?",
      options: t1Set2Headings,
      answer: "g",
      grammarTags: ["leseverstehen_global", "wortschatz_beruf"],
      topicTags: ["bewerbung", "arbeit"],
      explanationDe:
        "Text 3 beschreibt den Trend zu ersten Vorstellungsgesprächen per Videokonferenz.",
      explanationEn:
        "Text 3 discusses companies holding initial job interviews via video call, matching (g).",
      evidenceQuote: "treffen sich Personalabteilung und Bewerber zunächst in einer Videokonferenz.",
      passageId: "dl-t1-02-text3",
    },
    {
      id: "dl-t1-02-q04",
      number: 4,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 4?",
      options: t1Set2Headings,
      answer: "i",
      grammarTags: ["leseverstehen_global", "wortschatz_beruf"],
      topicTags: ["buero", "gesundheit"],
      explanationDe:
        "Laut Studie verbessern Zimmerpflanzen am Arbeitsplatz die Stimmung und die Konzentration.",
      explanationEn:
        "The study finds office plants reduce stress and boost concentration, matching (i).",
      evidenceQuote: "In Büros mit großen grünen Zimmerpflanzen fühlten sich die Beschäftigten weniger gestresst und konnten komplexe Aufgaben konzentrierter lösen",
      passageId: "dl-t1-02-text4",
    },
    {
      id: "dl-t1-02-q05",
      number: 5,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 5?",
      options: t1Set2Headings,
      answer: "f",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["technik", "verkehr"],
      explanationDe:
        "Text 5 stellt eine App vor, die mithilfe von Sensoren freie Parkplätze in Echtzeit anzeigt.",
      explanationEn:
        "Text 5 introduces an app that shows free parking spaces in real time, matching (f).",
      evidenceQuote: "eine Anwendung entwickelt, die freie Plätze in Parkhäusern und an Straßenrändern in Echtzeit anzeigt.",
      passageId: "dl-t1-02-text5",
    },
  ],
};

const t2Set1: LesenT2Block = {
  subtest: "lesen_t2",
  id: "dl-t2-01-block",
  title: "Autofreie Innenstädte: Chancen für Händler und Familien",
  instructionsDe:
    "Lesen Sie den folgenden Artikel und lösen Sie die fünf Aufgaben. Wählen Sie jeweils die richtige Antwort (a, b oder c).",
  article: {
    id: "dl-t2-01-article",
    title: "Weniger Blech, mehr Leben: Wie autofreie Straßen die Städte verändern",
    body: `In vielen europäischen Großstädten wird seit einigen Jahren intensiv darüber diskutiert, wie man den Verkehr in den Zentren beruhigen kann. Früher galten volle Parkhäuser und breite Straßen als Zeichen für wirtschaftlichen Erfolg. Heute sehen Stadtplaner die Situation oft anders: Lärm, Abgase und enge Gehwege machen historische Viertel für Besucherinnen und Besucher weniger attraktiv.

In einem Münchner Stadtteil wagte die Verwaltung vor zwei Jahren einen Versuch. Eine beliebte Einkaufsstraße von rund 800 Metern Länge wurde für private Autos gesperrt. Nur Lieferfahrzeuge zwischen sechs und zehn Uhr morgens, Linienbusse und Rettungsdienste dürfen dort noch einfahren. Auf den früheren Parkplätzen stehen nun Holzbänke, Fahrradständer und große Kübel mit Bäumen.

Anfangs war die Skepsis bei vielen Geschäftsinhabern groß. Zahlreiche Händler fürchteten, dass ihre Stammkunden wegbleiben würden, wenn sie nicht mehr direkt vor dem Laden parken könnten. Einige Bäcker und Boutiquen sammelten sogar Unterschriften gegen das Projekt. Die Stadt reagierte auf diese Sorgen und versprach, nach zwölf Monaten eine ehrliche Bilanz zu ziehen und die Straße notfalls wieder zu öffnen.

Das Ergebnis nach einem Jahr überraschte selbst die Kritiker: Die Zahl der Passanten stieg um fast dreißig Prozent. Weil es ruhiger und sicherer geworden war, blieben Familien mit Kindern und ältere Menschen deutlich länger in der Straße, setzten sich in die Straßencafés und besuchten dabei auch häufiger die kleineren Geschäfte. Besonders der Buchhandel und die Cafés meldeten spürbar höhere Umsätze.

Trotzdem gibt es weiterhin Punkte, die verbessert werden müssen. Einige Bewohner der Seitenstraßen klagen darüber, dass nun mehr Autos durch ihre Wohngebiete fahren, um einen Parkplatz zu suchen. Zudem wünschen sich Menschen mit eingeschränkter Mobilität noch mehr bequeme Sitzgelegenheiten und eine bessere Ausschilderung der nahen Bushaltestellen. Die Stadtverwaltung hat bereits angekündigt, diese Kritikpunkte in den nächsten Planungsphasen aufzugreifen.

Ganz ohne Konflikte verläuft der Wandel also nicht. Dennoch zeigt das Beispiel aus München, dass eine lebenswerte Innenstadt nicht unbedingt von Parkplätzen vor jedem Schaufenster abhängt. Entscheidend ist, dass alle Gruppen – Geschäftsleute, Anwohner, Radfahrende und ältere Gäste – frühzeitig in die Planung einbezogen werden.`,
  },
  items: [
    {
      id: "dl-t2-01-q01",
      number: 1,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Wer darf in der autofreien Straße in München noch fahren?",
      options: [
        { key: "a", text: "Lieferfahrzeuge am Vormittag sowie Busse und Rettungsdienste." },
        { key: "b", text: "Alle Anwohner, wenn sie eine Sondergenehmigung besitzen." },
        { key: "c", text: "Nur Fahrräder und private Elektroautos." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
      topicTags: ["stadt", "verkehr"],
      explanationDe:
        "Im zweiten Absatz steht ausdrücklich, dass nur Lieferfahrzeuge von 6 bis 10 Uhr, Linienbusse und Rettungsdienste einfahren dürfen.",
      explanationEn:
        "Paragraph 2 states that only delivery trucks (6–10 a.m.), buses, and emergency services are allowed in.",
      evidenceQuote: "Nur Lieferfahrzeuge zwischen sechs und zehn Uhr morgens, Linienbusse und Rettungsdienste dürfen dort noch einfahren.",
      passageId: "dl-t2-01-article",
    },
    {
      id: "dl-t2-01-q02",
      number: 2,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Warum waren viele Händler zu Beginn gegen das Projekt?",
      options: [
        { key: "a", text: "Sie mussten die neuen Holzbänke und Bäume selbst bezahlen." },
        { key: "b", text: "Sie hatten Angst, weniger Kundschaft zu bekommen." },
        { key: "c", text: "Sie durften morgens keine Waren mehr anliefern lassen." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail", "nebensaetze"],
      topicTags: ["handel", "stadt"],
      explanationDe:
        "Die Händler fürchteten, dass Stammkunden ohne Parkplatz vor der Tür wegbleiben könnten.",
      explanationEn:
        "Shopkeepers feared regular customers would stay away if they could no longer park directly outside.",
      evidenceQuote: "Zahlreiche Händler fürchteten, dass ihre Stammkunden wegbleiben würden, wenn sie nicht mehr direkt vor dem Laden parken könnten.",
      passageId: "dl-t2-01-article",
    },
    {
      id: "dl-t2-01-q03",
      number: 3,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was zeigte die Auswertung nach einem Jahr?",
      options: [
        { key: "a", text: "Deutlich mehr Menschen hielten sich in der Straße auf." },
        { key: "b", text: "Die Umsätze sanken in fast allen Geschäften deutlich." },
        { key: "c", text: "Die Stadt musste die Straße für Autos wieder öffnen." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["stadt", "wirtschaft"],
      explanationDe:
        "Die Zahl der Passanten stieg um fast dreißig Prozent, und Cafés sowie Buchläden verzeichneten höhere Umsätze.",
      explanationEn:
        "Foot traffic rose by nearly 30 percent, and people stayed longer in the street.",
      evidenceQuote: "Die Zahl der Passanten stieg um fast dreißig Prozent.",
      passageId: "dl-t2-01-article",
    },
    {
      id: "dl-t2-01-q04",
      number: 4,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welches Problem gibt es nach dem Versuch in den Seitenstraßen?",
      options: [
        { key: "a", text: "Es gibt dort zu viele Fahrradständer." },
        { key: "b", text: "Die Linienbusse fahren nachts zu laut." },
        { key: "c", text: "Mehr Autos fahren auf der Suche nach Parkplätzen dort entlang." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["verkehr", "wohnen"],
      explanationDe:
        "Bewohner der Seitenstraßen klagen über zusätzlichen Suchverkehr durch Autos.",
      explanationEn:
        "Residents of nearby side streets report more cars driving through looking for parking.",
      evidenceQuote: "dass nun mehr Autos durch ihre Wohngebiete fahren, um einen Parkplatz zu suchen.",
      passageId: "dl-t2-01-article",
    },
    {
      id: "dl-t2-01-q05",
      number: 5,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was ist laut dem Artikel am Ende am wichtigsten für den Erfolg?",
      options: [
        { key: "a", text: "Dass alle betroffenen Gruppen rechtzeitig mitplanen dürfen." },
        { key: "b", text: "Dass nur noch große Einkaufszentren gefördert werden." },
        { key: "c", text: "Dass sämtliche Buslinien in der Innenstadt eingestellt werden." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail", "leseverstehen_global"],
      topicTags: ["gesellschaft", "planung"],
      explanationDe:
        "Der Schlusssatz betont, dass alle Gruppen frühzeitig in die Planung einbezogen werden müssen.",
      explanationEn:
        "The concluding sentence stresses involving all groups early in the planning process.",
      evidenceQuote: "dass alle Gruppen – Geschäftsleute, Anwohner, Radfahrende und ältere Gäste – frühzeitig in die Planung einbezogen werden.",
      passageId: "dl-t2-01-article",
    },
  ],
};

const t2Set2: LesenT2Block = {
  subtest: "lesen_t2",
  id: "dl-t2-02-block",
  title: "Lernen im Alter: Lebenslanges Studium",
  instructionsDe:
    "Lesen Sie den folgenden Artikel und lösen Sie die fünf Aufgaben. Wählen Sie jeweils die richtige Antwort (a, b oder c).",
  article: {
    id: "dl-t2-02-article",
    title: "Nie zu alt für den Hörsaal: Warum Seniorinnen und Senioren wieder lernen",
    body: `Lange Zeit galt das Bild, dass man in jungen Jahren lernt, dann arbeitet und sich in der Rente vor allem ausruht. Dieses Bild hat sich in den letzten Jahrzehnten grundlegend gewandelt. An deutschen und österreichischen Universitäten sowie Volkshochschulen melden sich immer mehr Menschen über sechzig für Kurse, Workshops und sogenannte Seniorenstudien an.

Die Gründe dafür sind sehr unterschiedlich. Manche möchten endlich Themen vertiefen, für die während des Berufslebens keine Zeit blieb, etwa Kunstgeschichte, Philosophie oder eine neue Fremdsprache. Andere wollen beruflich und technisch nicht den Anschluss verlieren und besuchen Kurse über Smartphones, Datensicherheit oder Online-Banking. Dabei geht es den meisten nicht um Prüfungsnoten oder ein neues Diplom, sondern um Neugier und Freude am Verstehen.

Auch für die Gesundheit spielt das Weiterlernen eine große Rolle. Neurowissenschaftlerinnen betonen, dass geistige Aktivität das Gehirn trainiert und im Alltag beweglicher hält. Mindestens genauso wichtig ist jedoch der soziale Faktor: Nach dem Ende der Berufstätigkeit fallen viele regelmäßige Kontakte plötzlich weg. Im Seminarraum entstehen neue Freundschaften, und beim gemeinsamen Kaffee nach der Vorlesung tauschen sich die Teilnehmenden über aktuelle Fragen aus.

Interessant ist zudem der Austausch zwischen den Generationen. In gemischten Seminaren sitzen oft Zwanzigjährige neben Siebzigjährigen. Während die Jüngeren souverän mit digitalen Präsentationen umgehen, bringen die Älteren wertvolle Lebenserfahrung und historische Kenntnisse in die Diskussion ein. Beide Seiten profitieren spürbar voneinander, und Vorurteile über die jeweils andere Altersgruppe bauen sich schnell ab.

Natürlich stehen nicht alle älteren Lernenden vor leichten Bedingungen. Manchmal sind die Studiengebühren für Menschen mit kleiner Rente zu hoch, oder die Hörsäle sind nur schwer mit öffentlichen Verkehrsmitteln zu erreichen. Einige Bildungseinrichtungen reagieren bereits darauf und bieten ermäßigte Kurse, Aufzüge sowie Lehrmaterialien mit größerer Schrift an. So wird lebenslanges Lernen Schritt für Schritt für alle möglich.`,
  },
  items: [
    {
      id: "dl-t2-02-q01",
      number: 1,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was ist für die meisten älteren Lernenden das Hauptziel?",
      options: [
        { key: "a", text: "Einen neuen akademischen Abschluss für einen zweiten Beruf zu erlangen." },
        { key: "b", text: "Aus Neugier und Freude Neues zu verstehen und im Thema zu bleiben." },
        { key: "c", text: "Bessere Prüfungsnoten als die jüngeren Studierenden zu bekommen." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["bildung", "alter"],
      explanationDe:
        "Im zweiten Absatz heißt es, dass es den meisten nicht um Noten oder ein Diplom geht, sondern um Neugier und Freude.",
      explanationEn:
        "Paragraph 2 explicitly notes most older learners are motivated by curiosity and joy of learning, not grades or diplomas.",
      evidenceQuote: "Dabei geht es den meisten nicht um Prüfungsnoten oder ein neues Diplom, sondern um Neugier und Freude am Verstehen.",
      passageId: "dl-t2-02-article",
    },
    {
      id: "dl-t2-02-q02",
      number: 2,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welche Bedeutung haben die Kurse laut Text für das soziale Leben?",
      options: [
        { key: "a", text: "Sie ersetzen den Kontakt zur eigenen Familie vollständig." },
        { key: "b", text: "Sie finden meistens allein vor dem Computer zu Hause statt." },
        { key: "c", text: "Sie helfen, nach der Berufstätigkeit neue Kontakte zu knüpfen." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["gesellschaft", "freundschaft"],
      explanationDe:
        "Da nach dem Berufsleben viele Kontakte wegfallen, entstehen im Seminarraum neue Freundschaften.",
      explanationEn:
        "After retirement, regular contacts fade away, and seminars help build new friendships.",
      evidenceQuote: "Im Seminarraum entstehen neue Freundschaften, und beim gemeinsamen Kaffee nach der Vorlesung tauschen sich die Teilnehmenden über aktuelle Fragen aus.",
      passageId: "dl-t2-02-article",
    },
    {
      id: "dl-t2-02-q03",
      number: 3,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was bringen ältere Teilnehmende in gemischte Seminare mit ein?",
      options: [
        { key: "a", text: "Besonders schnelle Softwarekenntnisse." },
        { key: "b", text: "Eigene Lebenserfahrung und historisches Wissen." },
        { key: "c", text: "Strenge Disziplin und Anwesenheitslisten." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["bildung", "generationen"],
      explanationDe:
        "Während Jüngere digitale Tools beherrschen, bringen Ältere Lebenserfahrung und historische Kenntnisse ein.",
      explanationEn:
        "Older students contribute life experience and historical knowledge to mixed discussions.",
      evidenceQuote: "bringen die Älteren wertvolle Lebenserfahrung und historische Kenntnisse in die Diskussion ein.",
      passageId: "dl-t2-02-article",
    },
    {
      id: "dl-t2-02-q04",
      number: 4,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welches Hindernis nennt der Artikel für Menschen mit kleiner Rente?",
      options: [
        { key: "a", text: "Die Universitäten erlauben nur noch Kurse am späten Abend." },
        { key: "b", text: "Es gibt überhaupt keine Fremdsprachenkurse mehr." },
        { key: "c", text: "Hohe Kursgebühren oder schlechte Erreichbarkeit der Räume." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["bildung", "finanzen"],
      explanationDe:
        "Im letzten Absatz werden zu hohe Gebühren und schwer erreichbare Hörsäle als Probleme genannt.",
      explanationEn:
        "The final paragraph mentions high fees and hard-to-reach lecture halls as barriers.",
      evidenceQuote: "Manchmal sind die Studiengebühren für Menschen mit kleiner Rente zu hoch, oder die Hörsäle sind nur schwer mit öffentlichen Verkehrsmitteln zu erreichen.",
      passageId: "dl-t2-02-article",
    },
    {
      id: "dl-t2-02-q05",
      number: 5,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Wie reagieren manche Bildungseinrichtungen auf diese Probleme?",
      options: [
        { key: "a", text: "Sie bieten günstigere Preise und besser lesbare Materialien an." },
        { key: "b", text: "Sie schließen die Seniorenstudien in kleineren Städten." },
        { key: "c", text: "Sie verlangen verpflichtende Eingangsprüfungen." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["bildung", "barrierefreiheit"],
      explanationDe:
        "Manche Einrichtungen bieten ermäßigte Kurse, Aufzüge und Materialien in größerer Schrift an.",
      explanationEn:
        "Some institutions offer discounted courses, elevators, and larger-print materials.",
      evidenceQuote: "bieten ermäßigte Kurse, Aufzüge sowie Lehrmaterialien mit größerer Schrift an.",
      passageId: "dl-t2-02-article",
    },
  ],
};

const t3Ads = [
  {
    id: "dl-t3-01-ad-a",
    label: "a",
    title: "Intensivkurs Deutsch am Wochenende",
    body: "Sprachstudio Alpenblick (Salzburg): Deutsch B1/B2 intensiv immer samstags von 9 bis 15 Uhr. Kleine Gruppen (max. 8 Personen), Fokus auf Sprechen und Prüfungstraining. Preis: 190 € pro Monat.",
  },
  {
    id: "dl-t3-01-ad-b",
    label: "b",
    title: "Umzugshilfe & Transport schnell & fair",
    body: "Team Flott: Wir übernehmen kleine und große Umzüge in ganz München und Umgebung. Eigener Transporter, erfahrene Helfer, auch kurzfristig am Wochenende verfügbar. Kostenvoranschlag kostenlos!",
  },
  {
    id: "dl-t3-01-ad-c",
    label: "c",
    title: "Klavierunterricht für erwachsene Anfänger",
    body: "Dipl.-Musikpädagogin bietet individuellen Einzelunterricht am Flügel. Flexible Termine vormittags oder abends, auch ohne Vorkenntnisse. Erste Probestunde gratis!",
  },
  {
    id: "dl-t3-01-ad-d",
    label: "d",
    title: "Reiseziel Bodensee – Ferienwohnung frei",
    body: "Gemütliche 2-Zimmer-Wohnung mit Seeblick in Konstanz. Platz für bis zu 4 Personen, inklusive Fahrradkeller und WLAN. Haustiere sind leider nicht erlaubt. Buchbar ab 3 Nächten.",
  },
  {
    id: "dl-t3-01-ad-e",
    label: "e",
    title: "Fahrradwerkstatt RadFix – mobiler Service",
    body: "Platten oder defekte Bremse? Wir reparieren Ihr Rad direkt bei Ihnen zu Hause oder am Arbeitsplatz. Termine dienstags bis freitags. Auch E-Bike-Checks möglich!",
  },
  {
    id: "dl-t3-01-ad-f",
    label: "f",
    title: "Vegane Kochschule „Grüne Küche“",
    body: "Entdecken Sie kreative pflanzliche Rezepte aus aller Welt! Unsere Abendkurse finden mittwochs von 18:30 bis 21:30 Uhr statt. Alle Bio-Zutaten und ein Rezeptheft sind im Preis enthalten.",
  },
  {
    id: "dl-t3-01-ad-g",
    label: "g",
    title: "Hundebetreuung & Gassiservice",
    body: "Sie arbeiten lang oder fahren in den Urlaub? Zuverlässige Studentin betreut Ihren Hund tagsüber oder über mehrere Tage in familiärer Umgebung mit großem Garten.",
  },
  {
    id: "dl-t3-01-ad-h",
    label: "h",
    title: "Bücher-Flohmarkt im Kulturzentrum",
    body: "Diesen Sonntag von 10 bis 16 Uhr! Tausende gut erhaltene Romane, Kinderbücher und Hörbücher ab 1 Euro. Kaffee- und Kuchenverkauf durch die Jugendgruppe.",
  },
  {
    id: "dl-t3-01-ad-i",
    label: "i",
    title: "Bewerbungstraining individuell (Online)",
    body: "Optimieren Sie Ihren Lebenslauf und üben Sie Vorstellungsgespräche mit einem erfahrenen Personalberater. 90 Minuten Video-Coaching inklusive schriftlichem Feedback. Termine auch abends.",
  },
  {
    id: "dl-t3-01-ad-j",
    label: "j",
    title: "Yoga im Park – für alle Level",
    body: "Ab Mai jeden Dienstag und Donnerstag um 18 Uhr im Stadtpark an der großen Wiese. Bitte eigene Matte mitbringen. Keine Anmeldung nötig – 10 € pro Teilnahme.",
  },
  {
    id: "dl-t3-01-ad-k",
    label: "k",
    title: "Günstige Jugendherberge im Zentrum Wiens",
    body: "Schlafplätze im Mehrbettzimmer ab 24 € inklusive Frühstücksbuffet. Kostenloses WLAN, Gemeinschaftsküche und Schließfächer. Ideal für Schulklassen und Alleinreisende.",
  },
  {
    id: "dl-t3-01-ad-l",
    label: "l",
    title: "Nachhilfe in Mathematik & Physik",
    body: "Abiturientin mit sehr guten Noten gibt zuverlässige Nachhilfe für die Klassen 5 bis 10. Hausbesuche im Stadtgebiet oder online möglich. 18 € pro 60 Minuten.",
  },
];

const t3Options: TextOption[] = [
  ...t3Ads.map((ad) => ({ key: ad.label, text: `Anzeige ${ad.label}: ${ad.title}` })),
  { key: "x", text: "Keine passende Anzeige (x)" },
];

const t3Set1: LesenT3Block = {
  subtest: "lesen_t3",
  id: "dl-t3-01-block",
  title: "Anzeigenmarkt: Kurse, Reisen und Dienstleistungen",
  instructionsDe:
    "Lesen Sie die zehn Situationen und die zwölf Anzeigen (a–l). Welche Anzeige passt zu welcher Situation? Für manche Situationen gibt es keine passende Anzeige – wählen Sie dann „x“.",
  ads: t3Ads,
  items: [
    {
      id: "dl-t3-01-q01",
      number: 1,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ihr Fahrrad hat eine kaputte Bremse und Sie haben keine Zeit, es in eine Werkstatt zu bringen.",
      options: t3Options,
      answer: "e",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
      topicTags: ["service", "fahrrad"],
      explanationDe:
        "Anzeige (e) bietet mobilen Reparaturservice direkt zu Hause oder am Arbeitsplatz an.",
      explanationEn:
        "Ad (e) offers mobile bicycle repair right at your home or workplace.",
      evidenceQuote: "Wir reparieren Ihr Rad direkt bei Ihnen zu Hause oder am Arbeitsplatz.",
      passageId: "dl-t3-01-ad-e",
    },
    {
      id: "dl-t3-01-q02",
      number: 2,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie haben unter der Woche keine Zeit für einen Deutschkurs und suchen einen Intensivkurs am Samstag.",
      options: t3Options,
      answer: "a",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
      topicTags: ["sprache", "kurs"],
      explanationDe:
        "Anzeige (a) beschreibt genau einen Deutsch-Intensivkurs samstags von 9 bis 15 Uhr.",
      explanationEn:
        "Ad (a) offers an intensive German course on Saturdays from 9 a.m. to 3 p.m.",
      evidenceQuote: "Deutsch B1/B2 intensiv immer samstags von 9 bis 15 Uhr.",
      passageId: "dl-t3-01-ad-a",
    },
    {
      id: "dl-t3-01-q03",
      number: 3,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie ziehen am Wochenende in eine neue Wohnung und brauchen Helfer mit einem großen Auto.",
      options: t3Options,
      answer: "b",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["umzug", "service"],
      explanationDe:
        "Anzeige (b) bietet Umzugshilfe mit eigenem Transporter und Helfern auch am Wochenende an.",
      explanationEn:
        "Ad (b) provides moving help with a van and helpers even on weekends.",
      evidenceQuote: "Eigener Transporter, erfahrene Helfer, auch kurzfristig am Wochenende verfügbar.",
      passageId: "dl-t3-01-ad-b",
    },
    {
      id: "dl-t3-01-q04",
      number: 4,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie möchten mit Ihrem kleinen Hund vier Tage Urlaub am Bodensee machen und suchen eine passende Ferienwohnung.",
      options: t3Options,
      answer: "x",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["reisen", "haustiere"],
      explanationDe:
        "In Anzeige (d) gibt es zwar eine Ferienwohnung am Bodensee, aber Haustiere sind ausdrücklich verboten. Deshalb passt keine Anzeige (x).",
      explanationEn:
        "Although ad (d) offers a holiday apartment at Lake Constance, pets are not allowed, so no ad matches (x).",
      evidenceQuote: "mit Ihrem kleinen Hund vier Tage Urlaub am Bodensee machen",
    },
    {
      id: "dl-t3-01-q05",
      number: 5,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie möchten lernen, wie man leckere Gerichte ohne Fleisch und Milchprodukte kocht.",
      options: t3Options,
      answer: "f",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["kochen", "ernaehrung"],
      explanationDe:
        "Die vegane Kochschule in Anzeige (f) vermittelt pflanzliche Rezepte in Abendkursen.",
      explanationEn:
        "The vegan cooking school in ad (f) teaches plant-based recipes without meat or dairy.",
      evidenceQuote: "Entdecken Sie kreative pflanzliche Rezepte aus aller Welt!",
      passageId: "dl-t3-01-ad-f",
    },
    {
      id: "dl-t3-01-q06",
      number: 6,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ihr Sohn geht in die 8. Klasse und braucht Unterstützung in Mathematik.",
      options: t3Options,
      answer: "l",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["schule", "nachhilfe"],
      explanationDe:
        "Anzeige (l) bietet Nachhilfe in Mathematik und Physik für die Klassen 5 bis 10 an.",
      explanationEn:
        "Ad (l) offers tutoring in math and physics for grades 5 through 10.",
      evidenceQuote: "gibt zuverlässige Nachhilfe für die Klassen 5 bis 10.",
      passageId: "dl-t3-01-ad-l",
    },
    {
      id: "dl-t3-01-q07",
      number: 7,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie suchen eine sehr günstige Übernachtungsmöglichkeit im Zentrum von Wien mit Frühstück.",
      options: t3Options,
      answer: "k",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["reisen", "unterkunft"],
      explanationDe:
        "Anzeige (k) ist eine zentrale Jugendherberge in Wien ab 24 € inklusive Frühstücksbuffet.",
      explanationEn:
        "Ad (k) advertises a central Vienna youth hostel starting at €24 including breakfast.",
      evidenceQuote: "Schlafplätze im Mehrbettzimmer ab 24 € inklusive Frühstücksbuffet.",
      passageId: "dl-t3-01-ad-k",
    },
    {
      id: "dl-t3-01-q08",
      number: 8,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie haben eine Bewerbung geschrieben und möchten vor dem Gespräch mit einem Experten online üben.",
      options: t3Options,
      answer: "i",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_beruf"],
      topicTags: ["arbeit", "bewerbung"],
      explanationDe:
        "Anzeige (i) bietet individuelles Online-Bewerbungstraining per Video-Coaching mit Lebenslauf-Optimierung.",
      explanationEn:
        "Ad (i) offers online interview coaching and CV review with an HR consultant.",
      evidenceQuote: "Optimieren Sie Ihren Lebenslauf und üben Sie Vorstellungsgespräche mit einem erfahrenen Personalberater.",
      passageId: "dl-t3-01-ad-i",
    },
    {
      id: "dl-t3-01-q09",
      number: 9,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie möchten nach der Arbeit im Freien Sport treiben, ohne sich vorher fest anmelden zu müssen.",
      options: t3Options,
      answer: "j",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["sport", "freizeit"],
      explanationDe:
        "In Anzeige (j) findet abends Yoga im Stadtpark ohne Anmeldung statt.",
      explanationEn:
        "Ad (j) offers outdoor yoga in the park after work with no prior registration needed.",
      evidenceQuote: "Keine Anmeldung nötig – 10 € pro Teilnahme.",
      passageId: "dl-t3-01-ad-j",
    },
    {
      id: "dl-t3-01-q10",
      number: 10,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie suchen einen gebrauchten Kinderwagen, den Sie schon heute Abend abholen können.",
      options: t3Options,
      answer: "x",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["einkaufen", "familie"],
      explanationDe:
        "Keine der zwölf Anzeigen verkauft einen gebrauchten Kinderwagen. Daher ist (x) richtig.",
      explanationEn:
        "None of the twelve classified ads sell a used stroller, so (x) is the correct choice.",
      evidenceQuote: "einen gebrauchten Kinderwagen, den Sie schon heute Abend abholen können.",
    },
  ],
};

export const lesenDrills: DrillSet[] = [
  {
    id: "dl-t1-01",
    title: "Alltag, Freizeit und Stadtleben (Lesen T1)",
    subtest: "lesen_t1",
    realmId: 1,
    block: t1Set1,
  },
  {
    id: "dl-t1-02",
    title: "Arbeit, Gesundheit und Technik (Lesen T1)",
    subtest: "lesen_t1",
    realmId: 1,
    block: t1Set2,
  },
  {
    id: "dl-t2-01",
    title: "Autofreie Innenstädte (Lesen T2)",
    subtest: "lesen_t2",
    realmId: 4,
    block: t2Set1,
  },
  {
    id: "dl-t2-02",
    title: "Lernen im Alter (Lesen T2)",
    subtest: "lesen_t2",
    realmId: 4,
    block: t2Set2,
  },
  {
    id: "dl-t3-01",
    title: "Anzeigenmarkt: Kurse & Service (Lesen T3)",
    subtest: "lesen_t3",
    realmId: 2,
    block: t3Set1,
  },
];
