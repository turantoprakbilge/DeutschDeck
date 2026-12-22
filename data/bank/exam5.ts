import type { MockExam, TextOption } from "../../shared/types.ts";

const e5LesenT1Headings: TextOption[] = [
  { key: "a", text: "Neue Pflichtkurse für den Umgang mit E-Mail-Programmen im Büro" },
  { key: "b", text: "Intelligente Thermostate helfen beim Strom- und Heizkostensparen" },
  { key: "c", text: "Stadt schließt alle kleinen Zweigstellen der Bibliothek im Sommer" },
  { key: "d", text: "Behördengänge bequem von zu Hause online erledigen" },
  { key: "e", text: "Kostenlose Fahrräder für Touristinnen und Touristen am Hauptbahnhof" },
  { key: "f", text: "Öffentliche Werkzeuge für schnelle Pannen-Hilfe unterwegs" },
  { key: "g", text: "Reparaturcafé für alte Fernseher und Waschmaschinen eröffnet" },
  { key: "h", text: "Kleine Bücherschränke laden zum kostenlosen Tauschen ein" },
  { key: "i", text: "Seniorinnen und Senioren gründen eigene Band im Stadtteilzentrum" },
  { key: "j", text: "Junge Freiwillige erklären Älteren den Umgang mit dem Handy" },
];

const e5LesenT3Options: TextOption[] = [
  { key: "a", text: "Anzeige a" },
  { key: "b", text: "Anzeige b" },
  { key: "c", text: "Anzeige c" },
  { key: "d", text: "Anzeige d" },
  { key: "e", text: "Anzeige e" },
  { key: "f", text: "Anzeige f" },
  { key: "g", text: "Anzeige g" },
  { key: "h", text: "Anzeige h" },
  { key: "i", text: "Anzeige i" },
  { key: "j", text: "Anzeige j" },
  { key: "k", text: "Anzeige k" },
  { key: "l", text: "Anzeige l" },
  { key: "x", text: "Keine Anzeige passt." },
];

const e5SbT2WordBank: TextOption[] = [
  { key: "a", text: "Abschluss" },
  { key: "b", text: "Anlagen" },
  { key: "c", text: "bewerbe" },
  { key: "d", text: "Einsatz" },
  { key: "e", text: "Erfahrungen" },
  { key: "f", text: "freuen" },
  { key: "g", text: "Gelegenheit" },
  { key: "h", text: "Kenntnisse" },
  { key: "i", text: "Kündigung" },
  { key: "j", text: "möglich" },
  { key: "k", text: "Praktikumsplatz" },
  { key: "l", text: "Rückmeldung" },
  { key: "m", text: "verbinden" },
  { key: "n", text: "Vorstellungsgespräch" },
  { key: "o", text: "Zeitraum" },
];

const rfOptions: TextOption[] = [
  { key: "richtig", text: "richtig" },
  { key: "falsch", text: "falsch" },
];

