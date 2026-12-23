import type { MockExam, TextOption } from "../../shared/types.ts";

const e2LesenT1Headings: TextOption[] = [
  { key: "a", text: "Eigenen Strom auf dem Balkon erzeugen und Kosten senken" },
  { key: "b", text: "Neue Gebühren für Stände auf dem städtischen Wochenmarkt" },
  { key: "c", text: "Gemeinsame Kühlschränke retten Lebensmittel vor dem Müll" },
  { key: "d", text: "Baumärkte stellen den Verkauf von Bohrmaschinen komplett ein" },
  { key: "e", text: "Gelesene Bücher einfach gegen neuen Lesestoff eintauschen" },
  { key: "f", text: "Direkt vom Bauernhof: Regionale Einkäufe unter freiem Himmel" },
  { key: "g", text: "Online-Shops ersetzen klassische Buchhandlungen in der Innenstadt" },
  { key: "h", text: "Selten genutzte Werkzeuge im Viertel kostenlos ausleihen statt kaufen" },
  { key: "i", text: "Warum Mietverträge künftig jede Solaranlage verbieten dürfen" },
  { key: "j", text: "Kochschulen warnen vor dem Einfrieren von frischem Gemüse" },
];

const e2LesenT3Options: TextOption[] = [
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

const e2SbT2WordBank: TextOption[] = [
  { key: "a", text: "Ansprechpartnerin" },
  { key: "b", text: "aufmerksam" },
  { key: "c", text: "begeistert" },
  { key: "d", text: "bewerbe" },
  { key: "e", text: "durchführen" },
  { key: "f", text: "Erfahrung" },
  { key: "g", text: "Gehalt" },
  { key: "h", text: "kündige" },
  { key: "i", text: "persönlichen" },
  { key: "j", text: "Stellenanzeige" },
  { key: "k", text: "Teamarbeit" },
  { key: "l", text: "Unterlagen" },
  { key: "m", text: "verfüge" },
  { key: "n", text: "verantwortungsbewusst" },
  { key: "o", text: "Vorstellungsgespräch" },
];

const rfOptions: TextOption[] = [
  { key: "richtig", text: "richtig" },
  { key: "falsch", text: "falsch" },
];

export const exam2: MockExam = {
  id: "exam-2",
  order: 2,
  titleDe: "Modelltest 2: Die Hallen von Rohan",
  realmName: "Rohan",
  subtitleEn: "Complete 300-point telc B1 mock exam — Consumer Rights, Sustainability & Courses",

  lesenT1: {
    subtest: "lesen_t1",
    id: "e2-lt1",
    title: "Leseverstehen, Teil 1",
    instructionsDe:
      "Lesen Sie die fünf Texte und entscheiden Sie, welche Überschrift (a–j) am besten zu jedem Text passt. Sie können jede Überschrift nur einmal verwenden.",
    headings: e2LesenT1Headings,
    texts: [
      {
        id: "e2-lt1-t1",
        body: "Jedes Jahr werden in Privathaushalten und Supermärkten enorme Mengen essbarer Lebensmittel entsorgt. Um das zu ändern, stehen in vielen Stadtteilen mittlerweile öffentlich zugängliche Schränke und Kühlschränke, oft vor Kulturzentren oder Cafés. Wer vor dem Urlaub noch Joghurt, Brot oder frisches Gemüse übrig hat, kann die Produkte dort sauber und gut verschlossen hineinlegen. Andere Nachbarn dürfen sie völlig kostenlos mitnehmen und verwerten. Freiwillige Helfer kontrollieren regelmäßig die Temperatur und achten darauf, dass keine abgelaufenen Speisen oder rohes Fleisch abgegeben werden.",
      },
      {
        id: "e2-lt1-t2",
        body: "Eine gute Schlagbohrmaschine wird in einem durchschnittlichen Haushalt oft nur wenige Minuten pro Jahr benutzt, nimmt aber dauerhaft Platz im Keller weg. Eine Nachbarschaftsinitiative in Köln hat dafür eine praktische Lösung entwickelt: die Werkzeugbibliothek. Gegen eine kurze Anmeldung können Anwohnerinnen und Anwohner hier alles von der Stichsäge über den Hochdruckreiniger bis zur Nähmaschine für jeweils bis zu sieben Tage ausleihen – ganz ohne Leihgebühr. Bezahlt wird nur ein kleines Pfand, das bei pünktlicher und ordentlicher Rückgabe sofort erstattet wird.",
      },
      {
        id: "e2-lt1-t3",
        body: "Steigende Strompreise sorgen dafür, dass sich auch Mieter verstärkt für erneuerbare Energien interessieren. Sogenannte Stecker-Solargeräte lassen sich mit wenigen Handgriffen am Balkongeländer befestigen und direkt an eine normale Steckdose anschließen. An sonnigen Tagen decken die kompakten Module einen spürbaren Teil des Grundbedarfs für Kühlschrank, Router und Waschmaschine. Seit neue gesetzliche Vereinfachungen gelten, dürfen Vermieter die Montage in der Regel nicht mehr grundlos untersagen, und die Registrierung im Internet dauert nur wenige Minuten. Nach etwa vier bis sechs Jahren hat sich die Anschaffung meist amortisiert.",
      },
      {
        id: "e2-lt1-t4",
        body: "An vielen Plätzen, Haltestellen und in Parks entdecken Passanten seit einigen Jahren wetterfeste Holzschränke mit Glastüren. Dahinter verbirgt sich eine ebenso einfache wie beliebte Idee: Jeder kann dort einen Roman, ein Kinderbuch oder einen Reiseführer herausnehmen und zu Hause lesen, ohne einen Bibliotheksausweis zu brauchen. Wer selbst ein ausgelesenes Buch übrig hat, stellt es im Gegenzug wieder in das Regal. Voraussetzung ist lediglich, dass die Bücher vollständig, sauber und nicht völlig veraltet sind. So erhalten Geschichten ein zweites Leben.",
      },
      {
        id: "e2-lt1-t5",
        body: "Ob knackige Äpfel, frischer Käse oder ofenwarmes Sauerteigbrot: Zweimal in der Woche verwandelt sich der historische Marktplatz am Rathaus in einen lebendigen Treffpunkt für bewusste Genießer. Rund 25 Erzeuger aus einem Umkreis von maximal 50 Kilometern verkaufen hier ihre Ernte direkt ohne Zwischenhändler. Viele Kunden schätzen nicht nur die kurzen Transportwege und die hohe Qualität der Produkte, sondern auch die persönliche Beratung an den Ständen. Dort erfährt man leicht, welche Sorte sich besonders gut für einen Auflauf eignet oder wie man Kräuter lange frisch hält.",
      },
    ],
    items: [
      {
        id: "e2-q1",
        number: 1,
        subtest: "lesen_t1",
        examId: "exam-2",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 1?",
        options: e2LesenT1Headings,
        answer: "c",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["foodsharing", "nachhaltigkeit", "nachbarschaft"],
        explanationDe:
          "Text 1 beschreibt öffentliche Food-Sharing-Kühlschränke, in denen überschüssige Lebensmittel geteilt und vor dem Wegwerfen gerettet werden (Überschrift c).",
        explanationEn:
          "Text 1 describes public food-sharing fridges that save edible food from being thrown away (heading c).",
        evidenceQuote:
          "stehen in vielen Stadtteilen mittlerweile öffentlich zugängliche Schränke und Kühlschränke, oft vor Kulturzentren oder Cafés.",
        passageId: "e2-lt1-t1",
      },
      {
        id: "e2-q2",
        number: 2,
        subtest: "lesen_t1",
        examId: "exam-2",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 2?",
        options: e2LesenT1Headings,
        answer: "h",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["teilen", "werkzeug", "nachbarschaft"],
        explanationDe:
          "Im Text geht es um eine Werkzeugbibliothek, in der man selten gebrauchte Geräte kostenlos (gegen Pfand) ausleihen kann (Überschrift h).",
        explanationEn:
          "Text 2 is about a neighborhood tool library where rarely used tools can be borrowed free of charge with a refundable deposit (heading h).",
        evidenceQuote:
          "können Anwohnerinnen und Anwohner hier alles von der Stichsäge über den Hochdruckreiniger bis zur Nähmaschine für jeweils bis zu sieben Tage ausleihen – ganz ohne Leihgebühr.",
        passageId: "e2-lt1-t2",
      },
      {
        id: "e2-q3",
        number: 3,
        subtest: "lesen_t1",
        examId: "exam-2",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 3?",
        options: e2LesenT1Headings,
        answer: "a",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["energie", "balkonkraftwerk", "wohnen"],
        explanationDe:
          "Text 3 erklärt, wie Mieter mit Balkonkraftwerken eigenen Strom erzeugen und dadurch ihre Stromrechnung reduzieren können (Überschrift a). Ein Verbot (i) trifft nicht zu – im Gegenteil.",
        explanationEn:
          "Text 3 explains how plug-in balcony solar panels generate electricity and lower bills (heading a), contradicting heading i.",
        evidenceQuote:
          "Sogenannte Stecker-Solargeräte lassen sich mit wenigen Handgriffen am Balkongeländer befestigen und direkt an eine normale Steckdose anschließen.",
        passageId: "e2-lt1-t3",
      },
      {
        id: "e2-q4",
        number: 4,
        subtest: "lesen_t1",
        examId: "exam-2",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 4?",
        options: e2LesenT1Headings,
        answer: "e",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["bücher", "tausch", "kultur"],
        explanationDe:
          "Der Text stellt öffentliche Bücherschränke vor, in denen man ausgelesene Bücher gegen andere tauschen kann (Überschrift e).",
        explanationEn:
          "Text 4 introduces public book-exchange cabinets where readers swap used books for new reading material (heading e).",
        evidenceQuote:
          "Jeder kann dort einen Roman, ein Kinderbuch oder einen Reiseführer herausnehmen und zu Hause lesen, ohne einen Bibliotheksausweis zu brauchen.",
        passageId: "e2-lt1-t4",
      },
      {
        id: "e2-q5",
        number: 5,
        subtest: "lesen_t1",
        examId: "exam-2",
        realmId: 1,
        prompt: "Welche Überschrift passt zu Text 5?",
        options: e2LesenT1Headings,
        answer: "f",
        grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
        topicTags: ["wochenmarkt", "ernährung", "region"],
        explanationDe:
          "Text 5 beschreibt einen regionalen Wochenmarkt, auf dem Erzeuger aus der Umgebung ihre Waren direkt auf dem Marktplatz verkaufen (Überschrift f). Von neuen Standgebühren (b) ist nicht die Rede.",
        explanationEn:
          "Text 5 highlights an outdoor local farmers' market where regional producers sell directly without middlemen (heading f), not new stall fees (b).",
        evidenceQuote:
          "Rund 25 Erzeuger aus einem Umkreis von maximal 50 Kilometern verkaufen hier ihre Ernte direkt ohne Zwischenhändler.",
        passageId: "e2-lt1-t5",
      },
    ],
  },

  lesenT2: {
    subtest: "lesen_t2",
    id: "e2-lt2",
    title: "Leseverstehen, Teil 2",
    instructionsDe:
      "Lesen Sie den Text und die Aufgaben 6 bis 10. Kreuzen Sie bei jeder Aufgabe die richtige Lösung (a, b oder c) an.",
    article: {
      id: "e2-lt2-article",
      title: "Gut geschützt beim Einkauf im Internet: Ihre wichtigsten Rechte",
      body: "Ob Kleidung, Kopfhörer oder Küchengeräte: Immer mehr Verbraucherinnen und Verbraucher bestellen Waren bequem von zu Hause aus. Doch was passiert, wenn die bestellte Jacke nicht passt oder der neue Wasserkocher schon nach wenigen Monaten kaputtgeht? Viele Käuferinnen und Käufer kennen ihre gesetzlichen Rechte nicht genau – und verzichten deshalb unnötig auf Geld oder Ersatz. Ein kurzer Überblick hilft, teure Missverständnisse zu vermeiden.\n\nEin zentraler Vorteil beim Onlinekauf in Deutschland und der Europäischen Union ist das sogenannte Widerrufsrecht. Anders als im Geschäft vor Ort kann man Produkte im Internet vor dem Bezahlen nicht anfassen oder anprobieren. Deshalb erlaubt das Gesetz den Kundinnen und Kunden in den meisten Fällen, den Vertrag innerhalb von 14 Tagen nach Erhalt der Ware ohne Angabe von Gründen zu widerrufen. Wichtig ist, dass der Widerruf eindeutig erklärt wird, etwa per E-Mail oder über ein Online-Formular. Ein kommentarloses Zurücksenden des Pakets reicht rechtlich nicht aus. Wer die Rücksendekosten trägt, hängt vom jeweiligen Händler ab; viele Shops übernehmen sie zwar freiwillig, sind dazu aber nicht verpflichtet. Die Rückzahlung muss dann in der Regel innerhalb von zwei Wochen erfolgen.\n\nAusnahmen vom Widerrufsrecht gelten allerdings bei bestimmten Produktgruppen. Dazu gehören beispielsweise verderbliche Lebensmittel, individuell angefertigte Artikel wie ein graviertes Armband sowie versiegelte Hygieneprodukte, sobald die Schutzfolie geöffnet wurde. Auch bei Eintrittskarten für Konzerte an einem festen Termin lässt sich die Bestellung normalerweise nicht einfach rückgängig machen.\n\nIst ein Produkt dagegen defekt, greifen andere Regeln – und hier werden zwei Begriffe häufig verwechselt: Gewährleistung und Garantie. Die Gewährleistung ist gesetzlich vorgeschrieben und gilt für Neuwaren grundsätzlich zwei Jahre ab Lieferung. Sie verpflichtet den Händler dazu, ein mangelfreies Gerät bereitzustellen. Tritt der Schaden innerhalb der ersten zwölf Monate auf, wird in der Regel vermutet, dass der Fehler schon beim Kauf vorhanden war. Der Kunde kann dann verlangen, dass der Händler die Ware repariert oder ersetzt.\n\nDie Garantie ist hingegen eine freiwillige Zusatzleistung, meist vom Hersteller selbst. Sie kann über die zwei Jahre hinausgehen, ist aber oft an strenge Bedingungen geknüpft, etwa regelmäßige Wartungen oder die Aufbewahrung des Originalkartons. Zudem deckt sie manchmal nur bestimmte Bauteile ab, während Arbeitsstunden separat berechnet werden. Verbraucherschützer raten daher: Prüfen Sie bei Problemen immer zuerst Ihre gesetzliche Gewährleistung direkt beim Verkäufer und bewahren Sie Rechnungen sowie Bestellbestätigungen sorgfältig auf. Wer diese Grundregeln kennt, kann deutlich entspannter und sicherer im Internet einkaufen.",
    },
    items: [
      {
        id: "e2-q6",
        number: 6,
        subtest: "lesen_t2",
        examId: "exam-2",
        realmId: 4,
        prompt: "Was müssen Käuferinnen und Käufer tun, wenn sie ihr Widerrufsrecht nutzen wollen?",
        options: [
          { key: "a", text: "Sie müssen dem Händler klar mitteilen, dass sie den Kauf widerrufen." },
          { key: "b", text: "Sie müssen ausführlich erklären, warum ihnen das Produkt nicht gefällt." },
          { key: "c", text: "Es reicht immer aus, das Paket einfach ohne Nachricht zurückzuschicken." },
        ],
        answer: "a",
        grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
        topicTags: ["verbraucherrechte", "onlineshopping", "widerruf"],
        explanationDe:
          "Laut Absatz 2 muss der Widerruf eindeutig erklärt werden (z. B. per E-Mail oder Formular). Ein kommentarloses Zurücksenden genügt rechtlich nicht.",
        explanationEn:
          "Paragraph 2 states that cancellation must be clearly declared (e.g., via email or online form); returning a parcel without comment is not legally sufficient.",
        evidenceQuote:
          "Wichtig ist, dass der Widerruf eindeutig erklärt wird, etwa per E-Mail oder über ein Online-Formular.",
        passageId: "e2-lt2-article",
      },
      {
        id: "e2-q7",
        number: 7,
        subtest: "lesen_t2",
        examId: "exam-2",
        realmId: 4,
        prompt: "Wer muss bei einem Widerruf die Kosten für die Rücksendung bezahlen?",
        options: [
          { key: "a", text: "Immer automatisch der Online-Shop." },
          { key: "b", text: "Das richtet sich nach den Regelungen des jeweiligen Händlers." },
          { key: "c", text: "Bei Bestellungen über 20 Euro zahlt der Versanddienstleister." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "indirekte_fragen"],
        topicTags: ["kosten", "onlineshopping", "recht"],
        explanationDe:
          "Im Text steht: Wer die Rücksendekosten trägt, hängt vom jeweiligen Händler ab. Shops dürfen sie freiwillig übernehmen, müssen es aber nicht.",
        explanationEn:
          "The article states that who pays return shipping depends on the retailer; many cover it voluntarily, but they are not legally required to.",
        evidenceQuote:
          "Wer die Rücksendekosten trägt, hängt vom jeweiligen Händler ab; viele Shops übernehmen sie zwar freiwillig, sind dazu aber nicht verpflichtet.",
        passageId: "e2-lt2-article",
      },
      {
        id: "e2-q8",
        number: 8,
        subtest: "lesen_t2",
        examId: "exam-2",
        realmId: 4,
        prompt: "Für welches Produkt gilt das 14-tägige Widerrufsrecht in der Regel NICHT?",
        options: [
          { key: "a", text: "Für ein T-Shirt in einer Standardgröße." },
          { key: "b", text: "Für einen einfachen Wasserkocher aus dem Sonderangebot." },
          { key: "c", text: "Für ein speziell mit Namen graviertes Armband." },
        ],
        answer: "c",
        grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
        topicTags: ["ausnahmen", "widerruf", "einkaufen"],
        explanationDe:
          "In Absatz 3 werden individuell angefertigte Artikel wie ein graviertes Armband ausdrücklich als Ausnahme vom Widerrufsrecht genannt.",
        explanationEn:
          "Paragraph 3 specifically cites personalized/custom-made items such as an engraved bracelet as exempt from the right of withdrawal.",
        evidenceQuote:
          "individuell angefertigte Artikel wie ein graviertes Armband",
        passageId: "e2-lt2-article",
      },
      {
        id: "e2-q9",
        number: 9,
        subtest: "lesen_t2",
        examId: "exam-2",
        realmId: 4,
        prompt: "Was stimmt über die gesetzliche Gewährleistung bei Neuwaren?",
        options: [
          { key: "a", text: "Sie ist freiwillig und wird nur von großen Marken angeboten." },
          { key: "b", text: "Sie beträgt zwei Jahre und verpflichtet den Händler zu Reparatur oder Ersatz." },
          { key: "c", text: "Sie gilt sechs Monate lang und nur für Elektrogeräte." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
        topicTags: ["gewährleistung", "garantie", "verbraucherrechte"],
        explanationDe:
          "Absatz 4 erklärt, dass die gesetzliche Gewährleistung bei Neuwaren zwei Jahre ab Lieferung gilt und der Händler bei Mängeln reparieren oder ersetzen muss.",
        explanationEn:
          "Paragraph 4 states the statutory warranty lasts two years for new goods and obliges the seller to repair or replace defective items.",
        evidenceQuote:
          "Die Gewährleistung ist gesetzlich vorgeschrieben und gilt für Neuwaren grundsätzlich zwei Jahre ab Lieferung.",
        passageId: "e2-lt2-article",
      },
      {
        id: "e2-q10",
        number: 10,
        subtest: "lesen_t2",
        examId: "exam-2",
        realmId: 4,
        prompt: "Welchen Rat geben Verbraucherschützer am Ende des Artikels?",
        options: [
          { key: "a", text: "Immer eine teure Zusatzgarantie abschließen, statt dem Händler zu schreiben." },
          { key: "b", text: "Bei Defekten zuerst die Gewährleistung beim Verkäufer prüfen und Belege aufbewahren." },
          { key: "c", text: "Den Originalkarton nach dem Auspacken sofort entsorgen." },
        ],
        answer: "b",
        grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
        topicTags: ["tipps", "verbraucherschutz", "einkaufen"],
        explanationDe:
          "Der letzte Satz rät dazu, bei Problemen zuerst die gesetzliche Gewährleistung beim Verkäufer zu prüfen und Rechnungen sowie Bestellbestätigungen aufzubewahren.",
        explanationEn:
          "The final sentence advises checking statutory warranty rights with the seller first and keeping invoices and order confirmations.",
        evidenceQuote:
          "Prüfen Sie bei Problemen immer zuerst Ihre gesetzliche Gewährleistung direkt beim Verkäufer und bewahren Sie Rechnungen sowie Bestellbestätigungen sorgfältig auf.",
        passageId: "e2-lt2-article",
      },
    ],
  },

  lesenT3: {
    subtest: "lesen_t3",
    id: "e2-lt3",
    title: "Leseverstehen, Teil 3",
    instructionsDe:
      "Lesen Sie die Situationen (11–20) und die Anzeigen (a–l). Finden Sie für jede Situation die passende Anzeige. Wenn keine Anzeige passt, wählen Sie x. Jede Anzeige darf nur einmal verwendet werden.",
    ads: [
      {
        id: "e2-lt3-a",
        label: "a",
        title: "Nähkurs für Anfängerinnen und Anfänger (Abendkurs)",
        body: "Sie möchten Ihre eigene Kleidung kürzen, reparieren oder endlich einen einfachen Kissenbezug nähen? In diesem vierteiligen Kurs lernen Sie die Grundlagen an der Nähmaschine Schritt für Schritt kennen. Termin: jeweils dienstags, 18:30–21:00 Uhr, ab 10. Oktober. Nähmaschinen stehen im Kursraum bereit; Stoffe und Garn können vor Ort günstig erworben werden. Keine Vorkenntnisse nötig! Kursgebühr: 88 € inkl. Schnittmuster. Ort: Kreativhaus West.",
      },
      {
        id: "e2-lt3-b",
        label: "b",
        title: "Töpfern an der Drehscheibe – Wochenendworkshop",
        body: "Ob Schale, Tasse oder kleine Vase: An einem Samstag und Sonntag (jeweils 10:00–14:00 Uhr) tauchen Sie in die Welt des Tons ein. Eine erfahrene Keramikerin begleitet Sie persönlich durch alle Schritte – vom Formen bis zum Glasieren. Nach dem Brennen können Sie Ihre fertigen Stücke zwei Wochen später abholen. Maximal 6 Teilnehmende, Kosten: 135 € inkl. Ton, Farben und zweimaligem Brand. Für Erwachsene ab 18 Jahren.",
      },
      {
        id: "e2-lt3-c",
        label: "c",
        title: "Fotokurs für Smartphone-Kameras: Bessere Bilder im Alltag",
        body: "Sie brauchen keine teure Spiegelreflexkamera, um eindrucksvolle Porträts, Landschafts- oder Nachtfotos aufzunehmen! In unserem dreistündigen Praxiskurs am Freitagabend (17:30–20:30 Uhr) entdecken wir direkt draußen in der Altstadt die wichtigsten Tricks zu Licht, Bildaufbau und einfacher Bildbearbeitung. Eine erfahrene Fotografin gibt Ihnen dabei individuelle Tipps. Bitte bringen Sie Ihr voll aufgeladenes Smartphone (iOS oder Android) mit. Teilnahme: 39 €. Treffpunkt: Marktplatzbrunnen.",
      },
      {
        id: "e2-lt3-d",
        label: "d",
        title: "Erste-Hilfe-Kurs für den Führerschein & Betrieb",
        body: "Anerkannter Ganztageskurs (9 Unterrichtseinheiten) für Führerscheinanwärter aller Klassen sowie betriebliche Ersthelfer. Themen: stabile Seitenlage, Herzdruckmassage, Verbände und richtiges Verhalten am Unfallort. Termine jeden Samstag von 9:00 bis 17:00 Uhr in unseren zentralen Schulungsräumen. Die Teilnahmebescheinigung erhalten Sie direkt am Ende des Kurses. Preis: 55 € (für Betriebsangehörige Abrechnung über die Berufsgenossenschaft möglich). Kaffee und Wasser sind inklusive. Anmeldung online unter www.hilfe-aktiv.de.",
      },
      {
        id: "e2-lt3-e",
        label: "e",
        title: "Fahrradwerkstatt zum Selbermachen – Offener Donnerstag",
        body: "Platter Reifen, schleifende Bremse oder eine lockere Kette? Jeden Donnerstag von 17:00 bis 20:00 Uhr öffnen wir unsere Selbsthilfewerkstatt. Spezialwerkzeug, Montageständer und erfahrene Freiwillige helfen Ihnen dabei, Ihr Rad selbst zu reparieren – und dabei noch etwas zu lernen! Keine Voranmeldung nötig. Die Nutzung ist kostenlos, Ersatzteile wie Schläuche oder Bremszüge geben wir zum Einkaufspreis ab.",
      },
      {
        id: "e2-lt3-f",
        label: "f",
        title: "Excel für den Büroalltag – Aufbaukurs",
        body: "Sie kennen bereits die Grundfunktionen von Excel und möchten jetzt schneller und sicherer arbeiten? In zwei Abendsitzungen (Montag und Mittwoch, 18:00–21:00 Uhr) üben wir praxisnah mit Formeln wie WENN und SVERWEIS, übersichtlichen Diagrammen sowie Pivot-Tabellen. Eigener Laptop nicht notwendig – alle Plätze im EDV-Raum sind ausgestattet. Kosten: 110 € inklusive Übungsdateien und Teilnahmezertifikat. Voraussetzung: sichere Grundkenntnisse.",
      },
      {
        id: "e2-lt3-g",
        label: "g",
        title: "Yoga zur Entspannung nach der Arbeit",
        body: "Abschalten, tief durchatmen und Verspannungen im Rücken lösen: Unser sanfter Hatha-Yoga-Kurs richtet sich an Berufstätige mit wenig oder mittlerer Erfahrung. Wir üben jeden Mittwoch von 19:00 bis 20:15 Uhr in einer kleinen, freundlichen Gruppe im Studio „Ruhepol“. Matten und Decken sind vorhanden, bitte bringen Sie bequeme Kleidung mit. 10er-Karte: 120 €, eine Probestunde kostet 10 €.",
      },
      {
        id: "e2-lt3-h",
        label: "h",
        title: "Sauerteigbrot backen wie beim Bäcker",
        body: "Lernen Sie in gemütlicher Runde, wie man einen eigenen Sauerteig pflegt und daraus knuspriges Roggen- und Dinkelbrot formt! Wir backen an einem Sonntag von 11:00 bis 16:00 Uhr in unserer Backstube. Jeder Teilnehmer nimmt zwei frische Brote, ein Glas Sauerteig-Starter für zu Hause sowie alle Rezepte mit. Preis: 79 € inkl. Kaffee, Apfelsaft und kleiner Mittagsjause. Bitte bringen Sie eine Schürze mit.",
      },
      {
        id: "e2-lt3-i",
        label: "i",
        title: "Spanisch A1 Intensiv für den Urlaub",
        body: "In zwei Wochen fit für die nächste Reise nach Spanien oder Südamerika! Von Montag bis Freitag lernen Sie vormittags (9:30–12:00 Uhr) die wichtigsten Wendungen für Restaurant, Hotel, Einkaufen und Wegbeschreibungen. Fokus auf freiem Sprechen und alltagsnahen Dialogen. Kleine Gruppe (max. 10 Personen), keine Vorkenntnisse nötig. Preis: 165 € inkl. Kursunterlagen. Start: erster Montag im Monat.",
      },
      {
        id: "e2-lt3-j",
        label: "j",
        title: "Holzwerkstatt: Ein eigenes Schneidebrett oder Regal bauen",
        body: "Sägen, schleifen und ölen mit Massivholz: In diesem eintägigen Kurs am Samstag (9:00–15:30 Uhr) fertigen Sie unter Anleitung eines gelernten Schreiners Ihr persönliches Möbel- oder Küchenstück aus heimischer Eiche oder Buche. Alle Maschinen, Sicherheitsbrillen und Materialien sind im Preis von 98 € enthalten. Ideal für Einsteiger ohne eigene Werkstatt zu Hause. Festes Schuhwerk ist aus Sicherheitsgründen erforderlich; Getränke stehen bereit.",
      },
      {
        id: "e2-lt3-k",
        label: "k",
        title: "Stadtführung „Grüne Höfe und alte Handwerkshäuser“",
        body: "Entdecken Sie versteckte Seiten unserer Stadt abseits der bekannten Hauptstraßen! Unsere zertifizierte Gästeführerin nimmt Sie jeden Samstag um 14:00 Uhr mit auf einen zweistündigen Rundgang durch ruhige Innenhöfe, ehemalige Werkstätten und kleine Stadtgärten. Die Tour findet bei jedem Wetter statt und ist auch für Kinder ab 10 Jahren gut geeignet. Preis: 14 € pro Person, Treffpunkt am Alten Rathaus.",
      },
      {
        id: "e2-lt3-l",
        label: "l",
        title: "Kalligrafie & Handlettering – Online-Workshop live",
        body: "Gestalten Sie Grußkarten, Einladungen und Tischschilder mit eigener Handschrift! In unserem interaktiven Live-Workshop über Zoom (Samstag, 15:00–17:30 Uhr) lernen Sie die Grundlagen der modernen Schönschrift und verschiedene Stifte kennen. Ein kleines Starter-Set mit Brushpens und Übungsblättern wird Ihnen vorab per Post zugeschickt. Kosten: 49 € inkl. Versand innerhalb Deutschlands. Bitte mindestens eine Woche vorher anmelden.",
      },
    ],
    items: [
      {
        id: "e2-q11",
        number: 11,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Anja arbeitet Vollzeit im Büro und möchte nach Feierabend mit einfachen Übungen etwas gegen ihre Rückenschmerzen tun.",
        options: e2LesenT3Options,
        answer: "g",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["gesundheit", "yoga", "feierabend"],
        explanationDe:
          "Anzeige g bietet sanftes Hatha-Yoga nach der Arbeit (mittwochs 19:00–20:15 Uhr) an, ausdrücklich um Verspannungen im Rücken zu lösen.",
        explanationEn:
          "Ad g offers gentle Hatha yoga after work on Wednesdays specifically to relieve back tension.",
        evidenceQuote:
          "Abschalten, tief durchatmen und Verspannungen im Rücken lösen: Unser sanfter Hatha-Yoga-Kurs richtet sich an Berufstätige",
        passageId: "e2-lt3-g",
      },
      {
        id: "e2-q12",
        number: 12,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Ihr Kollege macht bald den Autoführerschein und braucht dafür am Wochenende noch einen offiziell anerkannten Erste-Hilfe-Nachweis.",
        options: e2LesenT3Options,
        answer: "d",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["führerschein", "erste-hilfe", "kurs"],
        explanationDe:
          "Anzeige d ist ein anerkannter Erste-Hilfe-Kurs für Führerscheinanwärter jeden Samstag von 9 bis 17 Uhr mit direkter Bescheinigung.",
        explanationEn:
          "Ad d is an accredited Saturday first-aid course for learner drivers with a certificate issued at the end.",
        evidenceQuote:
          "Anerkannter Ganztageskurs (9 Unterrichtseinheiten) für Führerscheinanwärter aller Klassen",
        passageId: "e2-lt3-d",
      },
      {
        id: "e2-q13",
        number: 13,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Ben möchte komplett ohne Vorkenntnisse Excel lernen, damit er zum ersten Mal einfache Tabellen anlegen kann.",
        options: e2LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_beruf"],
        topicTags: ["computer", "excel", "weiterbildung"],
        explanationDe:
          "Keine Anzeige passt! Anzeige f ist ein Aufbaukurs für Formeln wie SVERWEIS und Pivot-Tabellen und setzt „sichere Grundkenntnisse“ ausdrücklich voraus.",
        explanationEn:
          "No ad matches: ad f is an intermediate/advanced Excel course that explicitly requires solid basic knowledge.",
        evidenceQuote:
          "möchte komplett ohne Vorkenntnisse Excel lernen",
      },
      {
        id: "e2-q14",
        number: 14,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Frau König möchte lernen, wie sie zu Hause Hosen selbst kürzen kann, besitzt aber noch keine eigene Nähmaschine.",
        options: e2LesenT3Options,
        answer: "a",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["nähen", "kurs", "handarbeit"],
        explanationDe:
          "Anzeige a ist ein Nähkurs für Anfänger, in dem man lernt, Kleidung zu kürzen. Nähmaschinen stehen dort bereit.",
        explanationEn:
          "Ad a is a beginner sewing evening course teaching how to hem clothes, with sewing machines provided.",
        evidenceQuote:
          "Sie möchten Ihre eigene Kleidung kürzen, reparieren oder endlich einen einfachen Kissenbezug nähen?",
        passageId: "e2-lt3-a",
      },
      {
        id: "e2-q15",
        number: 15,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Ein Freund verbringt viel Zeit auf dem Land und möchte mit seiner neuen professionellen Spiegelreflexkamera Tiere fotografieren lernen.",
        options: e2LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["fotografie", "kamera", "kurs"],
        explanationDe:
          "Keine Anzeige passt! Anzeige c richtet sich ausschließlich an Smartphone-Kameras in der Altstadt, nicht an professionelle Spiegelreflexkameras oder Tierfotografie.",
        explanationEn:
          "No ad matches: ad c is only for smartphone photography in the old town, not DSLR wildlife photography.",
        evidenceQuote:
          "mit seiner neuen professionellen Spiegelreflexkamera Tiere fotografieren lernen.",
      },
      {
        id: "e2-q16",
        number: 16,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Die Bremse an Toms Fahrrad quietscht, und er möchte lernen, wie er sie mit gutem Werkzeug kostenlos selbst repariert.",
        options: e2LesenT3Options,
        answer: "e",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["fahrrad", "reparatur", "werkstatt"],
        explanationDe:
          "Anzeige e ist eine kostenlose offene Selbsthilfewerkstatt für Fahrräder, in der man unter Anleitung von Freiwilligen unter anderem Bremsen repariert.",
        explanationEn:
          "Ad e offers a free open DIY bike workshop with specialty tools and volunteer guidance for issues like rubbing brakes.",
        evidenceQuote:
          "Platter Reifen, schleifende Bremse oder eine lockere Kette? Jeden Donnerstag von 17:00 bis 20:00 Uhr öffnen wir unsere Selbsthilfewerkstatt.",
        passageId: "e2-lt3-e",
      },
      {
        id: "e2-q17",
        number: 17,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Lea fliegt im Sommer nach Spanien und arbeitet vormittags; sie sucht deshalb einen Spanischkurs für Anfänger am Abend.",
        options: e2LesenT3Options,
        answer: "x",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["sprachen", "spanisch", "kurs"],
        explanationDe:
          "Keine Anzeige passt! Anzeige i bietet zwar Spanisch A1 für den Urlaub an, findet aber ausschließlich vormittags von 9:30 bis 12:00 Uhr statt.",
        explanationEn:
          "No ad matches: ad i offers beginner travel Spanish, but only in the morning (9:30–12:00), not in the evening.",
        evidenceQuote:
          "sucht deshalb einen Spanischkurs für Anfänger am Abend.",
      },
      {
        id: "e2-q18",
        number: 18,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Martin backt leidenschaftlich gern und möchte an einem Sonntag lernen, wie er richtiges Brot mit eigenem Sauerteig herstellt.",
        options: e2LesenT3Options,
        answer: "h",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["backen", "brot", "workshop"],
        explanationDe:
          "Anzeige h bietet sonntags einen Backkurs für Sauerteigbrot an – inklusive Starter-Glas für zu Hause.",
        explanationEn:
          "Ad h offers a Sunday sourdough baking course including a sourdough starter jar to take home.",
        evidenceQuote:
          "Wir backen an einem Sonntag von 11:00 bis 16:00 Uhr in unserer Backstube.",
        passageId: "e2-lt3-h",
      },
      {
        id: "e2-q19",
        number: 19,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Ihre Mutter wohnt in einer anderen Stadt und möchte bequem von zu Hause aus lernen, Einladungskarten besonders schön zu beschriften.",
        options: e2LesenT3Options,
        answer: "l",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["kreativ", "online", "workshop"],
        explanationDe:
          "Anzeige l ist ein Live-Online-Workshop über Zoom für Kalligrafie und Handlettering (Gruß- und Einladungskarten) mit Versand des Starter-Sets per Post.",
        explanationEn:
          "Ad l is a live Zoom workshop on calligraphy and hand-lettering for invitation cards, with a starter kit mailed to your home.",
        evidenceQuote:
          "Gestalten Sie Grußkarten, Einladungen und Tischschilder mit eigener Handschrift!",
        passageId: "e2-lt3-l",
      },
      {
        id: "e2-q20",
        number: 20,
        subtest: "lesen_t3",
        examId: "exam-2",
        realmId: 2,
        prompt: "Ein Besucher interessiert sich für die Geschichte alter Werkstätten und versteckter Gärten in der Stadt.",
        options: e2LesenT3Options,
        answer: "k",
        grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["führung", "stadt", "freizeit"],
        explanationDe:
          "Anzeige k beschreibt eine Stadtführung durch ruhige Innenhöfe, ehemalige Werkstätten und kleine Stadtgärten.",
        explanationEn:
          "Ad k is a guided city tour showcasing quiet courtyards, former workshops, and small urban gardens.",
        evidenceQuote:
          "auf einen zweistündigen Rundgang durch ruhige Innenhöfe, ehemalige Werkstätten und kleine Stadtgärten.",
        passageId: "e2-lt3-k",
      },
    ],
  },

  sprachbausteineT1: {
    subtest: "sprachbausteine_t1",
    id: "e2-sb1",
    title: "Sprachbausteine, Teil 1",
    instructionsDe:
      "Lesen Sie den Text und schließen Sie die Lücken 21 bis 30. Welche Lösung (a, b oder c) passt am besten?",
    letter: {
      id: "e2-sb1-letter",
      title: "Ärger mit der Möbellieferung",
      body: "Lieber Daniel,\n\nich muss dir kurz erzählen, was mir diese Woche passiert ist. Vor fünf Wochen habe ich bei einem Möbelhaus einen neuen Esstisch bestellt, ___21___ spätestens am vergangenen Dienstag geliefert werden sollte. Extra für den Termin habe ich mir einen Tag Urlaub genommen und die alten Stühle schon ___22___ den Keller gebracht.\n\nDoch am Dienstag kam niemand. Als ich gegen 15 Uhr bei der Spedition anrief, erklärte mir der freundliche ___23___ am Telefon, dass der Transporter auf der Autobahn liegen geblieben sei. Ich habe großes Verständnis ___24___ solche Probleme, aber ich hätte mir gewünscht, ___25___ man mir wenigstens kurz Bescheid gegeben hätte.\n\nAußerdem ärgert es mich, dass ich jetzt noch einmal warten muss. ___26___ ich das gewusst hätte, wäre ich einfach ins Geschäft gefahren und hätte einen Tisch direkt mitgenommen. Immerhin ___27___ mir gestern eine Entschuldigung per E-Mail geschickt und ein neuer Termin für Freitag vereinbart.\n\nDie Verkäuferin hat mir sogar versprochen, mich eine Stunde vorher anzurufen, ___28___ ich nicht den ganzen Vormittag zu Hause sitzen muss. Gleichzeitig hat sie mir angeboten, die Liefergebühr zu erlassen, was ich wirklich fair finde. Ich hoffe nur, dass der Tisch dann auch ohne Kratzer ankommt, ___29___ unsere Familie am Sonntag zum ersten Mal zusammen essen kann.\n\nHast du am nächsten Mittwoch Zeit, vorbeizukommen? Dann zeige ich dir das neue Esszimmer und wir probieren endlich ___30___ neuen Espresso aus!\n\nViele Grüße\nNora",
    },
    items: [
      {
        id: "e2-q21",
        number: 21,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 21",
        options: [
          { key: "a", text: "den" },
          { key: "b", text: "dem" },
          { key: "c", text: "der" },
        ],
        answer: "c",
        grammarTags: ["relativsaetze"],
        topicTags: ["möbel", "lieferung", "reklamation"],
        explanationDe:
          "„ein neuer Esstisch“ ist maskulin Singular. Im Relativsatz ist das Relativpronomen Subjekt zu „geliefert werden sollte“ → Nominativ „der“.",
        explanationEn:
          "'Esstisch' is masculine singular and the subject of the relative clause ('should be delivered'), so use nominative 'der'.",
        evidenceQuote: "einen neuen Esstisch bestellt, ___21___ spätestens am vergangenen Dienstag geliefert werden sollte.",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q22",
        number: 22,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 22",
        options: [
          { key: "a", text: "im" },
          { key: "b", text: "auf" },
          { key: "c", text: "in" },
        ],
        answer: "c",
        grammarTags: ["wechselpraepositionen"],
        topicTags: ["wohnung", "umzug"],
        explanationDe:
          "Es handelt sich um eine Richtung (Wohin gebracht?) → Wechselpräposition „in“ + Akkusativ: „in den Keller gebracht“.",
        explanationEn:
          "Bringing chairs down into the cellar expresses direction (wohin? + accusative): 'in den Keller'.",
        evidenceQuote: "und die alten Stühle schon ___22___ den Keller gebracht.",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q23",
        number: 23,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 23",
        options: [
          { key: "a", text: "Mitarbeiter" },
          { key: "b", text: "Kunde" },
          { key: "c", text: "Kollegen" },
        ],
        answer: "a",
        grammarTags: ["wortschatz_alltag", "n_deklination"],
        topicTags: ["telefon", "service"],
        explanationDe:
          "Sinnvoll ist hier der Nominativ Singular einer Person der Spedition: „der freundliche Mitarbeiter“. („Kollegen“ wäre Dativ/Akkusativ/Plural, und „Kunde“ passt inhaltlich nicht.)",
        explanationEn:
          "The sentence requires a nominative singular noun referring to the shipping company employee: 'der freundliche Mitarbeiter'.",
        evidenceQuote: "erklärte mir der freundliche ___23___ am Telefon,",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q24",
        number: 24,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 24",
        options: [
          { key: "a", text: "über" },
          { key: "b", text: "für" },
          { key: "c", text: "mit" },
        ],
        answer: "b",
        grammarTags: ["verben_mit_praepositionen"],
        topicTags: ["beschwerde", "alltag"],
        explanationDe:
          "Die feste Verbindung lautet „Verständnis haben für + Akkusativ“.",
        explanationEn:
          "The fixed collocation is 'Verständnis haben für + Acc' (to have understanding for).",
        evidenceQuote: "Ich habe großes Verständnis ___24___ solche Probleme,",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q25",
        number: 25,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 25",
        options: [
          { key: "a", text: "dass" },
          { key: "b", text: "ob" },
          { key: "c", text: "weil" },
        ],
        answer: "a",
        grammarTags: ["nebensaetze", "konnektoren"],
        topicTags: ["wunsch", "kommunikation"],
        explanationDe:
          "Nach „Ich hätte mir gewünscht, …“ folgt ein Aussagesatz als Ergänzung → Konjunktion „dass“.",
        explanationEn:
          "After 'Ich hätte mir gewünscht', a content clause expressing a wish is introduced by 'dass'.",
        evidenceQuote: "aber ich hätte mir gewünscht, ___25___ man mir wenigstens kurz Bescheid gegeben hätte.",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q26",
        number: 26,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 26",
        options: [
          { key: "a", text: "Obwohl" },
          { key: "b", text: "Wenn" },
          { key: "c", text: "Nachdem" },
        ],
        answer: "b",
        grammarTags: ["konjunktiv_ii", "nebensaetze"],
        topicTags: ["reklamation", "bedingung"],
        explanationDe:
          "Hier steht ein irrealer Bedingungssatz der Vergangenheit („gewusst hätte, wäre ich gefahren“) → „Wenn“.",
        explanationEn:
          "This is a past unreal conditional ('If I had known, I would have driven...'), introduced by 'Wenn'.",
        evidenceQuote: "___26___ ich das gewusst hätte, wäre ich einfach ins Geschäft gefahren",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q27",
        number: 27,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 27",
        options: [
          { key: "a", text: "wurde" },
          { key: "b", text: "ist" },
          { key: "c", text: "hat" },
        ],
        answer: "a",
        grammarTags: ["passiv", "tempus_perfekt_praeteritum"],
        topicTags: ["service", "email"],
        explanationDe:
          "Vorgangspassiv im Präteritum Singular: „Immerhin wurde mir gestern eine Entschuldigung ... geschickt“.",
        explanationEn:
          "Past-tense passive voice with singular subject 'eine Entschuldigung' requires 'wurde' + past participle ('geschickt').",
        evidenceQuote: "Immerhin ___27___ mir gestern eine Entschuldigung per E-Mail geschickt",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q28",
        number: 28,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 28",
        options: [
          { key: "a", text: "um" },
          { key: "b", text: "trotzdem" },
          { key: "c", text: "damit" },
        ],
        answer: "c",
        grammarTags: ["konnektoren", "nebensaetze"],
        topicTags: ["termin", "zweck"],
        explanationDe:
          "Es liegen zwei verschiedene Subjekte vor („die Verkäuferin“ vs. „ich“) → Finalsatz mit „damit“, nicht „um ... zu“.",
        explanationEn:
          "Because the two clauses have different subjects ('sie' vs. 'ich'), the purpose clause must use 'damit'.",
        evidenceQuote: "eine Stunde vorher anzurufen, ___28___ ich nicht den ganzen Vormittag zu Hause sitzen muss.",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q29",
        number: 29,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 29",
        options: [
          { key: "a", text: "weil" },
          { key: "b", text: "bevor" },
          { key: "c", text: "sodass" },
        ],
        answer: "c",
        grammarTags: ["konnektoren", "nebensaetze"],
        topicTags: ["familie", "folge"],
        explanationDe:
          "Der zweite Teilsatz nennt die gewünschte Folge: Der Tisch soll ohne Kratzer ankommen, mit dem Ergebnis, dass alle am Sonntag gemeinsam essen können → „sodass“.",
        explanationEn:
          "The subordinate clause states the hoped-for result of the table arriving undamaged, requiring 'sodass'.",
        evidenceQuote: "dass der Tisch dann auch ohne Kratzer ankommt, ___29___ unsere Familie am Sonntag zum ersten Mal zusammen essen kann.",
        passageId: "e2-sb1-letter",
      },
      {
        id: "e2-q30",
        number: 30,
        subtest: "sprachbausteine_t1",
        examId: "exam-2",
        realmId: 3,
        prompt: "Lücke 30",
        options: [
          { key: "a", text: "den" },
          { key: "b", text: "dem" },
          { key: "c", text: "der" },
        ],
        answer: "a",
        grammarTags: ["adjektivdeklination"],
        topicTags: ["alltag", "einladung"],
        explanationDe:
          "„probieren“ verlangt den Akkusativ. „Espresso“ ist maskulin Singular → „den neuen Espresso“.",
        explanationEn:
          "'probieren' takes an accusative object; 'Espresso' is masculine singular, so use 'den'.",
        evidenceQuote: "und wir probieren endlich ___30___ neuen Espresso aus!",
        passageId: "e2-sb1-letter",
      },
    ],
  },

  sprachbausteineT2: {
    subtest: "sprachbausteine_t2",
    id: "e2-sb2",
    title: "Sprachbausteine, Teil 2",
    instructionsDe:
      "Lesen Sie den folgenden Text und entscheiden Sie, welches Wort (a–o) in jede Lücke (31–40) passt. Sie können jedes Wort nur einmal verwenden. Nicht alle Wörter passen in den Text.",
    letter: {
      id: "e2-sb2-letter",
      title: "Bewerbung als Mitarbeiterin im Kundenservice",
      body: "Sehr geehrte Frau Sommer,\n\nmit großem Interesse habe ich Ihre ___31___ auf dem Karriereportal gelesen. Da ich mich beruflich weiterentwickeln möchte, ___32___ ich mich hiermit um die ausgeschriebene Stelle im Bereich Kundenservice.\n\nIn den vergangenen drei Jahren konnte ich bereits umfangreiche ___33___ in der telefonischen und schriftlichen Beratung sammeln. Zu meinen täglichen Aufgaben gehörte es, Bestellungen zu bearbeiten, Fragen zu Rechnungen freundlich zu beantworten und Reklamationen lösungsorientiert zu klären. Dabei arbeite ich stets zuverlässig, geduldig und ___34___.\n\nZudem ___35___ ich über sehr gute Kenntnisse im Umgang mit gängigen Büroprogrammen sowie über fließende Deutsch- und Englischkenntnisse. Eine offene Kommunikation und eine gute ___36___ sind mir besonders wichtig, da ich überzeugt bin, dass man die besten Ergebnisse gemeinsam erreicht.\n\nAuf Ihr Unternehmen bin ich durch einen Bekannten ___37___ geworden, der mir sehr positiv von dem modernen Arbeitsklima berichtet hat. Gern möchte ich meine Fähigkeiten künftig in Ihrem Team einbringen.\n\nIm Anhang sende ich Ihnen meine vollständigen ___38___ inklusive Lebenslauf und Arbeitszeugnissen. Über eine Einladung zu einem ___39___ Gespräch würde ich mich sehr freuen. Für Rückfragen stehe ich Ihnen natürlich jederzeit als ___40___ zur Verfügung – Sie erreichen mich telefonisch oder per E-Mail.\n\nMit freundlichen Grüßen\nHannah Richter",
    },
    wordBank: e2SbT2WordBank,
    items: [
      {
        id: "e2-q31",
        number: 31,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 31",
        options: e2SbT2WordBank,
        answer: "j",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["bewerbung", "beruf"],
        explanationDe:
          "Auf einem Karriereportal liest man eine „Stellenanzeige“ (feminin Singular, nach „Ihre“).",
        explanationEn:
          "On a careers portal, you read a job posting — 'Stellenanzeige'.",
        evidenceQuote: "mit großem Interesse habe ich Ihre ___31___ auf dem Karriereportal gelesen.",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q32",
        number: 32,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 32",
        options: e2SbT2WordBank,
        answer: "d",
        grammarTags: ["verben_mit_praepositionen", "wortschatz_beruf"],
        topicTags: ["bewerbung", "formell"],
        explanationDe:
          "Die Standardformulierung lautet „sich um eine Stelle bewerben“ → „bewerbe ich mich hiermit um“.",
        explanationEn:
          "The fixed application verb is 'sich bewerben um' → 'bewerbe'.",
        evidenceQuote: "___32___ ich mich hiermit um die ausgeschriebene Stelle im Bereich Kundenservice.",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q33",
        number: 33,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 33",
        options: e2SbT2WordBank,
        answer: "f",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["erfahrung", "bewerbung"],
        explanationDe:
          "Die typische Kollokation heißt „umfangreiche Erfahrung sammeln“.",
        explanationEn:
          "'umfangreiche Erfahrung sammeln' (to gain extensive experience) is the standard collocation.",
        evidenceQuote: "konnte ich bereits umfangreiche ___33___ in der telefonischen und schriftlichen Beratung sammeln.",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q34",
        number: 34,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 34",
        options: e2SbT2WordBank,
        answer: "n",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["stärken", "bewerbung"],
        explanationDe:
          "In der Reihe der Arbeitsadjektive („zuverlässig, geduldig und ...“) passt nur „verantwortungsbewusst“.",
        explanationEn:
          "Completing the parallel list of adverbial work traits ('zuverlässig, geduldig und ...') requires 'verantwortungsbewusst' (responsibly).",
        evidenceQuote: "Dabei arbeite ich stets zuverlässig, geduldig und ___34___.",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q35",
        number: 35,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 35",
        options: e2SbT2WordBank,
        answer: "m",
        grammarTags: ["verben_mit_praepositionen", "wortschatz_beruf"],
        topicTags: ["kenntnisse", "bewerbung"],
        explanationDe:
          "Das formelle Verb für Kenntnisse lautet „verfügen über + Akkusativ“ → „verfüge ich über“.",
        explanationEn:
          "The formal verb pairing with 'über Kenntnisse' is 'verfügen' → 'verfüge'.",
        evidenceQuote: "Zudem ___35___ ich über sehr gute Kenntnisse im Umgang mit gängigen Büroprogrammen",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q36",
        number: 36,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 36",
        options: e2SbT2WordBank,
        answer: "k",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["team", "bewerbung"],
        explanationDe:
          "Der Nebensatz („dass man die besten Ergebnisse gemeinsam erreicht“) bestätigt, dass hier „Teamarbeit“ gemeint ist.",
        explanationEn:
          "The follow-up clause about achieving the best results together clearly points to 'Teamarbeit' (teamwork).",
        evidenceQuote: "und eine gute ___36___ sind mir besonders wichtig, da ich überzeugt bin, dass man die besten Ergebnisse gemeinsam erreicht.",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q37",
        number: 37,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 37",
        options: e2SbT2WordBank,
        answer: "b",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["bewerbung", "unternehmen"],
        explanationDe:
          "Die feste Wendung lautet „auf jemanden / etwas aufmerksam werden“.",
        explanationEn:
          "'auf etwas aufmerksam werden' means to become aware of something.",
        evidenceQuote: "Auf Ihr Unternehmen bin ich durch einen Bekannten ___37___ geworden,",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q38",
        number: 38,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 38",
        options: e2SbT2WordBank,
        answer: "l",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["bewerbung", "dokumente"],
        explanationDe:
          "Lebenslauf und Zeugnisse zusammen bezeichnet man in einer Bewerbung als „vollständige Unterlagen“.",
        explanationEn:
          "CV and reference letters together are referred to as 'vollständige Unterlagen' (complete application documents).",
        evidenceQuote: "Im Anhang sende ich Ihnen meine vollständigen ___38___ inklusive Lebenslauf und Arbeitszeugnissen.",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q39",
        number: 39,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 39",
        options: e2SbT2WordBank,
        answer: "i",
        grammarTags: ["adjektivdeklination", "wortschatz_beruf"],
        topicTags: ["vorstellungsgespräch", "bewerbung"],
        explanationDe:
          "Nach „einem“ (Dativ neutral) steht das Adjektiv „persönlichen“ vor „Gespräch“: „zu einem persönlichen Gespräch“.",
        explanationEn:
          "Notice the word 'Gespräch' is already in the sentence, so the adjective 'persönlichen' (dative neuter) fits: 'zu einem persönlichen Gespräch'.",
        evidenceQuote: "Über eine Einladung zu einem ___39___ Gespräch würde ich mich sehr freuen.",
        passageId: "e2-sb2-letter",
      },
      {
        id: "e2-q40",
        number: 40,
        subtest: "sprachbausteine_t2",
        examId: "exam-2",
        realmId: 6,
        prompt: "Lücke 40",
        options: e2SbT2WordBank,
        answer: "a",
        grammarTags: ["wortschatz_beruf"],
        topicTags: ["bewerbung", "kontakt"],
        explanationDe:
          "Da Hannah Richter eine Frau ist, passt „als Ansprechpartnerin zur Verfügung“ (Kontaktperson für Rückfragen).",
        explanationEn:
          "Since the applicant is Hannah Richter, the feminine noun 'Ansprechpartnerin' (contact person) fits perfectly.",
        evidenceQuote: "Für Rückfragen stehe ich Ihnen natürlich jederzeit als ___40___ zur Verfügung",
        passageId: "e2-sb2-letter",
      },
    ],
  },

  hoerenT1: {
    subtest: "hoeren_t1",
    id: "e2-ht1",
    title: "Hörverstehen, Teil 1",
    instructionsDe:
      "Sie hören gleich fünf Meinungen zum Thema „Arbeiten im Homeoffice“. Sie hören jeden Text nur einmal. Entscheiden Sie, ob die Aussagen 41 bis 45 richtig oder falsch sind.",
    playLimitExam: 1,
    clips: [
      {
        id: "e2-ht1-c1",
        title: "Stimme 1",
        contextLabel: "Straßenumfrage – Arbeiten im Homeoffice",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecher 1",
            voice: "de-DE-ConradNeural",
            text: "Ich arbeite seit zwei Jahren an drei Tagen pro Woche von zu Hause aus und finde diese Mischung ideal. An den Tagen im Homeoffice spare ich mir über eine Stunde Fahrtzeit und kann in Ruhe schwierige Texte schreiben. Dienstags und donnerstags gehe ich aber bewusst ins Büro, weil ich die spontanen Gespräche an der Kaffeemaschine und den direkten Kontakt zu meinen Kollegen nicht missen möchte.",
          },
        ],
      },
      {
        id: "e2-ht1-c2",
        title: "Stimme 2",
        contextLabel: "Straßenumfrage – Arbeiten im Homeoffice",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Sprecherin 2",
            voice: "de-AT-IngridNeural",
            text: "Ganz ehrlich: Für mich hat das Homeoffice auf Dauer nicht gut funktioniert. Unsere Wohnung ist recht klein, und ich musste meinen Laptop immer auf dem Küchentisch aufbauen. Nach Feierabend konnte ich dann kaum abschalten, weil die Arbeit praktisch im selben Zimmer blieb. Seit ich wieder täglich in die Firma fahre, trenne ich Beruf und Privatleben viel klarer und bin abends entspannter.",
          },
        ],
      },
      {
        id: "e2-ht1-c3",
        title: "Stimme 3",
        contextLabel: "Straßenumfrage – Arbeiten im Homeoffice",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "CH",
        segments: [
          {
            speaker: "Sprecher 3",
            voice: "de-CH-JanNeural",
            text: "Als Vater von zwei kleinen Kindern ist die flexible Arbeit von daheim eine riesige Erleichterung. Wenn morgens einmal eines der Kinder Fieber hat, muss ich nicht gleich in Panik geraten, sondern kann meine Mails beantworten, während es auf dem Sofa schläft. Wichtig ist aber, dass die ganze Familie versteht: Wenn meine Bürotür zu ist, bin ich gerade in einer Besprechung.",
          },
        ],
      },
      {
        id: "e2-ht1-c4",
        title: "Stimme 4",
        contextLabel: "Straßenumfrage – Arbeiten im Homeoffice",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecherin 4",
            voice: "de-DE-SeraphinaMultilingualNeural",
            text: "In meinem Beruf als Physiotherapeutin ist Homeoffice natürlich gar nicht möglich, aber mein Mann darf fast die ganze Woche von zu Hause arbeiten. Zuerst war ich ein bisschen neidisch, weil er morgens länger schlafen kann. Aber inzwischen sehe ich auch die Nachteile: Er bewegt sich viel weniger und jammert oft über Rückenschmerzen. Deshalb gehen wir jetzt jeden Abend gemeinsam spazieren.",
          },
        ],
      },
      {
        id: "e2-ht1-c5",
        title: "Stimme 5",
        contextLabel: "Straßenumfrage – Arbeiten im Homeoffice",
        playLimitExam: 1,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Sprecher 5",
            voice: "de-DE-FlorianMultilingualNeural",
            text: "Was mich an reiner Fernarbeit wirklich stört, ist die Einarbeitung neuer Leute. Ich bin vor einem halben Jahr neu in ein Unternehmen gekommen und habe fast alle Teammitglieder nur auf dem Bildschirm gesehen. Da traut man sich wegen einer kleinen Frage nicht so schnell anzurufen. Ich fände es besser, wenn alle in den ersten Monaten mindestens dreimal pro Woche gemeinsam vor Ort wären.",
          },
        ],
      },
    ],
    items: [
      {
        id: "e2-q41",
        number: 41,
        subtest: "hoeren_t1",
        examId: "exam-2",
        realmId: 2,
        prompt: "Der Sprecher möchte künftig überhaupt nicht mehr ins Büro fahren.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
        topicTags: ["homeoffice", "büro", "arbeit"],
        explanationDe:
          "Er findet die Mischung aus drei Tagen Homeoffice und zwei Tagen Büro ideal, weil er den direkten Kontakt zu Kollegen nicht missen möchte.",
        explanationEn:
          "He prefers a hybrid mix—going in on Tuesdays and Thursdays for direct contact with colleagues.",
        evidenceQuote: "Dienstags und donnerstags gehe ich aber bewusst ins Büro, weil ich die spontanen Gespräche an der Kaffeemaschine",
        audioClipId: "e2-ht1-c1",
      },
      {
        id: "e2-q42",
        number: 42,
        subtest: "hoeren_t1",
        examId: "exam-2",
        realmId: 2,
        prompt: "Die Sprecherin fühlt sich seit ihrer Rückkehr in die Firma abends entspannter.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
        topicTags: ["homeoffice", "work-life-balance"],
        explanationDe:
          "Sie sagt am Ende klar, dass sie Beruf und Privatleben wieder besser trennt und abends entspannter ist.",
        explanationEn:
          "She says returning to the office daily helps her separate work and private life and feel more relaxed in the evening.",
        evidenceQuote: "trenne ich Beruf und Privatleben viel klarer und bin abends entspannter.",
        audioClipId: "e2-ht1-c2",
      },
      {
        id: "e2-q43",
        number: 43,
        subtest: "hoeren_t1",
        examId: "exam-2",
        realmId: 2,
        prompt: "Homeoffice hilft dem Sprecher besonders dann, wenn eines seiner Kinder krank ist.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
        topicTags: ["familie", "homeoffice", "flexibilität"],
        explanationDe:
          "Er erwähnt ausdrücklich, dass er bei Fieber seiner Kinder seine Mails beantworten kann, während das Kind schläft.",
        explanationEn:
          "He explicitly mentions being able to answer emails when a child has a fever and sleeps on the sofa.",
        evidenceQuote: "Wenn morgens einmal eines der Kinder Fieber hat, muss ich nicht gleich in Panik geraten",
        audioClipId: "e2-ht1-c3",
      },
      {
        id: "e2-q44",
        number: 44,
        subtest: "hoeren_t1",
        examId: "exam-2",
        realmId: 2,
        prompt: "Die Sprecherin arbeitet selbst ebenfalls meistens von zu Hause aus.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
        topicTags: ["beruf", "gesundheit", "homeoffice"],
        explanationDe:
          "Sie ist Physiotherapeutin und sagt gleich zu Beginn, dass Homeoffice in ihrem Beruf gar nicht möglich ist.",
        explanationEn:
          "She is a physiotherapist and says working from home is not possible in her job; it's her husband who works from home.",
        evidenceQuote: "In meinem Beruf als Physiotherapeutin ist Homeoffice natürlich gar nicht möglich",
        audioClipId: "e2-ht1-c4",
      },
      {
        id: "e2-q45",
        number: 45,
        subtest: "hoeren_t1",
        examId: "exam-2",
        realmId: 2,
        prompt: "Der Sprecher meint, dass neue Mitarbeitende zu Beginn öfter im Büro sein sollten.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
        topicTags: ["einarbeitung", "team", "homeoffice"],
        explanationDe:
          "Er fände es besser, wenn alle in den ersten Monaten mindestens dreimal pro Woche gemeinsam vor Ort wären.",
        explanationEn:
          "He believes new hires should be on-site with the team at least three days a week during the first months.",
        evidenceQuote: "wenn alle in den ersten Monaten mindestens dreimal pro Woche gemeinsam vor Ort wären.",
        audioClipId: "e2-ht1-c5",
      },
    ],
  },

  hoerenT2: {
    subtest: "hoeren_t2",
    id: "e2-ht2",
    title: "Hörverstehen, Teil 2",
    instructionsDe:
      "Sie hören ein Radiointerview mit dem Gründer einer kleinen Handwerksbäckerei aus Basel. Sie hören das Gespräch zweimal. Entscheiden Sie, ob die Aussagen 46 bis 55 richtig oder falsch sind.",
    playLimitExam: 2,
    clip: {
      id: "e2-ht2-clip",
      title: "Zurück zum guten Brot: Eine Handwerksbäckerei in Basel",
      contextLabel: "Radiointerview – Handwerk & Nachhaltigkeit",
      playLimitExam: 2,
      prepSeconds: 30,
      region: "D-A-CH",
      segments: [
        {
          speaker: "Moderatorin",
          voice: "de-DE-KatjaNeural",
          text: "Herzlich willkommen zu unserem Gespräch über modernes Handwerk. Mein heutiger Gast ist Lukas Meier, der vor fünf Jahren in Basel eine kleine Sauerteig-Bäckerei eröffnet hat – obwohl er eigentlich Informatiker gelernt hat. Herr Meier, wie kommt man vom Computer zum Backofen?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Lukas Meier",
          voice: "de-CH-JanNeural",
          text: "Grüezi! Das war tatsächlich eine ziemlich spontane Entwicklung. Ich saß damals viel vor dem Bildschirm und habe abends zum Ausgleich angefangen, zu Hause Brot zu backen. Zuerst habe ich einfach Rezepte aus Büchern nachgemacht, aber irgendwann hat mich der Sauerteig richtig fasziniert. Zwei Jahre lang habe ich jeden Samstag an Freunden und Nachbarn geübt, bis mir ein befreundeter Bäcker sagte: Du solltest eine richtige Weiterbildung machen.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-KatjaNeural",
          text: "Und dann haben Sie Ihren gut bezahlten Job sofort gekündigt?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Lukas Meier",
          voice: "de-CH-JanNeural",
          text: "Nein, ganz so mutig war ich nicht. Ich habe zuerst meine Arbeitszeit in der IT-Firma auf 60 Prozent reduziert und nebenbei an einem Praktikum in einer kleinen Bio-Bäckerei in Bern teilgenommen. Erst als ich merkte, dass ich auch die frühen Morgenstunden körperlich gut vertrage und meine Ersparnisse für ein Jahr reichen würden, habe ich den Schritt in die Selbstständigkeit gewagt.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-KatjaNeural",
          text: "Viele Bäckereien klagen über steigende Kosten und fehlendes Personal. Wie läuft es bei Ihnen?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Lukas Meier",
          voice: "de-CH-JanNeural",
          text: "Leicht ist es wirklich nicht, aber wir machen manches bewusst anders. Bei uns beginnt die Arbeit nicht um zwei Uhr nachts, sondern erst um fünf Uhr morgens. Dafür öffnen wir unseren Laden eben erst um halb neun – und trotzdem stehen die Kunden regelmäßig vor der Tür. Durch die etwas humaneren Zeiten finden wir tatsächlich leichter motivierte Mitarbeitende.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-KatjaNeural",
          text: "Was ist denn das Geheimnis Ihres Brotes? Schließlich ist es etwas teurer als im Supermarkt.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Lukas Meier",
          voice: "de-CH-JanNeural",
          text: "Zeit und gute Zutaten! Unser Getreide kommt von drei Höfen aus dem Kanton Basel-Landschaft, und jeder Teig ruht mindestens 24 Stunden im Kühlschrank, bevor er in den Ofen kommt. Dadurch braucht man fast keine zusätzliche Hefe, und das Brot bleibt vier bis fünf Tage lang frisch. Unsere Kunden merken schnell, dass sie weniger wegwerfen müssen.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-KatjaNeural",
          text: "Bleibt denn abends trotzdem noch Brot übrig? Was passiert damit?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Lukas Meier",
          voice: "de-CH-JanNeural",
          text: "Natürlich kann man nie auf den letzten Laib genau planen. Unverkaufte Brote verkaufen wir am nächsten Tag etwas günstiger über eine App gegen Lebensmittelverschwendung. Und was dann noch übrig bleibt, trocknen wir und verarbeiten es zu Paniermehl oder geben es an einen Bauernhof im Umland weiter. In den Müll wandert bei uns praktisch nichts.",
          pauseAfterMs: 400,
        },
        {
          speaker: "Moderatorin",
          voice: "de-DE-KatjaNeural",
          text: "Haben Sie Pläne, weitere Filialen zu eröffnen?",
          pauseAfterMs: 400,
        },
        {
          speaker: "Lukas Meier",
          voice: "de-CH-JanNeural",
          text: "Ehrlich gesagt nicht. Eine zweite Filiale würde bedeuten, dass ich wieder den ganzen Tag im Büro vor Tabellen sitze – und genau davon bin ich ja weggegangen! Mir ist wichtiger, jeden Morgen selbst mit dem Team am Backtisch zu stehen und ab und zu am Wochenende Backkurse anzubieten.",
        },
      ],
    },
    items: [
      {
        id: "e2-q46",
        number: 46,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Lukas Meier hatte schon immer eine Ausbildung als Bäcker.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_beruf"],
        topicTags: ["beruf", "quereinstieg", "interview"],
        explanationDe:
          "Die Moderatorin sagt ausdrücklich, dass er eigentlich Informatiker gelernt hat.",
        explanationEn:
          "He actually trained as an IT specialist/computer scientist, not originally as a baker.",
        evidenceQuote: "obwohl er eigentlich Informatiker gelernt hat.",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q47",
        number: 47,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Bevor er sich selbstständig machte, arbeitete er noch in Teilzeit in seiner IT-Firma weiter.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "tempus_perfekt_praeteritum"],
        topicTags: ["arbeit", "selbstständigkeit"],
        explanationDe:
          "Er reduzierte seine IT-Arbeitszeit zunächst auf 60 Prozent und machte nebenbei ein Praktikum in einer Bio-Bäckerei in Bern.",
        explanationEn:
          "He first reduced his IT hours to 60% while interning at a small organic bakery in Bern.",
        evidenceQuote: "Ich habe zuerst meine Arbeitszeit in der IT-Firma auf 60 Prozent reduziert",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q48",
        number: 48,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Das Praktikum absolvierte er in einer großen Industriebäckerei in Zürich.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["schweiz", "praktikum"],
        explanationDe:
          "Es war eine kleine Bio-Bäckerei in Bern, keine große Industriebäckerei in Zürich.",
        explanationEn:
          "His internship took place at a small organic bakery in Bern, not an industrial bakery in Zurich.",
        evidenceQuote: "und nebenbei an einem Praktikum in einer kleinen Bio-Bäckerei in Bern teilgenommen.",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q49",
        number: 49,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "In der Bäckerei von Herrn Meier beginnt die Schicht bereits um zwei Uhr nachts.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_beruf"],
        topicTags: ["arbeitszeiten", "bäckerei"],
        explanationDe:
          "Er betont ausdrücklich, dass die Arbeit bei ihnen nicht um zwei Uhr nachts, sondern erst um fünf Uhr morgens beginnt.",
        explanationEn:
          "He emphasizes that work does NOT start at 2:00 AM, but only at 5:00 AM.",
        evidenceQuote: "Bei uns beginnt die Arbeit nicht um zwei Uhr nachts, sondern erst um fünf Uhr morgens.",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q50",
        number: 50,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Durch die späteren Arbeitszeiten ist es für ihn noch schwieriger, Personal zu finden.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_beruf"],
        topicTags: ["personal", "arbeitszeiten"],
        explanationDe:
          "Das Gegenteil ist der Fall: Durch die humaneren Zeiten findet er leichter motivierte Mitarbeitende.",
        explanationEn:
          "The opposite: the more humane schedule actually makes it easier to find motivated staff.",
        evidenceQuote: "Durch die etwas humaneren Zeiten finden wir tatsächlich leichter motivierte Mitarbeitende.",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q51",
        number: 51,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Das Getreide für das Brot stammt aus der näheren Umgebung.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["regionalität", "zutaten"],
        explanationDe:
          "Es kommt von drei Höfen aus dem benachbarten Kanton Basel-Landschaft.",
        explanationEn:
          "The grain comes from three farms in the neighboring canton of Basel-Landschaft.",
        evidenceQuote: "Unser Getreide kommt von drei Höfen aus dem Kanton Basel-Landschaft,",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q52",
        number: 52,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Der Teig ruht mindestens einen ganzen Tag im Kühlschrank, bevor er gebacken wird.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["backen", "qualität"],
        explanationDe:
          "Jeder Teig ruht mindestens 24 Stunden (also einen ganzen Tag) im Kühlschrank, bevor er in den Ofen kommt.",
        explanationEn:
          "Each dough rests at least 24 hours (a full day) in the refrigerator before baking.",
        evidenceQuote: "und jeder Teig ruht mindestens 24 Stunden im Kühlschrank, bevor er in den Ofen kommt.",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q53",
        number: 53,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Brot vom Vortag wird unter anderem über eine App günstiger angeboten.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["nachhaltigkeit", "lebensmittelrettung"],
        explanationDe:
          "Unverkaufte Brote werden am nächsten Tag günstiger über eine App gegen Lebensmittelverschwendung verkauft.",
        explanationEn:
          "Unsold loaves are sold the next day at a discount through a food-waste prevention app.",
        evidenceQuote: "Unverkaufte Brote verkaufen wir am nächsten Tag etwas günstiger über eine App gegen Lebensmittelverschwendung.",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q54",
        number: 54,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Herr Meier plant, schon im kommenden Jahr zwei neue Filialen in Zürich zu eröffnen.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_detail", "wortschatz_beruf"],
        topicTags: ["planung", "unternehmen"],
        explanationDe:
          "Er sagt klar, dass er keine weiteren Filialen eröffnen möchte, weil er sonst wieder den ganzen Tag im Büro sitzen müsste.",
        explanationEn:
          "He explicitly says he does not want to open additional branches because that would pull him back into desk work.",
        evidenceQuote: "Eine zweite Filiale würde bedeuten, dass ich wieder den ganzen Tag im Büro vor Tabellen sitze",
        audioClipId: "e2-ht2-clip",
      },
      {
        id: "e2-q55",
        number: 55,
        subtest: "hoeren_t2",
        examId: "exam-2",
        realmId: 5,
        prompt: "Gelegentlich gibt Herr Meier am Wochenende auch Backkurse.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_detail", "wortschatz_alltag"],
        topicTags: ["kurse", "wochenende"],
        explanationDe:
          "Am Ende erwähnt er, dass er lieber selbst am Backtisch steht und ab und zu am Wochenende Backkurse anbietet.",
        explanationEn:
          "At the end he says he prefers working at the baking table and occasionally offering weekend baking classes.",
        evidenceQuote: "und ab und zu am Wochenende Backkurse anzubieten.",
        audioClipId: "e2-ht2-clip",
      },
    ],
  },

  hoerenT3: {
    subtest: "hoeren_t3",
    id: "e2-ht3",
    title: "Hörverstehen, Teil 3",
    instructionsDe:
      "Sie hören fünf kurze Ansagen und Nachrichten. Sie hören jeden Text zweimal. Entscheiden Sie, ob die Aussagen 56 bis 60 richtig oder falsch sind.",
    playLimitExam: 2,
    clips: [
      {
        id: "e2-ht3-c1",
        title: "Durchsage am Flughafen",
        contextLabel: "Flughafenansage – Gate-Änderung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Flughafenansage",
            voice: "de-DE-KillianNeural",
            text: "Achtung, eine wichtige Information für alle Passagiere des Fluges LH 248 nach Wien: Das Einsteigen erfolgt nicht wie geplant an Flugsteig B 12, sondern an Flugsteig B 24. Das Boarding beginnt in etwa 20 Minuten, also um 16 Uhr 45. Bitte halten Sie Ihren Reisepass und Ihre Bordkarte bereit. Familien mit Kleinkindern dürfen zuerst einsteigen.",
          },
        ],
      },
      {
        id: "e2-ht3-c2",
        title: "Automatische Ansage",
        contextLabel: "Apotheke – Notdienst",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "AT",
        segments: [
          {
            speaker: "Apotheke",
            voice: "de-AT-JonasNeural",
            text: "Sie sind mit der Linden-Apotheke verbunden. Außerhalb unserer regulären Öffnungszeiten von Montag bis Freitag zwischen 8 und 18 Uhr sowie samstags bis 12 Uhr übernimmt heute Nacht die Park-Apotheke am Hauptplatz den Bereitschaftsdienst. Bitte beachten Sie, dass für Medikamente nach 20 Uhr eine kleine Notdienstgebühr von zwei Euro fünfzig anfällt. Gute Besserung!",
          },
        ],
      },
      {
        id: "e2-ht3-c3",
        title: "Ansage im Museum",
        contextLabel: "Kunstmuseum – Lange Nacht",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "CH",
        segments: [
          {
            speaker: "Museum",
            voice: "de-CH-LeniNeural",
            text: "Liebe Besucherinnen und Besucher, unser Kunstmuseum schließt heute ausnahmsweise nicht um 18 Uhr, sondern erst um 22 Uhr. Grund dafür ist die monatliche lange Museumsnacht. Ab 19 Uhr findet im ersten Obergeschoss eine kostenlose Kurzführung durch die neue Fotoausstellung statt. Das Museumscafé im Erdgeschoss bleibt ebenfalls bis 21 Uhr 30 für Sie geöffnet.",
          },
        ],
      },
      {
        id: "e2-ht3-c4",
        title: "Nachricht der Hausverwaltung",
        contextLabel: "Anrufbeantworter – Wasserabstellung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Hausverwaltung",
            voice: "de-DE-AmalaNeural",
            text: "Guten Tag, hier spricht die Hausverwaltung Bergstraße. Wegen dringender Reparaturen an einer Leitung müssen wir am kommenden Donnerstag zwischen 9 Uhr und voraussichtlich 13 Uhr in allen Wohnungen das kalte und warme Wasser abstellen. Bitte denken Sie daran, sich vorab ausreichend Trinkwasser bereitzustellen und alle Wasserhähne geschlossen zu halten. Vielen Dank für Ihre Geduld.",
          },
        ],
      },
      {
        id: "e2-ht3-c5",
        title: "Nachricht auf dem Anrufbeantworter",
        contextLabel: "Bank – Terminbestätigung",
        playLimitExam: 2,
        prepSeconds: 10,
        region: "DE",
        segments: [
          {
            speaker: "Bankfiliale",
            voice: "de-DE-KatjaNeural",
            text: "Guten Tag, Herr Wagner, hier ist Frau Klein von Ihrer Bankfiliale am Schillerplatz. Ich möchte kurz Ihren Beratungstermin für die neue Kreditkarte bestätigen. Wir treffen uns am Mittwoch um 11 Uhr im Beratungsraum 2 im Erdgeschoss. Bitte bringen Sie Ihren gültigen Personalausweis sowie die letzten zwei Gehaltsabrechnungen mit. Falls etwas dazwischenkommt, sagen Sie bitte kurz telefonisch Bescheid.",
          },
        ],
      },
    ],
    items: [
      {
        id: "e2-q56",
        number: 56,
        subtest: "hoeren_t3",
        examId: "exam-2",
        realmId: 5,
        prompt: "Passagiere nach Wien müssen zum Flugsteig B 24 gehen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["flughafen", "reisen", "durchsage"],
        explanationDe:
          "Das Einsteigen für Flug LH 248 nach Wien wurde von B 12 nach Flugsteig B 24 verlegt.",
        explanationEn:
          "Boarding for flight LH 248 to Vienna moved from gate B 12 to gate B 24.",
        evidenceQuote: "sondern an Flugsteig B 24.",
        audioClipId: "e2-ht3-c1",
      },
      {
        id: "e2-q57",
        number: 57,
        subtest: "hoeren_t3",
        examId: "exam-2",
        realmId: 5,
        prompt: "Die Linden-Apotheke hat auch sonntags den ganzen Tag geöffnet.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["apotheke", "gesundheit", "öffnungszeiten"],
        explanationDe:
          "Die regulären Zeiten sind nur Montag bis Freitag (8–18 Uhr) und Samstag bis 12 Uhr. Den Notdienst übernimmt heute Nacht die Park-Apotheke.",
        explanationEn:
          "Regular hours are Mon–Fri 8–18 and Sat until 12; emergency night duty is handled by Park-Apotheke.",
        evidenceQuote: "von Montag bis Freitag zwischen 8 und 18 Uhr sowie samstags bis 12 Uhr",
        audioClipId: "e2-ht3-c2",
      },
      {
        id: "e2-q58",
        number: 58,
        subtest: "hoeren_t3",
        examId: "exam-2",
        realmId: 5,
        prompt: "Für die Kurzführung durch die Fotoausstellung ab 19 Uhr muss man nichts bezahlen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["museum", "kultur", "veranstaltung"],
        explanationDe:
          "Es wird ausdrücklich von einer kostenlosen Kurzführung ab 19 Uhr gesprochen.",
        explanationEn:
          "The announcement explicitly states the short guided tour starting at 7:00 PM is free.",
        evidenceQuote: "Ab 19 Uhr findet im ersten Obergeschoss eine kostenlose Kurzführung durch die neue Fotoausstellung statt.",
        audioClipId: "e2-ht3-c3",
      },
      {
        id: "e2-q59",
        number: 59,
        subtest: "hoeren_t3",
        examId: "exam-2",
        realmId: 5,
        prompt: "Am Donnerstag gibt es am Vormittag zwar kein warmes, aber immer noch kaltes Wasser.",
        options: rfOptions,
        answer: "falsch",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["wohnung", "reparatur", "hausverwaltung"],
        explanationDe:
          "Laut Ansage wird sowohl das kalte als auch das warme Wasser von 9 bis voraussichtlich 13 Uhr abgestellt.",
        explanationEn:
          "Both cold and hot water will be shut off between 9:00 AM and roughly 1:00 PM on Thursday.",
        evidenceQuote: "das kalte und warme Wasser abstellen.",
        audioClipId: "e2-ht3-c4",
      },
      {
        id: "e2-q60",
        number: 60,
        subtest: "hoeren_t3",
        examId: "exam-2",
        realmId: 5,
        prompt: "Herr Wagner soll zu seinem Banktermin neben dem Ausweis auch Einkommensnachweise mitbringen.",
        options: rfOptions,
        answer: "richtig",
        grammarTags: ["hoerverstehen_selektiv", "wortschatz_alltag"],
        topicTags: ["bank", "termin", "dokumente"],
        explanationDe:
          "Frau Klein bittet ihn, seinen Personalausweis sowie die letzten zwei Gehaltsabrechnungen mitzubringen.",
        explanationEn:
          "She asks him to bring his valid ID card and his last two pay slips.",
        evidenceQuote: "Bitte bringen Sie Ihren gültigen Personalausweis sowie die letzten zwei Gehaltsabrechnungen mit.",
        audioClipId: "e2-ht3-c5",
      },
    ],
  },

  schreiben: {
    id: "e2-schreiben",
    examId: "exam-2",
    realmId: 4,
    title: "Beschwerde über einen ausgefallenen Sprachkurs",
    register: "formell",
    contextDe:
      "Sie haben einen teuren Abendkurs an einer privaten Sprachschule gebucht. In den letzten drei Wochen sind jedoch mehrfach Unterrichtsstunden ohne rechtzeitige Information ausgefallen.",
    stimulusTextDe:
      "Ausschnitt aus der Buchungsbestätigung:\n„Sprachschule Nord – Kurs Deutsch B2 Abend (Dienstag & Donnerstag, 18:30–20:30 Uhr, 8 Wochen, Kursgebühr: 320 €). Bei Verhinderung der Lehrkraft stellen wir selbstverständlich eine qualifizierte Vertretung.“",
    instructionsDe:
      "Schreiben Sie eine formelle Beschwerde-E-Mail an die Leitung der Sprachschule. Bearbeiten Sie dabei alle vier Leitpunkte (ca. 120–180 Wörter) und achten Sie auf eine höfliche, aber bestimmte Ausdrucksweise.",
    leitpunkte: [
      "Nennen Sie den gebuchten Kurs und den Grund Ihrer Beschwerde.",
      "Beschreiben Sie genau, was in den letzten drei Wochen passiert ist.",
      "Erklären Sie, welche Folgen der Unterrichtsausfall für Sie persönlich hatte.",
      "Fordern Sie eine konkrete Lösung (z. B. Nachholtermine oder teilweise Rückerstattung der Gebühr) und setzen Sie eine Frist.",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Sehr geehrte Damen und Herren, hiermit möchte ich mich über … beschweren.",
      "Wie in Ihrer Buchungsbestätigung zugesichert, sollte …",
      "Leider musste ich feststellen, dass in den vergangenen Wochen …",
      "Dadurch hatte ich unnötige Fahrtkosten / konnte ich mich nicht ausreichend auf … vorbereiten.",
      "Aus diesem Grund bitte ich Sie darum, …",
      "Ich erwarte Ihre schriftliche Rückmeldung bis zum …",
      "Sollte bis dahin keine Lösung vorliegen, behalte ich mir weitere Schritte vor.",
      "Mit freundlichen Grüßen",
    ],
    musterloesungDe:
      "Sehr geehrte Damen und Herren,\n\nhiermit möchte ich mich über den Ablauf meines Abendkurses „Deutsch B2 Abend“ (dienstags und donnerstags, 18:30–20:30 Uhr) beschweren, für den ich 320 Euro bezahlt habe.\n\nIn den vergangenen drei Wochen sind insgesamt drei Termine kurzfristig ausgefallen. Einmal erhielt ich erst eine Stunde vor Kursbeginn eine Nachricht, zweimal stand ich sogar vergeblich vor dem geschlossenen Kursraum. Eine angekündigte Vertretung gab es in keinem dieser Fälle.\n\nDas ist für mich sehr ärgerlich, da ich extra pünktlich Feierabend mache und lange mit der Bahn anreise. Außerdem möchte ich im nächsten Monat meine B2-Prüfung ablegen und kann mir diesen Lernverlust nicht leisten.\n\nIch bitte Sie daher dringend, für die ausgefallenen Stunden Nachholtermine anzubieten oder mir einen entsprechenden Teil der Kursgebühr zurückzuerstatten. Bitte geben Sie mir bis zum 15. Mai schriftlich Bescheid, wie Sie weiter vorgehen möchten.\n\nMit freundlichen Grüßen\nNora Hoffmann",
  },

  sprechen: {
    id: "e2-sprechen",
    examId: "exam-2",
    realmId: 7,
    title: "Urlaub im eigenen Land & Nachbarschaftsfest organisieren",
    part1Topics: [
      "Name, Herkunft und Familie",
      "Wohnung und Ihr Wohnviertel",
      "Ein typischer Arbeitstag oder Kurstag",
      "Was Sie gern lesen, hören oder anschauen",
      "Urlaub und Reisen",
    ],
    part2: {
      topicDe: "Urlaub im eigenen Land",
      candidateACard: {
        titleDe: "Urlaub im eigenen Land – Text A",
        authorRole: "Sabine, 38, Lehrerin",
        statementDe:
          "„Früher sind wir fast jeden Sommer ans Mittelmeer geflogen. Seit einigen Jahren bleiben wir lieber im eigenen Land und fahren mit dem Zug an die See oder in die Berge. Es ist deutlich entspannter, umweltfreundlicher und die Kinder fühlen sich in einer kleinen Ferienwohnung sofort wohl.“",
        guidingPoints: [
          "Warum macht Sabine inzwischen lieber Urlaub im eigenen Land?",
          "Wo verbringen Sie selbst am liebsten Ihre Ferien?",
          "Welche Vorteile hat Urlaub in der Heimat gegenüber Fernreisen?",
        ],
      },
      candidateBCard: {
        titleDe: "Urlaub im eigenen Land – Text B",
        authorRole: "Karim, 27, Techniker",
        statementDe:
          "„Wenn ich nur zwei Wochen Urlaub im Jahr habe, möchte ich etwas völlig Neues erleben – anderes Essen, eine andere Sprache und warmes Wetter. Im eigenen Land fühle ich mich oft nicht richtig weit weg vom Alltag. Deshalb spare ich lieber das ganze Jahr für eine Reise ins Ausland.“",
        guidingPoints: [
          "Welche Argumente nennt Karim für Auslandsreisen?",
          "Stimmen Sie ihm zu oder sehen Sie das anders?",
          "Wie kann man auch im eigenen Land richtig abschalten?",
        ],
      },
    },
    part3: {
      taskDe: "Nachbarschaftsfest organisieren",
      situationDe:
        "In Ihrem Wohnhaus wohnen viele neue Mieterinnen und Mieter, die sich noch kaum kennen. Sie und Ihre Gesprächspartnerin bzw. Ihr Gesprächspartner möchten deshalb ein kleines Sommerfest im Innenhof organisieren.",
      checklistDe: [
        "Welches Datum und welche Uhrzeit passen für die meisten Nachbarn?",
        "Müssen Sie vorher die Hausverwaltung informieren oder Genehmigungen einholen?",
        "Wie laden Sie alle Bewohnerinnen und Bewohner ein (z. B. Aushang im Treppenhaus)?",
        "Wer bringt Essen, Getränke, Tische und Stühle mit?",
        "Was können Kinder während des Festes spielen?",
        "Wer räumt hinterher auf und bis wann sollte die Musik leiser werden?",
      ],
    },
    redemittel: {
      part1: [
        "Ich heiße … und wohne derzeit in …",
        "In meinem Viertel gefällt mir besonders gut, dass …",
        "Mein normaler Tag beginnt gegen … Uhr.",
        "Am Wochenende unternehme ich oft etwas mit …",
        "Wenn ich Urlaub habe, fahre ich am liebsten …",
      ],
      part2: [
        "Mein Text handelt von dem Thema …",
        "Die Person im Text findet es wichtig, dass …",
        "Ich kann diese Meinung gut verstehen, aber persönlich …",
        "In meinem Heimatland ist es üblich, dass …",
        "Einerseits …, andererseits …",
        "Wie verbringst du deinen Urlaub am liebsten?",
      ],
      part3: [
        "Hast du schon eine Idee, wann wir das Fest machen könnten?",
        "Sollen wir einen Aushang im Hausflur aufhängen?",
        "Wäre es sinnvoll, vorher mit der Hausverwaltung zu sprechen?",
        "Jeder könnte doch einen Salat oder Kuchen mitbringen, oder?",
        "Wir sollten auch an die Kinder und an die Nachtruhe denken.",
        "Einverstanden! Ich übernehme …, und du kümmerst dich um …",
      ],
    },
  },
};
