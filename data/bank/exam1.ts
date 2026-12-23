import type { MockExam, TextOption } from "../../shared/types.ts";

const e1LesenT1Headings: TextOption[] = [
  { key: "a", text: "Gebrauchte Elektrogeräte gemeinsam reparieren statt wegwerfen" },
  { key: "b", text: "Autovermietung am Bahnhof wird im nächsten Jahr teurer" },
  { key: "c", text: "Flexible Autonutzung ohne eigenes Fahrzeug im Wohnviertel" },
  { key: "d", text: "Neue Regeln für den Anbau von Gemüse im Schrebergarten" },
  { key: "e", text: "Schlafend ans Ziel: Nachtverbindungen gewinnen wieder an Beliebtheit" },
  { key: "f", text: "Ehrenamtliche unterstützen Kinder beim Entdecken von Büchern" },
  { key: "g", text: "Warum immer mehr Pendler auf das Fahrrad umsteigen" },
  { key: "h", text: "Frische Kräuter selbst auf wenig Platz zu Hause ziehen" },
  { key: "i", text: "Stadtbibliothek verlängert ihre Öffnungszeiten am Wochenende" },
  { key: "j", text: "Professionelle Handwerker bieten günstige Hausbesuche an" },
];

const e1LesenT3Options: TextOption[] = [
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

const e1SbT2WordBank: TextOption[] = [
  { key: "a", text: "Anmeldung" },
  { key: "b", text: "besteht" },
  { key: "c", text: "durchführen" },
  { key: "d", text: "erfahren" },
  { key: "e", text: "gebührenfrei" },
  { key: "f", text: "geeignet" },
  { key: "g", text: "Gelegenheit" },
  { key: "h", text: "Hinweis" },
  { key: "i", text: "interessiere" },
  { key: "j", text: "kostenpflichtig" },
  { key: "k", text: "möglich" },
  { key: "l", text: "Rückmeldung" },
  { key: "m", text: "Teilnahme" },
  { key: "n", text: "vorausgesetzt" },
  { key: "o", text: "Zusatzkosten" },
];

const rfOptions: TextOption[] = [
  { key: "richtig", text: "richtig" },
  { key: "falsch", text: "falsch" },
];

export const exam1: MockExam = {
  id: "exam-1",
  order: 1,
  titleDe: "Modelltest 1: Der Weg nach Bruchtal",
  realmName: "Bruchtal",
  subtitleEn: "Complete 300-point telc B1 mock exam — Everyday Life, Work & Mobility",

  lesenT1: {
    subtest: "lesen_t1",
    id: "e1-lt1",
    title: "Leseverstehen, Teil 1",
    instructionsDe:
      "Lesen Sie die fünf Texte und entscheiden Sie, welche Überschrift (a–j) am besten zu jedem Text passt. Sie können jede Überschrift nur einmal verwenden.",
    headings: e1LesenT1Headings,
    texts: [
      {
        id: "e1-lt1-t1",
        body: "In vielen deutschen Städten steht ein privates Auto durchschnittlich über 20 Stunden am Tag ungenutzt am Straßenrand. Deshalb entscheiden sich immer mehr Haushalte für ein geteiltes Fahrzeug in ihrer Nachbarschaft. Über eine Smartphone-App lassen sich Kleinwagen, Kombis oder Transporter stundenweise reservieren und direkt an festen Stationen abholen. Versicherung, Wartung und Tanken sind in den Nutzungsgebühren bereits enthalten. Wer nur gelegentlich am Wochenende aufs Land fährt oder schwere Einkäufe transportiert, spart auf diese Weise mehrere Tausend Euro im Jahr und gibt gleichzeitig wertvollen Parkraum für Fahrräder und Grünflächen frei.",
      },
      {
        id: "e1-lt1-t2",
        body: "Ob der Toaster nicht mehr heizt, die Kaffeemaschine tropft oder ein Stuhlbein wackelt: Im Viertel „Neustadt“ landen solche Alltagsgegenstände längst nicht mehr sofort im Müll. Jeden zweiten Samstag öffnen Ehrenamtliche die Türen des Gemeindehauses und laden zum gemeinsamen Basteln ein. Besucher bringen ihre defekten Sachen mit und suchen zusammen mit erfahrenen Technikfans nach dem Fehler. Werkzeug, Lötkolben und Kaffee stehen bereit, bezahlt wird lediglich eine kleine Spende für die Ersatzteile. Neben dem Umweltschutz schätzen viele Gäste vor allem die freundliche Atmosphäre und den praktischen Austausch untereinander.",
      },
      {
        id: "e1-lt1-t3",
        body: "Nach Jahren des Rückgangs erleben europäische Bahnreisen über Nacht einen deutlichen Aufschwung. Abends in Hamburg, München oder Wien einsteigen, im Liegewagen die Augen schließen und morgens ausgeruht mitten in Paris, Mailand oder Amsterdam ankommen – dieses Konzept überzeugt vor allem umweltbewusste Urlauber und Geschäftsreisende. Neue Waggons bieten abschließbare Abteile, Steckdosen am Bett und ein einfaches Frühstück vor der Ankunft. Zwar sind die Tickets auf beliebten Strecken oft Wochen im Voraus ausgebucht, doch Reisende schätzen die entspannte Alternative zum frühen Flughafenstress und zu kurzen Flügen.",
      },
      {
        id: "e1-lt1-t4",
        body: "Selbst wer keinen eigenen Garten besitzt, muss auf aromatisches Grün in der Küche nicht verzichten. Basilikum, Petersilie, Schnittlauch und Rosmarin wachsen auch in schmalen Kästen am Balkongeländer oder auf einer sonnigen Fensterbank zuverlässig. Wichtig sind eine gute Erde, kleine Löcher im Topfboden gegen Staunässe und regelmäßiges Gießen an heißen Sommertagen. Mediterrane Sorten wie Thymian bevorzugen einen sehr hellen Platz, während Minze auch im Halbschatten gedeiht. Wer die Triebe regelmäßig mit einer Schere kürzt, sorgt dafür, dass die Pflanzen kräftig bleiben und den ganzen Sommer über frische Blätter liefern.",
      },
      {
        id: "e1-lt1-t5",
        body: "Lesen ist die Grundlage für den Erfolg in fast allen Schulfächern, doch nicht jedes Kind hat zu Hause genügend Zeit oder Ruhe zum Üben. Deshalb engagieren sich im Rahmen des Projekts „Wortbrücke“ rund 80 ältere Bürgerinnen und Bürger an örtlichen Grundschulen. Einmal pro Woche treffen sie sich mit ein bis zwei Schülern in einer gemütlichen Ecke der Schulbibliothek. Gemeinsam werden spannende Geschichten ausgesucht, schwierige Wörter erklärt und kleine Fragen zum Inhalt besprochen. Lehrkräfte berichten, dass die Kinder durch diese persönliche Zuwendung deutlich selbstbewusster laut vorlesen und mehr Freude an Literatur entwickeln.",
      },
    ],
    items: [
      {
        id: "e1-q1",
        number: 1,
        subtest: "lesen_t1",
        examId: "exam-1",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 1?",
        options: e1LesenT1Headings,
        answer: "c",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["mobilität", "carsharing", "alltag"],
        explanationDe:
          "Text 1 beschreibt, wie man über eine App bedarfsorientiert ein geteiltes Auto im eigenen Viertel bucht, ohne ein eigenes Fahrzeug zu besitzen. Das entspricht genau Überschrift c.",
        explanationEn:
          "Text 1 explains how residents reserve a shared neighborhood car by app instead of owning one, matching heading c.",
        evidenceQuote:
          "Deshalb entscheiden sich immer mehr Haushalte für ein geteiltes Fahrzeug in ihrer Nachbarschaft.",
        passageId: "e1-lt1-t1",
      },
      {
        id: "e1-q2",
        number: 2,
        subtest: "lesen_t1",
        examId: "exam-1",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 2?",
        options: e1LesenT1Headings,
        answer: "a",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["repair-café", "nachhaltigkeit", "ehrenamt"],
        explanationDe:
          "Im Text geht es um ein Repair-Café, in dem Besucher defekte Alltags- und Elektrogeräte gemeinsam mit Ehrenamtlichen reparieren, statt sie wegzuwerfen (Überschrift a). Professionelle bezahlte Hausbesuche (j) werden nicht angeboten.",
        explanationEn:
          "The text describes a volunteer Repair Café where people repair broken household appliances together instead of throwing them away (heading a), not paid home visits by tradespeople (j).",
        evidenceQuote:
          "Besucher bringen ihre defekten Sachen mit und suchen zusammen mit erfahrenen Technikfans nach dem Fehler.",
        passageId: "e1-lt1-t2",
      },
      {
        id: "e1-q3",
        number: 3,
        subtest: "lesen_t1",
        examId: "exam-1",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 3?",
        options: e1LesenT1Headings,
        answer: "e",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["reisen", "nachtzug", "verkehr"],
        explanationDe:
          "Text 3 berichtet vom Comeback der Nachtzüge in Europa: Reisende schlafen im Zug und erreichen morgens ihr Ziel. Das fasst Überschrift e treffend zusammen.",
        explanationEn:
          "Text 3 reports on the revival of overnight trains in Europe where travelers sleep on board and wake up at their destination, matching heading e.",
        evidenceQuote:
          "Nach Jahren des Rückgangs erleben europäische Bahnreisen über Nacht einen deutlichen Aufschwung.",
        passageId: "e1-lt1-t3",
      },
      {
        id: "e1-q4",
        number: 4,
        subtest: "lesen_t1",
        examId: "exam-1",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 4?",
        options: e1LesenT1Headings,
        answer: "h",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["wohnen", "balkon", "kräuter"],
        explanationDe:
          "Der Text gibt Tipps, wie man auch ohne Garten auf dem Balkon oder der Fensterbank frische Kräuter anbaut (Überschrift h). Von Regeln für Schrebergärten (d) ist keine Rede.",
        explanationEn:
          "Text 4 explains how to grow fresh herbs on a balcony or windowsill without a garden (heading h), not rules for allotment gardens (d).",
        evidenceQuote:
          "Basilikum, Petersilie, Schnittlauch und Rosmarin wachsen auch in schmalen Kästen am Balkongeländer oder auf einer sonnigen Fensterbank zuverlässig.",
        passageId: "e1-lt1-t4",
      },
      {
        id: "e1-q5",
        number: 5,
        subtest: "lesen_t1",
        examId: "exam-1",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 5?",
        options: e1LesenT1Headings,
        answer: "f",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["bildung", "ehrenamt", "kinder"],
        explanationDe:
          "Text 5 stellt ein Ehrenamtsprojekt vor, bei dem ältere Menschen Grundschulkindern beim Lesen helfen (Überschrift f). Längere Öffnungszeiten der Stadtbibliothek (i) werden nicht erwähnt.",
        explanationEn:
          "Text 5 features older volunteers helping primary school children practice reading and enjoy books (heading f), not extended public library hours (i).",
        evidenceQuote:
          "Deshalb engagieren sich im Rahmen des Projekts „Wortbrücke“ rund 80 ältere Bürgerinnen und Bürger an örtlichen Grundschulen.",
        passageId: "e1-lt1-t5",
      },
    ],
  },

  lesenT2: {
    subtest: "lesen_t2",
    id: "e1-lt2",
    title: "Leseverstehen, Teil 2",
    instructionsDe:
      "Lesen Sie den Text und die Aufgaben 6 bis 10. Kreuzen Sie bei jeder Aufgabe die richtige Lösung (a, b oder c) an.",
    article: {
      id: "e1-lt2-article",
      title: "Vier Tage Arbeit, drei Tage frei: Ein Modell mit Zukunft?",
      body: "Vor gut einem Jahr starteten in Deutschland 45 mittelständische Unternehmen ein viel beachtetes Pilotprojekt: Sie reduzierten die Wochenarbeitszeit ihrer Beschäftigten von 40 auf rund 32 bis 35 Stunden – bei vollem Gehalt. Die Idee stammte aus Großbritannien, wo ein ähnlicher Versuch zuvor große Aufmerksamkeit geweckt hatte. Beteiligt waren Firmen aus ganz unterschiedlichen Branchen, darunter Softwareentwickler, Handwerksbetriebe, Marketingagenturen und eine kleine Bäckerei. Alle Betriebe verpflichteten sich dazu, die Erfahrungen ihrer Belegschaft regelmäßig und ehrlich auszuwerten.\n\nBegleitet wurde das Experiment von Wissenschaftlerinnen der Universität Münster, die regelmäßig Daten zu Produktivität, Gesundheit und Zufriedenheit sammelten. Um die gleiche Arbeit in weniger Stunden zu schaffen, mussten viele Teams ihre Abläufe grundlegend überdenken. Lange Routinebesprechungen wurden verkürzt oder durch knappe schriftliche Updates ersetzt, und es wurden feste Zeiten eingeführt, in denen konzentriert und ohne ständige E-Mail-Benachrichtigungen gearbeitet werden konnte. Zudem übernahmen digitale Werkzeuge einen Teil der einfachen Verwaltungsaufgaben, sodass mehr Energie für wichtige Kernprojekte blieb.\n\nDie Ergebnisse nach zwölf Monaten fielen überraschend positiv aus. In über zwei Dritteln der teilnehmenden Betriebe sank die Zahl der Krankheitstage spürbar, und die Mitarbeitenden berichteten von besserem Schlaf sowie weniger Stress. Besonders Eltern und Beschäftigte, die Angehörige pflegen, lobten den zusätzlichen freien Tag, weil sich Arzttermine, Behördengänge und Familienzeit deutlich entspannter planen ließen. Auch für die Unternehmen selbst gab es Vorteile: Offene Stellen konnten schneller besetzt werden, da die Zahl der Bewerbungen in einigen Betrieben um mehr als die Hälfte anstieg.\n\nTrotzdem verlief der Test nicht überall reibungslos. Einige Betriebe mussten das Projekt vorzeitig abbrechen oder auf ein flexibleres Modell umstellen. In einem Handwerksbetrieb mit festem Kundenkontakt zeigte sich etwa, dass ein freier Freitag nicht für alle Kunden akzeptabel war. Dort arbeiteten die Teams schließlich im Wechsel, sodass die Werkstatt weiterhin fünf Tage pro Woche geöffnet blieb. Auch die Forscherinnen warnen vor übertriebenen Erwartungen: Nicht jede Branche lasse sich problemlos umstellen, und in manchen Unternehmen stieg der Zeitdruck an den verbleibenden vier Arbeitstagen deutlich an.\n\nMehr als 70 Prozent der beteiligten Firmen wollen das verkürzte Arbeitszeitmodell dennoch fortführen oder leicht anpassen. Fachleute gehen davon aus, dass die Vier-Tage-Woche zwar nicht kurzfristig zum allgemeinen Standard wird, die Debatte über flexiblere Arbeitszeiten in Deutschland aber nachhaltig verändert hat. Entscheidend sei, dass Betriebe gemeinsam mit ihren Mitarbeitenden individuelle Lösungen finden, statt starre Regeln aus anderen Branchen einfach zu übernehmen.",
    },
    items: [
      {
        id: "e1-q6",
        number: 6,
        subtest: "lesen_t2",
        examId: "exam-1",
        realmId: 4,
        prompt: "Was war das Besondere an dem deutschen Pilotprojekt?",
        options: [
          { key: "a", text: "Die Arbeitszeit wurde gekürzt, ohne dass die Löhne sanken." },
          { key: "b", text: "Nur große internationale Konzerne durften teilnehmen." },
          { key: "c", text: "Die Beschäftigten mussten an vier Tagen zehn Stunden täglich arbeiten." },
        ],
        answer: "a",
        grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
        topicTags: ["arbeitswelt", "vier-tage-woche", "gesellschaft"],
        explanationDe:
          "Im ersten Absatz steht, dass die 45 mittelständischen Unternehmen die Wochenarbeitszeit auf 32 bis 35 Stunden reduzierten – und zwar bei vollem Gehalt.",
        explanationEn:
          "The first paragraph states that the 45 medium-sized firms reduced weekly hours to 32–35 hours at full pay.",
        evidenceQuote:
          "Sie reduzierten die Wochenarbeitszeit ihrer Beschäftigten von 40 auf rund 32 bis 35 Stunden – bei vollem Gehalt.",
        passageId: "e1-lt2-article",
      },
      {
        id: "e1-q7",
        number: 7,
        subtest: "lesen_t2",
        examId: "exam-1",
        realmId: 4,
        prompt: "Wie gelang es vielen Teams, ihre Aufgaben in kürzerer Zeit zu erledigen?",
        options: [
          { key: "a", text: "Sie stellten sofort zusätzliche Teilzeitkräfte ein." },
          { key: "b", text: "Sie strafften Meetings und führten störungsfreie Arbeitsphasen ein." },
          { key: "c", text: "Sie verzichteten komplett auf jede schriftliche Kommunikation." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "passiv", "wortschatz_beruf"],
        topicTags: ["arbeitswelt", "produktivität", "organisation"],
        explanationDe:
          "Laut Absatz 2 wurden lange Routinebesprechungen verkürzt und feste Zeiten für konzentriertes Arbeiten ohne ständige E-Mail-Benachrichtigungen eingeführt.",
        explanationEn:
          "Paragraph 2 says routine meetings were shortened (or replaced with brief written updates) and focused work periods without constant email alerts were introduced.",
        evidenceQuote:
          "Lange Routinebesprechungen wurden verkürzt oder durch knappe schriftliche Updates ersetzt, und es wurden feste Zeiten eingeführt, in denen konzentriert und ohne ständige E-Mail-Benachrichtigungen gearbeitet werden konnte.",
        passageId: "e1-lt2-article",
      },
      {
        id: "e1-q8",
        number: 8,
        subtest: "lesen_t2",
        examId: "exam-1",
        realmId: 4,
        prompt: "Welchen Vorteil erlebten die Unternehmen selbst während des Projekts?",
        options: [
          { key: "a", text: "Ihre Miet- und Energiekosten sanken um mehr als die Hälfte." },
          { key: "b", text: "Alle Beschäftigten verzichteten freiwillig auf ihren Jahresurlaub." },
          { key: "c", text: "Sie bekamen deutlich mehr Bewerbungen und fanden leichter Personal." },
        ],
        answer: "c",
        grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
        topicTags: ["arbeitswelt", "personal", "studie"],
        explanationDe:
          "In Absatz 3 wird erklärt, dass offene Stellen schneller besetzt werden konnten, weil sich in manchen Betrieben über die Hälfte mehr Menschen bewarben.",
        explanationEn:
          "Paragraph 3 explains that vacancies were filled faster because applications rose by more than half in some participating companies.",
        evidenceQuote:
          "Offene Stellen konnten schneller besetzt werden, da die Zahl der Bewerbungen in einigen Betrieben um mehr als die Hälfte anstieg.",
        passageId: "e1-lt2-article",
      },
      {
        id: "e1-q9",
        number: 9,
        subtest: "lesen_t2",
        examId: "exam-1",
        realmId: 4,
        prompt: "Welches Problem trat in dem genannten Handwerksbetrieb auf?",
        options: [
          { key: "a", text: "Die Mitarbeitenden wollten lieber wieder fünf Tage im Büro sitzen." },
          { key: "b", text: "Ein geschlossener Freitag passte nicht zu den Erwartungen aller Kunden." },
          { key: "c", text: "Die Universität Münster zog ihre wissenschaftliche Begleitung zurück." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
        topicTags: ["handwerk", "kundenservice", "arbeitszeit"],
        explanationDe:
          "Im vierten Absatz steht, dass ein freier Freitag bei festem Kundenkontakt nicht für alle Kunden akzeptabel war, weshalb das Team schließlich im Wechsel arbeitete.",
        explanationEn:
          "Paragraph 4 reports that having Friday off was not acceptable to all customers, so the workshop switched to rotating shifts to stay open five days a week.",
        evidenceQuote:
          "In einem Handwerksbetrieb mit festem Kundenkontakt zeigte sich etwa, dass ein freier Freitag nicht für alle Kunden akzeptabel war.",
        passageId: "e1-lt2-article",
      },
      {
        id: "e1-q10",
        number: 10,
        subtest: "lesen_t2",
        examId: "exam-1",
        realmId: 4,
        prompt: "Wie fällt das Fazit des Artikels aus?",
        options: [
          { key: "a", text: "Das Modell wird schon nächstes Jahr für alle Firmen gesetzlich Pflicht." },
          { key: "b", text: "Die Mehrheit der Firmen möchte das Modell beibehalten oder leicht anpassen." },
          { key: "c", text: "Die meisten Betriebe kehrten wegen des Zeitdrucks zur 40-Stunden-Woche zurück." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
        topicTags: ["arbeitswelt", "zukunft", "flexibilität"],
        explanationDe:
          "Im letzten Absatz heißt es, dass mehr als 70 Prozent der beteiligten Firmen das verkürzte Modell fortführen oder leicht anpassen wollen.",
        explanationEn:
          "The final paragraph states that over 70% of participating companies plan to continue or slightly adapt the reduced-hours model.",
        evidenceQuote:
          "Mehr als 70 Prozent der beteiligten Firmen wollen das verkürzte Arbeitszeitmodell dennoch fortführen oder leicht anpassen.",
        passageId: "e1-lt2-article",
      },
    ],
  },

  lesenT3: {
    subtest: "lesen_t3",
    id: "e1-lt3",
    title: "Leseverstehen, Teil 3",
    instructionsDe:
      "Lesen Sie die Situationen (11–20) und die Anzeigen (a–l). Finden Sie für jede Situation die passende Anzeige. Wenn keine Anzeige passt, wählen Sie x. Jede Anzeige darf nur einmal verwendet werden.",
    ads: [
      {
        id: "e1-lt3-a",
        label: "a",
        title: "Zuverlässige Kinderbetreuung für Nachmittage angeboten",
        body: "Erfahrene Erzieherin (34, Erste-Hilfe-Kurs vorhanden) betreut ab sofort Ihr Kind bei Ihnen zu Hause im Raum Südvorstadt. Zeiten: Montag bis Donnerstag von 14:00 bis 19:00 Uhr, gelegentlich auch nach Absprache am Wochenende. Ideal für Grundschul- oder Kindergartenkinder: Hausaufgabenhilfe, gemeinsames Basteln und Abholen von der Kita. Nichtraucherhaushalt, sehr gute Referenzen vorhanden. Vergütung 16 €/Std. Kontakt: miriam.keller@beispiel.de",
      },
      {
        id: "e1-lt3-b",
        label: "b",
        title: "Sprachtandem Deutsch – Spanisch",
        body: "Hallo! Ich bin Marta (28) aus Madrid und lebe seit einem halben Jahr in Leipzig. Mein Deutsch ist aktuell auf Niveau B1, und ich möchte vor allem freier sprechen und meine Aussprache verbessern. Dafür biete ich dir entspannte Konversation auf Spanisch (Muttersprache). Am liebsten treffen wir uns einmal pro Woche abends ab 18 Uhr in einem Café im Zentrum oder spazieren durch den Clara-Zetkin-Park. Melde dich gern!",
      },
      {
        id: "e1-lt3-c",
        label: "c",
        title: "Top erhaltenes Trekkingrad (28 Zoll) zu verkaufen",
        body: "Wegen Umzugs verkaufe ich mein zuverlässiges Damen-Trekkingrad (Rahmenhöhe 50 cm, 24 Gänge, Nabendynamo, Gepäckträger). Das Rad wurde vor zwei Monaten komplett gewartet, neue Bremsbeläge und Mäntel wurden montiert. Kein Rost, sofort fahrbereit – ideal für den Weg zur Arbeit oder längere Radtouren am Wochenende. Probefahrt nach Terminvereinbarung in Plagwitz möglich. Festpreis: 290 € (nur Selbstabholung, kein Versand).",
      },
      {
        id: "e1-lt3-d",
        label: "d",
        title: "Wochenend-Kochkurs: Vegetarische Küche aus aller Welt",
        body: "Lust auf neue Ideen ohne Fleisch? In unserer modernen Lehrküche kochen wir an einem Samstag (10:00–15:30 Uhr) ein dreigängiges Menü mit frischen, saisonalen Zutaten aus der Region – von marokkanischem Couscous bis zu selbst gemachter Pasta. Alle Teilnehmer erhalten ein Rezeptheft zum Mitnehmen. Preis: 69 € inkl. Lebensmittel, Wasser und Tee. Maximal 10 Personen pro Gruppe. Anmeldung über www.kochstudio-nord.de.",
      },
      {
        id: "e1-lt3-e",
        label: "e",
        title: "Geduldige Smartphone- & PC-Hilfe für Senioren",
        body: "Sie haben Fragen zu Ihrem Handy, Tablet oder Laptop? Ein Student der Informatik erklärt Ihnen alles ruhig und ohne komplizierte Fachbegriffe – direkt bei Ihnen zu Hause. Ob Fotos sortieren, Videoanrufe mit den Enkeln einrichten, E-Mails schreiben oder sicher im Internet surfen: Wir nehmen uns so viel Zeit, wie Sie brauchen. Kosten: 18 €/Stunde zzgl. 5 € Anfahrt innerhalb der Stadt. Terminvereinbarung unter 0157 / 5542 8810.",
      },
      {
        id: "e1-lt3-f",
        label: "f",
        title: "Gitarrenunterricht für Anfänger und Wiedereinsteiger",
        body: "Du wolltest schon immer Akustik- oder E-Gitarre lernen? Ich bin studierter Musikpädagoge und gebe seit zehn Jahren Einzelunterricht für Jugendliche und Erwachsene. Ob erste Akkorde, Liedbegleitung oder Fingerpicking – wir richten uns ganz nach deinem Tempo und Musikgeschmack. Leihgitarre für die ersten vier Wochen kostenlos vorhanden! Kostenlose Probestunde am Dienstag oder Donnerstag möglich. Kontakt: tobias.music@beispiel.de",
      },
      {
        id: "e1-lt3-g",
        label: "g",
        title: "Freundliche Aushilfe auf Minijob-Basis im Buchladen",
        body: "Unsere unabhängige Buchhandlung in der Innenstadt sucht ab nächstem Monat Unterstützung für den Verkauf und das Auspacken neuer Lieferungen. Arbeitszeit: samstags von 9:30 bis 16:00 Uhr sowie ein Nachmittag unter der Woche (ca. 10 Std./Woche). Sie sollten Freude am Umgang mit Kunden haben und gerne lesen. Erste Erfahrung an der Kasse ist von Vorteil, aber keine Pflicht. Kurzbewerbung bitte direkt im Laden abgeben.",
      },
      {
        id: "e1-lt3-h",
        label: "h",
        title: "Kleine Umzüge & Möbeltransporte zum Festpreis",
        body: "Sie müssen eine Waschmaschine, ein Sofa oder eine ganze Einzimmerwohnung transportieren? Unser zweiköpfiges Team verfügt über einen großen Kastenwagen, Decken und Sackkarre. Wir arbeiten sauber, pünktlich und auch am Samstag ohne Wochenendzuschlag! Ab 85 € für Kurzfahrten innerhalb des Stadtgebiets. Bitte senden Sie eine kurze Liste der Möbel per WhatsApp oder E-Mail für ein verbindliches Angebot.",
      },
      {
        id: "e1-lt3-i",
        label: "i",
        title: "Gemeinsamer Lauftreff am See – für alle Tempos!",
        body: "Allein joggen macht keinen Spaß? Unsere bunte Nachbarschaftsgruppe trifft sich jeden Sonntag um 9:30 Uhr am Parkplatz Ostufer. Wir teilen uns in zwei Gruppen auf: Anfänger laufen gemütlich 5 Kilometer mit kurzen Gehpausen, Fortgeschrittene etwa 10 Kilometer. Die Teilnahme ist komplett kostenlos und ohne Anmeldung – einfach bequeme Schuhe anziehen und vorbeikommen! Bei starkem Gewitter fällt der Lauf aus.",
      },
      {
        id: "e1-lt3-j",
        label: "j",
        title: "Professioneller Sprachkurs Deutsch B2 – Abends online",
        body: "Bereiten Sie sich gezielt auf den Beruf oder die B2-Prüfung vor! Unser achtwöchiger Online-Kurs findet dienstags und donnerstags von 18:30 bis 20:30 Uhr live über Zoom statt. Kleine Gruppe (max. 8 Teilnehmende), erfahrene Dozentin mit BAMF-Zulassung, inklusive digitalem Übungsmaterial, persönlichem Feedback und einem kompletten Probetest. Teilnahmegebühr: 245 €. Voraussetzung ist ein abgeschlossenes B1-Niveau. Kostenlose Einstufung und Anmeldung unter www.sprachwerk-online.de.",
      },
      {
        id: "e1-lt3-k",
        label: "k",
        title: "Tierbetreuung während Ihres Urlaubs",
        body: "Sie verreisen und suchen ein liebevolles Zuhause auf Zeit für Ihre Katze oder Kleintiere? Zuverlässiges Ehepaar mit viel Erfahrung bietet Betreuung direkt in Ihrer Wohnung an: zweimal täglich füttern, Katzentoilette säubern, spielen und auf Wunsch auch Blumen gießen sowie den Briefkasten leeren. Leider können wir keine Hunde betreuen, da wir selbst zwei Katzen haben. 15 € pro Tag.",
      },
      {
        id: "e1-lt3-l",
        label: "l",
        title: "Zimmer in ruhiger 2er-WG ab 1. Mai frei",
        body: "Da mein Mitbewohner für ein Praktikum nach Zürich geht, wird in unserer hellen Altbauwohnung ein 18 m² großes, möbliertes Zimmer frei. Gemeinsame Wohnküche, Bad mit Badewanne und kleiner Südbalkon vorhanden. Warmmiete: 470 € inkl. Internet und Strom. Ruhige Lage nahe der Straßenbahnlinie 11 (15 Min. bis zur Uni). Ich (26, berufstätig) wünsche mir eine ordentliche Person für eine entspannte WG ohne ständige Partys.",
      },
    ],
    items: [
      {
        id: "e1-q11",
        number: 11,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Ihr Onkel (76) hat ein neues Tablet geschenkt bekommen und möchte lernen, wie er damit Videotelefonate mit seinen Enkeln führen kann.",
        options: e1LesenT3Options,
        answer: "e",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["technik", "senioren", "hilfe"],
        explanationDe:
          "Anzeige e bietet geduldige Tablet- und Handy-Hilfe für Senioren zu Hause an, ausdrücklich auch für Videoanrufe mit den Enkeln.",
        explanationEn:
          "Ad e offers patient smartphone, tablet, and PC help for seniors at home, specifically mentioning setting up video calls with grandchildren.",
        evidenceQuote:
          "Ob Fotos sortieren, Videoanrufe mit den Enkeln einrichten, E-Mails schreiben oder sicher im Internet surfen",
        passageId: "e1-lt3-e",
      },
      {
        id: "e1-q12",
        number: 12,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Frau Weber fährt in den Sommerferien zehn Tage ans Meer und sucht jemanden, der sich in dieser Zeit um ihren Labrador kümmert.",
        options: e1LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["haustiere", "urlaub", "betreuung"],
        explanationDe:
          "Keine Anzeige passt! Anzeige k bietet zwar Urlaubsbetreuung für Tiere an, schließt Hunde aber ausdrücklich aus („Leider können wir keine Hunde betreuen“). Ein Labrador ist ein Hund.",
        explanationEn:
          "No ad matches: ad k only cares for cats and small animals and explicitly excludes dogs.",
        evidenceQuote:
          "sucht jemanden, der sich in dieser Zeit um ihren Labrador kümmert.",
      },
      {
        id: "e1-q13",
        number: 13,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Ein Freund möchte samstags etwas Geld dazuverdienen und arbeitet sehr gern mit Büchern und Kunden.",
        options: e1LesenT3Options,
        answer: "g",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_beruf"],
        topicTags: ["minijob", "einzelhandel", "bücher"],
        explanationDe:
          "Anzeige g sucht eine freundliche Aushilfe auf Minijob-Basis für eine Buchhandlung, unter anderem samstags von 9:30 bis 16:00 Uhr.",
        explanationEn:
          "Ad g is looking for a part-time helper (Minijob) in an independent bookshop, including Saturdays.",
        evidenceQuote:
          "Unsere unabhängige Buchhandlung in der Innenstadt sucht ab nächstem Monat Unterstützung für den Verkauf",
        passageId: "e1-lt3-g",
      },
      {
        id: "e1-q14",
        number: 14,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Jonas (19) hat noch nie Musikunterricht gehabt, möchte aber ausprobieren, ob ihm Gitarre spielen Spaß macht, bevor er ein eigenes Instrument kauft.",
        options: e1LesenT3Options,
        answer: "f",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["musik", "unterricht", "freizeit"],
        explanationDe:
          "In Anzeige f gibt es Gitarrenunterricht für Anfänger, eine kostenlose Probestunde und sogar eine kostenlose Leihgitarre für die ersten vier Wochen.",
        explanationEn:
          "Ad f offers beginner guitar lessons with a free trial lesson and a free loaner guitar for the first four weeks.",
        evidenceQuote:
          "Leihgitarre für die ersten vier Wochen kostenlos vorhanden! Kostenlose Probestunde am Dienstag oder Donnerstag möglich.",
        passageId: "e1-lt3-f",
      },
      {
        id: "e1-q15",
        number: 15,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Sie kochen gern ohne Fleisch und möchten am Wochenende unter Anleitung neue Rezepte aus verschiedenen Ländern ausprobieren.",
        options: e1LesenT3Options,
        answer: "d",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["kochen", "kurs", "wochenende"],
        explanationDe:
          "Anzeige d ist ein vegetarischer Wochenend-Kochkurs am Samstag mit internationalen Gerichten und Rezeptheft.",
        explanationEn:
          "Ad d advertises a Saturday vegetarian cooking workshop featuring international dishes and a recipe booklet.",
        evidenceQuote:
          "Lust auf neue Ideen ohne Fleisch? In unserer modernen Lehrküche kochen wir an einem Samstag (10:00–15:30 Uhr) ein dreigängiges Menü",
        passageId: "e1-lt3-d",
      },
      {
        id: "e1-q16",
        number: 16,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Eine junge Mutter arbeitet bis 18:30 Uhr und braucht von Montag bis Mittwoch nachmittags eine erfahrene Person für ihren vierjährigen Sohn.",
        options: e1LesenT3Options,
        answer: "a",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["kinderbetreuung", "familie", "alltag"],
        explanationDe:
          "Anzeige a passt genau: Eine erfahrene Erzieherin betreut Kindergarten- oder Grundschulkinder von Montag bis Donnerstag zwischen 14:00 und 19:00 Uhr.",
        explanationEn:
          "Ad a matches: an experienced educator offers childcare from Monday to Thursday, 2:00 PM to 7:00 PM, for kindergarten or primary school children.",
        evidenceQuote:
          "Zeiten: Montag bis Donnerstag von 14:00 bis 19:00 Uhr, gelegentlich auch nach Absprache am Wochenende.",
        passageId: "e1-lt3-a",
      },
      {
        id: "e1-q17",
        number: 17,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Sie sprechen gut Deutsch, lernen gerade Spanisch und suchen eine lockere Möglichkeit, beide Sprachen beim Kaffeetrinken zu üben.",
        options: e1LesenT3Options,
        answer: "b",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["sprachen", "tandem", "freizeit"],
        explanationDe:
          "Anzeige b sucht einen Tandempartner für Deutsch und Spanisch, mit dem sich Marta abends im Café oder im Park treffen kann.",
        explanationEn:
          "Ad b is a German–Spanish language tandem meeting casually in a café or park.",
        evidenceQuote:
          "Dafür biete ich dir entspannte Konversation auf Spanisch (Muttersprache). Am liebsten treffen wir uns einmal pro Woche abends ab 18 Uhr in einem Café",
        passageId: "e1-lt3-b",
      },
      {
        id: "e1-q18",
        number: 18,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Herr Demir zieht nach München und braucht ein günstiges gebrauchtes Herrenrad, das er sich per Paket zuschicken lassen kann.",
        options: e1LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["fahrrad", "kaufen", "versand"],
        explanationDe:
          "Keine Anzeige passt! Anzeige c verkauft ein Damenrad und schließt Versand ausdrücklich aus („nur Selbstabholung, kein Versand“).",
        explanationEn:
          "No ad matches: ad c sells a women's trekking bike and explicitly allows pickup only, no shipping.",
        evidenceQuote:
          "braucht ein günstiges gebrauchtes Herrenrad, das er sich per Paket zuschicken lassen kann.",
      },
      {
        id: "e1-q19",
        number: 19,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Ihre Schwester hat ein neues großes Sofa gekauft und braucht für kommenden Samstag Hilfe, um es in ihre Wohnung zu bringen.",
        options: e1LesenT3Options,
        answer: "h",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["transport", "umzug", "möbel"],
        explanationDe:
          "Anzeige h bietet Transporte für Sofas und andere Möbel mit Kastenwagen an – ausdrücklich auch samstags ohne Aufpreis.",
        explanationEn:
          "Ad h offers sofa and furniture transport with a van, including Saturdays without a weekend surcharge.",
        evidenceQuote:
          "Sie müssen eine Waschmaschine, ein Sofa oder eine ganze Einzimmerwohnung transportieren?",
        passageId: "e1-lt3-h",
      },
      {
        id: "e1-q20",
        number: 20,
        subtest: "lesen_t3",
        examId: "exam-1",
        realmId: 2,
        prompt: "Ein Praktikant zieht für sechs Monate in eine ruhige Gegend und möchte in einer Wohngemeinschaft ohne laute Feiern leben.",
        options: e1LesenT3Options,
        answer: "l",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["wohnen", "wg", "miete"],
        explanationDe:
          "Anzeige l bietet ein möbliertes Zimmer in einer ruhigen 2er-WG ohne ständige Partys an.",
        explanationEn:
          "Ad l offers a furnished room in a quiet two-person flatshare explicitly described as not a party WG.",
        evidenceQuote:
          "wünsche mir eine ordentliche Person für eine entspannte WG ohne ständige Partys.",
        passageId: "e1-lt3-l",
      },
    ],
  },

  sprachbausteineT1: {
    subtest: "sprachbausteine_t1",
    id: "e1-sb1",
    title: "Sprachbausteine, Teil 1",
    instructionsDe:
      "Lesen Sie den Text und schließen Sie die Lücken 21 bis 30. Welche Lösung (a, b oder c) passt am besten?",
    letter: {
      id: "e1-sb1-letter",
      title: "Neuanfang in Leipzig",
      body: "Liebe Hanna,\n\nentschuldige bitte, dass ich mich erst heute bei dir melde! In den letzten Wochen war bei mir wirklich viel los, ___21___ ich mich kaum um meine privaten E-Mails kümmern konnte.\n\nWie du weißt, habe ich vor zwei Monaten eine neue Stelle in Leipzig angenommen und bin deshalb aus Hamburg hierher gezogen. Die Wohnung, ___22___ ich nach langer Suche gefunden habe, liegt im Westen der Stadt und hat sogar einen kleinen Balkon. Die meisten Kartons habe ich bereits ausgepackt, aber die Bücherregale müssen noch ___23___ die Wand im Wohnzimmer gestellt werden.\n\nMit meinem neuen Team bin ich bisher sehr zufrieden. Meine Kollegen sind hilfsbereit und freuen sich montags immer schon ___24___ die gemeinsame Mittagspause am Freitag im Park. Natürlich vermisse ich manchmal unsere langen Spaziergänge an der Elbe. Wenn du nicht so weit weg wohnen würdest, ___25___ wir uns schon längst mal wieder auf einen Kaffee getroffen!\n\nIn meiner alten Firma ___26___ die meisten Projekte noch per Telefon abgestimmt, hier arbeiten wir fast komplett digital. Daran musste ich mich erst gewöhnen, aber es ist tatsächlich viel übersichtlicher. Außerdem ist es nicht mehr so schwer, Beruf und Freizeit ___27___.\n\nSag mal, hast du im nächsten Monat vielleicht ein Wochenende frei? Ich würde dir gern meine neue Umgebung zeigen und zusammen mit ___28___ Freundinnen in dem netten Café an der Ecke frühstücken. Sag mir doch kurz Bescheid, ___29___ dir der 14. oder der 21. Mai besser passt.\n\nIch freue mich schon sehr auf ein Wiedersehen mit dir und auf ___30___ guten Gespräche!\n\nHerzliche Grüße\nMiriam",
    },
    items: [
      {
        id: "e1-q21",
        number: 21,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 21",
        options: [
          { key: "a", text: "obwohl" },
          { key: "b", text: "damit" },
          { key: "c", text: "sodass" },
        ],
        answer: "c",
        grammarTags: ["konnektoren", "nebensaetze"],
        topicTags: ["umzug", "brief", "folge"],
        explanationDe:
          "Der zweite Teilsatz drückt die Folge aus: Weil so viel los war, konnte ich mich kaum um E-Mails kümmern → „sodass“.",
        explanationEn:
          "The subordinate clause expresses a result/consequence of being very busy, requiring 'sodass' (so that / with the result that).",
        evidenceQuote: "wirklich viel los, ___21___ ich mich kaum um meine privaten E-Mails kümmern konnte.",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q22",
        number: 22,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 22",
        options: [
          { key: "a", text: "der" },
          { key: "b", text: "den" },
          { key: "c", text: "die" },
        ],
        answer: "c",
        grammarTags: ["relativsaetze"],
        topicTags: ["wohnen", "relativpronomen"],
        explanationDe:
          "„Die Wohnung“ ist feminin Singular und im Relativsatz das Akkusativobjekt zu „gefunden habe“ → Relativpronomen „die“.",
        explanationEn:
          "'Wohnung' is feminine singular and the direct (accusative) object of 'gefunden habe', so the relative pronoun is 'die'.",
        evidenceQuote: "Die Wohnung, ___22___ ich nach langer Suche gefunden habe,",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q23",
        number: 23,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 23",
        options: [
          { key: "a", text: "an" },
          { key: "b", text: "in" },
          { key: "c", text: "auf" },
        ],
        answer: "a",
        grammarTags: ["wechselpraepositionen"],
        topicTags: ["wohnen", "möbel"],
        explanationDe:
          "Regale stellt man seitlich dicht an eine vertikale Fläche (Wohin? + Akkusativ) → „an die Wand stellen“.",
        explanationEn:
          "You place bookshelves up against a vertical surface (movement/direction + accusative): 'an die Wand stellen'.",
        evidenceQuote: "müssen noch ___23___ die Wand im Wohnzimmer gestellt werden.",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q24",
        number: 24,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 24",
        options: [
          { key: "a", text: "über" },
          { key: "b", text: "auf" },
          { key: "c", text: "mit" },
        ],
        answer: "b",
        grammarTags: ["verben_mit_praepositionen"],
        topicTags: ["arbeit", "kollegen"],
        explanationDe:
          "„sich freuen auf + Akkusativ“ drückt Vorfreude auf etwas Zukünftiges aus. „sich freuen über“ verwendet man für etwas Gegenwärtiges, Regelmäßiges oder bereits Passiertes.",
        explanationEn:
          "'sich freuen auf + Acc' means looking forward to something coming up, whereas 'über' refers to something present, regular, or already past.",
        evidenceQuote: "freuen sich montags immer schon ___24___ die gemeinsame Mittagspause am Freitag im Park.",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q25",
        number: 25,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 25",
        options: [
          { key: "a", text: "hätten" },
          { key: "b", text: "haben" },
          { key: "c", text: "werden" },
        ],
        answer: "a",
        grammarTags: ["konjunktiv_ii", "nebensaetze"],
        topicTags: ["freundschaft", "wunsch"],
        explanationDe:
          "Gemischter irrealer Bedingungssatz: Die Bedingung im Wenn-Satz gilt für die Gegenwart („wohnen würdest“), die Folge bezieht sich auf die Vergangenheit („hätten wir uns ... getroffen“).",
        explanationEn:
          "Mixed unreal conditional: the 'wenn'-clause expresses a present ongoing condition ('wohnen würdest'), while the main clause expresses a past result ('hätten wir uns ... getroffen').",
        evidenceQuote: "Wenn du nicht so weit weg wohnen würdest, ___25___ wir uns schon längst mal wieder auf einen Kaffee getroffen!",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q26",
        number: 26,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 26",
        options: [
          { key: "a", text: "worden" },
          { key: "b", text: "wurden" },
          { key: "c", text: "waren" },
        ],
        answer: "b",
        grammarTags: ["passiv", "tempus_perfekt_praeteritum"],
        topicTags: ["arbeit", "projekte"],
        explanationDe:
          "Vorgangspassiv im Präteritum Plural: „die meisten Projekte wurden ... abgestimmt“.",
        explanationEn:
          "Past-tense passive voice (Vorgangspassiv Präteritum) with plural subject 'die meisten Projekte' requires 'wurden' + past participle.",
        evidenceQuote: "In meiner alten Firma ___26___ die meisten Projekte noch per Telefon abgestimmt,",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q27",
        number: 27,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 27",
        options: [
          { key: "a", text: "zu verbinden" },
          { key: "b", text: "verbinden" },
          { key: "c", text: "verbunden" },
        ],
        answer: "a",
        grammarTags: ["infinitiv_mit_zu"],
        topicTags: ["work-life-balance", "arbeit"],
        explanationDe:
          "Nach „es ist (nicht) schwer“ folgt ein Infinitivsatz mit „zu“: „Beruf und Freizeit zu verbinden“.",
        explanationEn:
          "After expressions like 'es ist schwer', German uses an infinitive clause with 'zu': 'zu verbinden'.",
        evidenceQuote: "Außerdem ist es nicht mehr so schwer, Beruf und Freizeit ___27___.",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q28",
        number: 28,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 28",
        options: [
          { key: "a", text: "meiner" },
          { key: "b", text: "meine" },
          { key: "c", text: "meinen" },
        ],
        answer: "c",
        grammarTags: ["adjektivdeklination"],
        topicTags: ["freizeit", "freundschaft"],
        explanationDe:
          "Nach „mit“ steht der Dativ. „Freundinnen“ ist Plural → Dativ Plural „meinen Freundinnen“.",
        explanationEn:
          "The preposition 'mit' governs the dative case; with plural 'Freundinnen', the possessive determiner takes '-en': 'meinen'.",
        evidenceQuote: "und zusammen mit ___28___ Freundinnen in dem netten Café an der Ecke frühstücken.",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q29",
        number: 29,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 29",
        options: [
          { key: "a", text: "dass" },
          { key: "b", text: "wann" },
          { key: "c", text: "ob" },
        ],
        answer: "c",
        grammarTags: ["indirekte_fragen", "nebensaetze"],
        topicTags: ["termin", "einladung"],
        explanationDe:
          "Hier wird eine indirekte Alternativfrage (Ja/Nein- bzw. Entweder-oder-Frage: „14. oder 21. Mai?“) eingeleitet → „ob“.",
        explanationEn:
          "An indirect choice/yes-no question asking whether May 14 or May 21 works better is introduced with 'ob'.",
        evidenceQuote: "Sag mir doch kurz Bescheid, ___29___ dir der 14. oder der 21. Mai besser passt.",
        passageId: "e1-sb1-letter",
      },
      {
        id: "e1-q30",
        number: 30,
        subtest: "sprachbausteine_t1",
        examId: "exam-1",
        realmId: 3,
        prompt: "Lücke 30",
        options: [
          { key: "a", text: "unsere" },
          { key: "b", text: "unseren" },
          { key: "c", text: "unserer" },
        ],
        answer: "a",
        grammarTags: ["adjektivdeklination", "verben_mit_praepositionen"],
        topicTags: ["freundschaft", "wiedersehen"],
        explanationDe:
          "„sich freuen auf“ verlangt den Akkusativ. „guten Gespräche“ ist Plural (Nominativ/Akkusativ Plural) → „unsere guten Gespräche“.",
        explanationEn:
          "'auf' takes the accusative case here; plural 'Gespräche' takes 'unsere' in the accusative plural.",
        evidenceQuote: "und auf ___30___ guten Gespräche!",
        passageId: "e1-sb1-letter",
      },
    ],
  },

  sprachbausteineT2: {
    subtest: "sprachbausteine_t2",
    id: "e1-sb2",
    title: "Sprachbausteine, Teil 2",
    instructionsDe:
      "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a–o) in jede Lücke (31–40) passt. Sie können jedes Wort nur einmal verwenden. Nicht alle Wörter passen in den Text.",
    letter: {
      id: "e1-sb2-letter",
      title: "Anfrage zu einem Intensivkurs Deutsch B2",
      body: "Sehr geehrte Damen und Herren,\n\nauf Ihrer Internetseite habe ich Ihren Intensivkurs „Deutsch B2 für den Beruf“ entdeckt und ___31___ mich sehr für den kommenden Durchgang im September.\n\nDa ich bereits meine B1-Prüfung mit gutem Ergebnis bestanden habe, möchte ich meine Sprachkenntnisse vor dem Start in einer neuen Abteilung weiter verbessern. Bitte teilen Sie mir mit, ob der Kurs auch für Teilnehmende ___32___ ist, die bisher vor allem Erfahrung im Kundenservice haben. Außerdem würde ich gern ___33___, wie viele Personen maximal in einer Gruppe lernen.\n\nEin wichtiger Punkt für mich ist die Finanzierung: Auf der Website steht der ___34___, dass für bestimmte Berufsgruppen eine Ermäßigung ___35___ ist. Sind die Lehrbücher und der Abschlusstest bereits in der Kursgebühr enthalten, oder fallen dafür noch ___36___ an?\n\nFalls noch Plätze frei sind, schicken Sie mir bitte Informationen zur verbindlichen ___37___ sowie zu den genauen Unterrichtszeiten. Am liebsten wäre mir der Vormittagskurs, weil ich nachmittags noch zwei Stunden von zu Hause aus arbeite. Zudem ___38___ für mich bei regelmäßigem Unterricht die ___39___, eine schriftliche Bescheinigung für meinen Arbeitgeber zu erhalten.\n\nVielen Dank im Voraus für Ihre Mühe und Ihre baldige ___40___!\n\nMit freundlichen Grüßen\nLukas Bergmann",
    },
    wordBank: e1SbT2WordBank,
    items: [
      {
        id: "e1-q31",
        number: 31,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 31",
        options: e1SbT2WordBank,
        answer: "i",
        grammarTags: ["verben_mit_praepositionen", "wortschatz_beruf"],
        topicTags: ["sprachkurs", "anfrage", "formell"],
        explanationDe:
          "Die feste Wendung lautet „sich für etwas interessieren“ → „interessiere mich sehr für“.",
        explanationEn:
          "The fixed reflexive expression is 'sich interessieren für' → 'interessiere'.",
        evidenceQuote: "entdeckt und ___31___ mich sehr für den kommenden Durchgang im September.",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q32",
        number: 32,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 32",
        options: e1SbT2WordBank,
        answer: "f",
        grammarTags: ["wortschatz_beruf", "adjektivdeklination"],
        topicTags: ["weiterbildung", "kurs"],
        explanationDe:
          "„geeignet für + Akkusativ“ bedeutet passend für eine bestimmte Zielgruppe.",
        explanationEn:
          "'geeignet sein für' means to be suitable for a specific target group.",
        evidenceQuote: "ob der Kurs auch für Teilnehmende ___32___ ist,",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q33",
        number: 33,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 33",
        options: e1SbT2WordBank,
        answer: "d",
        grammarTags: ["indirekte_fragen", "wortschatz_beruf"],
        topicTags: ["anfrage", "kurs"],
        explanationDe:
          "Höfliche indirekte Frage: „Außerdem würde ich gern erfahren, wie viele Personen ...“.",
        explanationEn:
          "Polite inquiry phrasing: 'Ich würde gern erfahren, wie viele ...' (I would like to find out).",
        evidenceQuote: "Außerdem würde ich gern ___33___, wie viele Personen maximal in einer Gruppe lernen.",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q34",
        number: 34,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 34",
        options: e1SbT2WordBank,
        answer: "h",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["website", "information"],
        explanationDe:
          "Nach dem bestimmten Artikel „der“ passt inhaltlich nur das maskuline Nomen „Hinweis“ (Information/Vermerk auf der Website).",
        explanationEn:
          "After the masculine article 'der', only 'Hinweis' (note/notice) fits both grammatically and semantically.",
        evidenceQuote: "Auf der Website steht der ___34___, dass für bestimmte Berufsgruppen",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q35",
        number: 35,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 35",
        options: e1SbT2WordBank,
        answer: "k",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["gebühren", "ermäßigung"],
        explanationDe:
          "„eine Ermäßigung möglich ist“ ist die idiomatische Kollokation bei Kursgebühren.",
        explanationEn:
          "'eine Ermäßigung ist möglich' (a discount is possible) is the standard formal collocation.",
        evidenceQuote: "dass für bestimmte Berufsgruppen eine Ermäßigung ___35___ ist.",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q36",
        number: 36,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 36",
        options: e1SbT2WordBank,
        answer: "o",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["kosten", "sprachkurs"],
        explanationDe:
          "Zu dem Verb „anfallen“ im Plural („fallen dafür noch ... an“) passt nur das Pluralnomen „Zusatzkosten“.",
        explanationEn:
          "With the plural verb 'fallen ... an' (are incurred), 'Zusatzkosten' (additional costs) is the only matching plural noun.",
        evidenceQuote: "oder fallen dafür noch ___36___ an?",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q37",
        number: 37,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 37",
        options: e1SbT2WordBank,
        answer: "a",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["anmeldung", "kurs"],
        explanationDe:
          "Vor einem Kurs fragt man nach Informationen zur verbindlichen „Anmeldung“ (nach „zur“ = zu der, feminin).",
        explanationEn:
          "'zur verbindlichen Anmeldung' (binding registration) is the exact standard phrase when inquiring about a course.",
        evidenceQuote: "Informationen zur verbindlichen ___37___ sowie zu den genauen Unterrichtszeiten.",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q38",
        number: 38,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 38",
        options: e1SbT2WordBank,
        answer: "b",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["bescheinigung", "formell"],
        explanationDe:
          "„Es besteht die Gelegenheit / Möglichkeit“ ist eine gehobene formelle Wendung; hier passt das konjugierte Verb „besteht“.",
        explanationEn:
          "The verb 'besteht' forms the formal idiom 'es besteht die Gelegenheit/Möglichkeit'.",
        evidenceQuote: "Zudem ___38___ für mich bei regelmäßigem Unterricht die ___39___,",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q39",
        number: 39,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 39",
        options: e1SbT2WordBank,
        answer: "g",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["bescheinigung", "arbeitgeber"],
        explanationDe:
          "Zusammen mit „besteht“ ergibt das feminine Nomen „Gelegenheit“ („besteht ... die Gelegenheit, ... zu erhalten“) eine korrekte, idiomatische Aussage.",
        explanationEn:
          "Paired with 'besteht', the feminine noun 'Gelegenheit' (opportunity) completes the idiomatic phrase.",
        evidenceQuote: "die ___39___, eine schriftliche Bescheinigung für meinen Arbeitgeber zu erhalten.",
        passageId: "e1-sb2-letter",
      },
      {
        id: "e1-q40",
        number: 40,
        subtest: "sprachbausteine_t2",
        examId: "exam-1",
        realmId: 6,
        prompt: "Lücke 40",
        options: e1SbT2WordBank,
        answer: "l",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["brief", "grußformel"],
        explanationDe:
          "Am Ende einer formellen E-Mail bittet man um eine baldige „Rückmeldung“ (Antwort).",
        explanationEn:
          "A formal inquiry email conventionally closes by thanking the recipient for a prompt 'Rückmeldung' (reply/response).",
        evidenceQuote: "Vielen Dank im Voraus für Ihre Mühe und Ihre baldige ___40___!",
        passageId: "e1-sb2-letter",
      },
    ],
  },

  hoerenT1: {
    subtest: "hoeren_t1",
    id: "e1-ht1",
    title: "Hörverstehen, Teil 1",
    instructionsDe:
      "Sie hören gleich fünf Meinungen zum Thema „Smartphones im Alltag“. Sie hören jeden Text nur einmal. Entscheiden Sie, ob die Aussagen 41 bis 45 richtig oder falsch sind.",
    playLimitExam: 1,
    clips: [
      {
        id: "e1-ht1-c1",
        title: "Stimme 1",
        contextLabel: "Straßenumfrage – Smartphones im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecherin 1",
            voice: "de-DE-AmalaNeural",
            text: "Ohne mein Smartphone wäre mein Alltag ehrlich gesagt viel komplizierter. Ich habe meine Fahrkarten, meinen Kalender und meine Einkaufslisten alle auf einem Gerät. Aber eines nervt mich inzwischen sehr: Wenn ich mit Freunden im Restaurant sitze, legen viele das Handy trotzdem neben den Teller. Deshalb haben wir in unserem Freundeskreis jetzt eine kleine Regel: Beim Essen bleiben alle Handys in der Tasche.",
          },
        ],
      },
      {
        id: "e1-ht1-c2",
        title: "Stimme 2",
        contextLabel: "Straßenumfrage – Smartphones im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Sprecher 2",
            voice: "de-AT-JonasNeural",
            text: "Ich brauche das Handy vor allem beruflich, weil ich viel zwischen Baustellen unterwegs bin und schnell Fotos an die Kollegen schicken muss. Privat versuche ich aber, es abends ab acht Uhr in die Küche zu legen. Früher bin ich noch im Bett eine Stunde lang durch Nachrichten gescrollt und konnte danach schlecht einschlafen. Seit ich mir einen klassischen Wecker gekauft habe, fühle ich mich morgens viel fitter.",
          },
        ],
      },
      {
        id: "e1-ht1-c3",
        title: "Stimme 3",
        contextLabel: "Straßenumfrage – Smartphones im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "CH",
        segments: [
          {
            speaker: "Sprecherin 3",
            voice: "de-CH-LeniNeural",
            text: "Viele schimpfen immer über junge Leute und ihre Handys, aber ich finde, das ist gar nicht fair. Meine Tochter lebt zum Studium in Basel, und dank Videoanrufen können wir uns fast jeden Sonntag sehen und austauschen. Natürlich muss man lernen, Pausen zu machen. Ich habe zum Beispiel alle Benachrichtigungen von sozialen Netzwerken ausgeschaltet, damit ich nicht alle fünf Minuten abgelenkt werde.",
          },
        ],
      },
      {
        id: "e1-ht1-c4",
        title: "Stimme 4",
        contextLabel: "Straßenumfrage – Smartphones im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecher 4",
            voice: "de-DE-KillianNeural",
            text: "Ich benutze immer noch ein ganz einfaches Tastenhandy, mit dem man nur telefonieren und SMS schreiben kann. Meine Freunde machen sich manchmal darüber lustig, weil ich keine Sprachnachrichten abhören kann. Aber ganz ehrlich: Für mich ist das wunderbar entspannt. Meine Bankgeschäfte erledige ich einmal in der Woche in Ruhe am Computer zu Hause, und im Park schaue ich lieber nach oben als auf einen Bildschirm.",
          },
        ],
      },
      {
        id: "e1-ht1-c5",
        title: "Stimme 5",
        contextLabel: "Straßenumfrage – Smartphones im Alltag",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecherin 5",
            voice: "de-DE-KatjaNeural",
            text: "Letztes Jahr war mein Akku kaputt und ich musste vier Tage ohne Smartphone auskommen. Am ersten Tag war ich ziemlich nervös, weil ich weder die Straßenbahn-App noch meine Kontakte hatte. Aber ab dem zweiten Tag wurde es erstaunlich ruhig im Kopf. Ich habe im Bus einfach mal wieder ein Buch gelesen. Ganz verzichten möchte ich zwar nicht, aber ich schalte es jetzt am Wochenende oft bewusst aus.",
          },
        ],
      },
    ],
    items: [
      {
        id: "e1-q41",
        number: 41,
        subtest: "hoeren_t1",
        examId: "exam-1",
        realmId: 2,
        prompt: "Die Sprecherin und ihre Freunde legen beim gemeinsamen Essen im Restaurant alle Handys weg.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
        topicTags: ["smartphone", "freundschaft", "alltag"],
        explanationDe:
          "Sie sagt klar, dass in ihrem Freundeskreis jetzt die Regel gilt, dass beim Essen alle Handys in der Tasche bleiben.",
        explanationEn:
          "She explicitly says her circle of friends has a rule that all phones stay in bags during meals.",
        evidenceQuote: "Beim Essen bleiben alle Handys in der Tasche.",
        audioClipId: "e1-ht1-c1",
      },
      {
        id: "e1-q42",
        number: 42,
        subtest: "hoeren_t1",
        examId: "exam-1",
        realmId: 2,
        prompt: "Der Sprecher nimmt sein Smartphone jeden Abend mit ins Schlafzimmer, um sich wecken zu lassen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
        topicTags: ["smartphone", "schlaf", "gesundheit"],
        explanationDe:
          "Das Gegenteil stimmt: Er legt es abends in die Küche und hat sich einen klassischen Wecker gekauft.",
        explanationEn:
          "The opposite is true: he leaves his phone in the kitchen in the evening and bought a classic alarm clock.",
        evidenceQuote: "Seit ich mir einen klassischen Wecker gekauft habe, fühle ich mich morgens viel fitter.",
        audioClipId: "e1-ht1-c2",
      },
      {
        id: "e1-q43",
        number: 43,
        subtest: "hoeren_t1",
        examId: "exam-1",
        realmId: 2,
        prompt: "Die Sprecherin nutzt Videoanrufe, um regelmäßig mit ihrer Tochter in Kontakt zu bleiben.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
        topicTags: ["familie", "kommunikation", "smartphone"],
        explanationDe:
          "Sie berichtet, dass sie dank Videoanrufen fast jeden Sonntag mit ihrer Tochter sprechen und sie sehen kann.",
        explanationEn:
          "She says video calls let her see and talk with her daughter in Basel almost every Sunday.",
        evidenceQuote: "und dank Videoanrufen können wir uns fast jeden Sonntag sehen und austauschen.",
        audioClipId: "e1-ht1-c3",
      },
      {
        id: "e1-q44",
        number: 44,
        subtest: "hoeren_t1",
        examId: "exam-1",
        realmId: 2,
        prompt: "Der Sprecher erledigt seine Bankgeschäfte am liebsten unterwegs mit einer Smartphone-App.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
        topicTags: ["technik", "banken", "alltag"],
        explanationDe:
          "Er besitzt gar kein Smartphone, sondern ein einfaches Tastenhandy, und erledigt Bankgeschäfte zu Hause am Computer.",
        explanationEn:
          "He uses a simple keypad phone and does his banking once a week at home on his computer.",
        evidenceQuote: "Meine Bankgeschäfte erledige ich einmal in der Woche in Ruhe am Computer zu Hause",
        audioClipId: "e1-ht1-c4",
      },
      {
        id: "e1-q45",
        number: 45,
        subtest: "hoeren_t1",
        examId: "exam-1",
        realmId: 2,
        prompt: "Die Sprecherin möchte inzwischen überhaupt kein Smartphone mehr benutzen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
        topicTags: ["smartphone", "digital-detox", "freizeit"],
        explanationDe:
          "Sie sagt ausdrücklich, dass sie nicht ganz verzichten möchte, es aber am Wochenende oft bewusst ausschaltet.",
        explanationEn:
          "She explicitly says she doesn't want to give it up completely, just turns it off intentionally on weekends.",
        evidenceQuote: "Ganz verzichten möchte ich zwar nicht, aber ich schalte es jetzt am Wochenende oft bewusst aus.",
        audioClipId: "e1-ht1-c5",
      },
    ],
  },

  hoerenT2: {
    subtest: "hoeren_t2",
    id: "e1-ht2",
    title: "Hörverstehen, Teil 2",
    instructionsDe:
      "Sie hören ein Radiointerview mit einem Verkehrsplaner aus Wien über das Leben ohne eigenes Auto in der Stadt. Sie hören das Gespräch zweimal. Entscheiden Sie, ob die Aussagen 46 bis 55 richtig oder falsch sind.",
    playLimitExam: 2,
    clip: {
      id: "e1-ht2-clip",
      title: "Leben ohne eigenes Auto in der Großstadt",
      contextLabel: "Radiointerview – Alltag & Mobilität",
      playLimitExam: 2,
      prepSeconds: 30,
      region: "D-A-CH",
      segments: [
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Guten Tag und herzlich willkommen zu unserer Sendung „Stadtleben heute“. Viele Großstädte überlegen, wie sie den Autoverkehr reduzieren können. Mein Gast heute ist Thomas Gruber, Verkehrsplaner aus Wien. Herr Gruber, Sie selbst besitzen seit sechs Jahren kein eigenes Auto mehr. Wie kam es dazu?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Thomas Gruber",
          voice: "de-AT-JonasNeural",
          text: "Grüß Gott! Ja, das stimmt. Früher hatte ich einen kleinen Kombi, aber irgendwann habe ich gemerkt, dass ich ihn fast nur noch einmal im Monat bewegt habe, meistens für große Einkäufe oder Besuche bei meinen Eltern. Als dann eine teure Reparatur anstand, habe ich mir alle Kosten aufgeschrieben – Versicherung, Parkpickerl, Benzin und Werkstatt. Da kamen über 350 Euro im Monat zusammen. Das war einfach nicht mehr sinnvoll.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Und wie kommen Sie heute im Alltag zurecht? Fehlt Ihnen die Flexibilität nicht manchmal?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Thomas Gruber",
          voice: "de-AT-JonasNeural",
          text: "Im Gegenteil, in Wien ist das öffentliche Netz wirklich sehr gut ausgebaut. Ich fahre meistens mit der U-Bahn oder mit dem Fahrrad zur Arbeit – da brauche ich genau 20 Minuten und stehe nie im Stau. Wenn es stark regnet oder schneit, nehme ich die Straßenbahn. Für größere Transporte oder Wochenendausflüge nutze ich einen Carsharing-Anbieter direkt in meiner Straße.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Viele Menschen sagen aber: Ohne Auto ist es vor allem mit Kindern oder älteren Familienmitgliedern schwierig.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Thomas Gruber",
          voice: "de-AT-JonasNeural",
          text: "Diesen Einwand nehme ich sehr ernst. Natürlich kann nicht jeder sofort komplett aufs Auto verzichten, etwa wer auf dem Land wohnt oder beruflich schweres Werkzeug transportiert. Auch Familien mit mehreren kleinen Kindern haben oft ganz andere Bedürfnisse. Unser Ziel in der Stadtplanung ist deshalb nicht, das Auto einfach zu verbieten, sondern bessere Alternativen anzubieten – zum Beispiel sichere Radwege, günstigere Jahrestickets und Lastenräder zum Ausleihen.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Wie reagieren denn die Geschäftsleute, wenn Parkplätze vor ihren Läden wegfallen?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Thomas Gruber",
          voice: "de-AT-JonasNeural",
          text: "Am Anfang gibt es fast immer Skepsis und Sorgen um den Umsatz, das ist völlig verständlich. Aber unsere Auswertungen in zwei umgestalteten Einkaufsstraßen zeigen ein interessantes Bild: Die meisten Stammkunden kommen sowieso zu Fuß oder mit der U-Bahn. Nachdem dort breitere Gehwege, Bäume und Bänke entstanden sind, bleiben die Leute länger im Viertel und gehen sogar häufiger in die Cafés und kleinen Geschäfte.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Merken Sie auch, dass sich die Meinung der jüngeren Generation verändert hat?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Thomas Gruber",
          voice: "de-AT-JonasNeural",
          text: "Deutlich! Vor zwanzig Jahren war das erste eigene Auto für viele junge Erwachsene ein großes Statussymbol. Heute fragen sich viel mehr Zwanzigjährige, ob sie überhaupt den Führerschein sofort brauchen, und geben ihr Geld lieber für Reisen oder eine bessere Wohnung aus. Gleichzeitig steigt die Zahl der Personen über sechzig, die ein E-Bike nutzen, enorm.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-SeraphinaMultilingualNeural",
          text: "Was empfehlen Sie jemandem, der selbst einmal testen möchte, wie das Leben ohne eigenes Auto funktioniert?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Thomas Gruber",
          voice: "de-AT-JonasNeural",
          text: "Man muss das Auto nicht sofort verkaufen. Ich rate immer: Lassen Sie den Wagen einfach mal vier Wochen lang stehen und notieren Sie, wie oft Sie ihn wirklich vermissen. In den meisten Fällen stellt man überrascht fest, dass der Alltag auch ohne eigenen Stellplatz wunderbar klappt – und man lernt seine eigene Stadt ganz neu kennen.",
        },
      ],
    },
    items: [
      {
        id: "e1-q46",
        number: 46,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Thomas Gruber arbeitet in Wien und hat sein eigenes Auto vor sechs Jahren abgeschafft.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["mobilität", "wien", "interview"],
        explanationDe:
          "Die Moderatorin stellt ihn als Verkehrsplaner aus Wien vor, der seit sechs Jahren kein eigenes Auto mehr besitzt, und er bestätigt das.",
        explanationEn:
          "The host introduces him as a traffic planner from Vienna who hasn't owned a car for six years, and he confirms it.",
        evidenceQuote: "Sie selbst besitzen seit sechs Jahren kein eigenes Auto mehr.",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q47",
        number: 47,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Er hat sein Auto verkauft, weil er damit einen schweren Unfall hatte.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "tempus_perfekt_praeteritum"],
        topicTags: ["kosten", "auto"],
        explanationDe:
          "Nicht wegen eines Unfalls, sondern weil eine teure Reparatur anstand und das Auto ihn über 350 Euro pro Monat kostete, obwohl er es kaum nutzte.",
        explanationEn:
          "He gave it up because of an expensive upcoming repair and monthly costs over 350 euros despite barely using it, not because of an accident.",
        evidenceQuote: "Als dann eine teure Reparatur anstand, habe ich mir alle Kosten aufgeschrieben",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q48",
        number: 48,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Bei schlechtem Wetter fährt Herr Gruber meistens mit der Straßenbahn.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["verkehr", "alltag"],
        explanationDe:
          "Er sagt ausdrücklich, dass er bei starkem Regen oder Schnee die Straßenbahn nimmt.",
        explanationEn:
          "He explicitly states he takes the tram when it rains or snows heavily.",
        evidenceQuote: "Wenn es stark regnet oder schneit, nehme ich die Straßenbahn.",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q49",
        number: 49,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Für große Einkäufe leiht er sich immer das Auto seiner Eltern.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["carsharing", "alltag"],
        explanationDe:
          "Für größere Transporte oder Ausflüge nutzt er einen Carsharing-Anbieter in seiner Straße, nicht das Auto seiner Eltern.",
        explanationEn:
          "For larger transports or weekend trips he uses a car-sharing service on his street, not his parents' car.",
        evidenceQuote: "Für größere Transporte oder Wochenendausflüge nutze ich einen Carsharing-Anbieter direkt in meiner Straße.",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q50",
        number: 50,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Herr Gruber möchte private Autos in allen Städten so schnell wie möglich verbieten.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["stadtplanung", "politik"],
        explanationDe:
          "Er betont, dass das Ziel nicht ein Verbot sei, sondern bessere Alternativen wie sichere Radwege und günstigere Tickets.",
        explanationEn:
          "He stresses that the goal is not to ban cars, but to offer better alternatives like safe bike lanes and cheaper annual passes.",
        evidenceQuote: "Unser Ziel in der Stadtplanung ist deshalb nicht, das Auto einfach zu verbieten, sondern bessere Alternativen anzubieten",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q51",
        number: 51,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "In zwei umgestalteten Einkaufsstraßen blieben die Kunden aus, nachdem Parkplätze entfernt wurden.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["handel", "stadtplanung"],
        explanationDe:
          "Im Gegenteil: Die meisten Stammkunden kamen sowieso zu Fuß oder mit der U-Bahn und blieben dank Bäumen und Bänken sogar länger.",
        explanationEn:
          "On the contrary: most regulars arrived on foot or by subway anyway, and stayed longer after wider sidewalks, trees, and benches were added.",
        evidenceQuote: "bleiben die Leute länger im Viertel und gehen sogar häufiger in die Cafés und kleinen Geschäfte.",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q52",
        number: 52,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Laut Herrn Gruber kaufen die Geschäftsleute dort inzwischen selbst oft Lastenräder.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["verkehr", "fahrrad"],
        explanationDe:
          "Davon wird nichts gesagt; Lastenräder erwähnt er nur als Leihangebot im Rahmen der Stadtplanung.",
        explanationEn:
          "That is not mentioned; he only mentions cargo bikes to rent as part of city-planning alternatives.",
        evidenceQuote: "zum Beispiel sichere Radwege, günstigere Jahrestickets und Lastenräder zum Ausleihen.",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q53",
        number: 53,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Für viele junge Menschen heute ist das eigene Auto weniger wichtig als früher.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["jugend", "konsum"],
        explanationDe:
          "Er erklärt, dass das Auto früher ein großes Statussymbol war, während junge Erwachsene heute ihr Geld lieber für Reisen oder Wohnen ausgeben.",
        explanationEn:
          "He says that unlike 20 years ago, young adults today often spend money on travel or housing rather than immediately buying a car.",
        evidenceQuote: "und geben ihr Geld lieber für Reisen oder eine bessere Wohnung aus.",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q54",
        number: 54,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Immer mehr Menschen über sechzig fahren mit dem E-Bike.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["senioren", "ebike"],
        explanationDe:
          "Er sagt wörtlich, dass die Zahl der Personen über sechzig, die ein E-Bike nutzen, enorm steigt.",
        explanationEn:
          "He literally states that the number of people over 60 using an e-bike is rising sharply.",
        evidenceQuote: "Gleichzeitig steigt die Zahl der Personen über sechzig, die ein E-Bike nutzen, enorm.",
        audioClipId: "e1-ht2-clip",
      },
      {
        id: "e1-q55",
        number: 55,
        subtest: "hoeren_t2",
        examId: "exam-1",
        realmId: 5,
        prompt: "Herr Gruber empfiehlt Interessierten, das eigene Auto zuerst einmal einen Monat lang nicht zu benutzen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["tipp", "mobilität"],
        explanationDe:
          "Er rät dazu, den Wagen nicht sofort zu verkaufen, sondern ihn erst einmal vier Wochen lang stehen zu lassen.",
        explanationEn:
          "He recommends leaving the car parked for four weeks first before deciding to sell it.",
        evidenceQuote: "Lassen Sie den Wagen einfach mal vier Wochen lang stehen und notieren Sie, wie oft Sie ihn wirklich vermissen.",
        audioClipId: "e1-ht2-clip",
      },
    ],
  },

  hoerenT3: {
    subtest: "hoeren_t3",
    id: "e1-ht3",
    title: "Hörverstehen, Teil 3",
    instructionsDe:
      "Sie hören fünf kurze Ansagen und Nachrichten. Sie hören jeden Text zweimal. Entscheiden Sie, ob die Aussagen 56 bis 60 richtig oder falsch sind.",
    playLimitExam: 2,
    clips: [
      {
        id: "e1-ht3-c1",
        title: "Durchsage am Bahnhof",
        contextLabel: "Bahnhofsansage – Gleiswechsel",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Bahnhofsansage",
            voice: "de-DE-ConradNeural",
            text: "Achtung an Gleis 7: Der ICE 592 nach Berlin Hauptbahnhof, planmäßige Abfahrt 14 Uhr 18, fährt heute wegen einer Signalstörung nicht von Gleis 7 ab. Bitte begeben Sie sich zu Gleis 11. Der Zug wird dort mit etwa 15 Minuten Verspätung erwartet. Reisende der ersten Klasse finden ihren Wagen in den Abschnitten A und B. Vielen Dank für Ihr Verständnis.",
          },
        ],
      },
      {
        id: "e1-ht3-c2",
        title: "Nachricht auf dem Anrufbeantworter",
        contextLabel: "Zahnarztpraxis – Terminverschiebung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Zahnarztpraxis",
            voice: "de-AT-IngridNeural",
            text: "Grüß Gott, hier ist die Zahnarztpraxis Dr. Lindner. Leider müssen wir Ihren Termin morgen, Dienstag, um 10 Uhr 30, verschieben, da Frau Doktor kurzfristig erkrankt ist. Wir könnten Ihnen stattdessen diesen Freitag um 15 Uhr 15 oder nächsten Montag um 8 Uhr 45 anbieten. Bitte rufen Sie uns bis morgen Mittag unter 01 402 33 19 zurück, damit wir den neuen Termin bestätigen können. Vielen Dank!",
          },
        ],
      },
      {
        id: "e1-ht3-c3",
        title: "Automatische Ansage",
        contextLabel: "Stadtbibliothek – Öffnungszeiten",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "CH",
        segments: [
          {
            speaker: "Stadtbibliothek",
            voice: "de-CH-JanNeural",
            text: "Willkommen bei der Stadtbibliothek. Wegen Inventurarbeiten bleibt die Ausleihe von Montag, dem 12., bis einschließlich Mittwoch, dem 14. August, geschlossen. Bereits ausgeliehene Bücher und Filme können Sie in dieser Zeit rund um die Uhr über die Rückgabeklappe am Seiteneingang abgeben. Die Fristen werden automatisch um eine Woche verlängert. Ab Donnerstag gelten wieder die normalen Öffnungszeiten ab 10 Uhr.",
          },
        ],
      },
      {
        id: "e1-ht3-c4",
        title: "Verkehrs- und Wetterhinweis",
        contextLabel: "Radio-Verkehrsmeldung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Verkehrsredaktion",
            voice: "de-DE-FlorianMultilingualNeural",
            text: "Und hier noch eine wichtige Meldung für Autofahrer: Auf der Autobahn A9 Richtung München gibt es zwischen Leipzig-West und Weißenfels wegen eines umgestürzten Baumes derzeit eine Vollsperrung. Es staut sich bereits auf sechs Kilometern. Bitte verlassen Sie die Autobahn frühzeitig und fahren Sie über die Bundesstraße 87. Außerdem warnt der Wetterdienst bis 22 Uhr vor starken Sturmböen und glatten Straßen.",
          },
        ],
      },
      {
        id: "e1-ht3-c5",
        title: "Durchsage im Supermarkt",
        contextLabel: "Einkaufen – Sonderangebot",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Marktleitung",
            voice: "de-DE-AmalaNeural",
            text: "Liebe Kundinnen und Kunden, noch eine kurze Durchsage aus unserer Bäckerei-Abteilung: Ab 18 Uhr erhalten Sie alle frischen Brötchen und Brote zum halben Preis, solange der Vorrat reicht. Bitte denken Sie auch daran, dass wir morgen wegen eines gesetzlichen Feiertags geschlossen haben. Übermorgen sind wir wieder wie gewohnt ab 7 Uhr morgens für Sie da. Wir wünschen Ihnen einen schönen Abend!",
          },
        ],
      },
    ],
    items: [
      {
        id: "e1-q56",
        number: 56,
        subtest: "hoeren_t3",
        examId: "exam-1",
        realmId: 5,
        prompt: "Der ICE 592 nach Berlin fährt heute pünktlich von Gleis 11 ab.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["bahn", "verkehr", "durchsage"],
        explanationDe:
          "Zwar fährt der Zug von Gleis 11 ab, aber nicht pünktlich: Er hat etwa 15 Minuten Verspätung.",
        explanationEn:
          "It does depart from platform 11, but it is NOT on time—it is expected about 15 minutes late.",
        evidenceQuote: "Der Zug wird dort mit etwa 15 Minuten Verspätung erwartet.",
        audioClipId: "e1-ht3-c1",
      },
      {
        id: "e1-q57",
        number: 57,
        subtest: "hoeren_t3",
        examId: "exam-1",
        realmId: 5,
        prompt: "Der Patient soll die Praxis bis Dienstagmittag zurückrufen, um einen neuen Termin zu wählen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["arzt", "termin", "telefon"],
        explanationDe:
          "Die Praxis ruft am Montag wegen des Dienstagstermins an und bittet darum, „bis morgen Mittag“ zurückzurufen.",
        explanationEn:
          "The office cancels tomorrow's (Tuesday's) appointment and asks the patient to call back by tomorrow (Tuesday) noon.",
        evidenceQuote: "Bitte rufen Sie uns bis morgen Mittag unter 01 402 33 19 zurück",
        audioClipId: "e1-ht3-c2",
      },
      {
        id: "e1-q58",
        number: 58,
        subtest: "hoeren_t3",
        examId: "exam-1",
        realmId: 5,
        prompt: "Während der Schließung der Bibliothek kann man trotzdem Bücher zurückgeben.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["bibliothek", "öffnungszeiten"],
        explanationDe:
          "Die Ansage erklärt, dass Bücher und Filme rund um die Uhr über die Rückgabeklappe am Seiteneingang abgegeben werden können.",
        explanationEn:
          "Books and films can still be returned 24/7 via the return drop slot at the side entrance.",
        evidenceQuote: "können Sie in dieser Zeit rund um die Uhr über die Rückgabeklappe am Seiteneingang abgeben.",
        audioClipId: "e1-ht3-c3",
      },
      {
        id: "e1-q59",
        number: 59,
        subtest: "hoeren_t3",
        examId: "exam-1",
        realmId: 5,
        prompt: "Die Autobahn A9 Richtung München ist teilweise gesperrt, weil dort ein Unfall mit zwei Lastwagen passiert ist.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["verkehr", "wetter", "autobahn"],
        explanationDe:
          "Grund für die Vollsperrung ist ein umgestürzter Baum, kein Lkw-Unfall.",
        explanationEn:
          "The road is closed because of a fallen tree, not a truck accident.",
        evidenceQuote: "wegen eines umgestürzten Baumes derzeit eine Vollsperrung.",
        audioClipId: "e1-ht3-c4",
      },
      {
        id: "e1-q60",
        number: 60,
        subtest: "hoeren_t3",
        examId: "exam-1",
        realmId: 5,
        prompt: "Brot und Brötchen sind ab 18 Uhr um 50 Prozent günstiger.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["supermarkt", "angebot", "einkaufen"],
        explanationDe:
          "„zum halben Preis“ bedeutet genau 50 Prozent günstiger.",
        explanationEn:
          "'zum halben Preis' (at half price) means 50% cheaper.",
        evidenceQuote: "Ab 18 Uhr erhalten Sie alle frischen Brötchen und Brote zum halben Preis",
        audioClipId: "e1-ht3-c5",
      },
    ],
  },

  schreiben: {
    id: "e1-schreiben",
    examId: "exam-1",
    realmId: 4,
    title: "Einladung zur Einweihungsfeier",
    register: "halbformell",
    contextDe:
      "Sie sind vor Kurzem in eine neue Wohnung umgezogen und möchten eine ehemalige Kollegin bzw. einen ehemaligen Kollegen einladen, mit dem Sie immer gut zusammengearbeitet haben.",
    stimulusTextDe:
      "Notiz von Ihrem ehemaligen Kollegen Thomas:\n„Hallo! Ich habe gehört, du bist endlich in deine neue Wohnung eingezogen. Herzlichen Glückwunsch! Hoffentlich hat beim Umzug alles gut geklappt. Wie gefällt dir das neue Viertel? Lass uns bald mal wieder plaudern! Liebe Grüße, Thomas“",
    instructionsDe:
      "Antworten Sie Thomas und laden Sie ihn zu Ihrer kleinen Einweihungsfeier ein. Schreiben Sie zu allen vier Punkten unten etwas (ca. 120–180 Wörter). Achten Sie auf eine passende Anrede, Einleitung und Schlussformel.",
    leitpunkte: [
      "Berichten Sie kurz, wie der Umzug gelaufen ist und wie Ihnen die neue Wohnung gefällt.",
      "Laden Sie ihn zur Einweihungsfeier ein (Datum, Uhrzeit und Adresse).",
      "Schreiben Sie, was es zu essen und zu trinken gibt und ob er etwas mitbringen soll.",
      "Bitten Sie ihn um Tipps für gute Restaurants oder Freizeitangebote in dem neuen Viertel.",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Vielen Dank für deine nette Nachricht! Es hat mich sehr gefreut, von dir zu hören.",
      "Zum Glück hat beim Umzug fast alles reibungslos geklappt, obwohl …",
      "Ich möchte dich sehr herzlich zu meiner kleinen Einweihungsfeier einladen.",
      "Die Feier findet am … ab … Uhr statt.",
      "Um Essen und Getränke habe ich mich schon gekümmert, aber …",
      "Da du dich in diesem Stadtteil gut auskennst, wollte ich dich fragen, ob …",
      "Gib mir bitte bis … kurz Bescheid, ob du kommen kannst.",
      "Ich würde mich wirklich freuen, dich bald wiederzusehen!",
    ],
    musterloesungDe:
      "Lieber Thomas,\n\nvielen Dank für deine nette Nachricht! Beim Umzug hat zum Glück fast alles gut geklappt. Zwei Stühle mussten wir noch nachkaufen, aber jetzt ist alles eingerichtet. Meine neue Wohnung ist hell, ruhig und hat einen kleinen Balkon – ich fühle mich hier schon richtig wohl.\n\nDeshalb möchte ich dich herzlich zu meiner Einweihungsfeier einladen! Sie findet am Samstag, dem 18. Mai, ab 19 Uhr in der Gartenstraße 14 (dritter Stock links) statt. Ein paar Freunde aus dem Sportverein kommen auch.\n\nFür Essen und Getränke ist gesorgt: Ich koche Lasagne und verschiedene Salate, und es gibt Wein, Bier und verschiedene Säfte. Du musst nichts Großes mitbringen, aber vielleicht hast du Lust, eine Kleinigkeit für den Nachtisch mitzubringen.\n\nDa du früher oft in diesem Viertel warst, hast du sicher gute Tipps für mich. Welches Café oder Restaurant kannst du mir hier empfehlen?\n\nGib mir bitte bis Mittwoch kurz Bescheid, ob es bei dir klappt. Ich freue mich auf dich!\n\nLiebe Grüße\nMiriam",
  },

  sprechen: {
    id: "e1-sprechen",
    examId: "exam-1",
    realmId: 7,
    title: "Sport im Alltag & Abschiedsfeier planen",
    part1Topics: [
      "Name, Herkunft und Wohnort",
      "Arbeit, Studium oder Deutschkurs",
      "Sprachen, die Sie sprechen, und wie Sie Deutsch lernen",
      "Freizeit, Hobbys und Sport",
      "Ihre Pläne für die nächsten Monate",
    ],
    part2: {
      topicDe: "Sport im Alltag",
      candidateACard: {
        titleDe: "Sport im Alltag – Text A",
        authorRole: "Klara, 31, Bürokauffrau",
        statementDe:
          "„Ich gehe dreimal pro Woche nach der Arbeit ins Fitnessstudio. Früher hatte ich oft Rückenschmerzen, weil ich den ganzen Tag am Schreibtisch sitze. Seit ich regelmäßig trainiere, schlafe ich besser und habe deutlich mehr Energie. Ohne festen Termin im Kalender würde ich es allerdings nicht schaffen.“",
        guidingPoints: [
          "Was hat Klara über Sport nach der Arbeit gesagt?",
          "Treiben Sie selbst regelmäßig Sport? Wenn ja, welchen?",
          "Welche Vor- und Nachteile hat ein Fitnessstudio im Vergleich zu Sport im Freien?",
        ],
      },
      candidateBCard: {
        titleDe: "Sport im Alltag – Text B",
        authorRole: "Stefan, 42, Krankenpfleger",
        statementDe:
          "„Für ein Fitnessstudio habe ich wegen meiner Schichtarbeit keine Zeit und auch keine Lust. Ich baue Bewegung lieber direkt in den Alltag ein: Ich fahre fast jeden Tag mit dem Fahrrad zur Arbeit und nehme immer die Treppe statt des Aufzugs. So spare ich Geld und bin jeden Tag an der frischen Luft.“",
        guidingPoints: [
          "Wie hält sich Stefan im Alltag fit?",
          "Was finden Sie besser: organisierten Sport im Verein oder Bewegung im Alltag?",
          "Wie können Menschen mit wenig Zeit trotzdem aktiv bleiben?",
        ],
      },
    },
    part3: {
      taskDe: "Abschiedsfeier für eine Kollegin planen",
      situationDe:
        "Ihre Kollegin Frau Hoffmann verlässt nach zehn Jahren Ihre Firma und zieht in eine andere Stadt. Sie und Ihre Gesprächspartnerin bzw. Ihr Gesprächspartner sollen gemeinsam eine kleine Abschiedsfeier organisieren.",
      checklistDe: [
        "Wann und wo soll die Abschiedsfeier stattfinden?",
        "Wer soll eingeladen werden und wie geben Sie Bescheid?",
        "Was gibt es zu essen und zu trinken?",
        "Welches gemeinsame Geschenk passt zu Frau Hoffmann und wie sammeln Sie das Geld?",
        "Gibt es eine kleine Rede, eine Karte oder ein Programm?",
        "Wer kümmert sich um welche Aufgabe?",
      ],
    },
    redemittel: {
      part1: [
        "Mein Name ist … und ich komme ursprünglich aus …",
        "Seit … Jahren lebe ich in …, weil …",
        "Beruflich arbeite ich als … / Momentan mache ich eine Ausbildung als …",
        "In meiner Freizeit treibe ich gern Sport, vor allem …",
        "Deutsch lerne ich, weil ich … möchte.",
      ],
      part2: [
        "In meinem Text geht es um das Thema …",
        "Die Autorin / Der Autor vertritt die Meinung, dass …",
        "Dem stimme ich (nur teilweise) zu, weil …",
        "Bei mir persönlich ist das ganz ähnlich / ganz anders: …",
        "Ein großer Vorteil ist …, aber man darf auch nicht vergessen, dass …",
        "Wie siehst du das? Hast du ähnliche Erfahrungen gemacht?",
      ],
      part3: [
        "Wir sollen zusammen … planen. Was meinst du, womit fangen wir an?",
        "Ich würde vorschlagen, dass wir …",
        "Das ist eine gute Idee! Alternativ könnten wir auch …",
        "Wie viel Geld sollten wir pro Person einsammeln?",
        "Wenn es für dich okay ist, kümmere ich mich um …, und du könntest …",
        "Super, dann fassen wir kurz zusammen, was wir vereinbart haben.",
      ],
    },
  },
};
