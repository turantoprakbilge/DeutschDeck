import type { MockExam, TextOption } from "../../shared/types.ts";

const e6LesenT1Headings: TextOption[] = [
  { key: "a", text: "Werkzeuge in der Nachbarschaft ausleihen statt neu kaufen" },
  { key: "b", text: "Neues Parkhaus am Stadtrand für Elektroautos eröffnet" },
  { key: "c", text: "Gartenbewässerung mit gespeichertem Regenwasser" },
  { key: "d", text: "Alte Fahrräder werden in der Schule kostenlos verschenkt" },
  { key: "e", text: "Strom vom eigenen Balkon: Was Mieter beachten sollten" },
  { key: "f", text: "Fördergeld für private Swimmingpools wird abgeschafft" },
  { key: "g", text: "Bürgerinnen und Bürger pflanzen gemeinsam mehr Bäume im Viertel" },
  { key: "h", text: "Strengere Strafen für Falschparker vor Supermärkten" },
  { key: "i", text: "Gemeinsam pendeln dank lokaler Mitfahr-Apps" },
  { key: "j", text: "Neue Baumärkte öffnen auch sonntags für Heimwerker" },
];

const e6LesenT3Options: TextOption[] = [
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

const e6SbT2WordBank: TextOption[] = [
  { key: "a", text: "angeboten" },
  { key: "b", text: "Aufenthalt" },
  { key: "c", text: "Ausflug" },
  { key: "d", text: "Beschwerde" },
  { key: "e", text: "Buchung" },
  { key: "f", text: "Entschädigung" },
  { key: "g", text: "Erstattung" },
  { key: "h", text: "Frist" },
  { key: "i", text: "gebucht" },
  { key: "j", text: "Klimaanlage" },
  { key: "k", text: "leider" },
  { key: "l", text: "Mängel" },
  { key: "m", text: "Reiseleitung" },
  { key: "n", text: "Verspätung" },
  { key: "o", text: "Zimmer" },
];

const rfOptions: TextOption[] = [
  { key: "richtig", text: "richtig" },
  { key: "falsch", text: "falsch" },
];

export const exam6: MockExam = {
  id: "exam-6",
  order: 6,
  titleDe: "Modelltest 6: Das Schwarze Tor von Mordor",
  realmName: "Mordor",
  subtitleEn: "Complete 300-point telc B1 finale — AI at Work, Climate & Housing",

  lesenT1: {
    subtest: "lesen_t1",
    id: "e6-lt1",
    title: "Leseverstehen, Teil 1",
    instructionsDe:
      "Lesen Sie die fünf Texte und entscheiden Sie, welche Überschrift (a–j) am besten zu jedem Text passt. Sie können jede Überschrift nur einmal verwenden.",
    headings: e6LesenT1Headings,
    texts: [
      {
        id: "e6-lt1-t1",
        body: "Immer mehr Haushalte in Mietwohnungen erzeugen ihren eigenen Strom mit kleinen Solaranlagen, die einfach am Balkongeländer befestigt werden. Ein sogenanntes Balkonkraftwerk lässt sich meist ohne Elektriker an eine normale Steckdose anschließen und senkt die jährliche Stromrechnung spürbar. Bevor man die Module kauft, sollte man allerdings mit der Vermietung klären, wie die Halterung sicher angebracht wird, und die Anlage kurz beim zuständigen Register anmelden. Auch sollte man prüfen, ob der Balkon überhaupt genug direkte Sonne bekommt, damit sich die Anschaffung lohnt.",
      },
      {
        id: "e6-lt1-t2",
        body: "Heiße, trockene Sommer führen dazu, dass das Gießen von Blumenbeeten, Obststräuchern und Rasenflächen immer mehr teures Trinkwasser verbraucht. Viele Gartenbesitzer setzen deshalb wieder auf einfache Regentonnen oder moderne Erdtanks, die das Wasser direkt vom Hausdach auffangen. Gerade Pflanzen mögen dieses weiche, kalkarme Wasser oft sogar lieber als Leitungswasser. Wichtig ist, den Behälter im Winter rechtzeitig zu leeren, damit der Frost keinen Schaden anrichtet, und ein feines Netz gegen Mücken anzubringen. So lässt sich im Garten Monat für Monat viel Wasser sparen.",
      },
      {
        id: "e6-lt1-t3",
        body: "Eine Bohrmaschine wird im privaten Haushalt im Durchschnitt nur wenige Minuten im Jahr benutzt, liegt aber sonst Platz raubend im Keller. Im Stadtteil „Nordend“ hat eine Bürgerinitiative deshalb eine kleine Werkzeug-Hütte eingerichtet. Dort können Anwohnerinnen und Anwohner gegen einen geringen Jahresbeitrag von zehn Euro hochwertige Geräte wie Heckenscheren, Leitern, Schleifmaschinen oder Teppichreiniger ausleihen. Ehrenamtliche kontrollieren regelmäßig die Sicherheit und pflegen die Maschinen. Das schont nicht nur den Geldbeutel, sondern spart auch Rohstoffe, weil deutlich weniger Geräte produziert werden müssen.",
      },
      {
        id: "e6-lt1-t4",
        body: "Morgens sitzen auf dem Weg ins Industriegebiet noch immer in den meisten Autos nur eine einzige Person. Um Staus und Abgase zu verringern, testen mehrere kleinere Städte inzwischen eigene Mitfahr-Apps für die Nachbarschaft. Wer regelmäßig dieselbe Strecke fährt, gibt einfach Abfahrtszeit und Zielort ein und nimmt Kolleginnen, Nachbarn oder Studierende mit. Die Fahrtkosten werden fair über die App geteilt. Viele Nutzende loben, dass sie durch die gemeinsamen Fahrten nicht nur Geld sparen, sondern auf dem Arbeitsweg auch nette Gespräche führen.",
      },
      {
        id: "e6-lt1-t5",
        body: "Große Bäume spenden an Hitzetagen wertvollen Schatten und verbessern die Luft in dicht bebauten Straßen. Weil es der Stadtverwaltung manchmal an Personal für neue Grünflächen fehlt, packen in vielen Wohnvierteln inzwischen Freiwillige selbst mit an. Gemeinsam mit dem Grünflächenamt planen sie passende Standorte, heben Pflanzlöcher aus und gießen die jungen Setzlinge in den ersten trockenen Sommern regelmäßig. An Schulen und in Vereinen findet das Projekt große Unterstützung, denn das Ergebnis bleibt für viele Jahrzehnte im eigenen Viertel sichtbar.",
      },
    ],
    items: [
      {
        id: "e6-q1",
        number: 1,
        subtest: "lesen_t1",
        examId: "exam-6",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 1?",
        options: e6LesenT1Headings,
        answer: "e",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["balkonkraftwerk", "energie", "wohnen"],
        explanationDe:
          "Text 1 erklärt, wie Mieter mit kleinen Solaranlagen auf dem Balkon Strom produzieren und worauf sie vor dem Kauf achten sollten → Überschrift e.",
        explanationEn:
          "Text 1 explains balcony solar panels for tenants and what they need to consider beforehand, matching heading e.",
        evidenceQuote:
          "Bevor man die Module kauft, sollte man allerdings mit der Vermietung klären, wie die Halterung sicher angebracht wird",
        passageId: "e6-lt1-t1",
      },
      {
        id: "e6-q2",
        number: 2,
        subtest: "lesen_t1",
        examId: "exam-6",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 2?",
        options: e6LesenT1Headings,
        answer: "c",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["regenwasser", "garten", "umwelt"],
        explanationDe:
          "Text 2 beschreibt, wie Gartenbesitzer Regenwasser in Tonnen oder Tanks sammeln und zum Gießen nutzen → Überschrift c.",
        explanationEn:
          "Text 2 describes collecting rainwater in barrels or tanks to water gardens, matching heading c.",
        evidenceQuote:
          "Viele Gartenbesitzer setzen deshalb wieder auf einfache Regentonnen oder moderne Erdtanks, die das Wasser direkt vom Hausdach auffangen.",
        passageId: "e6-lt1-t2",
      },
      {
        id: "e6-q3",
        number: 3,
        subtest: "lesen_t1",
        examId: "exam-6",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 3?",
        options: e6LesenT1Headings,
        answer: "a",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["werkzeug", "teilen", "nachbarschaft"],
        explanationDe:
          "Text 3 stellt eine Werkzeug-Hütte vor, in der Nachbarn teure Geräte günstig ausleihen statt sie selbst zu kaufen → Überschrift a.",
        explanationEn:
          "Text 3 introduces a neighborhood tool-sharing shed where residents borrow equipment instead of buying it, matching heading a.",
        evidenceQuote:
          "Im Stadtteil „Nordend“ hat eine Bürgerinitiative deshalb eine kleine Werkzeug-Hütte eingerichtet.",
        passageId: "e6-lt1-t3",
      },
      {
        id: "e6-q4",
        number: 4,
        subtest: "lesen_t1",
        examId: "exam-6",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 4?",
        options: e6LesenT1Headings,
        answer: "i",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["pendeln", "mitfahrapp", "mobilität"],
        explanationDe:
          "Text 4 handelt von lokalen Mitfahr-Apps, mit denen Pendler gemeinsam zur Arbeit fahren und Kosten teilen → Überschrift i.",
        explanationEn:
          "Text 4 covers local carpool apps that let commuters share rides and split costs, matching heading i.",
        evidenceQuote:
          "Um Staus und Abgase zu verringern, testen mehrere kleinere Städte inzwischen eigene Mitfahr-Apps für die Nachbarschaft.",
        passageId: "e6-lt1-t4",
      },
      {
        id: "e6-q5",
        number: 5,
        subtest: "lesen_t1",
        examId: "exam-6",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 5?",
        options: e6LesenT1Headings,
        answer: "g",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["klima", "bäume", "ehrenamt"],
        explanationDe:
          "Text 5 berichtet von Freiwilligen, die gemeinsam mit der Stadt neue Bäume in Wohnvierteln pflanzen und pflegen → Überschrift g.",
        explanationEn:
          "Text 5 reports on volunteers working with the city to plant and care for new trees in neighborhoods, matching heading g.",
        evidenceQuote:
          "Gemeinsam mit dem Grünflächenamt planen sie passende Standorte, heben Pflanzlöcher aus und gießen die jungen Setzlinge in den ersten trockenen Sommern regelmäßig.",
        passageId: "e6-lt1-t5",
      },
    ],
  },

  lesenT2: {
    subtest: "lesen_t2",
    id: "e6-lt2",
    title: "Leseverstehen, Teil 2",
    instructionsDe:
      "Lesen Sie den Text und die Aufgaben 6 bis 10. Kreuzen Sie bei jeder Aufgabe die richtige Lösung (a, b oder c) an.",
    article: {
      id: "e6-lt2-article",
      title: "Künstliche Intelligenz im Büro: Kollege oder Konkurrent?",
      body: "In immer mehr Büros gehören Programme mit künstlicher Intelligenz inzwischen zum normalen Arbeitsalltag. Sie fassen lange Besprechungsprotokolle in wenigen Sekunden zusammen, formulieren erste Entwürfe für Kunden-E-Mails, übersetzen Fachberichte oder helfen beim Auswerten großer Tabellen. Viele Beschäftigte berichten, dass sie dadurch spürbar Zeit bei wiederkehrenden Routineaufgaben sparen und sich stärker auf anspruchsvolle Gespräche, kreative Ideen und die Zusammenarbeit im Team konzentrieren können.\n\nEine Umfrage eines großen Wirtschaftsinstituts zeigt jedoch, dass viele Firmen ihre Mitarbeitenden bei der Einführung dieser Werkzeuge oft alleinlassen. Zwar probieren zahlreiche Angestellte die neuen Assistenten aus eigenem Interesse aus, doch feste Regeln und praxisnahe Schulungen fehlen in fast der Hälfte der untersuchten Betriebe. Gerade in kleinen und mittelständischen Unternehmen herrscht häufig Unsicherheit darüber, welche Daten überhaupt in ein externes KI-Programm eingegeben werden dürfen, ohne den Datenschutz zu verletzen. Vertrauliche Kundendaten, Gehaltslisten oder interne Verträge sollten daher niemals ohne ausdrückliche Freigabe in offene Online-Dienste kopiert werden.\n\nFachleute betonen zudem, dass die Ergebnisse künstlicher Intelligenz keinesfalls blind übernommen werden dürfen. Sprachmodelle liefern zwar flüssig und überzeugend klingende Texte, erfinden aber gelegentlich falsche Zahlen, veraltete Gesetze oder fehlerhafte Quellenangaben. Deshalb bleibt die sorgfältige Kontrolle durch erfahrene Menschen unverzichtbar. Wer Texte ungeprüft an Kundinnen, Kunden oder Vorgesetzte weiterleitet, riskiert nicht nur peinliche Fehler, sondern auch das Vertrauen der Geschäftspartner. In vielen Büros gilt deshalb inzwischen das Vier-Augen-Prinzip als sinnvolle Schutzmaßnahme.\n\nTrotz dieser Risiken halten die meisten Arbeitsmarktforscherinnen übertriebene Angst vor einem massiven Verlust von Bürojobs für verfrüht. Viel wahrscheinlicher sei, dass sich viele Berufe schrittweise verändern: Einfache Tätigkeiten nehmen ab, während kritisches Prüfen, gute Kommunikation und der sichere Umgang mit digitalen Werkzeugen an Bedeutung gewinnen. Weiterbildung wird damit für fast alle Berufsgruppen wichtiger als je zuvor. Wer neugierig bleibt und regelmäßig übt, profitiert in der Regel am stärksten vom technologischen Wandel.\n\nIn einigen Vorreiterbetrieben arbeiten inzwischen feste Projektgruppen aus Verwaltung, IT und Betriebsrat zusammen. Sie entwickeln klare Leitlinien, schulen ältere wie jüngere Kolleginnen und Kollegen gemeinsam und prüfen regelmäßig, wo KI tatsächlich hilft – und wo menschliche Erfahrung weiterhin klar überlegen ist. Gerade in Gesprächen mit Kundinnen und Kunden, bei Konflikten im Team oder bei heiklen Entscheidungen bleibt persönliches Urteilsvermögen nach wie vor durch keine Software zu ersetzen.",
    },
    items: [
      {
        id: "e6-q6",
        number: 6,
        subtest: "lesen_t2",
        examId: "exam-6",
        realmId: 4,
        prompt: "Welchen Vorteil sehen viele Beschäftigte beim Einsatz von KI im Büro?",
        options: [
          { key: "a", text: "Sie müssen keine Meetings mehr mit ihren Kolleginnen und Kollegen abhalten." },
          { key: "b", text: "Routinearbeiten gehen schneller, sodass mehr Zeit für anspruchsvolle Aufgaben bleibt." },
          { key: "c", text: "Die Programme ersetzen ab sofort jede Entscheidung der Geschäftsführung." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
        topicTags: ["ki", "arbeitswelt", "büro"],
        explanationDe:
          "Im ersten Absatz steht, dass KI Zeit bei wiederkehrenden Routineaufgaben spart und mehr Raum für Gespräche, kreative Ideen und Teamarbeit schafft.",
        explanationEn:
          "Paragraph 1 states AI saves time on routine tasks, letting employees focus on conversations, creative ideas, and teamwork.",
        evidenceQuote:
          "Viele Beschäftigte berichten, dass sie dadurch spürbar Zeit bei wiederkehrenden Routineaufgaben sparen und sich stärker auf anspruchsvolle Gespräche, kreative Ideen und die Zusammenarbeit im Team konzentrieren können.",
        passageId: "e6-lt2-article",
      },
      {
        id: "e6-q7",
        number: 7,
        subtest: "lesen_t2",
        examId: "exam-6",
        realmId: 4,
        prompt: "Was kritisiert die Umfrage des Wirtschaftsinstituts?",
        options: [
          { key: "a", text: "In fast der Hälfte der Betriebe fehlen klare Regeln und Schulungen für KI." },
          { key: "b", text: "Die meisten Angestellten weigern sich grundsätzlich, Computer zu nutzen." },
          { key: "c", text: "Künstliche Intelligenz darf in Deutschland nur von Großkonzernen verwendet werden." },
        ],
        answer: "a",
        grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
        topicTags: ["schulung", "datenschutz", "unternehmen"],
        explanationDe:
          "Absatz 2 erklärt, dass in fast der Hälfte der untersuchten Betriebe feste Regeln und praxisnahe Schulungen fehlen.",
        explanationEn:
          "Paragraph 2 reports that almost half of the surveyed companies lack clear rules and practical training.",
        evidenceQuote:
          "doch feste Regeln und praxisnahe Schulungen fehlen in fast der Hälfte der untersuchten Betriebe.",
        passageId: "e6-lt2-article",
      },
      {
        id: "e6-q8",
        number: 8,
        subtest: "lesen_t2",
        examId: "exam-6",
        realmId: 4,
        prompt: "Warum muss man Texte aus KI-Programmen immer kontrollieren?",
        options: [
          { key: "a", text: "Weil die Programme grundsätzlich nur auf Englisch antworten können." },
          { key: "b", text: "Weil sie zwar gut klingen, aber manchmal falsche Fakten oder Zahlen erfinden." },
          { key: "c", text: "Weil sie nach fünf Minuten automatisch wieder vom Bildschirm verschwinden." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "konnektoren"],
        topicTags: ["ki", "qualität", "fehler"],
        explanationDe:
          "Im dritten Absatz wird gewarnt, dass Sprachmodelle trotz flüssiger Sprache gelegentlich falsche Zahlen, veraltete Gesetze oder fehlerhafte Quellen liefern.",
        explanationEn:
          "Paragraph 3 warns that language models sound fluent yet occasionally fabricate wrong numbers, outdated laws, or bad citations.",
        evidenceQuote:
          "Sprachmodelle liefern zwar flüssig und überzeugend klingende Texte, erfinden aber gelegentlich falsche Zahlen, veraltete Gesetze oder fehlerhafte Quellenangaben.",
        passageId: "e6-lt2-article",
      },
      {
        id: "e6-q9",
        number: 9,
        subtest: "lesen_t2",
        examId: "exam-6",
        realmId: 4,
        prompt: "Was erwarten Arbeitsmarktforscherinnen für die kommenden Jahre?",
        options: [
          { key: "a", text: "Fast alle Büroberufe werden innerhalb von zwei Jahren verschwinden." },
          { key: "b", text: "Berufe verändern sich, und Weiterbildung sowie kritisches Prüfen werden wichtiger." },
          { key: "c", text: "Digitale Kenntnisse spielen auf dem Arbeitsmarkt bald keine Rolle mehr." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
        topicTags: ["arbeitsmarkt", "weiterbildung", "zukunft"],
        explanationDe:
          "Laut Absatz 4 verändern sich die Berufe schrittweise; kritisches Prüfen, Kommunikation, digitale Kompetenz und Weiterbildung gewinnen an Bedeutung.",
        explanationEn:
          "Paragraph 4 predicts jobs will evolve gradually, making critical review, communication, digital skills, and continuing education more important.",
        evidenceQuote:
          "Einfache Tätigkeiten nehmen ab, während kritisches Prüfen, gute Kommunikation und der sichere Umgang mit digitalen Werkzeugen an Bedeutung gewinnen.",
        passageId: "e6-lt2-article",
      },
      {
        id: "e6-q10",
        number: 10,
        subtest: "lesen_t2",
        examId: "exam-6",
        realmId: 4,
        prompt: "Wie gehen manche Vorreiterbetriebe laut Schlussabsatz mit dem Thema um?",
        options: [
          { key: "a", text: "Sie verbieten sämtliche KI-Programme auf den Firmencomputern." },
          { key: "b", text: "Sie lassen nur Auszubildende unter 25 Jahren die neuen Werkzeuge testen." },
          { key: "c", text: "Sie erarbeiten gemeinsam in Projektgruppen Leitlinien und schulen alle Generationen." },
        ],
        answer: "c",
        grammarTags: ["leseverstehen_global", "wortschatz_beruf"],
        topicTags: ["teamarbeit", "leitlinien", "betriebsrat"],
        explanationDe:
          "Absatz 5 beschreibt feste Projektgruppen aus Verwaltung, IT und Betriebsrat, die Leitlinien entwickeln und jüngere wie ältere Beschäftigte gemeinsam schulen.",
        explanationEn:
          "The final paragraph describes cross-functional groups developing guidelines and training younger and older staff together.",
        evidenceQuote:
          "Sie entwickeln klare Leitlinien, schulen ältere wie jüngere Kolleginnen und Kollegen gemeinsam",
        passageId: "e6-lt2-article",
      },
    ],
  },

  lesenT3: {
    subtest: "lesen_t3",
    id: "e6-lt3",
    title: "Leseverstehen, Teil 3",
    instructionsDe:
      "Lesen Sie die Situationen (11–20) und die Anzeigen (a–l). Finden Sie für jede Situation die passende Anzeige. Wenn keine Anzeige passt, wählen Sie x. Jede Anzeige darf nur einmal verwendet werden.",
    ads: [
      {
        id: "e6-lt3-a",
        label: "a",
        title: "Helles Zimmer in ruhiger 3er-WG zu vermieten",
        body: "Ab dem 1. Oktober wird in unserer gepflegten Altbauwohnung (Weststadt) ein 18 m² großes Zimmer mit Blick in den Innenhof frei. Wir sind zwei Berufstätige (30 und 33) und schätzen ein entspanntes, ruhiges Zusammenleben ohne nächtliche Partys. Großes Bad, gemeinsame Küche mit Spülmaschine und ein kleiner Balkon sind vorhanden. Warmmiete: 490 € inkl. Internet. Wichtig: Nichtraucherhaushalt und keine Haustiere erlaubt. Besichtigung abends ab 19 Uhr.",
      },
      {
        id: "e6-lt3-b",
        label: "b",
        title: "Möbliertes 1-Zimmer-Apartment auf Zeit (3–6 Monate)",
        body: "Ideal für Projektmitarbeitende, Gastwissenschaftler oder Praktikanten: Modern eingerichtetes 32 m²-Apartment direkt in Bahnhofsnähe. Ausstattung: Doppelbett, Schreibtisch, schnelle WLAN-Verbindung, Küchenzeile mit Kaffeemaschine sowie eigenes Duschbad. Waschmaschine und Trockner stehen im Keller bereit. Mietdauer flexibel zwischen drei und sechs Monaten ab sofort möglich. Pauschalmiete: 780 € pro Monat inklusive Strom, Heizung und Internet. Keine Maklerprovision! Kontakt: wohnen-auf-zeit@beispiel.de.",
      },
      {
        id: "e6-lt3-c",
        label: "c",
        title: "Massiver Eichen-Esstisch mit vier Stühlen",
        body: "Wegen Verkleinerung verkaufen wir unseren stabilen Esstisch aus geölter Eiche (160 × 90 cm) inklusive vier passender Holzstühle mit bequemen Sitzpolstern. Der Tisch hat kaum Gebrauchsspuren und stammt aus einem gepflegten Nichtraucherhaushalt. Nur als Komplettset abzugeben. Festpreis: 240 €. Bitte beachten Sie: Die Möbel müssen selbst abgebaut und aus dem zweiten Obergeschoss (kein Aufzug) abgeholt werden. Standort: Ostviertel.",
      },
      {
        id: "e6-lt3-d",
        label: "d",
        title: "Modernes Ecksofa mit Schlaffunktion – wie neu",
        body: "Zwei Jahre altes, dunkelgraues Ecksofa (Breite 260 cm) mit praktischem Bettkasten und ausziehbarer Schlaffunktion für Übernachtungsgäste. Sehr bequem, keine Flecken, aus tierfreiem Nichtraucherhaushalt. Neupreis lag bei 1.150 €, jetzt für 380 € VB abzugeben. Das Sofa lässt sich für den Transport in zwei Teile trennen. Wichtig: Nur Selbstabholung am Wochenende – eine Lieferung können wir leider nicht anbieten!",
      },
      {
        id: "e6-lt3-e",
        label: "e",
        title: "Nachmieter für sonnige 2-Zimmer-Wohnung mit Balkon gesucht",
        body: "Da wir beruflich umziehen, suchen wir ab 1. November Nachmieter für unsere schöne 62 m²-Wohnung im dritten Stock (mit Aufzug). Die Wohnung bietet ein helles Wohnzimmer, ein ruhiges Schlafzimmer zum Hof, einen großen Südbalkon und eine moderne Einbauküche, die kostenlos übernommen werden kann. Haustiere sind nach Absprache mit der Vermietung ausdrücklich erlaubt! Kaltmiete: 820 €, Nebenkosten ca. 180 €. Gute Busanbindung.",
      },
      {
        id: "e6-lt3-f",
        label: "f",
        title: "Großer weißer Kleiderschrank mit Schiebetüren",
        body: "Verkaufe meinen geräumigen Kleiderschrank (Breite 220 cm, Höhe 210 cm, Tiefe 60 cm) in mattem Weiß mit drei Spiegelfronten, Kleiderstangen und sechs Einlegeböden. Der Schrank ist bereits fachgerecht abgebaut, alle Schrauben und die Aufbauanleitung liegen ordentlich beschriftet bei. Preis: 150 €. Abholung ganz bequem im Erdgeschoss mit Parkmöglichkeit direkt vor der Haustür. Tel.: 0176 / 3391 2044.",
      },
      {
        id: "e6-lt3-g",
        label: "g",
        title: "Homeoffice-Set: Schreibtisch & ergonomischer Bürostuhl",
        body: "Nach Umzug in ein kleineres Zimmer gebe ich meinen stabilen weißen Schreibtisch (140 × 70 cm, 55 €) sowie einen sehr bequemen, höhenverstellbaren Bürostuhl mit Lordosenstütze und Netzrücken (85 €) ab. Beide Stücke sind voll funktionsfähig und erst anderthalb Jahre alt. Gern gebe ich Tisch und Stuhl auch getrennt ab – Sie müssen also nicht beide Teile nehmen. Abholung nach Terminvereinbarung abends in der Südvorstadt.",
      },
      {
        id: "e6-lt3-h",
        label: "h",
        title: "Wohnungsgesuch: Junge Familie sucht 4-Zimmer-Wohnung",
        body: "Wir (Ingenieurin, 35, Lehrer, 37, sowie unsere zwei Kinder im Grundschulalter) suchen langfristig eine helle 4-Zimmer-Wohnung mit kleinem Garten oder großem Balkon in Schulnähe. Ein ruhiges Wohnumfeld ist uns wichtiger als eine direkte Innenstadtlage. Wir sind Nichtraucher, haben keine Haustiere und können zuverlässige Einkommensnachweise sofort vorlegen. Warmmiete bis maximal 1.650 €. Hinweise bitte an familie.keller@beispiel.de.",
      },
      {
        id: "e6-lt3-i",
        label: "i",
        title: "Tiefgaragenstellplatz mit E-Auto-Ladestation frei",
        body: "Ab sofort vermiete ich einen sicheren, trockenen Einzelstellplatz in einer abgeschlossenen Tiefgarage im Zentrum (nähe Stadtpark). Die Garage ist rund um die Uhr per Funkfernbedienung zugänglich und verfügt über eine eigene Wallbox mit 11 kW Ladeleistung für Elektrofahrzeuge. Strom wird separat über einen eigenen Zähler abgerechnet. Monatliche Miete: 110 €. Auch für größere Kombis oder SUVs gut geeignet. Besichtigung jederzeit nach kurzer Absprache.",
      },
      {
        id: "e6-lt3-j",
        label: "j",
        title: "Wohnen gegen Hilfe: Kostenloses Zimmer bei Seniorin",
        body: "Freundliche Rentnerin (79) bietet einer zuverlässigen Studentin oder einem Studenten ein eigenes, möbliertes Zimmer (20 m²) mit separatem WC in ihrer großen Stadtwohnung. Miete fällt keine an – lediglich ein kleiner Anteil für Nebenkosten (50 €/Monat). Im Gegenzug wünsche ich mir etwa acht Stunden Unterstützung pro Woche: gemeinsam einkaufen gehen, leichte Hausarbeit und gelegentlich zusammen Tee trinken oder spazieren gehen. Gutes Deutsch erforderlich.",
      },
      {
        id: "e6-lt3-k",
        label: "k",
        title: "Gebrauchte Marken-Waschmaschine inkl. Lieferoption",
        body: "Verkaufe eine zuverlässige Bosch-Waschmaschine (7 kg Fassungsvermögen, Energieklasse A, viele Kurzprogramme), nur drei Jahre alt und frisch gereinigt. Läuft leise und einwandfrei, ideal für Singles oder Paare. Preis: 210 €. Für alle ohne eigenes Auto: Gegen einen Aufpreis von 25 € liefere ich die Maschine innerhalb der Stadt direkt bis in Ihre Wohnung (Erdgeschoss oder mit Aufzug). Kontakt unter 0151 / 7742 9901.",
      },
      {
        id: "e6-lt3-l",
        label: "l",
        title: "Lebendige Studenten-WG sucht neues Mitglied",
        body: "In unserer offenen 4er-WG im Universitätsviertel wird ab sofort ein helles Zimmer (16 m²) frei. Wir studieren ganz verschiedene Fächer, kochen mehrmals pro Woche zusammen und veranstalten regelmäßig lustige Spieleabende im großen Wohnzimmer. Eine reine Zweck-WG suchen wir nicht! Miete: 410 € warm inkl. WLAN und Strom. Bewerben können sich ausschließlich eingeschriebene Studierende. Schreib uns einfach kurz, wer du bist!",
      },
    ],
    items: [
      {
        id: "e6-q11",
        number: 11,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Ein Paar mit Hund sucht eine Zweizimmerwohnung mit Balkon und vorhandener Einbauküche.",
        options: e6LesenT3Options,
        answer: "e",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["wohnung", "haustiere", "küche"],
        explanationDe:
          "Anzeige e bietet eine 2-Zimmer-Wohnung mit großem Südbalkon und moderner Einbauküche an; Haustiere sind ausdrücklich nach Absprache erlaubt.",
        explanationEn:
          "Ad e offers a 2-room apartment with a south-facing balcony, fitted kitchen, and pets allowed by arrangement.",
        evidenceQuote:
          "Haustiere sind nach Absprache mit der Vermietung ausdrücklich erlaubt!",
        passageId: "e6-lt3-e",
      },
      {
        id: "e6-q12",
        number: 12,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Eine Studentin möchte in einer lebendigen WG leben, in der oft gemeinsam gekocht und gespielt wird.",
        options: e6LesenT3Options,
        answer: "l",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["wg", "studium", "wohnen"],
        explanationDe:
          "Anzeige l sucht gezielt eingeschriebene Studierende für eine 4er-WG mit gemeinsamen Koch- und Spieleabenden.",
        explanationEn:
          "Ad l is a lively 4-person student flatshare with regular group cooking and game nights.",
        evidenceQuote:
          "Wir studieren ganz verschiedene Fächer, kochen mehrmals pro Woche zusammen und veranstalten regelmäßig lustige Spieleabende im großen Wohnzimmer.",
        passageId: "e6-lt3-l",
      },
      {
        id: "e6-q13",
        number: 13,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Eine Ingenieurin arbeitet für vier Monate an einem Projekt in der Stadt und braucht eine kleine möblierte Wohnung auf Zeit.",
        options: e6LesenT3Options,
        answer: "b",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["apartment", "möbliert", "zeitmiete"],
        explanationDe:
          "Anzeige b bietet ein möbliertes 1-Zimmer-Apartment flexibel für drei bis sechs Monate speziell für Projektmitarbeitende an.",
        explanationEn:
          "Ad b offers a furnished 1-room apartment for 3–6 months, specifically suited to project staff.",
        evidenceQuote:
          "Mietdauer flexibel zwischen drei und sechs Monaten ab sofort möglich.",
        passageId: "e6-lt3-b",
      },
      {
        id: "e6-q14",
        number: 14,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Eine Frau hat kein Auto und sucht eine gebrauchte Waschmaschine, die man ihr in die Wohnung liefert.",
        options: e6LesenT3Options,
        answer: "k",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["waschmaschine", "lieferung", "haushalt"],
        explanationDe:
          "Anzeige k verkauft eine Bosch-Waschmaschine und liefert sie gegen 25 € Aufpreis innerhalb der Stadt direkt bis in die Wohnung.",
        explanationEn:
          "Ad k sells a used Bosch washing machine with delivery right to the apartment for €25 extra.",
        evidenceQuote:
          "Gegen einen Aufpreis von 25 € liefere ich die Maschine innerhalb der Stadt direkt bis in Ihre Wohnung",
        passageId: "e6-lt3-k",
      },
      {
        id: "e6-q15",
        number: 15,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Ein junger Berufstätiger sucht ein ruhiges Zimmer in einer 3er-WG mit Balkon und möchte seinen kleinen Hund mitbringen.",
        options: e6LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["wg", "haustiere", "verbot"],
        explanationDe:
          "Keine Anzeige passt! Anzeige a bietet zwar eine ruhige 3er-WG mit Balkon, schließt aber ausdrücklich Haustiere aus („keine Haustiere erlaubt“).",
        explanationEn:
          "No ad matches: ad a offers a quiet 3-person WG with a balcony, but explicitly forbids pets.",
        evidenceQuote:
          "sucht ein ruhiges Zimmer in einer 3er-WG mit Balkon und möchte seinen kleinen Hund mitbringen.",
      },
      {
        id: "e6-q16",
        number: 16,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Ein Pendler sucht einen trockenen Stellplatz in der Stadt, an dem er sein Elektroauto aufladen kann.",
        options: e6LesenT3Options,
        answer: "i",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["garage", "eauto", "wohnen"],
        explanationDe:
          "Anzeige i vermietet einen trockenen Tiefgaragenstellplatz mit eigener 11-kW-Wallbox für Elektrofahrzeuge.",
        explanationEn:
          "Ad i rents out a dry underground parking space equipped with an 11 kW EV wallbox charger.",
        evidenceQuote:
          "verfügt über eine eigene Wallbox mit 11 kW Ladeleistung für Elektrofahrzeuge.",
        passageId: "e6-lt3-i",
      },
      {
        id: "e6-q17",
        number: 17,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Ein Student mit wenig Geld möchte mietfrei wohnen und dafür gern regelmäßig im Haushalt und beim Einkaufen helfen.",
        options: e6LesenT3Options,
        answer: "j",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["wohnen", "hilfe", "studium"],
        explanationDe:
          "Anzeige j bietet ein mietfreies Zimmer bei einer Seniorin im Gegenzug für acht Stunden Einkaufen und leichte Hausarbeit pro Woche.",
        explanationEn:
          "Ad j offers a rent-free room with a senior resident in exchange for about eight hours of shopping and light housework per week.",
        evidenceQuote:
          "Miete fällt keine an – lediglich ein kleiner Anteil für Nebenkosten (50 €/Monat). Im Gegenzug wünsche ich mir etwa acht Stunden Unterstützung pro Woche",
        passageId: "e6-lt3-j",
      },
      {
        id: "e6-q18",
        number: 18,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Eine Seniorin möchte ein gebrauchtes Sofa kaufen und es sich direkt bis in ihr Wohnzimmer liefern lassen.",
        options: e6LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["sofa", "lieferung", "möbel"],
        explanationDe:
          "Keine Anzeige passt! Anzeige d verkauft ein Sofa, betont aber ausdrücklich: „Nur Selbstabholung am Wochenende – eine Lieferung können wir leider nicht anbieten!“",
        explanationEn:
          "No ad matches: ad d sells a sofa for weekend pickup only and explicitly states no delivery is available.",
        evidenceQuote:
          "möchte ein gebrauchtes Sofa kaufen und es sich direkt bis in ihr Wohnzimmer liefern lassen.",
      },
      {
        id: "e6-q19",
        number: 19,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Ein Grafiker hat schon einen Tisch, braucht aber für sein Homeoffice noch einen guten, gebrauchten Bürostuhl.",
        options: e6LesenT3Options,
        answer: "g",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["homeoffice", "stuhl", "möbel"],
        explanationDe:
          "Anzeige g bietet einen ergonomischen Bürostuhl und einen Schreibtisch an und betont, dass beide Stücke auch getrennt abgegeben werden.",
        explanationEn:
          "Ad g explicitly sells the ergonomic office chair separately from the desk.",
        evidenceQuote:
          "Gern gebe ich Tisch und Stuhl auch getrennt ab – Sie müssen also nicht beide Teile nehmen.",
        passageId: "e6-lt3-g",
      },
      {
        id: "e6-q20",
        number: 20,
        subtest: "lesen_t3",
        examId: "exam-6",
        realmId: 2,
        prompt: "Eine Familie mit zwei Kindern sucht eine freie 4-Zimmer-Wohnung mit Garten in ruhiger Lage.",
        options: e6LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["wohnung", "familie", "gesuch"],
        explanationDe:
          "Keine Anzeige passt! Anzeige h ist kein Wohnungsangebot, sondern selbst ein Gesuch einer anderen Familie, die ebenfalls eine 4-Zimmer-Wohnung sucht.",
        explanationEn:
          "No ad matches: ad h is a housing request (Gesuch) placed by another family searching for a 4-room flat, not an available listing.",
        evidenceQuote:
          "sucht eine freie 4-Zimmer-Wohnung mit Garten in ruhiger Lage.",
      },
    ],
  },

  sprachbausteineT1: {
    subtest: "sprachbausteine_t1",
    id: "e6-sb1",
    title: "Sprachbausteine, Teil 1",
    instructionsDe:
      "Lesen Sie den Text und schließen Sie die Lücken 21 bis 30. Welche Lösung (a, b oder c) passt am besten?",
    letter: {
      id: "e6-sb1-letter",
      title: "Neues Hobby: Gitarrenkurs",
      body: "Lieber Marco,\n\nwie geht es dir? Ich wollte dir endlich von meinem neuen Hobby erzählen! Vor einem Monat habe ich mich ___21___ einen Gitarrenkurs an der Musikschule angemeldet, ___22___ ich schon seit Jahren ein Instrument lernen wollte.\n\nAm Anfang hatte ich etwas Angst, ___23___ ich überhaupt keine Noten lesen kann. Aber unsere Lehrerin erklärt alles sehr geduldig, und in unserer Gruppe sind lauter nette Erwachsene, ___24___ genauso neu anfangen wie ich. Jeden Dienstagabend üben wir zusammen einfache Akkorde und singen manchmal sogar ein bekanntes Lied dazu.\n\nNatürlich tun mir die Finger nach dem Üben manchmal noch weh, ___25___ macht es mir riesigen Spaß! Meine alte Gitarre hatte ich zuerst ___26___ dem Dachboden stehen, aber jetzt liegt sie immer griffbereit ___27___ dem Wohnzimmertisch.\n\nWenn ich weiter jeden Tag zwanzig Minuten übe, ___28___ ich dir beim nächsten Besuch bestimmt schon ein kleines Stück vorspielen. Hast du eigentlich Lust, nächsten Monat einmal ___29___ einem kleinen Schülerkonzert in der Musikschule vorbeizukommen? Sag mir einfach Bescheid, ___30___ du an dem Freitagabend Zeit hast.\n\nViele liebe Grüße\nSofia",
    },
    items: [
      {
        id: "e6-q21",
        number: 21,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 21",
        options: [
          { key: "a", text: "an" },
          { key: "b", text: "für" },
          { key: "c", text: "auf" },
        ],
        answer: "b",
        grammarTags: ["verben_mit_praepositionen"],
        topicTags: ["kurs", "anmeldung"],
        explanationDe:
          "Die feste Verbindung lautet „sich für einen Kurs anmelden“ (+ Akkusativ).",
        explanationEn:
          "Registering for a course uses 'sich anmelden für + accusative'.",
        evidenceQuote: "habe ich mich ___21___ einen Gitarrenkurs an der Musikschule angemeldet",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q22",
        number: 22,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 22",
        options: [
          { key: "a", text: "obwohl" },
          { key: "b", text: "weil" },
          { key: "c", text: "sodass" },
        ],
        answer: "b",
        grammarTags: ["nebensaetze", "konnektoren"],
        topicTags: ["hobby", "grund"],
        explanationDe:
          "Der Nebensatz nennt den Grund für die Anmeldung (ich wollte schon seit Jahren ein Instrument lernen) → „weil“.",
        explanationEn:
          "The clause explains the reason for signing up, requiring 'weil' (because).",
        evidenceQuote: "angemeldet, ___22___ ich schon seit Jahren ein Instrument lernen wollte.",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q23",
        number: 23,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 23",
        options: [
          { key: "a", text: "dass" },
          { key: "b", text: "ob" },
          { key: "c", text: "weil" },
        ],
        answer: "c",
        grammarTags: ["nebensaetze", "konnektoren"],
        topicTags: ["angst", "musik"],
        explanationDe:
          "Sofia erklärt die Ursache ihrer Angst („weil ich keine Noten lesen kann“).",
        explanationEn:
          "'weil' introduces the reason why she was nervous at the start.",
        evidenceQuote: "hatte ich etwas Angst, ___23___ ich überhaupt keine Noten lesen kann.",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q24",
        number: 24,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 24",
        options: [
          { key: "a", text: "der" },
          { key: "b", text: "die" },
          { key: "c", text: "denen" },
        ],
        answer: "b",
        grammarTags: ["relativsaetze"],
        topicTags: ["gruppe", "kursteilnehmende"],
        explanationDe:
          "„nette Erwachsene“ steht im Plural und ist Subjekt (Nominativ) im Relativsatz → „die“.",
        explanationEn:
          "'nette Erwachsene' is plural and serves as the nominative subject of the relative clause → 'die'.",
        evidenceQuote: "sind lauter nette Erwachsene, ___24___ genauso neu anfangen wie ich.",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q25",
        number: 25,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 25",
        options: [
          { key: "a", text: "deshalb" },
          { key: "b", text: "trotzdem" },
          { key: "c", text: "außerdem" },
        ],
        answer: "b",
        grammarTags: ["konnektoren"],
        topicTags: ["kontrast", "üben"],
        explanationDe:
          "Gegensatz zwischen schmerzenden Fingern und großem Spaß → „trotzdem“.",
        explanationEn:
          "'trotzdem' (nevertheless) signals contrast between sore fingers and having great fun.",
        evidenceQuote: "manchmal noch weh, ___25___ macht es mir riesigen Spaß!",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q26",
        number: 26,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 26",
        options: [
          { key: "a", text: "auf" },
          { key: "b", text: "in" },
          { key: "c", text: "an" },
        ],
        answer: "a",
        grammarTags: ["wechselpraepositionen"],
        topicTags: ["wohnung", "ort"],
        explanationDe:
          "Die richtige Präposition zu „Dachboden“ ist „auf“ (Position: „auf dem Dachboden“).",
        explanationEn:
          "German uses 'auf + dative' for being up in an attic: 'auf dem Dachboden'.",
        evidenceQuote: "hatte ich zuerst ___26___ dem Dachboden stehen",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q27",
        number: 27,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 27",
        options: [
          { key: "a", text: "neben" },
          { key: "b", text: "aus" },
          { key: "c", text: "von" },
        ],
        answer: "a",
        grammarTags: ["wechselpraepositionen"],
        topicTags: ["wohnung", "möbel"],
        explanationDe:
          "Nach „liegt“ (Position) passt nur die Wechselpräposition „neben“ (+ Dativ: „neben dem Wohnzimmertisch“).",
        explanationEn:
          "With 'liegt' (location), the two-way preposition 'neben' + dative fits: next to the coffee table.",
        evidenceQuote: "liegt sie immer griffbereit ___27___ dem Wohnzimmertisch.",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q28",
        number: 28,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 28",
        options: [
          { key: "a", text: "konnte" },
          { key: "b", text: "kann" },
          { key: "c", text: "müsse" },
        ],
        answer: "b",
        grammarTags: ["nebensaetze", "wortschatz_alltag"],
        topicTags: ["zukunft", "musik"],
        explanationDe:
          "Im realen Bedingungssatz mit „Wenn ich weiter übe, …“ steht im Hauptsatz Präsens → „kann“.",
        explanationEn:
          "A real present-future conditional clause uses present tense 'kann' in the main clause.",
        evidenceQuote: "zwanzig Minuten übe, ___28___ ich dir beim nächsten Besuch bestimmt schon",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q29",
        number: 29,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 29",
        options: [
          { key: "a", text: "bei" },
          { key: "b", text: "über" },
          { key: "c", text: "mit" },
        ],
        answer: "a",
        grammarTags: ["wechselpraepositionen", "wortschatz_alltag"],
        topicTags: ["veranstaltung", "konzert"],
        explanationDe:
          "Bei Veranstaltungen verwendet man „bei“ (+ Dativ) → „bei einem kleinen Schülerkonzert“.",
        explanationEn:
          "Attending an event takes 'bei + dative' ('bei einem kleinen Schülerkonzert').",
        evidenceQuote: "einmal ___29___ einem kleinen Schülerkonzert in der Musikschule vorbeizukommen?",
        passageId: "e6-sb1-letter",
      },
      {
        id: "e6-q30",
        number: 30,
        subtest: "sprachbausteine_t1",
        examId: "exam-6",
        realmId: 3,
        prompt: "Lücke 30",
        options: [
          { key: "a", text: "dass" },
          { key: "b", text: "ob" },
          { key: "c", text: "wann" },
        ],
        answer: "b",
        grammarTags: ["indirekte_fragen", "nebensaetze"],
        topicTags: ["termin", "einladung"],
        explanationDe:
          "Indirekte Ja/Nein-Frage ohne Fragewort („Hast du Zeit?“) → „ob“.",
        explanationEn:
          "An indirect yes/no question ('do you have time?') requires 'ob' (whether/if).",
        evidenceQuote: "Sag mir einfach Bescheid, ___30___ du an dem Freitagabend Zeit hast.",
        passageId: "e6-sb1-letter",
      },
    ],
  },

  sprachbausteineT2: {
    subtest: "sprachbausteine_t2",
    id: "e6-sb2",
    title: "Sprachbausteine, Teil 2",
    instructionsDe:
      "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a–o) in jede Lücke (31–40) passt. Sie können jedes Wort nur einmal verwenden. Nicht alle Wörter passen in den Text.",
    letter: {
      id: "e6-sb2-letter",
      title: "Reklamation zu unserer Pauschalreise nach Kreta",
      body: "Sehr geehrte Damen und Herren,\n\nwir haben über Ihr Reisebüro eine einwöchige Urlaubsreise nach Kreta (Buchungsnummer: KR-4082) ___31___. Leider müssen wir uns heute mit einer formellen ___32___ an Sie wenden, da unser ___33___ überhaupt nicht den Angaben im Katalog entsprochen hat.\n\nZunächst hatte unser Rückflug mehr als vier Stunden ___34___. Noch unangenehmer war jedoch die Situation im Hotel: In unserem ___35___ funktionierte die ___36___ während der gesamten Woche nicht, obwohl es nachts fast 30 Grad warm war. Außerdem war das versprochene Frühstücksbuffet ___37___ sehr klein und oft schon um neun Uhr leer.\n\nWir haben alle ___38___ sofort am ersten Tag unserer ___39___ vor Ort gemeldet und mit Fotos dokumentiert, doch eine Lösung wurde uns nicht angeboten.\n\nAus diesem Grund bitten wir Sie um eine angemessene ___40___ von 25 Prozent des Reisepreises und erwarten Ihre Antwort bis zum 15. Oktober.\n\nMit freundlichen Grüßen\nKatrin und Tobias Neumann",
    },
    wordBank: e6SbT2WordBank,
    items: [
      {
        id: "e6-q31",
        number: 31,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 31",
        options: e6SbT2WordBank,
        answer: "i",
        grammarTags: ["tempus_perfekt_praeteritum", "wortschatz_alltag"],
        topicTags: ["reise", "buchung", "reklamation"],
        explanationDe:
          "Perfekt zu „eine Reise buchen“: „wir haben … gebucht“.",
        explanationEn:
          "The past participle completing 'wir haben eine Reise …' is 'gebucht' (booked).",
        evidenceQuote: "Urlaubsreise nach Kreta (Buchungsnummer: KR-4082) ___31___.",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q32",
        number: 32,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 32",
        options: e6SbT2WordBank,
        answer: "d",
        grammarTags: ["wortschatz_beruf", "wortschatz_alltag"],
        topicTags: ["beschwerde", "formell"],
        explanationDe:
          "Nach „mit einer formellen“ passt das feminine Nomen „Beschwerde“.",
        explanationEn:
          "'eine formelle Beschwerde' means a formal complaint.",
        evidenceQuote: "mit einer formellen ___32___ an Sie wenden",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q33",
        number: 33,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 33",
        options: e6SbT2WordBank,
        answer: "b",
        grammarTags: ["wortschatz_alltag"],
        topicTags: ["urlaub", "hotel"],
        explanationDe:
          "Nach dem maskulinen Possessivartikel „unser“ folgt „Aufenthalt“ (die Zeit im Urlaub/Hotel).",
        explanationEn:
          "Masculine 'unser Aufenthalt' refers to their stay at the hotel/resort.",
        evidenceQuote: "da unser ___33___ überhaupt nicht den Angaben im Katalog entsprochen hat.",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q34",
        number: 34,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 34",
        options: e6SbT2WordBank,
        answer: "n",
        grammarTags: ["wortschatz_alltag"],
        topicTags: ["flug", "verspätung"],
        explanationDe:
          "Die feste Wendung lautet „Verspätung haben“ → „vier Stunden Verspätung“.",
        explanationEn:
          "The collocation for a delayed flight is 'Verspätung haben'.",
        evidenceQuote: "hatte unser Rückflug mehr als vier Stunden ___34___.",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q35",
        number: 35,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 35",
        options: e6SbT2WordBank,
        answer: "o",
        grammarTags: ["wortschatz_alltag"],
        topicTags: ["hotel", "zimmer"],
        explanationDe:
          "Ortsangabe im Hotel: „In unserem Zimmer“.",
        explanationEn:
          "'In unserem Zimmer' specifies where the AC failed.",
        evidenceQuote: "In unserem ___35___ funktionierte die",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q36",
        number: 36,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 36",
        options: e6SbT2WordBank,
        answer: "j",
        grammarTags: ["wortschatz_alltag"],
        topicTags: ["hotel", "defekt"],
        explanationDe:
          "Im Zusammenhang mit 30 Grad in der Nacht ist „die Klimaanlage“ eindeutig das gesuchte Gerät.",
        explanationEn:
          "Context of nearly 30°C at night clearly identifies 'die Klimaanlage' (air conditioning).",
        evidenceQuote: "funktionierte die ___36___ während der gesamten Woche nicht, obwohl es nachts fast 30 Grad warm war.",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q37",
        number: 37,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 37",
        options: e6SbT2WordBank,
        answer: "k",
        grammarTags: ["wortschatz_alltag"],
        topicTags: ["beschwerde", "hotel"],
        explanationDe:
          "Das Adverb „leider“ drückt Bedauern über das kleine Frühstücksbuffet aus.",
        explanationEn:
          "The adverb 'leider' (unfortunately) fits grammatically before 'sehr klein'.",
        evidenceQuote: "das versprochene Frühstücksbuffet ___37___ sehr klein",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q38",
        number: 38,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 38",
        options: e6SbT2WordBank,
        answer: "l",
        grammarTags: ["wortschatz_beruf", "wortschatz_alltag"],
        topicTags: ["reklamation", "mängel"],
        explanationDe:
          "Probleme oder Fehler in einem Vertrag/Urlaub nennt man „Mängel“ → „alle Mängel melden“.",
        explanationEn:
          "'alle Mängel melden' means to report all defects/issues.",
        evidenceQuote: "Wir haben alle ___38___ sofort am ersten Tag",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q39",
        number: 39,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 39",
        options: e6SbT2WordBank,
        answer: "m",
        grammarTags: ["wortschatz_alltag"],
        topicTags: ["reise", "ansprechpartner"],
        explanationDe:
          "Nach „unserer“ (Dativ feminin) steht die zuständige Person im Urlaubsort → „Reiseleitung“.",
        explanationEn:
          "Feminine dative 'unserer Reiseleitung' refers to the tour representative on site.",
        evidenceQuote: "sofort am ersten Tag unserer ___39___ vor Ort gemeldet",
        passageId: "e6-sb2-letter",
      },
      {
        id: "e6-q40",
        number: 40,
        subtest: "sprachbausteine_t2",
        examId: "exam-6",
        realmId: 6,
        prompt: "Lücke 40",
        options: e6SbT2WordBank,
        answer: "g",
        grammarTags: ["wortschatz_beruf", "wortschatz_alltag"],
        topicTags: ["geld", "reklamation"],
        explanationDe:
          "Bei einer teilweisen Rückzahlung („25 Prozent des Reisepreises“) spricht man von einer „Erstattung“.",
        explanationEn:
          "Requesting 25% of the trip price back calls for 'Erstattung' (partial refund).",
        evidenceQuote: "bitten wir Sie um eine angemessene ___40___ von 25 Prozent des Reisepreises",
        passageId: "e6-sb2-letter",
      },
    ],
  },

  hoerenT1: {
    subtest: "hoeren_t1",
    id: "e6-ht1",
    title: "Hörverstehen, Teil 1",
    instructionsDe:
      "Sie hören gleich fünf Meinungen zum Thema „Vegetarische und regionale Ernährung“. Sie hören jeden Text nur einmal. Entscheiden Sie, ob die Aussagen 41 bis 45 richtig oder falsch sind.",
    playLimitExam: 1,
    clips: [
      {
        id: "e6-ht1-c1",
        title: "Stimme 1",
        contextLabel: "Straßenumfrage – Vegetarische & regionale Küche",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecherin 1",
            voice: "de-DE-AmalaNeural",
            text: "Ich lebe seit drei Jahren vegetarisch, und ehrlich gesagt fehlt mir überhaupt nichts. Inzwischen gibt es so viele kreative Rezepte mit Linsen, Kichererbsen und frischem Gemüse, dass das Kochen sogar spannender geworden ist als früher. In Restaurants ärgere ich mich aber manchmal noch, wenn es auf der ganzen Karte nur ein einziges fleischloses Gericht gibt.",
          },
        ],
      },
      {
        id: "e6-ht1-c2",
        title: "Stimme 2",
        contextLabel: "Straßenumfrage – Vegetarische & regionale Küche",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Sprecher 2",
            voice: "de-AT-JonasNeural",
            text: "Ganz auf Fleisch möchte ich nicht verzichten, aber wir essen heute deutlich bewusster als vor zehn Jahren. Einmal pro Woche gibt es bei uns einen Braten oder Hähnchen, dann aber vom Bauernhof aus dem Nachbardorf. Da kostet das Kilo zwar mehr, aber wir wissen genau, wie die Tiere gelebt haben, und der Geschmack ist überhaupt nicht mit Billigware zu vergleichen.",
          },
        ],
      },
      {
        id: "e6-ht1-c3",
        title: "Stimme 3",
        contextLabel: "Straßenumfrage – Vegetarische & regionale Küche",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "CH",
        segments: [
          {
            speaker: "Sprecher 3",
            voice: "de-CH-JanNeural",
            text: "Ich kaufe sehr gern auf dem Wochenmarkt ein, weil das Gemüse direkt aus der Umgebung kommt und keine langen Transportwege hat. Nur im Winter finde ich es ziemlich schwierig, ausschließlich regional zu kochen. Irgendwann hat man genug von Kohl, Karotten und Kartoffeln, dann greife ich ehrlich gesagt auch mal zu Orangen oder Tomaten aus dem Süden.",
          },
        ],
      },
      {
        id: "e6-ht1-c4",
        title: "Stimme 4",
        contextLabel: "Straßenumfrage – Vegetarische & regionale Küche",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecherin 4",
            voice: "de-DE-KatjaNeural",
            text: "Viele denken, regionale Bio-Lebensmittel seien grundsätzlich unbezahlbar. Wenn man aber saisonal einkauft und viel selbst kocht, statt teure Fertigprodukte in den Wagen zu legen, kommt man am Ende oft sogar günstiger weg. Ich bekomme jede Woche eine kleine Gemüsekiste direkt vom Hof, und dadurch probiere ich sogar Sorten aus, die ich vorher gar nicht kannte.",
          },
        ],
      },
      {
        id: "e6-ht1-c5",
        title: "Stimme 5",
        contextLabel: "Straßenumfrage – Vegetarische & regionale Küche",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecher 5",
            voice: "de-DE-ConradNeural",
            text: "In unserer Firmenkantine wurde im Frühjahr ein vegetarischer Tag eingeführt, und ich muss zugeben, dass ich am Anfang ziemlich skeptisch war. Ich dachte, man wird ohne Fleisch nicht richtig satt. Aber die Köche machen wirklich tolle Currys und Gemüselasagne, sodass die vegetarischen Gerichte inzwischen oft schneller ausverkauft sind als das Schnitzel. Selbst mein älterer Kollege aus der Buchhaltung probiert jetzt jede Woche etwas Neues aus.",
          },
        ],
      },
    ],
    items: [
      {
        id: "e6-q41",
        number: 41,
        subtest: "hoeren_t1",
        examId: "exam-6",
        realmId: 2,
        prompt: "Die Sprecherin ist mit der vegetarischen Auswahl in Restaurants immer vollkommen zufrieden.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["ernährung", "restaurant"],
        explanationDe:
          "Sie ärgert sich manchmal, wenn es auf der Speisekarte nur ein einziges fleischloses Gericht gibt.",
        explanationEn:
          "She sometimes gets annoyed when restaurants offer only one meatless dish on the menu.",
        evidenceQuote: "In Restaurants ärgere ich mich aber manchmal noch, wenn es auf der ganzen Karte nur ein einziges fleischloses Gericht gibt.",
        audioClipId: "e6-ht1-c1",
      },
      {
        id: "e6-q42",
        number: 42,
        subtest: "hoeren_t1",
        examId: "exam-6",
        realmId: 2,
        prompt: "Der Sprecher isst seltener Fleisch, achtet aber beim Kauf auf Qualität aus der Region.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_global", "hoerverstehen_detail"],
        topicTags: ["fleisch", "regional", "bauernhof"],
        explanationDe:
          "Er isst einmal pro Woche Fleisch, kauft es dann aber bewusst direkt vom Bauernhof im Nachbardorf.",
        explanationEn:
          "He eats meat about once a week and buys higher-quality meat from a nearby farm.",
        evidenceQuote: "Einmal pro Woche gibt es bei uns einen Braten oder Hähnchen, dann aber vom Bauernhof aus dem Nachbardorf.",
        audioClipId: "e6-ht1-c2",
      },
      {
        id: "e6-q43",
        number: 43,
        subtest: "hoeren_t1",
        examId: "exam-6",
        realmId: 2,
        prompt: "Der Sprecher kauft auch im Winter ausschließlich Obst und Gemüse aus seiner unmittelbaren Umgebung.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["winter", "regional", "einkauf"],
        explanationDe:
          "Im Winter findet er rein regionales Kochen schwierig und kauft dann auch Orangen oder Tomaten aus dem Süden.",
        explanationEn:
          "In winter he admits buying southern oranges or tomatoes for variety.",
        evidenceQuote: "dann greife ich ehrlich gesagt auch mal zu Orangen oder Tomaten aus dem Süden.",
        audioClipId: "e6-ht1-c3",
      },
      {
        id: "e6-q44",
        number: 44,
        subtest: "hoeren_t1",
        examId: "exam-6",
        realmId: 2,
        prompt: "Durch eine Gemüsekiste vom Hof lernt die Sprecherin neue Gemüsesorten kennen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["gemüsekiste", "bio", "kochen"],
        explanationDe:
          "Sie sagt, dass sie durch die wöchentliche Gemüsekiste Sorten ausprobiert, die sie vorher nicht kannte.",
        explanationEn:
          "Her weekly farm box introduces her to vegetables she had never tried before.",
        evidenceQuote: "dadurch probiere ich sogar Sorten aus, die ich vorher gar nicht kannte.",
        audioClipId: "e6-ht1-c4",
      },
      {
        id: "e6-q45",
        number: 45,
        subtest: "hoeren_t1",
        examId: "exam-6",
        realmId: 2,
        prompt: "In der Kantine des Sprechers sind die vegetarischen Gerichte heute sehr beliebt.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["kantine", "arbeit", "vegetarisch"],
        explanationDe:
          "Er berichtet, dass die vegetarischen Gerichte inzwischen oft schneller ausverkauft sind als das Schnitzel.",
        explanationEn:
          "The vegetarian dishes now often sell out faster than schnitzel in the company canteen.",
        evidenceQuote: "sodass die vegetarischen Gerichte inzwischen oft schneller ausverkauft sind als das Schnitzel.",
        audioClipId: "e6-ht1-c5",
      },
    ],
  },

  hoerenT2: {
    subtest: "hoeren_t2",
    id: "e6-ht2",
    title: "Hörverstehen, Teil 2",
    instructionsDe:
      "Sie hören ein Radiointerview mit einem Schweizer Hüttenwirt über nachhaltigen Tourismus in den Bergen. Sie hören das Gespräch zweimal. Entscheiden Sie, ob die Aussagen 46 bis 55 richtig oder falsch sind.",
    playLimitExam: 2,
    clip: {
      id: "e6-ht2-clip",
      title: "Nachhaltiger Urlaub in den Bergen: Alltag auf einer Berghütte",
      contextLabel: "Radiointerview – Tourismus & Natur",
      playLimitExam: 2,
      prepSeconds: 30,
      region: "D-A-CH",
      segments: [
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Guten Tag und willkommen zu „Reise und Umwelt“. Immer mehr Menschen verbringen ihren Urlaub in den Alpen. Unser Gast heute ist Kaspar Meier, der seit zwölf Jahren eine Berghütte auf 2.200 Metern Höhe im Berner Oberland führt. Herr Meier, was hat sich in den letzten Jahren auf Ihrer Hütte am stärksten verändert?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Kaspar Meier",
          voice: "de-CH-JanNeural",
          text: "Grüezi miteinander! Vor allem die Zahl der Tagesgäste ist enorm gestiegen. Viele kommen im Sommer spontan mit der Bergbahn hoch, machen ein paar Fotos und laufen wieder runter. Früher hatten wir fast nur erfahrene Bergwanderer, die bei uns übernachtet haben und am nächsten Morgen früh weitergingen.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Und wie gehen Sie mit dem Müll und der Energieversorgung so weit oben um?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Kaspar Meier",
          voice: "de-CH-JanNeural",
          text: "Das ist wirklich eine große Herausforderung. Unseren gesamten Strom erzeugen wir inzwischen mit Solarpanels auf dem Dach und einer kleinen Wasserturbine im Bergbach. Beim Abfall gilt eine klare Regel: Was Gäste selbst hinaufgetragen haben, nehmen sie im Rucksack auch wieder mit ins Tal. Dadurch mussten wir die teuren und lauten Hubschrauberflüge fast halbieren.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Wie sieht es mit dem Wasser aus? Im Sommer hört man ja oft von trockenen Wochen in den Bergen.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Kaspar Meier",
          voice: "de-CH-JanNeural",
          text: "Genau, Wasser ist oben ein kostbares Gut. Wir sammeln Regenwasser zum Putzen und für die Toiletten. Deshalb gibt es bei uns auch nur eine warme Dusche pro Gast und maximal für drei Minuten mit einer kleinen Münze. Die meisten Wanderer verstehen das sofort und freuen sich stattdessen über die kühle, frische Bergquelle vor der Tür.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Kochen Sie für Ihre Gäste auch anders als früher?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Kaspar Meier",
          voice: "de-CH-JanNeural",
          text: "Ja, absolut! Wir haben die Speisekarte bewusst verkleinert. Statt zwanzig verschiedenen Gerichten gibt es jeden Abend ein regionales Drei-Gänge-Menü mit Käse, Brot und Gemüse aus dem Tal – auf Wunsch immer auch vegetarisch. So werfen wir kaum Lebensmittel weg, und die Gäste sind sogar zufriedener, weil alles frisch gekocht ist.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Haben Sie manchmal Probleme mit Gästen, die schlecht ausgerüstet in die Berge gehen?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Kaspar Meier",
          voice: "de-CH-JanNeural",
          text: "Leider ja, das erleben wir fast jedes Wochenende. Manche starten in Turnschuhen und ohne Regenjacke, weil es im Tal morgens sonnig war. Hier oben kann das Wetter aber innerhalb von zwanzig Minuten umschlagen. Deshalb hängen wir jeden Morgen den aktuellen Wetterbericht gut sichtbar an die Tür und beraten alle Gäste persönlich vor dem Abstieg.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Was wünschen Sie sich für die Zukunft des Alpentourismus?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Kaspar Meier",
          voice: "de-CH-JanNeural",
          text: "Dass die Menschen wieder etwas langsamer reisen. Wer mit dem Zug anreist und drei Tage auf einem Wanderweg bleibt, erlebt die Natur viel intensiver als jemand, der in einem einzigen Tag drei Gipfel abhaken will. Außerdem sollten alle auf den markierten Wegen bleiben, damit empfindliche Alpenpflanzen und Wildtiere geschützt sind.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Ein wunderbares Schlusswort. Herr Meier, herzlichen Dank für Ihre Zeit!",
          pauseAfterMs: 400,
        },
        {
          speaker: "Kaspar Meier",
          voice: "de-CH-JanNeural",
          text: "Danke ebenfalls und vielleicht bis bald einmal auf der Hütte!",
          pauseAfterMs: 300,
        },
      ],
    },
    items: [
      {
        id: "e6-q46",
        number: 46,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Auf Kaspar Meiers Hütte übernachten heute mehr Gäste als früher, während kaum noch Tagesgäste kommen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["berge", "tourismus", "hütte"],
        explanationDe:
          "Es ist genau umgekehrt: Die Zahl der Tagesgäste ist enorm gestiegen, während früher fast nur Übernachtungsgäste kamen.",
        explanationEn:
          "The opposite is true: day visitors surged whereas previously almost everyone stayed overnight.",
        evidenceQuote: "Vor allem die Zahl der Tagesgäste ist enorm gestiegen.",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q47",
        number: 47,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Die Berghütte gewinnt ihren Strom mithilfe von Sonne und Wasser.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["energie", "solar", "nachhaltigkeit"],
        explanationDe:
          "Er nutzt Solarpanels auf dem Dach und eine kleine Wasserturbine im Bergbach.",
        explanationEn:
          "All electricity comes from roof solar panels and a small water turbine in the mountain stream.",
        evidenceQuote: "Unseren gesamten Strom erzeugen wir inzwischen mit Solarpanels auf dem Dach und einer kleinen Wasserturbine im Bergbach.",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q48",
        number: 48,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Gäste müssen ihren eigenen Müll selbst wieder ins Tal hinuntertragen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["müll", "umwelt", "regeln"],
        explanationDe:
          "Auf der Hütte gilt die klare Regel, dass Gäste ihren mitgebrachten Abfall im Rucksack wieder mitnehmen.",
        explanationEn:
          "Visitors are required to carry back down whatever trash they brought up.",
        evidenceQuote: "Was Gäste selbst hinaufgetragen haben, nehmen sie im Rucksack auch wieder mit ins Tal.",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q49",
        number: 49,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Durch die neue Müllregel fliegt der Hubschrauber heute doppelt so oft zur Hütte.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["hubschrauber", "müll"],
        explanationDe:
          "Die teuren und lauten Hubschrauberflüge konnten fast halbiert werden.",
        explanationEn:
          "The helicopter flights were nearly cut in half, not doubled.",
        evidenceQuote: "Dadurch mussten wir die teuren und lauten Hubschrauberflüge fast halbieren.",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q50",
        number: 50,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Um Wasser zu sparen, ist die warme Dusche auf der Hütte zeitlich begrenzt.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["wasser", "dusche", "sparen"],
        explanationDe:
          "Jeder Gast kann höchstens einmal und maximal drei Minuten mit einer Münze warm duschen.",
        explanationEn:
          "Warm showers are limited to one three-minute coin-operated session per guest.",
        evidenceQuote: "Deshalb gibt es bei uns auch nur eine warme Dusche pro Gast und maximal für drei Minuten mit einer kleinen Münze.",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q51",
        number: 51,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Auf der Speisekarte gibt es jetzt zwanzig verschiedene Gerichte zur Auswahl.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["essen", "speisekarte"],
        explanationDe:
          "Die Speisekarte wurde verkleinert: Statt zwanzig Gerichten gibt es jeden Abend ein regionales Drei-Gänge-Menü.",
        explanationEn:
          "The menu was reduced to a single regional three-course dinner instead of twenty dishes.",
        evidenceQuote: "Statt zwanzig verschiedenen Gerichten gibt es jeden Abend ein regionales Drei-Gänge-Menü mit Käse, Brot und Gemüse aus dem Tal",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q52",
        number: 52,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Das Abendessen auf der Hütte wird auf Wunsch auch ohne Fleisch serviert.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["ernährung", "vegetarisch"],
        explanationDe:
          "Kaspar Meier erwähnt ausdrücklich, dass das Menü auf Wunsch immer auch vegetarisch angeboten wird.",
        explanationEn:
          "The evening menu is always available in a vegetarian version upon request.",
        evidenceQuote: "auf Wunsch immer auch vegetarisch.",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q53",
        number: 53,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Fast alle Wochenendgäste bringen heute professionelle Bergausrüstung und Regenjacken mit.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["sicherheit", "kleidung", "wetter"],
        explanationDe:
          "Er berichtet, dass fast jedes Wochenende schlecht ausgerüstete Gäste in Turnschuhen und ohne Regenjacke ankommen.",
        explanationEn:
          "Almost every weekend poorly equipped visitors arrive wearing sneakers and no rain jacket.",
        evidenceQuote: "Manche starten in Turnschuhen und ohne Regenjacke, weil es im Tal morgens sonnig war.",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q54",
        number: 54,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Jeden Morgen informiert das Hüttenteam die Gäste über das aktuelle Wetter.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["wetter", "beratung"],
        explanationDe:
          "Sie hängen jeden Morgen den Wetterbericht gut sichtbar an die Tür und beraten die Gäste persönlich.",
        explanationEn:
          "Every morning they post the weather forecast on the door and advise guests before they descend.",
        evidenceQuote: "Deshalb hängen wir jeden Morgen den aktuellen Wetterbericht gut sichtbar an die Tür und beraten alle Gäste persönlich vor dem Abstieg.",
        audioClipId: "e6-ht2-clip",
      },
      {
        id: "e6-q55",
        number: 55,
        subtest: "hoeren_t2",
        examId: "exam-6",
        realmId: 5,
        prompt: "Der Hüttenwirt empfiehlt Wanderern, auf den markierten Wegen zu bleiben.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail"],
        topicTags: ["naturschutz", "wandern"],
        explanationDe:
          "Um empfindliche Pflanzen und Wildtiere zu schützen, sollen alle auf den markierten Wegen bleiben.",
        explanationEn:
          "He asks visitors to stay on marked trails to protect sensitive alpine flora and wildlife.",
        evidenceQuote: "Außerdem sollten alle auf den markierten Wegen bleiben, damit empfindliche Alpenpflanzen und Wildtiere geschützt sind.",
        audioClipId: "e6-ht2-clip",
      },
    ],
  },

  hoerenT3: {
    subtest: "hoeren_t3",
    id: "e6-ht3",
    title: "Hörverstehen, Teil 3",
    instructionsDe:
      "Sie hören fünf kurze Ansagen und Nachrichten. Sie hören jeden Text zweimal. Entscheiden Sie, ob die Aussagen 56 bis 60 richtig oder falsch sind.",
    playLimitExam: 2,
    clips: [
      {
        id: "e6-ht3-c1",
        title: "Durchsage am Flughafen",
        contextLabel: "Flughafen – Gepäckausgabe",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Flughafenansage",
            voice: "de-DE-KillianNeural",
            text: "Wichtige Information für die Fluggäste aus Lissabon, Flugnummer LH 1167: Wegen eines technischen Defekts an Gepäckband 4 wird Ihr Gepäck heute ausnahmsweise auf Band 7 ausgegeben. Kinderwagen und Sperrgepäck finden Sie wie gewohnt am Sonderschalter direkt neben dem Ausgang. Wir bitten um noch etwas Geduld und wünschen Ihnen einen angenehmen Aufenthalt.",
          },
        ],
      },
      {
        id: "e6-ht3-c2",
        title: "Anrufbeantworter der Arztpraxis",
        contextLabel: "Arztpraxis – Sprechzeiten",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Arztpraxis",
            voice: "de-AT-IngridNeural",
            text: "Grüß Gott, Sie sind verbunden mit der Ordination Dr. Moser. Diese Woche bleibt unsere Praxis wegen einer Fortbildung am Donnerstag und Freitag geschlossen. Die Vertretung übernimmt in dringenden Fällen Dr. Wagner in der Hauptstraße 22, Telefon 01 512 44 80. Ab Montag um 8 Uhr sind wir wieder regulär für Sie erreichbar. Bei schweren Notfällen wählen Sie bitte die Rettung 144.",
          },
        ],
      },
      {
        id: "e6-ht3-c3",
        title: "Mitteilung der Stadtwerke",
        contextLabel: "Abfallberatung – Sperrmüll",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Stadtwerke",
            voice: "de-DE-ConradNeural",
            text: "Guten Tag, hier ist die Abfallberatung der Stadt. Wir bestätigen Ihre Sperrmüllabholung für kommenden Mittwoch ab 6 Uhr 30. Bitte stellen Sie Ihre Möbel erst am Dienstagabend nach 19 Uhr gut sichtbar an den Straßenrand. Denken Sie daran, dass Kühlschränke und alte Fernseher nicht beim normalen Sperrmüll mitgenommen werden – diese geben Sie bitte kostenlos beim Wertstoffhof ab.",
          },
        ],
      },
      {
        id: "e6-ht3-c4",
        title: "Supermarkt-Durchsage",
        contextLabel: "Supermarkt – Wochenangebot",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "CH",
        segments: [
          {
            speaker: "Marktleitung",
            voice: "de-CH-LeniNeural",
            text: "Liebe Kundinnen und Kunden, noch bis morgen Abend erhalten Sie in unserer Obst- und Gemüseabteilung alle frischen Erdbeeren aus der Region mit zwanzig Prozent Rabatt. Außerdem möchten wir Sie darauf hinweisen, dass unsere Bäckereitheke heute wegen Reinigungsarbeiten bereits um 19 Uhr schließt. Die normalen Kassen bleiben wie gewohnt bis 21 Uhr für Sie geöffnet.",
          },
        ],
      },
      {
        id: "e6-ht3-c5",
        title: "Durchsage im Konzerthaus",
        contextLabel: "Kulturzentrum – Programmänderung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Abendleitung",
            voice: "de-DE-FlorianMultilingualNeural",
            text: "Verehrtes Publikum, willkommen im Konzerthaus. Aufgrund einer Verspätung im Flugverkehr trifft der Solist erst in wenigen Minuten ein. Das Konzert beginnt deshalb etwa zwanzig Minuten später als geplant, also um 20 Uhr 20. Die Pause entfällt dafür leider. Unser Café im Foyer bleibt bis zum Konzertbeginn geöffnet. Vielen Dank für Ihr Verständnis!",
          },
        ],
      },
    ],
    items: [
      {
        id: "e6-q56",
        number: 56,
        subtest: "hoeren_t3",
        examId: "exam-6",
        realmId: 5,
        prompt: "Die Passagiere aus Lissabon müssen ihr Gepäck heute an einem anderen Band abholen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["flughafen", "gepäck", "ansage"],
        explanationDe:
          "Wegen eines technischen Defekts an Band 4 kommt das Gepäck aus Lissabon heute auf Band 7.",
        explanationEn:
          "Due to a fault on belt 4, luggage from Lisbon is delivered on belt 7.",
        evidenceQuote: "Wegen eines technischen Defekts an Gepäckband 4 wird Ihr Gepäck heute ausnahmsweise auf Band 7 ausgegeben.",
        audioClipId: "e6-ht3-c1",
      },
      {
        id: "e6-q57",
        number: 57,
        subtest: "hoeren_t3",
        examId: "exam-6",
        realmId: 5,
        prompt: "Die Praxis von Dr. Moser ist diese Woche nur am Freitag geschlossen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["arzt", "öffnungszeiten"],
        explanationDe:
          "Die Praxis ist sowohl am Donnerstag als auch am Freitag wegen einer Fortbildung geschlossen.",
        explanationEn:
          "The doctor's office is closed on both Thursday and Friday for training.",
        evidenceQuote: "Diese Woche bleibt unsere Praxis wegen einer Fortbildung am Donnerstag und Freitag geschlossen.",
        audioClipId: "e6-ht3-c2",
      },
      {
        id: "e6-q58",
        number: 58,
        subtest: "hoeren_t3",
        examId: "exam-6",
        realmId: 5,
        prompt: "Alte Fernseher werden beim normalen Sperrmüll direkt mit abgeholt.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["sperrmüll", "abfall", "haushalt"],
        explanationDe:
          "Kühlschränke und alte Fernseher werden nicht mitgenommen; man muss sie kostenlos beim Wertstoffhof abgeben.",
        explanationEn:
          "Fridges and old TVs are not picked up with bulky waste and must be taken to the recycling center.",
        evidenceQuote: "Denken Sie daran, dass Kühlschränke und alte Fernseher nicht beim normalen Sperrmüll mitgenommen werden",
        audioClipId: "e6-ht3-c3",
      },
      {
        id: "e6-q59",
        number: 59,
        subtest: "hoeren_t3",
        examId: "exam-6",
        realmId: 5,
        prompt: "Heute schließt der gesamte Supermarkt schon um 19 Uhr.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["supermarkt", "öffnungszeiten"],
        explanationDe:
          "Nur die Bäckereitheke schließt um 19 Uhr; die normalen Kassen bleiben bis 21 Uhr geöffnet.",
        explanationEn:
          "Only the bakery counter closes at 7 PM; the main checkouts remain open until 9 PM.",
        evidenceQuote: "Die normalen Kassen bleiben wie gewohnt bis 21 Uhr für Sie geöffnet.",
        audioClipId: "e6-ht3-c4",
      },
      {
        id: "e6-q60",
        number: 60,
        subtest: "hoeren_t3",
        examId: "exam-6",
        realmId: 5,
        prompt: "Das Konzert fängt später an, und es gibt heute keine Pause.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv"],
        topicTags: ["konzert", "verspätung"],
        explanationDe:
          "Das Konzert beginnt zwanzig Minuten später um 20:20 Uhr, und die Pause entfällt dafür.",
        explanationEn:
          "The concert starts twenty minutes late at 8:20 PM and the intermission is cancelled.",
        evidenceQuote: "Das Konzert beginnt deshalb etwa zwanzig Minuten später als geplant, also um 20 Uhr 20. Die Pause entfällt dafür leider.",
        audioClipId: "e6-ht3-c5",
      },
    ],
  },

  schreiben: {
    id: "e6-schreiben",
    examId: "exam-6",
    realmId: 4,
    title: "Gemeinsames Gartenprojekt im Innenhof",
    register: "halbformell",
    contextDe:
      "In Ihrem Mehrfamilienhaus gibt es einen großen Innenhof, der bisher kaum genutzt wird. Zusammen mit zwei Nachbarinnen möchten Sie dort im Frühling Kräuterbeete und eine kleine Sitzecke anlegen.",
    stimulusTextDe:
      "Nachricht von Ihrem Nachbarn Herrn Bergmann (Hausgemeinschaft):\n„Hallo zusammen! Die Hausverwaltung hat grundsätzlich nichts dagegen, wenn wir den Innenhof gemeinsam verschönern. Vielleicht könnten wir uns bald treffen und die ersten Ideen sammeln. Wer hat Lust, mitzumachen oder Werkzeug beizusteuern? Beste Grüße, Peter Bergmann“",
    instructionsDe:
      "Antworten Sie Herrn Bergmann und den anderen Nachbarn in einer freundlichen, halbformellen E-Mail. Bearbeiten Sie alle vier Punkte unten (ca. 120–180 Wörter).",
    leitpunkte: [
      "Sagen Sie, warum Ihnen die Idee eines gemeinsamen Hofgartens gut gefällt.",
      "Schlagen Sie konkret vor, was Sie anpflanzen oder aufstellen möchten.",
      "Erklären Sie, wie Sie selbst helfen können (Zeit, Material oder Werkzeug).",
      "Schlagen Sie einen Termin und Ort für ein erstes kurzes Treffen vor.",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Lieber Herr Bergmann, liebe Nachbarinnen und Nachbarn,",
      "ich finde die Idee, unseren Innenhof gemeinsam zu gestalten, ganz großartig!",
      "Besonders schön fände ich es, wenn wir … anlegen könnten.",
      "Außerdem wäre eine kleine Sitzecke mit … sehr einladend.",
      "Ich könnte mich gern um … kümmern und … mitbringen.",
      "Wie wäre es, wenn wir uns am … um … Uhr im Hof treffen?",
      "Geben Sie mir bitte kurz Bescheid, ob dieser Termin bei Ihnen passt.",
      "Herzliche Grüße aus dem … Stock,",
    ],
    musterloesungDe:
      "Lieber Herr Bergmann, liebe Nachbarinnen und Nachbarn,\n\nvielen Dank für Ihre Nachricht! Ich finde die Idee, unseren Innenhof gemeinsam zu verschönern, wirklich großartig. Bisher wirkt der Hof ziemlich grau, dabei könnten wir dort im Sommer einen tollen grünen Treffpunkt für das ganze Haus schaffen.\n\nAm besten fände ich zwei Hochbeete mit frischen Kräutern wie Rosmarin, Minze und Petersilie sowie ein paar Sonnenblumen am Rand. Zusätzlich könnten wir eine einfache Holzbank in die sonnige Ecke stellen, damit sich alle dort ein wenig ausruhen können.\n\nIch helfe natürlich sehr gern mit: Aus meinem Keller kann ich Gießkannen, Handschuhe und etwas Blumenerde mitbringen. Außerdem habe ich unter der Woche abends meistens Zeit zum Gießen.\n\nWie wäre es, wenn wir uns am kommenden Samstag um 11 Uhr direkt im Innenhof treffen, um alles kurz zu besprechen? Geben Sie mir bitte kurz Bescheid, ob Ihnen dieser Termin passt.\n\nHerzliche Grüße aus dem zweiten Stock\nLukas Weber",
  },

  sprechen: {
    id: "e6-sprechen",
    examId: "exam-6",
    realmId: 7,
    title: "Haustiere in der Stadt & Kleidertausch-Party planen",
    part1Topics: [
      "Name, Herkunft und wie lange Sie schon hier leben",
      "Beruf, Studium oder aktuelle Kurse",
      "Sprachen im Alltag und im Beruf",
      "Wohnen, Nachbarschaft und Alltag",
      "Urlaubswünsche und Pläne für die nächste Zeit",
    ],
    part2: {
      topicDe: "Haustiere in der Stadt",
      candidateACard: {
        titleDe: "Haustiere in der Stadt – Text A",
        authorRole: "Julia, 29, Buchhändlerin",
        statementDe:
          "„Seit ich einen kleinen Hund habe, bin ich jeden Tag bei jedem Wetter draußen und komme viel öfter mit meinen Nachbarn ins Gespräch. Gerade in einer anonymen Großstadt tut das unheimlich gut. Natürlich bedeutet ein Tier viel Verantwortung und Kosten, aber ich möchte es nicht mehr missen.“",
        guidingPoints: [
          "Was erzählt Julia über das Leben mit ihrem Hund in der Stadt?",
          "Hatten oder haben Sie selbst ein Haustier?",
          "Welche Vorteile und Nachteile haben Haustiere in einer Mietwohnung?",
        ],
      },
      candidateBCard: {
        titleDe: "Haustiere in der Stadt – Text B",
        authorRole: "Thomas, 46, Lehrer",
        statementDe:
          "„Ich mag Tiere eigentlich gern, aber viele Großstadtwohnungen sind einfach zu klein für einen Hund. Wenn ein Tier acht Stunden am Tag allein zu Hause bleiben muss, finde ich das nicht fair. Außerdem gibt es in unserem Viertel viel zu wenige Parks, in denen Hunde frei laufen dürfen.“",
        guidingPoints: [
          "Warum ist Thomas bei Hunden in der Stadt skeptisch?",
          "Brauchen Haustiere immer einen Garten oder geht es auch in der Wohnung?",
          "Worauf sollte man achten, bevor man sich ein Tier anschafft?",
        ],
      },
    },
    part3: {
      taskDe: "Eine Kleidertausch-Party organisieren",
      situationDe:
        "Viele Menschen haben Kleidung im Schrank, die sie kaum noch tragen. Sie und Ihre Gesprächspartnerin bzw. Ihr Gesprächspartner möchten am nächsten Wochenende im Nachbarschaftstreff eine kostenlose Kleidertausch-Party organisieren.",
      checklistDe: [
        "Wann genau soll die Party stattfinden und wie lange dauert sie?",
        "Wie laden Sie Freundinnen, Freunde und Nachbarn ein?",
        "Welche Kleidung darf mitgebracht werden (z. B. sauber, heile, nach Größe sortiert)?",
        "Wie richten Sie den Raum ein (Tische, Kleiderstangen, Spiegel)?",
        "Gibt es Getränke, Kaffee oder kleine Snacks?",
        "Was passiert am Ende mit der Kleidung, die übrig bleibt?",
      ],
    },
    redemittel: {
      part1: [
        "Ich heiße … und lebe seit … in …",
        "Im Alltag spreche ich meistens …, aber bei der Arbeit brauche ich auch …",
        "Besonders gern verbringe ich meine Freizeit mit …",
        "Für meinen nächsten Urlaub wünsche ich mir …",
        "In meiner Nachbarschaft gefällt mir besonders, dass …",
      ],
      part2: [
        "In meinem Text geht es um die Frage, ob …",
        "Der Autor / Die Autorin betont, dass …",
        "Meiner Meinung nach stimmt das (nur zum Teil), weil …",
        "Aus eigener Erfahrung kann ich sagen, dass …",
        "Man muss natürlich auch daran denken, dass …",
        "Wie stehst du zu diesem Thema?",
      ],
      part3: [
        "Wollen wir zuerst den Tag und die Uhrzeit festlegen?",
        "Ich schlage vor, dass wir die Kleidung vorher nach Größe sortieren.",
        "Das ist praktisch! Und wir sollten noch einen großen Spiegel organisieren.",
        "Die übrig gebliebenen Sachen könnten wir an eine Kleiderkammer spenden.",
        "Wenn du die Einladung teilst, kümmere ich mich um Kaffee und Kuchen.",
        "Prima, dann haben wir an alles Wichtige gedacht!",
      ],
    },
  },
};