export const exam5: MockExam = {
  id: "exam-5",
  order: 5,
  titleDe: "Modelltest 5: Die Tore von Bruchtal",
  realmName: "Bruchtal",
  subtitleEn: "Complete 300-point telc B1 mock exam — Digital Life, Transit & Wellness",

  lesenT1: {
    subtest: "lesen_t1",
    id: "e5-lt1",
    title: "Leseverstehen, Teil 1",
    instructionsDe:
      "Lesen Sie die fünf Texte und entscheiden Sie, welche Überschrift (a–j) am besten zu jedem Text passt. Sie können jede Überschrift nur einmal verwenden.",
    headings: e5LesenT1Headings,
    texts: [
      {
        id: "e5-lt1-t1",
        body: "Einen Reisepass verlängern, den Wohnsitz anmelden oder einen Anwohnerparkausweis beantragen – dafür mussten Bürgerinnen und Bürger früher oft früh aufstehen und lange im Wartezimmer sitzen. Inzwischen bieten viele Städte und Gemeinden einen Großteil dieser Leistungen über ein zentrales Bürgerportal im Internet an. Mit der Online-Ausweisfunktion können Formulare sicher ausgefüllt, Nachweise hochgeladen und Gebühren direkt überwiesen werden. Nur für die Abholung neuer Ausweise ist häufig noch ein kurzer Termin vor Ort nötig. Das spart nicht nur Zeit, sondern entlastet auch die Mitarbeitenden in den Ämtern spürbar.",
      },
      {
        id: "e5-lt1-t2",
        body: "An vielen Straßenecken, vor Bäckereien oder auf kleinen Quartiersplätzen stehen heute umgebaute Telefonzellen oder wetterfeste Holzregale voller Romane, Kinderbücher und Kochbücher. Das Prinzip ist denkbar einfach: Wer ein Buch entdeckt, das ihm gefällt, darf es einfach mitnehmen, ohne einen Ausweis zu zeigen oder etwas zu bezahlen. Gleichzeitig kann man eigene Bücher, die man bereits gelesen hat, ins Regal stellen, damit andere Freude daran haben. Nachbarschaftsvereine schauen regelmäßig vorbei und halten Ordnung. So entsteht mitten im Viertel ein offener Treffpunkt für alle, die gerne lesen.",
      },
      {
        id: "e5-lt1-t3",
        body: "Wer morgens aus dem Haus geht und abends zurückkommt, heizt oft den ganzen Tag leere Räume. Moderne, vernetzte Heizkörperthermostate können genau hier ansetzen: Über eine einfache App lassen sich feste Tagespläne einstellen, sodass die Temperatur während der Arbeitszeit automatisch sinkt und rechtzeitig vor dem Heimkommen wieder steigt. Einige Geräte erkennen sogar geöffnete Fenster und drosseln die Heizung für einige Minuten von selbst. Auch intelligente Steckdosen schalten Fernseher oder Ladegeräte nachts komplett ab. Laut Verbraucherzentralen lässt sich so der Energieverbrauch im Haushalt ohne großen Komfortverlust merklich senken.",
      },
      {
        id: "e5-lt1-t4",
        body: "Ein platter Reifen auf dem Weg ins Büro oder eine lockere Schraube am Sattel kommt meistens im ungünstigsten Moment. Deshalb installieren immer mehr Kommunen entlang beliebter Radwege sogenannte Reparaturstationen. Diese robusten Stahlsäulen sind rund um die Uhr frei zugänglich und verfügen über eine stabile Halterung, eine kräftige Luftpumpe sowie die wichtigsten Schraubenschlüssel an festen Stahlseilen. Für die Nutzung fällt keine Gebühr an. So können Radfahrende kleinere Schäden selbst beheben und ihre Fahrt rasch fortsetzen, statt auf eine Werkstatt oder den Bus warten zu müssen.",
      },
      {
        id: "e5-lt1-t5",
        body: "Ob Fahrplan-App, Online-Überweisung oder Familienfotos verschicken – für ältere Menschen wirkt die Bedienung moderner Smartphones oft verwirrend und unübersichtlich. In zahlreichen Gemeindezentren laden deshalb einmal pro Woche Schülerinnen, Schüler und Studierende zu einem gemütlichen Technik-Café ein. Bei Kaffee und Kuchen nehmen sie sich Zeit für individuelle Fragen, erklären Begriffe in verständlicher Alltagssprache und üben gemeinsam wichtige Einstellungen. Viele Gäste berichten, dass sie nach wenigen Besuchen deutlich sicherer mit ihrem Gerät umgehen. Gleichzeitig profitieren auch die Jüngeren vom persönlichen Austausch zwischen den Generationen.",
      },
    ],
    items: [
      {
        id: "e5-q1",
        number: 1,
        subtest: "lesen_t1",
        examId: "exam-5",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 1?",
        options: e5LesenT1Headings,
        answer: "d",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["digitalisierung", "behörden", "alltag"],
        explanationDe:
          "Text 1 beschreibt, wie Bürgerinnen und Bürger Anträge und Formalitäten über ein Online-Bürgerportal erledigen können, statt lange im Amt zu warten. Das passt zu Überschrift d.",
        explanationEn:
          "Text 1 describes handling municipal errands online via a citizen portal instead of waiting in person, matching heading d.",
        evidenceQuote:
          "Inzwischen bieten viele Städte und Gemeinden einen Großteil dieser Leistungen über ein zentrales Bürgerportal im Internet an.",
        passageId: "e5-lt1-t1",
      },
      {
        id: "e5-q2",
        number: 2,
        subtest: "lesen_t1",
        examId: "exam-5",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 2?",
        options: e5LesenT1Headings,
        answer: "h",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["bücher", "nachbarschaft", "teilen"],
        explanationDe:
          "Text 2 erklärt öffentliche Bücherschränke, in denen man kostenlos Bücher mitnehmen und eigene hineinstellen kann → Überschrift h.",
        explanationEn:
          "Text 2 explains public neighborhood bookcases where people swap books for free, matching heading h.",
        evidenceQuote:
          "Wer ein Buch entdeckt, das ihm gefällt, darf es einfach mitnehmen, ohne einen Ausweis zu zeigen oder etwas zu bezahlen.",
        passageId: "e5-lt1-t2",
      },
      {
        id: "e5-q3",
        number: 3,
        subtest: "lesen_t1",
        examId: "exam-5",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 3?",
        options: e5LesenT1Headings,
        answer: "b",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["smart-home", "energie", "wohnen"],
        explanationDe:
          "Text 3 handelt von smarten Heizkörperthermostaten und intelligenten Steckdosen, die den Energieverbrauch senken → Überschrift b.",
        explanationEn:
          "Text 3 focuses on smart radiator thermostats and smart plugs that cut energy use, matching heading b.",
        evidenceQuote:
          "Moderne, vernetzte Heizkörperthermostate können genau hier ansetzen: Über eine einfache App lassen sich feste Tagespläne einstellen",
        passageId: "e5-lt1-t3",
      },
      {
        id: "e5-q4",
        number: 4,
        subtest: "lesen_t1",
        examId: "exam-5",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 4?",
        options: e5LesenT1Headings,
        answer: "f",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["fahrrad", "mobilität", "werkzeug"],
        explanationDe:
          "Text 4 stellt frei zugängliche Fahrrad-Reparaturstationen mit Luftpumpe und Werkzeug entlang von Radwegen vor → Überschrift f.",
        explanationEn:
          "Text 4 presents public bike repair stations equipped with pumps and tools along cycling paths, matching heading f.",
        evidenceQuote:
          "Diese robusten Stahlsäulen sind rund um die Uhr frei zugänglich und verfügen über eine stabile Halterung, eine kräftige Luftpumpe sowie die wichtigsten Schraubenschlüssel an festen Stahlseilen.",
        passageId: "e5-lt1-t4",
      },
      {
        id: "e5-q5",
        number: 5,
        subtest: "lesen_t1",
        examId: "exam-5",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 5?",
        options: e5LesenT1Headings,
        answer: "j",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["senioren", "smartphone", "ehrenamt"],
        explanationDe:
          "Text 5 berichtet von jungen Freiwilligen, die älteren Menschen im Technik-Café die Bedienung von Smartphones erklären → Überschrift j.",
        explanationEn:
          "Text 5 describes young volunteers helping seniors learn how to use smartphones at a tech café, matching heading j.",
        evidenceQuote:
          "In zahlreichen Gemeindezentren laden deshalb einmal pro Woche Schülerinnen, Schüler und Studierende zu einem gemütlichen Technik-Café ein.",
        passageId: "e5-lt1-t5",
      },
    ],
  },

  lesenT2: {
    subtest: "lesen_t2",
    id: "e5-lt2",
    title: "Leseverstehen, Teil 2",
    instructionsDe:
      "Lesen Sie den Text und die Aufgaben 6 bis 10. Kreuzen Sie bei jeder Aufgabe die richtige Lösung (a, b oder c) an.",
    article: {
      id: "e5-lt2-article",
      title: "Unterwegs mit einem Ticket: Wie das Deutschlandticket den Pendelalltag verändert",
      body: "Seit der Einführung des Deutschlandtickets im Mai 2023 hat sich das Reisen im Nahverkehr spürbar vereinfacht. Mit einem einzigen digitalen Monatsabonnement können Fahrgäste in ganz Deutschland alle Busse, Straßenbahnen, U-Bahnen, S-Bahnen sowie Regionalzüge nutzen – unabhängig vom jeweiligen Bundesland oder Verkehrsverbund. Zuvor mussten Pendlerinnen und Pendler oft unübersichtliche Tarifzonen studieren oder mehrere Fahrkarten kaufen, sobald sie eine Stadtgrenze überquerten. Heute genügt ein kurzer Blick auf das Smartphone, um spontan eine andere Strecke auszuprobieren.\n\nBesonders Menschen, die täglich längere Wege zwischen Wohnort und Arbeitsplatz zurücklegen, profitieren finanziell von dem Angebot. Während frühere Monatskarten für regionale Strecken schnell über hundert Euro kosteten, liegt der Preis des Abos deutlich darunter, auch wenn er Anfang 2025 leicht angehoben wurde. Zudem übernehmen viele Unternehmen inzwischen einen Teil der Kosten als freiwillige Leistung, um neue Fachkräfte zu gewinnen und umweltfreundliche Mobilität zu fördern. Im Fernverkehr, also in ICE- oder IC-Zügen, gilt das Ticket allerdings weiterhin nicht.\n\nVerkehrsforscher beobachten jedoch ein gemischtes Bild. In Großstädten und rund um wirtschaftsstarke Regionen nutzen tatsächlich Millionen Menschen das Abo regelmäßig. Auf dem Land fällt die Bilanz hingegen deutlich schwächer aus. Wo Busse nur dreimal am Tag fahren oder am Wochenende gar keine Verbindung besteht, bleibt das eigene Auto für viele Haushalte unverzichtbar. Ein günstiger Fahrpreis allein reicht nach Ansicht von Fachleuten nicht aus, wenn das Angebot an zuverlässigen Verbindungen fehlt.\n\nGleichzeitig klagen viele Reisende über volle Züge an Freitagnachmittagen und Feiertagen sowie über häufige Verspätungen und Baustellen im Schienennetz. Jahrelang wurde zu wenig in Gleise, Brücken und moderne Stellwerke investiert, weshalb Reparaturen jetzt oft gleichzeitig stattfinden müssen. Zwar begrüßen die meisten Kundinnen und Kunden die einfache Handhabung des Tickets, doch wünschen sie sich verlässlichere Fahrzeiten und eine bessere Information bei kurzfristigen Zugausfällen. Gerade Berufstätige mit festen Terminen oder Familien mit Kindern geraten durch ungeplante Umstiege immer wieder unter Stress.\n\nTrotz aller offenen Fragen gilt das Deutschlandticket vielen Beobachtern als wichtiger Schritt für die Verkehrswende. Politikerinnen und Politiker von Bund und Ländern diskutieren nun darüber, wie die Finanzierung dauerhaft gesichert werden kann, damit das Abo planbar bleibt. Auch ein vergünstigtes Ticket für Studierende, Auszubildende und Menschen mit geringem Einkommen spielt in dieser Debatte eine zentrale Rolle. Sicher scheint schon heute: Kaum jemand möchte zurück zu den komplizierten Tarifen der Vergangenheit.",
    },
    items: [
      {
        id: "e5-q6",
        number: 6,
        subtest: "lesen_t2",
        examId: "exam-5",
        realmId: 4,
        prompt: "Was hat sich durch das Deutschlandticket vor allem verbessert?",
        options: [
          { key: "a", text: "Fahrgäste können jetzt ohne Aufpreis auch im ICE durch ganz Deutschland reisen." },
          { key: "b", text: "Man braucht für den gesamten Nahverkehr in Deutschland nur noch ein einziges Abo." },
          { key: "c", text: "Alle Verkehrsverbünde wurden abgeschafft und durch eine neue Airline ersetzt." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
        topicTags: ["nahverkehr", "deutschlandticket", "mobilität"],
        explanationDe:
          "Laut Absatz 1 gilt ein einziges Monatsabo für den gesamten Nahverkehr in ganz Deutschland, unabhängig von Bundesland oder Verkehrsverbund. ICE-Züge sind laut Absatz 2 ausgeschlossen.",
        explanationEn:
          "Paragraph 1 explains that a single monthly subscription covers all regional and local public transport nationwide; paragraph 2 states ICE/IC trains are excluded.",
        evidenceQuote:
          "Mit einem einzigen digitalen Monatsabonnement können Fahrgäste in ganz Deutschland alle Busse, Straßenbahnen, U-Bahnen, S-Bahnen sowie Regionalzüge nutzen",
        passageId: "e5-lt2-article",
      },
      {
        id: "e5-q7",
        number: 7,
        subtest: "lesen_t2",
        examId: "exam-5",
        realmId: 4,
        prompt: "Warum beteiligen sich manche Firmen an den Kosten für das Ticket?",
        options: [
          { key: "a", text: "Weil sie gesetzlich dazu verpflichtet sind, für jeden Mitarbeitenden ein Abo zu kaufen." },
          { key: "b", text: "Um für Bewerbende attraktiver zu sein und klimafreundliches Pendeln zu unterstützen." },
          { key: "c", text: "Weil das Ticket sonst auf Geschäftsreisen im Ausland nicht funktioniert." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
        topicTags: ["arbeitswelt", "pendeln", "umwelt"],
        explanationDe:
          "Im zweiten Absatz steht, dass Unternehmen freiwillig einen Teil der Kosten übernehmen, um neue Fachkräfte zu gewinnen und umweltfreundliche Mobilität zu fördern.",
        explanationEn:
          "Paragraph 2 says many companies voluntarily subsidize the ticket to attract skilled workers and promote eco-friendly commuting.",
        evidenceQuote:
          "Zudem übernehmen viele Unternehmen inzwischen einen Teil der Kosten als freiwillige Leistung, um neue Fachkräfte zu gewinnen und umweltfreundliche Mobilität zu fördern.",
        passageId: "e5-lt2-article",
      },
      {
        id: "e5-q8",
        number: 8,
        subtest: "lesen_t2",
        examId: "exam-5",
        realmId: 4,
        prompt: "Warum nutzen auf dem Land weniger Menschen das Deutschlandticket?",
        options: [
          { key: "a", text: "Weil das Ticket in ländlichen Gemeinden doppelt so teuer ist." },
          { key: "b", text: "Weil dort häufig zuverlässige Bus- und Bahnverbindungen fehlen." },
          { key: "c", text: "Weil das Smartphone-Netz dort nur am Wochenende eingeschaltet ist." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "konnektoren"],
        topicTags: ["landleben", "mobilität", "verkehr"],
        explanationDe:
          "Im dritten Absatz wird erklärt, dass Busse auf dem Land oft nur selten oder am Wochenende gar nicht fahren, sodass das eigene Auto unverzichtbar bleibt.",
        explanationEn:
          "Paragraph 3 notes that rural buses run rarely or not at all on weekends, leaving many households dependent on a car.",
        evidenceQuote:
          "Wo Busse nur dreimal am Tag fahren oder am Wochenende gar keine Verbindung besteht, bleibt das eigene Auto für viele Haushalte unverzichtbar.",
        passageId: "e5-lt2-article",
      },
      {
        id: "e5-q9",
        number: 9,
        subtest: "lesen_t2",
        examId: "exam-5",
        realmId: 4,
        prompt: "Worüber sind viele Fahrgäste laut Text unzufrieden?",
        options: [
          { key: "a", text: "Über überfüllte Züge, Verspätungen und viele Baustellen im Netz." },
          { key: "b", text: "Über die Pflicht, das Ticket jeden Tag im Reisebüro neu auszudrucken." },
          { key: "c", text: "Über fehlende Parkplätze direkt an den ICE-Bahnsteigen." },
        ],
        answer: "a",
        grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
        topicTags: ["bahn", "verspätung", "infrastruktur"],
        explanationDe:
          "Absatz 4 nennt volle Züge an Freitagnachmittagen und Feiertagen sowie häufige Verspätungen und Baustellen als zentrale Kritikpunkte.",
        explanationEn:
          "Paragraph 4 reports complaints about crowded trains, frequent delays, and widespread rail construction.",
        evidenceQuote:
          "Gleichzeitig klagen viele Reisende über volle Züge an Freitagnachmittagen und Feiertagen sowie über häufige Verspätungen und Baustellen im Schienennetz.",
        passageId: "e5-lt2-article",
      },
      {
        id: "e5-q10",
        number: 10,
        subtest: "lesen_t2",
        examId: "exam-5",
        realmId: 4,
        prompt: "Wie schätzt der Text die Zukunft des Deutschlandtickets ein?",
        options: [
          { key: "a", text: "Es wird im nächsten Monat wieder komplett abgeschafft." },
          { key: "b", text: "Die Politik berät über die langfristige Finanzierung, doch kaum jemand will zu den alten Tarifen zurück." },
          { key: "c", text: "Bald sollen alle Busse und Züge in ganz Europa kostenlos werden." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["politik", "verkehrswende", "zukunft"],
        explanationDe:
          "Im Schlussabsatz heißt es, dass Bund und Länder über die dauerhafte Finanzierung sprechen und kaum jemand zu den komplizierten früheren Tarifen zurückmöchte.",
        explanationEn:
          "The final paragraph states politicians are debating long-term funding and almost nobody wants to return to the old complex fare zones.",
        evidenceQuote:
          "Politikerinnen und Politiker von Bund und Ländern diskutieren nun darüber, wie die Finanzierung dauerhaft gesichert werden kann, damit das Abo planbar bleibt.",
        passageId: "e5-lt2-article",
      },
    ],
  },

  lesenT3: {
    subtest: "lesen_t3",
    id: "e5-lt3",
    title: "Leseverstehen, Teil 3",
    instructionsDe:
      "Lesen Sie die Situationen (11–20) und die Anzeigen (a–l). Finden Sie für jede Situation die passende Anzeige. Wenn keine Anzeige passt, wählen Sie x. Jede Anzeige darf nur einmal verwendet werden.",
    ads: [
      {
        id: "e5-lt3-a",
        label: "a",
        title: "Rückenfit nach Feierabend – zertifizierter Gesundheitskurs",
        body: "Langes Sitzen am Schreibtisch sorgt für Verspannungen? Unser zehnwöchiger Kurs „Rückenfit“ stärkt gezielt Ihre Muskulatur und verbessert Ihre Haltung mit einfachen Übungen für den Alltag. Termine: immer dienstags und donnerstags von 18:30 bis 19:30 Uhr in unserem Studio im Stadtzentrum. Kleine Gruppen mit maximal 12 Teilnehmenden. Da der Kurs zertifiziert ist, erstatten die meisten gesetzlichen Krankenkassen bis zu 80 Prozent der Kursgebühr. Anmeldung unter info@rueckenzentrum-nord.de.",
      },
      {
        id: "e5-lt3-b",
        label: "b",
        title: "Naturheilpraxis Lindner – Akupunktur & Beratung",
        body: "Ganzheitliche Unterstützung bei Migräne, Allergien und anhaltender Erschöpfung. Wir nehmen uns in ruhiger Atmosphäre mindestens 60 Minuten Zeit für das Erstgespräch und entwickeln einen persönlichen Behandlungsplan mit Akupunktur und Kräuterkunde. Sprechzeiten: Montag bis Freitag nach Vereinbarung. Bitte beachten Sie: Die Leistungen richten sich an Selbstzahlende und private Krankenversicherungen, eine Abrechnung über die gesetzliche Krankenkasse ist leider nicht möglich. Tel.: 040 / 8819 220.",
      },
      {
        id: "e5-lt3-c",
        label: "c",
        title: "Sicher schwimmen lernen – Anfängerkurs für Erwachsene",
        body: "Es ist nie zu spät! In diesem Kurs lernen Erwachsene ohne Vorkenntnisse in einer kleinen, geschützten Gruppe Schritt für Schritt das Brustschwimmen. Unsere ausgebildeten Schwimmlehrkräfte arbeiten geduldig und ohne Zeitdruck im flachen Nichtschwimmerbecken. Der Kurs läuft acht Wochen lang immer mittwochs von 19:15 bis 20:15 Uhr im Hallenbad Ost. Kosten: 145 € inkl. Badeintritt. Mitzubringen sind nur Badekleidung, Handtuch und Badeschlappen. Informationen an der Hallenbadkasse.",
      },
      {
        id: "e5-lt3-d",
        label: "d",
        title: "Outdoor-Fitness im Stadtpark – gemeinsam an der frischen Luft",
        body: "Keine Lust auf Stickigkeit im Fitnessstudio? Unser abwechslungsreiches Ganzkörpertraining findet dreimal pro Woche draußen auf der großen Parkwiese statt – auch bei leichtem Regen! Egal ob Einsteiger oder Fortgeschrittene: Jede Übung wird an das eigene Tempo angepasst. Treffpunkt: Eingang Süd, montags, mittwochs und freitags um 18:00 Uhr. Die erste Probestunde ist völlig kostenlos und unverbindlich. Danach flexible Monatskarte ohne lange Vertragsbindung. Kontakt: www.parkfit-training.de.",
      },
      {
        id: "e5-lt3-e",
        label: "e",
        title: "Ernährungsberatung bei Unverträglichkeiten – auch per Video",
        body: "Beschwerden nach dem Essen wegen Laktose, Fruktose oder Gluten? Unsere diplomierte Ökotrophologin berät Sie fundiert und alltagsnah, damit Sie wieder entspannt genießen können. Gemeinsam prüfen wir Ihren Speiseplan und erarbeiten unkomplizierte Alternativen für Beruf und Familie. Termine sind sowohl in unserer Praxis als auch bequem online per Videoanruf möglich – auch am frühen Abend bis 20:00 Uhr. Erstgespräch (45 Minuten): 65 €. Buchung über www.essbalance-beratung.de.",
      },
      {
        id: "e5-lt3-f",
        label: "f",
        title: "Yoga-Auszeit im Allgäu – Kraft tanken am Wochenende",
        body: "Gönnen Sie sich drei Tage Ruhe fernab vom Großstadttrubel! Von Freitag bis Sonntag verbinden wir sanfte Yoga-Übungen am Morgen mit geführten Wanderungen durch die Alpenlandschaft. Unser familiäres Seminarhaus bietet helle Einzel- und Doppelzimmer, eine kleine Gartensauna und regionale, rein vegetarische Vollpension. Für Anfängerinnen, Anfänger und Geübte gleichermaßen geeignet. Komplettpreis ab 340 € pro Person (eigene Anreise). Nächste Termine im Juni und Juli. Infos: www.bergruhe-yoga.de.",
      },
      {
        id: "e5-lt3-g",
        label: "g",
        title: "Aroma- & Wellnessmassagen zum Abschalten",
        body: "Nach einer anstrengenden Arbeitswoche einfach die Schultern lockerlassen: In unserem Studio erwarten Sie klassische Rücken- und Nackenmassagen, Hot-Stone-Anwendungen und wohltuende Fußmassagen mit natürlichen Ölen. Öffnungszeiten: Dienstag bis Freitag von 12:00 bis 20:00 Uhr sowie samstags von 10:00 bis 16:00 Uhr. Sonn- und feiertags geschlossen. Wichtiger Hinweis: Wir bieten ausschließlich Wellnessmassagen für Selbstzahler an – Behandlungen auf ärztliches Rezept sind bei uns nicht möglich.",
      },
      {
        id: "e5-lt3-h",
        label: "h",
        title: "Besser schlafen, weniger Stress – Online-Abendkurs",
        body: "Sie liegen abends lange wach, weil die Gedanken nicht zur Ruhe kommen? In unserem praxisnahen Online-Seminar lernen Sie an vier Dienstagabenden (jeweils 19:30–21:00 Uhr), wie Sie abends gezielt abschalten, Ihren Schlafrhythmus stabilisieren und Stress im Alltag abbauen. Sie nehmen bequem von zu Hause aus teil und erhalten alle Übungen zusätzlich als Audiodatei und Arbeitsheft per E-Mail. Teilnahmegebühr: 89 € für alle vier Abende. Anmeldung: kurs@ruhezeit-online.de.",
      },
      {
        id: "e5-lt3-i",
        label: "i",
        title: "Nordic Walking für Seniorinnen und Senioren",
        body: "Bewegung in netter Gesellschaft tut Körper und Stimmung gut! Unsere offene Laufgruppe trifft sich ganzjährig jeden Dienstagvormittag von 09:30 bis 11:00 Uhr am Eingang des Bürgerparks. Wir gehen in gemächlichem Tempo etwa fünf Kilometer durch den Park und machen zwischendurch lockere Dehnübungen. Leihstöcke stehen für die ersten Termine kostenlos bereit. Das Angebot des Nachbarschaftsvereins ist komplett kostenfrei – am Wochenende findet kein Training statt. Einfach vorbeikommen!",
      },
      {
        id: "e5-lt3-j",
        label: "j",
        title: "Fitnessstudio Aktiv24 – Training zu jeder Tageszeit",
        body: "Ob früh vor der Schicht oder spät in der Nacht: Unser modernes Studio am Bahnhof ist an 365 Tagen im Jahr rund um die Uhr geöffnet. Sie trainieren an neuen Kraft- und Ausdauergeräten und können im Anschluss unsere großzügige Saunalandschaft mit Ruhebereich nutzen (Sauna täglich bis 23:30 Uhr geöffnet). Persönliche Trainingsplan-Erstellung inklusive. Monatsbeitrag ab 34,90 € bei 12 Monaten Laufzeit. Kostenloses Probetraining telefonisch unter 0221 / 9104 553 vereinbaren.",
      },
      {
        id: "e5-lt3-k",
        label: "k",
        title: "Spielerisches Kinderturnen für 6- bis 12-Jährige",
        body: "Klettern, balancieren, springen und Teamspiele: In der Sporthalle der Pestalozzischule entdecken Kinder mit viel Freude ihre Beweglichkeit. Unsere Übungsleiterinnen achten auf Sicherheit und fördern spielerisch Ausdauer und Koordination. Trainingszeit: immer mittwochs von 16:00 bis 17:30 Uhr (außer in den Schulferien). Mitgliedsbeitrag: 12 € pro Monat, Geschwisterkinder zahlen die Hälfte. Schnuppern ohne Voranmeldung jederzeit möglich. Fragen beantwortet gern Herr Braun unter 0511 / 4428 112.",
      },
      {
        id: "e5-lt3-l",
        label: "l",
        title: "Physiotherapie & Krankengymnastik – auch als Hausbesuch",
        body: "Nach einer Operation, Verletzung oder bei chronischen Gelenkbeschwerden unterstützen wir Sie mit individueller Krankengymnastik, Lymphdrainage und manueller Therapie. Unser erfahrenes Team behandelt Patientinnen und Patienten aller gesetzlichen und privaten Krankenkassen mit ärztlicher Verordnung. Für Menschen, die vorübergehend nicht mobil sind, bieten wir zuverlässige Hausbesuche im gesamten Stadtgebiet an. Termine von Montag bis Freitag zwischen 08:00 und 18:00 Uhr. Praxis Am Markt 4, Tel.: 0711 / 3389 740.",
      },
    ],
    items: [
      {
        id: "e5-q11",
        number: 11,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Eine Büroangestellte hat oft Verspannungen und sucht nach Feierabend einen Rückenkurs, den ihre gesetzliche Krankenkasse bezuschusst.",
        options: e5LesenT3Options,
        answer: "a",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["gesundheit", "kurs", "krankenkasse"],
        explanationDe:
          "Anzeige a bietet einen zertifizierten Kurs „Rückenfit“ um 18:30 Uhr an, bei dem gesetzliche Krankenkassen bis zu 80 Prozent der Gebühr erstatten.",
        explanationEn:
          "Ad a offers a certified evening back-fitness course with up to 80% reimbursement from public health insurers.",
        evidenceQuote:
          "Da der Kurs zertifiziert ist, erstatten die meisten gesetzlichen Krankenkassen bis zu 80 Prozent der Kursgebühr.",
        passageId: "e5-lt3-a",
      },
      {
        id: "e5-q12",
        number: 12,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Nach einer Knieoperation kann Ihr Vater die Wohnung kaum verlassen und braucht Krankengymnastik auf Rezept bei sich zu Hause.",
        options: e5LesenT3Options,
        answer: "l",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["physiotherapie", "gesundheit", "rezept"],
        explanationDe:
          "Anzeige l behandelt Patientinnen und Patienten aller Kassen mit ärztlicher Verordnung und bietet ausdrücklich Hausbesuche an.",
        explanationEn:
          "Ad l accepts medical prescriptions from all insurers and offers home visits for patients who are temporarily unable to travel.",
        evidenceQuote:
          "Für Menschen, die vorübergehend nicht mobil sind, bieten wir zuverlässige Hausbesuche im gesamten Stadtgebiet an.",
        passageId: "e5-lt3-l",
      },
      {
        id: "e5-q13",
        number: 13,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Eine junge Frau verträgt keinen Milchzucker und möchte abends bequem per Videoanruf mit einer Fachfrau über ihre Ernährung sprechen.",
        options: e5LesenT3Options,
        answer: "e",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["ernährung", "online", "gesundheit"],
        explanationDe:
          "Anzeige e bietet Ernährungsberatung bei Laktoseunverträglichkeit ausdrücklich auch online per Video und bis 20:00 Uhr an.",
        explanationEn:
          "Ad e offers nutrition counseling for lactose intolerance via evening video calls up to 8:00 PM.",
        evidenceQuote:
          "Termine sind sowohl in unserer Praxis als auch bequem online per Videoanruf möglich – auch am frühen Abend bis 20:00 Uhr.",
        passageId: "e5-lt3-e",
      },
      {
        id: "e5-q14",
        number: 14,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Herr Kaya hat ein ärztliches Rezept für eine Massage und möchte seinen Termin am Sonntagabend wahrnehmen.",
        options: e5LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["massage", "rezept", "öffnungszeiten"],
        explanationDe:
          "Keine Anzeige passt! Anzeige g bietet sonntags geschlossen und keine Rezepte an; Anzeige l behandelt nur Montag bis Freitag bis 18:00 Uhr.",
        explanationEn:
          "No ad matches: ad g is closed Sundays and does not accept prescriptions, while ad l only runs Monday to Friday until 6:00 PM.",
        evidenceQuote:
          "hat ein ärztliches Rezept für eine Massage und möchte seinen Termin am Sonntagabend wahrnehmen.",
      },
      {
        id: "e5-q15",
        number: 15,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Ein 29-jähriger Student kann noch nicht schwimmen und sucht einen Anfängerkurs für Erwachsene an einem Abend unter der Woche.",
        options: e5LesenT3Options,
        answer: "c",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["schwimmen", "kurs", "sport"],
        explanationDe:
          "Anzeige c richtet sich an erwachsene Anfänger ohne Vorkenntnisse und findet immer mittwochs von 19:15 bis 20:15 Uhr statt.",
        explanationEn:
          "Ad c is a beginner swimming course for adults held on Wednesday evenings from 7:15 to 8:15 PM.",
        evidenceQuote:
          "In diesem Kurs lernen Erwachsene ohne Vorkenntnisse in einer kleinen, geschützten Gruppe Schritt für Schritt das Brustschwimmen.",
        passageId: "e5-lt3-c",
      },
      {
        id: "e5-q16",
        number: 16,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Eine Krankenpflegerin arbeitet in wechselnden Schichten, möchte manchmal spät abends trainieren und anschließend in die Sauna gehen.",
        options: e5LesenT3Options,
        answer: "j",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["fitnessstudio", "sauna", "schichtarbeit"],
        explanationDe:
          "Anzeige j ist rund um die Uhr geöffnet und bietet eine Saunalandschaft täglich bis 23:30 Uhr an.",
        explanationEn:
          "Ad j is open 24/7 with a sauna area open daily until 11:30 PM, ideal for shift workers.",
        evidenceQuote:
          "Unser modernes Studio am Bahnhof ist an 365 Tagen im Jahr rund um die Uhr geöffnet.",
        passageId: "e5-lt3-j",
      },
      {
        id: "e5-q17",
        number: 17,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Zwei Freundinnen möchten über das Wochenende aus der Stadt rausfahren, Yoga üben und dabei vegetarisch verpflegt werden.",
        options: e5LesenT3Options,
        answer: "f",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["yoga", "wochenende", "ernährung"],
        explanationDe:
          "Anzeige f bietet ein Yoga-Wochenende von Freitag bis Sonntag im Allgäu mit rein vegetarischer Vollpension an.",
        explanationEn:
          "Ad f offers a Friday-to-Sunday yoga retreat in the Allgäu mountains with vegetarian full board.",
        evidenceQuote:
          "Von Freitag bis Sonntag verbinden wir sanfte Yoga-Übungen am Morgen mit geführten Wanderungen durch die Alpenlandschaft.",
        passageId: "e5-lt3-f",
      },
      {
        id: "e5-q18",
        number: 18,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Ein 68-Jähriger sucht eine kostenlose Nordic-Walking-Gruppe am Samstagvormittag, um fit zu bleiben.",
        options: e5LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["senioren", "sport", "wochenende"],
        explanationDe:
          "Keine Anzeige passt! Anzeige i bietet zwar kostenloses Nordic Walking für Senioren an, aber nur dienstags vormittags – am Wochenende findet ausdrücklich kein Training statt.",
        explanationEn:
          "No ad matches: ad i offers free Nordic walking for seniors on Tuesday mornings only, explicitly stating there is no weekend training.",
        evidenceQuote:
          "sucht eine kostenlose Nordic-Walking-Gruppe am Samstagvormittag, um fit zu bleiben.",
      },
      {
        id: "e5-q19",
        number: 19,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Ein Paar möchte lieber draußen als im Studio trainieren und zuerst eine Stunde kostenlos ausprobieren.",
        options: e5LesenT3Options,
        answer: "d",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["outdoor", "sport", "probestunde"],
        explanationDe:
          "Anzeige d bietet Outdoor-Fitness im Stadtpark an und wirbt mit einer völlig kostenlosen und unverbindlichen Probestunde.",
        explanationEn:
          "Ad d offers outdoor group fitness in the city park with a completely free, non-binding trial session.",
        evidenceQuote:
          "Die erste Probestunde ist völlig kostenlos und unverbindlich.",
        passageId: "e5-lt3-d",
      },
      {
        id: "e5-q20",
        number: 20,
        subtest: "lesen_t3",
        examId: "exam-5",
        realmId: 2,
        prompt: "Ein Angestellter schläft wegen Stress schlecht und möchte abends bequem von zu Hause aus an einem Kurs teilnehmen.",
        options: e5LesenT3Options,
        answer: "h",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["schlaf", "stress", "onlinekurs"],
        explanationDe:
          "Anzeige h bietet genau ein Online-Abendseminar zum Thema besser schlafen und Stressabbau an, an dem man bequem von zu Hause teilnimmt.",
        explanationEn:
          "Ad h is an online evening seminar on better sleep and stress reduction attended from home.",
        evidenceQuote:
          "Sie nehmen bequem von zu Hause aus teil und erhalten alle Übungen zusätzlich als Audiodatei und Arbeitsheft per E-Mail.",
        passageId: "e5-lt3-h",
      },
    ],
  },

  sprachbausteineT1: {
    subtest: "sprachbausteine_t1",
    id: "e5-sb1",
    title: "Sprachbausteine, Teil 1",
    instructionsDe:
      "Lesen Sie den Text und schließen Sie die Lücken 21 bis 30. Welche Lösung (a, b oder c) passt am besten?",
    letter: {
      id: "e5-sb1-letter",
      title: "Erste Wochen in Bremen",
      body: "Liebe Elena,\n\nvielen Dank für deine Karte zur neuen Wohnung! Endlich komme ich dazu, dir ausführlich zu schreiben, ___21___ ich in den letzten Tagen fast nur mit Auspacken und Behördengängen beschäftigt war.\n\nAm Montag hatte ich endlich meinen Termin beim Bürgeramt, ___22___ ich schon vor drei Wochen online gebucht hatte. Zum Glück hatte ich meinen Mietvertrag und die Wohnungsgeberbestätigung dabei, ___23___ wurde die Anmeldung innerhalb von zehn Minuten erledigt. Danach habe ich den Schlüssel für den Keller bekommen und zwei alte Lampen ___24___ den Flur gehängt.\n\nMeine neue Gegend gefällt mir richtig gut. Direkt um die Ecke gibt es einen kleinen Wochenmarkt, auf ___25___ man samstags frisches Gemüse und leckeres Brot kaufen kann. Außerdem brauche ich mit dem Rad nur zwölf Minuten ___26___ Bahnhof, was für die Arbeit super praktisch ist.\n\nWenn du nächsten Monat Zeit hast, ___27___ ich dich sehr gern für ein Wochenende nach Bremen einladen! Wir könnten an der Weser spazieren gehen und abends in einem Restaurant essen, ___28___ mir meine neuen Kollegen empfohlen haben. Sag mir einfach Bescheid, ___29___ du lieber am 12. oder am 19. Juni kommen möchtest.\n\nIch freue mich schon sehr auf ___30___ Besuch und darauf, dir alles persönlich zu zeigen!\n\nLiebe Grüße\nJonas",
    },
    items: [
      {
        id: "e5-q21",
        number: 21,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 21",
        options: [
          { key: "a", text: "obwohl" },
          { key: "b", text: "weil" },
          { key: "c", text: "damit" },
        ],
        answer: "b",
        grammarTags: ["nebensaetze", "konnektoren"],
        topicTags: ["umzug", "brief", "grund"],
        explanationDe:
          "Der Nebensatz gibt den Grund an, warum Jonas erst jetzt schreibt (Verb am Ende: „war“) → „weil“.",
        explanationEn:
          "The subordinate clause gives the reason why Jonas is only writing now, requiring 'weil'.",
        evidenceQuote: "ausführlich zu schreiben, ___21___ ich in den letzten Tagen fast nur",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q22",
        number: 22,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 22",
        options: [
          { key: "a", text: "der" },
          { key: "b", text: "den" },
          { key: "c", text: "dem" },
        ],
        answer: "b",
        grammarTags: ["relativsaetze"],
        topicTags: ["behörden", "termin"],
        explanationDe:
          "„der Termin“ ist maskulin, und im Relativsatz ist es das Akkusativobjekt zu „buchen“ → „den“.",
        explanationEn:
          "'der Termin' is masculine and serves as the accusative object of 'buchen', so the relative pronoun is 'den'.",
        evidenceQuote: "Termin beim Bürgeramt, ___22___ ich schon vor drei Wochen online gebucht hatte.",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q23",
        number: 23,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 23",
        options: [
          { key: "a", text: "deshalb" },
          { key: "b", text: "trotzdem" },
          { key: "c", text: "sonst" },
        ],
        answer: "a",
        grammarTags: ["konnektoren"],
        topicTags: ["anmeldung", "folge"],
        explanationDe:
          "„deshalb“ drückt die logische Folge aus: Weil alle Dokumente dabei waren, wurde die Anmeldung sofort erledigt.",
        explanationEn:
          "'deshalb' (therefore) expresses the consequence of having all required documents ready.",
        evidenceQuote: "Wohnungsgeberbestätigung dabei, ___23___ wurde die Anmeldung innerhalb von zehn Minuten erledigt.",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q24",
        number: 24,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 24",
        options: [
          { key: "a", text: "im" },
          { key: "b", text: "in" },
          { key: "c", text: "auf" },
        ],
        answer: "b",
        grammarTags: ["wechselpraepositionen"],
        topicTags: ["wohnung", "richtung"],
        explanationDe:
          "Bei „etwas (irgendwohin) hängen“ handelt es sich um eine Bewegung/Richtung → Wechselpräposition + Akkusativ: „in den Flur“.",
        explanationEn:
          "'hängen' (to hang something somewhere) expresses movement/direction, taking accusative: 'in den Flur'.",
        evidenceQuote: "zwei alte Lampen ___24___ den Flur gehängt.",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q25",
        number: 25,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 25",
        options: [
          { key: "a", text: "dem" },
          { key: "b", text: "den" },
          { key: "c", text: "dessen" },
        ],
        answer: "a",
        grammarTags: ["relativsaetze", "wechselpraepositionen"],
        topicTags: ["wochenmarkt", "stadtteil"],
        explanationDe:
          "Ortsangabe „auf dem Markt“ (Dativ, maskulin) → Relativpronomen „auf dem“.",
        explanationEn:
          "Location on a market uses 'auf + dative' for masculine 'Markt', giving 'auf dem'.",
        evidenceQuote: "kleinen Wochenmarkt, auf ___25___ man samstags frisches Gemüse",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q26",
        number: 26,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 26",
        options: [
          { key: "a", text: "zu" },
          { key: "b", text: "zum" },
          { key: "c", text: "nach" },
        ],
        answer: "b",
        grammarTags: ["wechselpraepositionen", "wortschatz_alltag"],
        topicTags: ["verkehr", "fahrrad"],
        explanationDe:
          "„der Bahnhof“ ist maskulin; „zu + dem“ verschmilzt zu „zum Bahnhof“.",
        explanationEn:
          "Going to the train station takes 'zu + dative' ('zu dem' → 'zum Bahnhof').",
        evidenceQuote: "mit dem Rad nur zwölf Minuten ___26___ Bahnhof",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q27",
        number: 27,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 27",
        options: [
          { key: "a", text: "würde" },
          { key: "b", text: "werde" },
          { key: "c", text: "hätte" },
        ],
        answer: "a",
        grammarTags: ["konjunktiv_ii"],
        topicTags: ["einladung", "höflichkeit"],
        explanationDe:
          "„würde … einladen“ ist der höfliche Konjunktiv II für einen Wunsch oder Vorschlag.",
        explanationEn:
          "Konjunktiv II 'würde … einladen' politely expresses an invitation/wish.",
        evidenceQuote: "Zeit hast, ___27___ ich dich sehr gern für ein Wochenende nach Bremen einladen!",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q28",
        number: 28,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 28",
        options: [
          { key: "a", text: "die" },
          { key: "b", text: "das" },
          { key: "c", text: "den" },
        ],
        answer: "b",
        grammarTags: ["relativsaetze"],
        topicTags: ["restaurant", "empfehlung"],
        explanationDe:
          "„das Restaurant“ ist neutral und hier Akkusativobjekt im Relativsatz → „das“.",
        explanationEn:
          "'das Restaurant' is neuter and serves as the accusative object of 'empfohlen', so the relative pronoun is 'das'.",
        evidenceQuote: "einem Restaurant essen, ___28___ mir meine neuen Kollegen empfohlen haben.",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q29",
        number: 29,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 29",
        options: [
          { key: "a", text: "dass" },
          { key: "b", text: "ob" },
          { key: "c", text: "wenn" },
        ],
        answer: "b",
        grammarTags: ["indirekte_fragen", "nebensaetze"],
        topicTags: ["termin", "planung"],
        explanationDe:
          "Hier steht eine indirekte Entscheidungsfrage mit Alternative („oder“) → „ob“.",
        explanationEn:
          "An indirect yes/no or choice question with 'oder' requires 'ob' (whether).",
        evidenceQuote: "Sag mir einfach Bescheid, ___29___ du lieber am 12. oder am 19. Juni kommen möchtest.",
        passageId: "e5-sb1-letter",
      },
      {
        id: "e5-q30",
        number: 30,
        subtest: "sprachbausteine_t1",
        examId: "exam-5",
        realmId: 3,
        prompt: "Lücke 30",
        options: [
          { key: "a", text: "deinem" },
          { key: "b", text: "deinen" },
          { key: "c", text: "deiner" },
        ],
        answer: "b",
        grammarTags: ["verben_mit_praepositionen", "adjektivdeklination"],
        topicTags: ["besuch", "brief"],
        explanationDe:
          "„sich freuen auf + Akkusativ“ und „der Besuch“ (maskulin) → „auf deinen Besuch“.",
        explanationEn:
          "'sich freuen auf' takes accusative, and 'Besuch' is masculine, requiring 'deinen'.",
        evidenceQuote: "Ich freue mich schon sehr auf ___30___ Besuch",
        passageId: "e5-sb1-letter",
      },
    ],
  },

  sprachbausteineT2: {
    subtest: "sprachbausteine_t2",
    id: "e5-sb2",
    title: "Sprachbausteine, Teil 2",
    instructionsDe:
      "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a–o) in jede Lücke (31–40) passt. Sie können jedes Wort nur einmal verwenden. Nicht alle Wörter passen in den Text.",
    letter: {
      id: "e5-sb2-letter",
      title: "Bewerbung um ein Praktikum im Projektmanagement",
      body: "Sehr geehrte Frau Weber,\n\nmit großem Interesse habe ich Ihre Stellenanzeige gelesen und ___31___ mich hiermit um einen ___32___ in Ihrer Abteilung für Projektmanagement.\n\nZurzeit studiere ich im vierten Semester Betriebswirtschaftslehre und möchte mein theoretisches Wissen nun in der Praxis anwenden. Im Rahmen meines Studiums konnte ich bereits erste ___33___ in der Organisation von Veranstaltungen und in der Teamarbeit sammeln. Außerdem verfüge ich über sehr gute ___34___ in den gängigen Office-Programmen sowie über flüssiges Englisch.\n\nBesonders reizt mich die ___35___, an internationalen Kundenprojekten mitzuwirken. Ein dreimonatiges Pflichtpraktikum ist für mich im ___36___ von September bis November ___37___.\n\nMein Lebenslauf sowie aktuelle Zeugnisse befinden sich in den ___38___. Über eine Einladung zu einem persönlichen ___39___ würde ich mich sehr ___40___.\n\nMit freundlichen Grüßen\nNadia Hoffmann",
    },
    wordBank: e5SbT2WordBank,
    items: [
      {
        id: "e5-q31",
        number: 31,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 31",
        options: e5SbT2WordBank,
        answer: "c",
        grammarTags: ["verben_mit_praepositionen", "wortschatz_beruf"],
        topicTags: ["bewerbung", "formell"],
        explanationDe:
          "Die feste Wendung in Bewerbungsschreiben lautet „sich um etwas bewerben“ → „bewerbe mich“.",
        explanationEn:
          "The standard application phrase is 'sich bewerben um' → 'bewerbe'.",
        evidenceQuote: "habe ich Ihre Stellenanzeige gelesen und ___31___ mich hiermit um",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q32",
        number: 32,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 32",
        options: e5SbT2WordBank,
        answer: "k",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["praktikum", "bewerbung"],
        explanationDe:
          "Nach „um einen“ folgt ein maskulines Nomen im Akkusativ → „Praktikumsplatz“.",
        explanationEn:
          "After 'um einen', a masculine singular noun is needed: 'Praktikumsplatz' (internship position).",
        evidenceQuote: "mich hiermit um einen ___32___ in Ihrer Abteilung für Projektmanagement.",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q33",
        number: 33,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 33",
        options: e5SbT2WordBank,
        answer: "e",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["erfahrung", "bewerbung"],
        explanationDe:
          "Die feste Verbindung lautet „Erfahrungen sammeln“ → „erste Erfahrungen“.",
        explanationEn:
          "The collocation is 'Erfahrungen sammeln' (to gain experience).",
        evidenceQuote: "konnte ich bereits erste ___33___ in der Organisation von Veranstaltungen",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q34",
        number: 34,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 34",
        options: e5SbT2WordBank,
        answer: "h",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["kompetenzen", "bewerbung"],
        explanationDe:
          "Mit „über gute … verfügen“ beschreibt man Fähigkeiten in Programmen oder Sprachen → „Kenntnisse“.",
        explanationEn:
          "With 'verfügen über gute …', 'Kenntnisse' (skills/knowledge) fits Office software.",
        evidenceQuote: "verfüge ich über sehr gute ___34___ in den gängigen Office-Programmen",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q35",
        number: 35,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 35",
        options: e5SbT2WordBank,
        answer: "g",
        grammarTags: ["wortschatz_beruf", "infinitiv_mit_zu"],
        topicTags: ["motivation", "bewerbung"],
        explanationDe:
          "„die Gelegenheit, etwas zu tun“ bedeutet die Möglichkeit → „Gelegenheit“.",
        explanationEn:
          "'die Gelegenheit, ... mitzuwirken' means the opportunity to participate.",
        evidenceQuote: "Besonders reizt mich die ___35___, an internationalen Kundenprojekten mitzuwirken.",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q36",
        number: 36,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 36",
        options: e5SbT2WordBank,
        answer: "o",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["zeitraum", "praktikum"],
        explanationDe:
          "Vor „von September bis November“ steht das passende Wort für eine Zeitspanne: „im Zeitraum“.",
        explanationEn:
          "'im Zeitraum von ... bis ...' specifies the period from September to November.",
        evidenceQuote: "ist für mich im ___36___ von September bis November",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q37",
        number: 37,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 37",
        options: e5SbT2WordBank,
        answer: "j",
        grammarTags: ["wortschatz_alltag", "wortschatz_beruf"],
        topicTags: ["verfügbarkeit", "bewerbung"],
        explanationDe:
          "Am Satzende wird ein Adjektiv benötigt, das ausdrückt, dass der Termin machbar ist → „möglich“.",
        explanationEn:
          "The sentence ends with the predicative adjective 'möglich' (possible).",
        evidenceQuote: "von September bis November ___37___.",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q38",
        number: 38,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 38",
        options: e5SbT2WordBank,
        answer: "b",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["unterlagen", "bewerbung"],
        explanationDe:
          "Beigefügte Dokumente in einer Bewerbungs-E-Mail nennt man „Anlagen“.",
        explanationEn:
          "Attached documents in a formal application are called 'Anlagen'.",
        evidenceQuote: "Zeugnisse befinden sich in den ___38___.",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q39",
        number: 39,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 39",
        options: e5SbT2WordBank,
        answer: "n",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["vorstellungsgespräch", "bewerbung"],
        explanationDe:
          "Die Standardformel lautet „Einladung zu einem persönlichen Vorstellungsgespräch“.",
        explanationEn:
          "The standard closing phrase asks for an invitation to a job interview: 'Vorstellungsgespräch'.",
        evidenceQuote: "Einladung zu einem persönlichen ___39___ würde ich mich sehr",
        passageId: "e5-sb2-letter",
      },
      {
        id: "e5-q40",
        number: 40,
        subtest: "sprachbausteine_t2",
        examId: "exam-5",
        realmId: 6,
        prompt: "Lücke 40",
        options: e5SbT2WordBank,
        answer: "f",
        grammarTags: ["konjunktiv_ii", "wortschatz_beruf"],
        topicTags: ["schlussformel", "bewerbung"],
        explanationDe:
          "Nach „würde ich mich sehr …“ folgt der Infinitiv → „freuen“.",
        explanationEn:
          "After 'würde ich mich sehr', the infinitive 'freuen' completes the polite closing.",
        evidenceQuote: "würde ich mich sehr ___40___.",
        passageId: "e5-sb2-letter",
      },
    ],
  },

  hoerenT1: {
    subtest: "hoeren_t1",
    id: "e5-ht1",
    title: "Hörverstehen, Teil 1",
    instructionsDe:
      "Sie hören gleich fünf Meinungen zum Thema „E-Bikes im Alltag“. Sie hören jeden Text nur einmal. Entscheiden Sie, ob die Aussagen 41 bis 45 richtig oder falsch sind.",
    playLimitExam: 1,
    clips: [
      {
        id: "e5-ht1-c1",
        title: "Stimme 1",
        contextLabel: "Straßenumfrage – E-Bikes im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecherin 1",
            voice: "de-DE-KatjaNeural",
            text: "Ich pendle jeden Morgen zwölf Kilometer durch eine ziemlich hügelige Gegend zur Arbeit. Früher musste ich im Büro immer erst duschen und mich umziehen, weil ich völlig verschwitzt angekommen bin. Seit ich mir im Frühjahr ein E-Bike geleast habe, macht mir der Arbeitsweg richtig Spaß. Ich komme entspannt an und habe sogar mein Auto verkauft, weil ich es kaum noch gebraucht habe.",
          },
        ],
      },
      {
        id: "e5-ht1-c2",
        title: "Stimme 2",
        contextLabel: "Straßenumfrage – E-Bikes im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Sprecher 2",
            voice: "de-AT-JonasNeural",
            text: "Grundsätzlich finde ich E-Bikes super, vor allem für ältere Menschen oder längere Strecken. Was mich aber wirklich stört, ist das Tempo auf engen Radwegen. Manche fahren mit 25 Kilometern pro Stunde sehr dicht an anderen vorbei, ohne kurz zu klingeln. Da sollte es mehr Rücksichtnahme geben und vielleicht auch klarere Regeln, wer wie schnell fahren darf.",
          },
        ],
      },
      {
        id: "e5-ht1-c3",
        title: "Stimme 3",
        contextLabel: "Straßenumfrage – E-Bikes im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "CH",
        segments: [
          {
            speaker: "Sprecherin 3",
            voice: "de-CH-LeniNeural",
            text: "Mein Mann und ich haben lange überlegt, ob wir uns zwei Elektrovelos kaufen sollen. Die Preise sind ja wirklich nicht niedrig, unter zweitausend Franken bekommt man kaum ein solides Modell. Außerdem haben wir in unserem Mehrfamilienhaus keinen ebenerdigen Keller. So schwere Räder jeden Tag über eine schmale Treppe zu tragen, war uns am Ende einfach zu umständlich.",
          },
        ],
      },
      {
        id: "e5-ht1-c4",
        title: "Stimme 4",
        contextLabel: "Straßenumfrage – E-Bikes im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecher 4",
            voice: "de-DE-KillianNeural",
            text: "Manche Leute sagen, E-Bike-Fahren sei kein richtiger Sport, aber das stimmt so nicht. Man tritt ja trotzdem die ganze Zeit selbst in die Pedale, nur der Motor hilft bei starkem Gegenwind oder bergauf. Seit ich ein E-Bike habe, fahre ich doppelt so oft los wie früher mit meinem normalen Rad – einfach weil mich schlechtes Wetter oder lange Strecken nicht mehr abschrecken.",
          },
        ],
      },
      {
        id: "e5-ht1-c5",
        title: "Stimme 5",
        contextLabel: "Straßenumfrage – E-Bikes im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecherin 5",
            voice: "de-DE-AmalaNeural",
            text: "Ich nutze ein elektrisches Lastenrad für fast alle Einkäufe und bringe damit morgens auch meine beiden Kinder in den Kindergarten. Klar, in der Stadt braucht man beim Abstellen ein wirklich gutes Schloss, denn die Dinger werden leider häufig gestohlen. Trotzdem möchte ich es nicht mehr missen: Ich finde überall sofort einen Platz und spare viel Geld für Parkgebühren und Benzin.",
          },
        ],
      },
    ],
    items: [
      {
        id: "e5-q41",
        number: 41,
        subtest: "hoeren_t1",
        examId: "exam-5",
        realmId: 2,
        prompt: "Die Sprecherin fährt mit ihrem E-Bike zur Arbeit und besitzt jetzt kein Auto mehr.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_global", "hoerverstehen_detail"],
        topicTags: ["ebike", "pendeln", "mobilität"],
        explanationDe:
          "Die Sprecherin sagt ausdrücklich, dass sie ein E-Bike geleast und ihr Auto inzwischen verkauft hat.",
        explanationEn:
          "The speaker states she leased an e-bike and sold her car because she barely needed it anymore.",
        evidenceQuote: "habe sogar mein Auto verkauft, weil ich es kaum noch gebraucht habe.",
        audioClipId: "e5-ht1-c1",
      },
      {
        id: "e5-q42",
        number: 42,
        subtest: "hoeren_t1",
        examId: "exam-5",
        realmId: 2,
        prompt: "Der Sprecher lehnt E-Bikes komplett ab, weil er sie für gefährlich hält.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_global", "hoerverstehen_detail"],
        topicTags: ["ebike", "verkehr", "meinung"],
        explanationDe:
          "Er findet E-Bikes grundsätzlich super, kritisiert aber fehlende Rücksichtnahme und zu hohes Tempo mancher Fahrer auf engen Radwegen.",
        explanationEn:
          "He generally likes e-bikes and only criticizes high speeds and lack of consideration on narrow bike paths.",
        evidenceQuote: "Grundsätzlich finde ich E-Bikes super, vor allem für ältere Menschen oder längere Strecken.",
        audioClipId: "e5-ht1-c2",
      },
      {
        id: "e5-q43",
        number: 43,
        subtest: "hoeren_t1",
        examId: "exam-5",
        realmId: 2,
        prompt: "Die Sprecherin hat sich gegen ein E-Bike entschieden, weil die Räder teuer und schwer zu tragen sind.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["ebike", "kosten", "wohnen"],
        explanationDe:
          "Sie nennt sowohl den hohen Preis als auch das Gewicht beim Tragen über die enge Kellertreppe als Gründe gegen den Kauf.",
        explanationEn:
          "She mentions both the high price and having to carry heavy bikes up a narrow staircase.",
        evidenceQuote: "So schwere Räder jeden Tag über eine schmale Treppe zu tragen, war uns am Ende einfach zu umständlich.",
        audioClipId: "e5-ht1-c3",
      },
      {
        id: "e5-q44",
        number: 44,
        subtest: "hoeren_t1",
        examId: "exam-5",
        realmId: 2,
        prompt: "Seit der Sprecher ein E-Bike besitzt, bewegt er sich viel seltener an der frischen Luft.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["ebike", "sport", "alltag"],
        explanationDe:
          "Im Gegenteil: Er fährt seitdem doppelt so oft los wie früher mit seinem normalen Fahrrad.",
        explanationEn:
          "On the contrary, he goes out cycling twice as often as he used to with his regular bike.",
        evidenceQuote: "Seit ich ein E-Bike habe, fahre ich doppelt so oft los wie früher mit meinem normalen Rad",
        audioClipId: "e5-ht1-c4",
      },
      {
        id: "e5-q45",
        number: 45,
        subtest: "hoeren_t1",
        examId: "exam-5",
        realmId: 2,
        prompt: "Die Sprecherin nutzt ihr elektrisches Lastenrad sowohl für den Einkauf als auch für ihre Kinder.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["lastenrad", "familie", "einkauf"],
        explanationDe:
          "Sie bestätigt, dass sie damit fast alle Einkäufe erledigt und ihre beiden Kinder zum Kindergarten bringt.",
        explanationEn:
          "She uses her electric cargo bike for almost all groceries and taking both children to kindergarten.",
        evidenceQuote: "Ich nutze ein elektrisches Lastenrad für fast alle Einkäufe und bringe damit morgens auch meine beiden Kinder in den Kindergarten.",
        audioClipId: "e5-ht1-c5",
      },
    ],
  },

  hoerenT2: {
    subtest: "hoeren_t2",
    id: "e5-ht2",
    title: "Hörverstehen, Teil 2",
    instructionsDe:
      "Sie hören ein Radiointerview mit einer Museumskuratorin aus Wien über kostenlose Eintrittstage und moderne Ausstellungen. Sie hören das Gespräch zweimal. Entscheiden Sie, ob die Aussagen 46 bis 55 richtig oder falsch sind.",
    playLimitExam: 2,
    clip: {
      id: "e5-ht2-clip",
      title: "Offene Türen im Museum: Wie Kultur mehr Menschen erreicht",
      contextLabel: "Radiointerview – Kultur & Gesellschaft",
      playLimitExam: 2,
      prepSeconds: 30,
      region: "D-A-CH",
      segments: [
        {
          speaker: "Moderator",
          voice: "de-DE-FlorianMultilingualNeural",
          text: "Herzlich willkommen zu unserer Sendung „Kultur im Alltag“. Heute sprechen wir mit Dr. Sabine Hofer, Kuratorin am Stadtmuseum Wien. Seit einem Jahr ist der Eintritt in die ständige Sammlung für alle Gäste kostenlos. Frau Hofer, wie fällt Ihre erste Bilanz aus?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Dr. Sabine Hofer",
          voice: "de-AT-IngridNeural",
          text: "Grüß Gott! Wir sind wirklich überwältigt. Die Besucherzahlen haben sich im Vergleich zum Vorjahr fast verdoppelt. Besonders freut uns, dass viele Wienerinnen und Wiener kommen, die früher jahrelang kein Museum betreten haben – darunter junge Familien, Studierende und Menschen mit kleinem Einkommen.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderator",
          voice: "de-DE-FlorianMultilingualNeural",
          text: "Gilt der freie Eintritt denn wirklich für alle Ausstellungen im Haus, oder müssen Besucher für bestimmte Bereiche trotzdem zahlen?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Dr. Sabine Hofer",
          voice: "de-AT-IngridNeural",
          text: "Die große Dauerausstellung zur Geschichte der Stadt ist das ganze Jahr über gratis zugänglich. Nur für aufwendige Sonderausstellungen mit internationalen Leihgaben verlangen wir weiterhin ein Ticket, das allerdings für Unter-19-Jährige ebenfalls frei ist. Zusätzlich bieten wir jeden ersten Sonntag im Monat kostenlose Kurzführungen an.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderator",
          voice: "de-DE-FlorianMultilingualNeural",
          text: "Manche Kritiker haben befürchtet, dass die Räume zu voll werden oder die Qualität der Ausstellungen leidet, wenn weniger Eintrittsgeld hereinkommt.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Dr. Sabine Hofer",
          voice: "de-AT-IngridNeural",
          text: "Diese Sorge konnten wir weitgehend ausräumen. Am Samstagnachmittag kann es zwar lebhaft sein, doch insgesamt verteilen sich die Besuche viel besser über die Woche. Viele kommen heute ganz spontan für nur dreißig Minuten in der Mittagspause vorbei. Und die fehlenden Einnahmen werden zuverlässig von der Stadt sowie durch unser beliebtes Café und den Museumsshop ausgeglichen.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderator",
          voice: "de-DE-FlorianMultilingualNeural",
          text: "Auch inhaltlich haben Sie vieles modernisiert. Was ist heute anders als vor zehn Jahren?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Dr. Sabine Hofer",
          voice: "de-AT-IngridNeural",
          text: "Früher hingen vor allem Bilder an weißen Wänden mit langen, sehr akademischen Texten. Heute arbeiten wir viel interaktiver: Besucher können historische Hörstationen anhören, digitale Stadtpläne vergleichen und in einem eigenen Werkraum selbst Dinge ausprobieren. Alle Beschreibungen gibt es in leicht verständlichem Deutsch und auf Englisch.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderator",
          voice: "de-DE-FlorianMultilingualNeural",
          text: "Gibt es auch besondere Angebote für Schulklassen oder Sprachkurse?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Dr. Sabine Hofer",
          voice: "de-AT-IngridNeural",
          text: "Ja, absolut! Unser Vermittlungsteam bietet spezielle Rundgänge für Deutschlernende ab dem Niveau A2 an. Dabei geht es gar nicht darum, möglichst viele Jahreszahlen auswendig zu lernen, sondern miteinander über Fotos, Alltagsgegenstände und das heutige Leben in der Stadt ins Gespräch zu kommen.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderator",
          voice: "de-DE-FlorianMultilingualNeural",
          text: "Und welches Thema steht in Ihrem nächsten großen Ausstellungsprojekt im Mittelpunkt?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Dr. Sabine Hofer",
          voice: "de-AT-IngridNeural",
          text: "Ab dem Herbst zeigen wir eine Ausstellung über die Geschichte des öffentlichen Nahverkehrs in Wien – von den ersten Pferdestraßenbahnen bis zur modernen U-Bahn. Die Besucher können sogar eine alte Straßenbahnkabine betreten und selbst einmal ein altes Schaffner-Ticket abstempeln.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderator",
          voice: "de-DE-FlorianMultilingualNeural",
          text: "Das klingt wunderbar. Frau Dr. Hofer, herzlichen Dank für das Gespräch!",
          pauseAfterMs: 400,
        },
        {
          speaker: "Dr. Sabine Hofer",
          voice: "de-AT-IngridNeural",
          text: "Sehr gerne, ich freue mich auf viele neugierige Gäste im Museum!",
          pauseAfterMs: 300,
        },
      ],
    },
    items: [
      {
        id: "e5-q46",
        number: 46,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Seit der Einführung des freien Eintritts hat sich die Zahl der Besuche im Stadtmuseum fast verdoppelt.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["museum", "kultur", "besucher"],
        explanationDe:
          "Dr. Hofer berichtet ausdrücklich, dass sich die Besucherzahlen im Vergleich zum Vorjahr fast verdoppelt haben.",
        explanationEn:
          "Dr. Hofer explicitly reports that visitor numbers have nearly doubled compared to the previous year.",
        evidenceQuote: "Die Besucherzahlen haben sich im Vergleich zum Vorjahr fast verdoppelt.",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q47",
        number: 47,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Auch für große Sonderausstellungen müssen erwachsene Gäste keinen Eintritt zahlen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["museum", "eintritt"],
        explanationDe:
          "Für aufwendige Sonderausstellungen mit internationalen Leihgaben wird weiterhin ein Ticket verlangt; nur Unter-19-Jährige haben dort freien Eintritt.",
        explanationEn:
          "Adults still need a ticket for special exhibitions; only visitors under 19 enter free.",
        evidenceQuote: "Nur für aufwendige Sonderausstellungen mit internationalen Leihgaben verlangen wir weiterhin ein Ticket",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q48",
        number: 48,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Jeden ersten Sonntag im Monat können Besucher kostenlos an kurzen Führungen teilnehmen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["museum", "führung", "sonntag"],
        explanationDe:
          "Frau Hofer erwähnt kostenlose Kurzführungen jeden ersten Sonntag im Monat.",
        explanationEn:
          "The museum offers free short guided tours on the first Sunday of every month.",
        evidenceQuote: "Zusätzlich bieten wir jeden ersten Sonntag im Monat kostenlose Kurzführungen an.",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q49",
        number: 49,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Viele Gäste bleiben heute nur kurz, zum Beispiel während der Mittagspause.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["museum", "alltag"],
        explanationDe:
          "Im Interview heißt es, viele kommen heute spontan für nur dreißig Minuten in der Mittagspause vorbei.",
        explanationEn:
          "Many visitors now drop in spontaneously for just 30 minutes during their lunch break.",
        evidenceQuote: "Viele kommen heute ganz spontan für nur dreißig Minuten in der Mittagspause vorbei.",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q50",
        number: 50,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Um Geld zu sparen, hat das Museum sein Café und seinen Shop geschlossen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["museum", "finanzierung"],
        explanationDe:
          "Im Gegenteil: Das beliebte Café und der Museumsshop helfen dabei, die fehlenden Eintrittseinnahmen auszugleichen.",
        explanationEn:
          "The café and museum shop help offset the lost ticket revenue rather than being closed.",
        evidenceQuote: "Und die fehlenden Einnahmen werden zuverlässig von der Stadt sowie durch unser beliebtes Café und den Museumsshop ausgeglichen.",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q51",
        number: 51,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Alle Texte in der Ausstellung sind nur auf Deutsch und in wissenschaftlicher Sprache geschrieben.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["museum", "sprache"],
        explanationDe:
          "Die Beschreibungen gibt es in leicht verständlichem Deutsch und auf Englisch.",
        explanationEn:
          "All descriptions are provided in easily understandable German and in English.",
        evidenceQuote: "Alle Beschreibungen gibt es in leicht verständlichem Deutsch und auf Englisch.",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q52",
        number: 52,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Es gibt interaktive Angebote wie Hörstationen und einen Werkraum.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["museum", "interaktiv"],
        explanationDe:
          "Dr. Hofer nennt historische Hörstationen, digitale Stadtpläne und einen eigenen Werkraum.",
        explanationEn:
          "Visitors can use audio stations, digital maps, and a hands-on workshop room.",
        evidenceQuote: "Besucher können historische Hörstationen anhören, digitale Stadtpläne vergleichen und in einem eigenen Werkraum selbst Dinge ausprobieren.",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q53",
        number: 53,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Bei den Rundgängen für Deutschlernende müssen die Teilnehmenden vor allem viele Jahreszahlen lernen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["deutschkurs", "museum"],
        explanationDe:
          "Sie betont, dass es nicht ums Auswendiglernen von Jahreszahlen geht, sondern ums Sprechen über Fotos und Alltagsgegenstände.",
        explanationEn:
          "The tours focus on conversation about photos and everyday objects, not memorizing dates.",
        evidenceQuote: "Dabei geht es gar nicht darum, möglichst viele Jahreszahlen auswendig zu lernen, sondern miteinander über Fotos, Alltagsgegenstände und das heutige Leben in der Stadt ins Gespräch zu kommen.",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q54",
        number: 54,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Die nächste große Ausstellung beschäftigt sich mit dem öffentlichen Nahverkehr in Wien.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["ausstellung", "nahverkehr", "wien"],
        explanationDe:
          "Ab dem Herbst zeigt das Museum eine Ausstellung über die Geschichte des öffentlichen Nahverkehrs in Wien.",
        explanationEn:
          "Starting in autumn, the exhibition covers the history of Vienna's public transit.",
        evidenceQuote: "Ab dem Herbst zeigen wir eine Ausstellung über die Geschichte des öffentlichen Nahverkehrs in Wien",
        audioClipId: "e5-ht2-clip",
      },
      {
        id: "e5-q55",
        number: 55,
        subtest: "hoeren_t2",
        examId: "exam-5",
        realmId: 5,
        prompt: "Besucher der neuen Ausstellung dürfen eine historische Straßenbahnkabine auch von innen ansehen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["ausstellung", "straßenbahn"],
        explanationDe:
          "Dr. Hofer sagt, dass Gäste sogar eine alte Straßenbahnkabine betreten und ein Ticket abstempeln können.",
        explanationEn:
          "Visitors will be able to step inside an old tram cabin and stamp a vintage ticket.",
        evidenceQuote: "Die Besucher können sogar eine alte Straßenbahnkabine betreten und selbst einmal ein altes Schaffner-Ticket abstempeln.",
        audioClipId: "e5-ht2-clip",
      },
    ],
  },

  hoerenT3: {
    subtest: "hoeren_t3",
    id: "e5-ht3",
    title: "Hörverstehen, Teil 3",
    instructionsDe:
      "Sie hören fünf kurze Ansagen und Nachrichten. Sie hören jeden Text zweimal. Entscheiden Sie, ob die Aussagen 56 bis 60 richtig oder falsch sind.",
    playLimitExam: 2,
    clips: [
      {
        id: "e5-ht3-c1",
        title: "Durchsage im Zug",
        contextLabel: "Bahnansage – Anschlussverbindung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Zugbegleiter",
            voice: "de-DE-ConradNeural",
            text: "Sehr geehrte Fahrgäste, wir erreichen in Kürze Hannover Hauptbahnhof mit zehn Minuten Verspätung. Ihr Anschlusszug RE 60 Richtung Braunschweig fährt heute ausnahmsweise von Gleis 3 statt von Gleis 9 und wartet fünf Minuten auf Umsteigende. Für den ICE nach Bremen bitten wir Sie, den nächsten Zug um 16 Uhr 22 zu nehmen. Vielen Dank für Ihre Geduld.",
          },
        ],
      },
      {
        id: "e5-ht3-c2",
        title: "Nachricht vom Hotel",
        contextLabel: "Hotelrezeption – Check-in",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "CH",
        segments: [
          {
            speaker: "Rezeption",
            voice: "de-CH-JanNeural",
            text: "Grüezi Frau Becker, hier ist das Hotel Seeblick in Luzern. Da Sie erst nach 21 Uhr anreisen, ist unsere Rezeption nicht mehr besetzt. Wir hinterlegen Ihre Zimmerkarte im Schlüsseltresor rechts neben dem Haupteingang. Den vierstelligen Zahlencode schicken wir Ihnen gleich per SMS. Bitte denken Sie daran, beim Frühstück morgen bis 10 Uhr die Anmeldung kurz zu unterschreiben.",
          },
        ],
      },
      {
        id: "e5-ht3-c3",
        title: "Anruf der Bank",
        contextLabel: "Kundenservice – Bankkarte",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Bankfiliale",
            voice: "de-AT-JonasNeural",
            text: "Grüß Gott Herr Novak, hier spricht die Filiale in Graz. Ihre neue Bankomatkarte ist heute bei uns eingetroffen und liegt am Schalter für Sie bereit. Bitte bringen Sie bei der Abholung unbedingt einen gültigen Lichtbildausweis mit. Unsere Öffnungszeiten sind Montag bis Freitag von 8 Uhr 30 bis 16 Uhr 30, am Donnerstag sogar bis 18 Uhr. Auf Wiederhören!",
          },
        ],
      },
      {
        id: "e5-ht3-c4",
        title: "Durchsage der Volkshochschule",
        contextLabel: "Sprachschule – Raumänderung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sekretariat",
            voice: "de-DE-AmalaNeural",
            text: "Achtung, eine kurze Information für alle Teilnehmenden des Kurses „Englisch für den Beruf“ heute Abend um 18 Uhr 15: Wegen Malerarbeiten im zweiten Stock kann der Unterricht nicht in Raum 204 stattfinden. Der Kurs wird heute in Raum 108 im ersten Obergeschoss verlegt. Die Uhrzeit bleibt unverändert. Kaffee und Tee finden Sie wie gewohnt im Foyer.",
          },
        ],
      },
      {
        id: "e5-ht3-c5",
        title: "Wetterwarnung im Radio",
        contextLabel: "Rundfunk – Sturmwarnung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Radiosprecherin",
            voice: "de-AT-IngridNeural",
            text: "Hier eine aktuelle Warnung des Wetterdienstes für den Raum Salzburg und Oberösterreich: Ab dem späten Nachmittag ziehen kräftige Gewitter mit Sturmböen bis zu 90 Stundenkilometern auf. Bitte sichern Sie lose Gegenstände auf Balkonen und Terrassen und meiden Sie möglichst Parks und Wälder. Im Zugverkehr muss am Abend vereinzelt mit Behinderungen gerechnet werden.",
          },
        ],
      },
    ],
    items: [
      {
        id: "e5-q56",
        number: 56,
        subtest: "hoeren_t3",
        examId: "exam-5",
        realmId: 5,
        prompt: "Der Regionalzug nach Braunschweig fährt heute von einem anderen Gleis ab und wartet kurz.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["bahn", "gleiswechsel", "ansage"],
        explanationDe:
          "Der RE 60 nach Braunschweig fährt von Gleis 3 statt von Gleis 9 und wartet fünf Minuten auf Umsteigende.",
        explanationEn:
          "The regional train to Braunschweig departs from platform 3 instead of 9 and waits five minutes.",
        evidenceQuote: "Ihr Anschlusszug RE 60 Richtung Braunschweig fährt heute ausnahmsweise von Gleis 3 statt von Gleis 9 und wartet fünf Minuten auf Umsteigende.",
        audioClipId: "e5-ht3-c1",
      },
      {
        id: "e5-q57",
        number: 57,
        subtest: "hoeren_t3",
        examId: "exam-5",
        realmId: 5,
        prompt: "Frau Becker muss ihre Zimmerkarte am späten Abend persönlich an der Rezeption abholen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["hotel", "checkin"],
        explanationDe:
          "Nach 21 Uhr ist die Rezeption nicht mehr besetzt; die Karte liegt im Schlüsseltresor neben dem Haupteingang.",
        explanationEn:
          "The reception is unstaffed after 9 PM; the keycard will be placed in a key safe outside.",
        evidenceQuote: "Wir hinterlegen Ihre Zimmerkarte im Schlüsseltresor rechts neben dem Haupteingang.",
        audioClipId: "e5-ht3-c2",
      },
      {
        id: "e5-q58",
        number: 58,
        subtest: "hoeren_t3",
        examId: "exam-5",
        realmId: 5,
        prompt: "Herr Novak kann seine neue Bankkarte nur abholen, wenn er einen Ausweis mit Foto vorzeigt.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["bank", "karte", "ausweis"],
        explanationDe:
          "Der Mitarbeiter bittet ausdrücklich darum, einen gültigen Lichtbildausweis mitzubringen.",
        explanationEn:
          "He must bring a valid photo ID when picking up his new bank card.",
        evidenceQuote: "Bitte bringen Sie bei der Abholung unbedingt einen gültigen Lichtbildausweis mit.",
        audioClipId: "e5-ht3-c3",
      },
      {
        id: "e5-q59",
        number: 59,
        subtest: "hoeren_t3",
        examId: "exam-5",
        realmId: 5,
        prompt: "Der Englischkurs beginnt heute Abend wegen Malerarbeiten eine Stunde später.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["kurs", "zeit", "raumwechsel"],
        explanationDe:
          "Nur der Raum ändert sich (Raum 108 statt 204); die Uhrzeit bleibt ausdrücklich unverändert.",
        explanationEn:
          "Only the room changes to 108; the start time remains unchanged.",
        evidenceQuote: "Der Kurs wird heute in Raum 108 im ersten Obergeschoss verlegt. Die Uhrzeit bleibt unverändert.",
        audioClipId: "e5-ht3-c4",
      },
      {
        id: "e5-q60",
        number: 60,
        subtest: "hoeren_t3",
        examId: "exam-5",
        realmId: 5,
        prompt: "Der Wetterdienst rät davon ab, am späten Nachmittag in Parks oder Wälder zu gehen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["wetter", "warnung", "sturm"],
        explanationDe:
          "Wegen kräftiger Gewitter und Sturmböen soll man möglichst Parks und Wälder meiden.",
        explanationEn:
          "Because of strong thunderstorms and gusts, people are advised to avoid parks and forests.",
        evidenceQuote: "Bitte sichern Sie lose Gegenstände auf Balkonen und Terrassen und meiden Sie möglichst Parks und Wälder.",
        audioClipId: "e5-ht3-c5",
      },
    ],
  },

  schreiben: {
    id: "e5-schreiben",
    examId: "exam-5",
    realmId: 4,
    title: "Mitgliedschaft im Fitnessstudio pausieren",
    register: "formell",
    contextDe:
      "Sie sind seit einem Jahr Mitglied im Fitnessstudio „FitPlus“. Ab dem nächsten Monat müssen Sie aus beruflichen Gründen für drei Monate in eine andere Stadt gehen und können in dieser Zeit nicht dort trainieren.",
    stimulusTextDe:
      "Auszug aus Ihrem Vertrag mit dem Fitnessstudio „FitPlus“:\n„Eine vorübergehende Ruhestellung (Pause) der Mitgliedschaft ist bei einem beruflichen Auslandsaufenthalt oder einer längeren Versetzung möglich. Bitte richten Sie Ihren Antrag schriftlich an die Mitgliederverwaltung und nennen Sie den gewünschten Zeitraum.“",
    instructionsDe:
      "Schreiben Sie eine formelle E-Mail an die Mitgliederverwaltung von „FitPlus“. Gehen Sie auf alle vier Punkte unten ein (ca. 120–180 Wörter). Achten Sie auf die passende Anrede und Schlussformel.",
    leitpunkte: [
      "Erklären Sie, warum Sie die Mitgliedschaft vorübergehend pausieren möchten (mit Ihrer Mitgliedsnummer).",
      "Nennen Sie den genauen Zeitraum für die Pause und wann Sie wieder trainieren möchten.",
      "Fragen Sie, ob während der Pause Gebühren anfallen und welche Nachweise Sie einsenden müssen.",
      "Bitten Sie um eine schriftliche Bestätigung Ihres Antrags.",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Sehr geehrte Damen und Herren,",
      "ich bin seit … Mitglied in Ihrem Studio (Mitgliedsnummer: …).",
      "Aus beruflichen Gründen muss ich vom … bis zum … in einer anderen Stadt arbeiten.",
      "Deshalb möchte ich meine Mitgliedschaft für diesen Zeitraum vorübergehend ruhen lassen.",
      "Könnten Sie mir bitte mitteilen, ob in dieser Zeit Kosten entstehen?",
      "Welche Bescheinigung benötigen Sie von meinem Arbeitgeber als Nachweis?",
      "Bitte senden Sie mir eine kurze schriftliche Bestätigung per E-Mail zu.",
      "Vielen Dank im Voraus für Ihre Unterstützung.",
    ],
    musterloesungDe:
      "Sehr geehrte Damen und Herren,\n\nich bin seit über einem Jahr zufriedenes Mitglied in Ihrem Fitnessstudio „FitPlus“ (Mitgliedsnummer: 482910). Leider muss ich mich heute mit einem Anliegen an Sie wenden.\n\nAus beruflichen Gründen werde ich ab dem 1. Juli für genau drei Monate in unsere Filiale nach Hamburg versetzt. Da ich in dieser Zeit Ihr Studio nicht nutzen kann, möchte ich meine Mitgliedschaft gemäß den Vertragsbedingungen vom 1. Juli bis einschließlich 30. September vorübergehend pausieren. Ab dem 1. Oktober möchte ich wieder regelmäßig bei Ihnen trainieren.\n\nKönnten Sie mir bitte mitteilen, ob während der Pause irgendwelche Verwaltungsgebühren anfallen? Außerdem würde ich gern wissen, welche Nachweise Sie benötigen – reicht eine schriftliche Bestätigung meines Arbeitgebers als PDF-Datei aus?\n\nIch bitte Sie, meinen Antrag zu prüfen und mir eine kurze schriftliche Bestätigung per E-Mail zuzusenden.\n\nVielen Dank im Voraus für Ihre Mühe und Ihre schnelle Rückmeldung!\n\nMit freundlichen Grüßen\nDaniel Richter",
  },

  sprechen: {
    id: "e5-sprechen",
    examId: "exam-5",
    realmId: 7,
    title: "Ehrenamtliche Arbeit & Ausflug planen",
    part1Topics: [
      "Name, Herkunft und aktuelle Wohnsituation",
      "Beruf, Ausbildung oder aktueller Deutschkurs",
      "Familie und Freundeskreis",
      "Wie Sie Ihre Freizeit und Wochenenden verbringen",
      "Ihre Ziele für die nächsten zwölf Monate",
    ],
    part2: {
      topicDe: "Ehrenamtliche Arbeit",
      candidateACard: {
        titleDe: "Ehrenamtliche Arbeit – Text A",
        authorRole: "Hannah, 27, Grafikerin",
        statementDe:
          "„Ich helfe jeden Samstagnachmittag im Tierheim aus und gehe mit den Hunden spazieren. Am Anfang hatte ich Sorge, dass mir die Zeit fehlt, aber nach einer stressigen Bürowoche tut mir diese Aufgabe unheimlich gut. Man merkt sofort, dass man etwas Sinnvolles für andere tut, und lernt sehr nette Leute kennen.“",
        guidingPoints: [
          "Was berichtet Hannah über ihr Ehrenamt?",
          "Haben Sie selbst schon einmal freiwillig geholfen?",
          "Welche Vorteile hat ehrenamtliche Arbeit für die Gesellschaft und für einen selbst?",
        ],
      },
      candidateBCard: {
        titleDe: "Ehrenamtliche Arbeit – Text B",
        authorRole: "Markus, 54, Elektriker",
        statementDe:
          "„Ich engagiere mich schon seit zehn Jahren bei der Freiwilligen Feuerwehr in unserem Ort. Das ist zwar manchmal anstrengend, besonders wenn nachts der Alarm losgeht, aber der Zusammenhalt ist großartig. Allerdings finde ich, dass Arbeitgeber ehrenamtliches Engagement noch stärker unterstützen sollten.“",
        guidingPoints: [
          "Warum engagiert sich Markus trotz der Anstrengung?",
          "Welche Schwierigkeiten kann ein Ehrenamt im Alltag bringen?",
          "Wie können Städte oder Arbeitgeber Freiwillige besser unterstützen?",
        ],
      },
    },
    part3: {
      taskDe: "Einen Ausflug für den Deutschkurs planen",
      situationDe:
        "Am Ende Ihres Deutschkurses möchten alle Teilnehmenden gemeinsam einen Tagesausflug am kommenden Samstag machen. Sie und Ihre Gesprächspartnerin bzw. Ihr Gesprächspartner sollen diesen Ausflug zusammen organisieren.",
      checklistDe: [
        "Wohin soll der Ausflug gehen (Stadt, See, Museum oder Wanderung)?",
        "Wann und wo treffen Sie sich, und wie fahren Sie gemeinsam dorthin?",
        "Was machen Sie vor Ort (Programm, Führung oder Freizeit)?",
        "Wie organisieren Sie Essen und Getränke für die Gruppe?",
        "Wie viel darf der Ausflug pro Person höchstens kosten?",
        "Wie informieren Sie alle anderen Kursteilnehmenden rechtzeitig?",
      ],
    },
    redemittel: {
      part1: [
        "Mein Name ist … und ich wohne seit … in …",
        "Im Moment arbeite ich als … / mache ich einen Deutschkurs auf Niveau B1.",
        "Am Wochenende unternehme ich gern etwas mit …",
        "In Zukunft möchte ich vor allem … verbessern.",
        "Besonders wichtig ist mir, dass …",
      ],
      part2: [
        "Mein Text handelt von dem Thema …",
        "Die Person in meinem Text findet es wichtig, dass …",
        "Ich sehe das ähnlich / etwas anders, denn …",
        "In meinem Heimatland ist es üblich, dass …",
        "Einerseits …, andererseits sollte man beachten, dass …",
        "Was denkst du darüber?",
      ],
      part3: [
        "Sollen wir gemeinsam überlegen, wohin unser Ausflug gehen könnte?",
        "Wie wäre es, wenn wir mit dem Zug nach … fahren?",
        "Das klingt gut! Aber wir sollten auch an die Kosten denken.",
        "Jeder könnte selbst etwas zum Essen für ein Picknick mitbringen.",
        "Ich kann gern eine Nachricht in unsere Kursgruppe schreiben.",
        "Dann sind wir uns einig: Wir treffen uns am … um …",
      ],
    },
  },
};
