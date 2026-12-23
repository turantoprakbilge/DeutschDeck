import type {
  DrillSet,
  LesenT1Block,
  LesenT2Block,
  LesenT3Block,
  TextOption,
} from "../../shared/types.ts";

// =============================================================================
// LESEN TEIL 1 — 4 Sets (20 Items)
// =============================================================================

// --- T1 Set 1: Digitalisierung und Medienalltag ---
const t1Set1Headings: TextOption[] = [
  { key: "a", text: "Digitale Amtsgänge sparen vielen Bürgern Wartezeit" },
  { key: "b", text: "Jugendliche verzichten eine Woche lang auf soziale Netzwerke" },
  { key: "c", text: "Neue Gebühren für öffentliche WLAN-Netze im Zentrum" },
  { key: "d", text: "Senioren lernen im Verein den sicheren Umgang mit dem Smartphone" },
  { key: "e", text: "Immer mehr Haushalte kaufen wieder klassische Radios" },
  { key: "f", text: "Werkstatt repariert alte Laptops für Schulkinder" },
  { key: "g", text: "Druckereien stellen alle Zeitungen sofort ein" },
  { key: "h", text: "Kleine Buchläden verkaufen erfolgreich E-Book-Reader" },
  { key: "i", text: "Podcasts über regionale Geschichte werden immer beliebter" },
  { key: "j", text: "Krankenhäuser verbieten ab sofort elektronische Termine" },
];

const t1Set1: LesenT1Block = {
  subtest: "lesen_t1",
  id: "dl2-t1-01-block",
  title: "Digitalisierung und Medienalltag",
  instructionsDe:
    "Lesen Sie die fünf Texte und ordnen Sie jedem Text die passende Überschrift (a–j) zu. Jede Überschrift darf nur einmal verwendet werden.",
  headings: t1Set1Headings,
  texts: [
    {
      id: "dl2-t1-01-text1",
      label: "Text 1",
      body: "Wer früher seinen Wohnsitz ummelden oder ein Führungszeugnis beantragen wollte, musste oft einen halben Urlaubstag im Rathaus einplanen. In vielen Städten in Deutschland, Österreich und der Schweiz lassen sich solche Formulare inzwischen rund um die Uhr über ein sicheres Online-Portal ausfüllen. Auch Termine für den Reisepass können Bürgerinnen und Bürger bequem per Klick buchen. Die Verwaltung berichtet, dass sich die durchschnittliche Wartezeit vor Ort dadurch halbiert hat und die Mitarbeitenden mehr Zeit für komplizierte Beratungsfälle haben.",
    },
    {
      id: "dl2-t1-01-text2",
      label: "Text 2",
      body: "Einmal pro Woche füllt sich der große Raum des Bürgervereins in Graz mit älteren Menschen, die ihre Handys und Tablets mitbringen. Junge Freiwillige erklären dort in Ruhe, wie man Nachrichten verschickt, Videoanrufe mit den Enkeln macht oder betrügerische E-Mails erkennt. Niemand muss Angst haben, eine falsche Taste zu drücken oder eine einfache Frage zu stellen. Seit Beginn des Projekts haben bereits über dreihundert Teilnehmende gelernt, ihre Fahrkarten sicher per App zu kaufen und Arzttermine online zu verwalten.",
    },
    {
      id: "dl2-t1-01-text3",
      label: "Text 3",
      body: "Im vergangenen Herbst wagte eine zehnte Klasse in Basel ein ungewöhnliches Experiment: Für sieben Tage löschten alle Schülerinnen und Schüler die Apps von TikTok, Instagram und ähnlichen Plattformen auf ihren Smartphones. Lediglich Anrufe und wichtige Nachrichten blieben erlaubt. Am Ende der Woche berichteten fast alle, dass sie abends früher einschliefen und sich beim Lernen deutlich besser konzentrieren konnten. Gleichzeitig gaben viele ehrlich zu, dass ihnen die ungewohnte Langeweile am Anfang schwerfiel, bevor sie wieder öfter Freunde trafen.",
    },
    {
      id: "dl2-t1-01-text4",
      label: "Text 4",
      body: "In einem kleinen Gewerbehof in Dortmund stapeln sich jeden Freitag ausgemusterte Computer von Firmen und Privatpersonen. Ein Team aus Technikfans prüft dort Festplatten, tauscht schwache Akkus aus und installiert kostenlose Lernprogramme. Anschließend gehen die funktionsfähigen Geräte an Familien, die sich keinen neuen Laptop leisten können. Nebenbei zeigen die Helfer den Kindern, wie ein Rechner von innen aussieht. So landen weniger wertvolle Rohstoffe auf dem Müll, und alle Jugendlichen können ihre Hausaufgaben problemlos erledigen.",
    },
    {
      id: "dl2-t1-01-text5",
      label: "Text 5",
      body: "Immer mehr Menschen hören auf dem Weg zur Arbeit keine Popmusik mehr, sondern kurze Audiobeiträge über ihre eigene Stadt oder Region. Zwei Journalisten aus Augsburg produzieren seit zwei Jahren wöchentliche Folgen über vergessene Handwerksbetriebe, alte Bahnhöfe und spannende Lebensgeschichten aus der Nachbarschaft. Die Hörerzahlen haben sich in den letzten zwölf Monaten verdreifacht. Besonders gut kommt an, dass ältere Zeitzeugen direkt zu Wort kommen und von früheren Jahrzehnten erzählen, die man in keinem Reiseführer findet.",
    },
  ],
  items: [
    {
      id: "dl2-t1-01-q01",
      number: 1,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 1?",
      options: t1Set1Headings,
      answer: "a",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["digitalisierung", "behoerden"],
      explanationDe:
        "Text 1 beschreibt, wie Online-Portale bei der Verwaltung funktionieren und Wartezeiten im Rathaus deutlich verkürzen.",
      explanationEn:
        "Text 1 explains how online municipal portals handle forms and cut waiting times at city hall, matching (a).",
      evidenceQuote: "dass sich die durchschnittliche Wartezeit vor Ort dadurch halbiert hat",
      passageId: "dl2-t1-01-text1",
    },
    {
      id: "dl2-t1-01-q02",
      number: 2,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 2?",
      options: t1Set1Headings,
      answer: "d",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["senioren", "medienkompetenz"],
      explanationDe:
        "In Text 2 treffen sich ältere Menschen im Bürgerverein, um mit Hilfe von Freiwilligen Smartphones sicher zu nutzen.",
      explanationEn:
        "Text 2 describes seniors learning safe smartphone use with volunteers at a local association, matching (d).",
      evidenceQuote: "wie man Nachrichten verschickt, Videoanrufe mit den Enkeln macht oder betrügerische E-Mails erkennt.",
      passageId: "dl2-t1-01-text2",
    },
    {
      id: "dl2-t1-01-q03",
      number: 3,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 3?",
      options: t1Set1Headings,
      answer: "b",
      grammarTags: ["leseverstehen_global", "tempus_perfekt_praeteritum"],
      topicTags: ["schule", "social_media"],
      explanationDe:
        "Eine Schulklasse probiert sieben Tage lang aus, komplett ohne soziale Netzwerke auszukommen.",
      explanationEn:
        "A school class tests going seven days without social media apps, matching heading (b).",
      evidenceQuote: "Für sieben Tage löschten alle Schülerinnen und Schüler die Apps von TikTok, Instagram und ähnlichen Plattformen",
      passageId: "dl2-t1-01-text3",
    },
    {
      id: "dl2-t1-01-q04",
      number: 4,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 4?",
      options: t1Set1Headings,
      answer: "f",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["technik", "bildung"],
      explanationDe:
        "Freiwillige setzen alte Computer instand und geben sie an Familien mit Schulkindern weiter.",
      explanationEn:
        "Volunteers refurbish old laptops and donate them to families for schoolwork, matching (f).",
      evidenceQuote: "Anschließend gehen die funktionsfähigen Geräte an Familien, die sich keinen neuen Laptop leisten können.",
      passageId: "dl2-t1-01-text4",
    },
    {
      id: "dl2-t1-01-q05",
      number: 5,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 5?",
      options: t1Set1Headings,
      answer: "i",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["medien", "geschichte"],
      explanationDe:
        "Text 5 handelt vom wachsenden Erfolg wöchentlicher Audiobeiträge über lokale Geschichte.",
      explanationEn:
        "Text 5 highlights the growing popularity of podcasts about regional history, matching (i).",
      evidenceQuote: "Die Hörerzahlen haben sich in den letzten zwölf Monaten verdreifacht.",
      passageId: "dl2-t1-01-text5",
    },
  ],
};

// --- T1 Set 2: Mobilität und Reisen in Europa ---
const t1Set2Headings: TextOption[] = [
  { key: "a", text: "Immer mehr Fluggesellschaften streichen Handgepäck komplett" },
  { key: "b", text: "Einheitliches Ticket erleichtert Bahnreisen über Landesgrenzen" },
  { key: "c", text: "Neue Nachtzüge verbinden wieder europäische Metropolen" },
  { key: "d", text: "Dörfer testen Rufbusse für Menschen ohne eigenes Auto" },
  { key: "e", text: "Radweg entlang des Flusses wird im Sommer gesperrt" },
  { key: "f", text: "Kostenlose Fähren ersetzen alle Brücken in Süddeutschland" },
  { key: "g", text: "Urlauber tauschen Wohnungen, statt im Hotel zu schlafen" },
  { key: "h", text: "Führerscheine werden nur noch digital ausgestellt" },
  { key: "i", text: "Carsharing lohnt sich jetzt auch auf dem Bauernhof" },
  { key: "j", text: "Kleine Bahnhöfe werden zu praktischen Pendler-Zentren mit Fahrradgarage" },
];

const t1Set2: LesenT1Block = {
  subtest: "lesen_t1",
  id: "dl2-t1-02-block",
  title: "Mobilität und Reisen in Europa",
  instructionsDe:
    "Lesen Sie die fünf Texte und ordnen Sie jedem Text die passende Überschrift (a–j) zu. Jede Überschrift darf nur einmal verwendet werden.",
  headings: t1Set2Headings,
  texts: [
    {
      id: "dl2-t1-02-text1",
      label: "Text 1",
      body: "Abends in Wien oder München einsteigen, im gemütlichen Liegewagen schlafen und am nächsten Morgen entspannt in Rom, Amsterdam oder Paris aufwachen: Schlafwagenzüge erleben in Europa ein starkes Comeback. Weil viele Reisende kurze Flüge aus Klimagründen vermeiden möchten, investieren mehrere Bahngesellschaften Millionen in neue, leise Abteile mit WLAN und kleinem Frühstück. Zwar sind die Fahrkarten an Wochenenden und in den Schulferien oft früh ausgebucht, doch besonders Familien schätzen die bequeme Reise ohne lange Sicherheitskontrollen am Flughafen.",
    },
    {
      id: "dl2-t1-02-text2",
      label: "Text 2",
      body: "In vielen ländlichen Gemeinden fährt der normale Linienbus nur morgens und am späten Nachmittag. Um trotzdem alle Generationen mobil zu halten, setzen mehrere Landkreise jetzt auf flexible Rufbusse. Fahrgäste bestellen die Fahrt mindestens eine Stunde vorher telefonisch oder über eine App und werden an der nächstgelegenen Haltestelle abgeholt. Der Preis entspricht dem normalen Nahverkehrstarif. Seit der Einführung nutzen vor allem Jugendliche und ältere Menschen das Angebot für Arztbesuche, Einkäufe und Vereinsabende.",
    },
    {
      id: "dl2-t1-02-text3",
      label: "Text 3",
      body: "Statt viel Geld für teure Hotels auszugeben, entdecken immer mehr Berufstätige und Familien den Wohnungstausch für ihren Sommerurlaub. Über spezialisierte Plattformen vereinbaren beispielsweise eine Familie aus Köln und ein Paar aus Lissabon, für zwei Wochen die Schlüssel zu tauschen. So wohnt man in einer echten Nachbarschaft, kann selbst kochen und spart erhebliche Kosten. Die Portale prüfen die Identität der Mitglieder, und viele Tauschpartner geben sich außerdem persönliche Tipps für gute Cafés und Ausflugsziele.",
    },
    {
      id: "dl2-t1-02-text4",
      label: "Text 4",
      body: "Früher war die Fahrt mit der Bahn in ein Nachbarland oft kompliziert, weil man für jede Strecke eine eigene Website und ein anderes Ticket brauchte. Jetzt haben sich fünf nationale Verkehrsunternehmen auf eine gemeinsame App geeinigt. Reisende sehen dort alle Anschlüsse, können mit nur einer Buchung den Zug wechseln und behalten ihre Rechte bei Verspätungen. Im ersten Jahr wurden über das neue System bereits fast zwei Millionen grenzüberschreitende Fahrkarten verkauft, vor allem für Wochenendausflüge.",
    },
    {
      id: "dl2-t1-02-text5",
      label: "Text 5",
      body: "Lange standen die leeren Gebäude an regionalen Bahnstationen ungenutzt herum und machten abends keinen einladenden Eindruck. Nun bauen viele Kommunen diese Stationen gezielt um: Neben einem hellen Wartebereich gibt es abschließbare Boxen für E-Bikes, Ladestationen, Paketfächer und oft sogar einen kleinen Kiosk mit frischem Kaffee. Pendlerinnen und Pendler können ihr Fahrrad trocken abstellen und sofort in die S-Bahn umsteigen. Dadurch lassen deutlich mehr Menschen ihr Auto morgens in der Garage stehen.",
    },
  ],
  items: [
    {
      id: "dl2-t1-02-q01",
      number: 1,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 1?",
      options: t1Set2Headings,
      answer: "c",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["reisen", "bahn"],
      explanationDe:
        "Text 1 beschreibt das Comeback moderner Nacht- und Schlafwagenzüge zwischen großen europäischen Städten.",
      explanationEn:
        "Text 1 covers the comeback of night trains connecting European cities, matching (c).",
      evidenceQuote: "Schlafwagenzüge erleben in Europa ein starkes Comeback.",
      passageId: "dl2-t1-02-text1",
    },
    {
      id: "dl2-t1-02-q02",
      number: 2,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 2?",
      options: t1Set2Headings,
      answer: "d",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["mobilitaet", "landleben"],
      explanationDe:
        "Text 2 erklärt, wie flexible Rufbusse auf dem Land Menschen ohne Auto mobil halten.",
      explanationEn:
        "Text 2 explains how on-demand buses in rural areas serve people without a car, matching (d).",
      evidenceQuote: "setzen mehrere Landkreise jetzt auf flexible Rufbusse.",
      passageId: "dl2-t1-02-text2",
    },
    {
      id: "dl2-t1-02-q03",
      number: 3,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 3?",
      options: t1Set2Headings,
      answer: "g",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["urlaub", "wohnen"],
      explanationDe:
        "In Text 3 tauschen Urlauber über Plattformen ihre Wohnungen, um Hotelkosten zu sparen.",
      explanationEn:
        "Text 3 describes travelers swapping apartments instead of booking hotels, matching (g).",
      evidenceQuote: "entdecken immer mehr Berufstätige und Familien den Wohnungstausch für ihren Sommerurlaub.",
      passageId: "dl2-t1-02-text3",
    },
    {
      id: "dl2-t1-02-q04",
      number: 4,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 4?",
      options: t1Set2Headings,
      answer: "b",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["europa", "verkehr"],
      explanationDe:
        "Text 4 berichtet über eine gemeinsame App und Buchung für Zugreisen über Landesgrenzen hinweg.",
      explanationEn:
        "Text 4 reports on a single app and ticket for cross-border train travel, matching (b).",
      evidenceQuote: "Jetzt haben sich fünf nationale Verkehrsunternehmen auf eine gemeinsame App geeinigt.",
      passageId: "dl2-t1-02-text4",
    },
    {
      id: "dl2-t1-02-q05",
      number: 5,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 5?",
      options: t1Set2Headings,
      answer: "j",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["pendeln", "fahrrad"],
      explanationDe:
        "Leere Bahnhofsgebäude werden zu modernen Umsteigepunkten mit sicheren Fahrradboxen umgebaut.",
      explanationEn:
        "Small train stations are renovated into commuter hubs with bike lockers, matching (j).",
      evidenceQuote: "Neben einem hellen Wartebereich gibt es abschließbare Boxen für E-Bikes",
      passageId: "dl2-t1-02-text5",
    },
  ],
};

// --- T1 Set 3: Nachbarschaft, Kultur und Ehrenamt ---
const t1Set3Headings: TextOption[] = [
  { key: "a", text: "Bibliothek verleiht jetzt auch Werkzeuge und Nähmaschinen" },
  { key: "b", text: "Kino erhöht die Eintrittspreise für Schulklassen stark" },
  { key: "c", text: "Nachbarschaftschor sucht dringend männliche Stimmen" },
  { key: "d", text: "Freiwillige lesen in Pflegeheimen regelmäßig aus Büchern vor" },
  { key: "e", text: "Neue Regeln verbieten Straßenmusik in ganz Europa" },
  { key: "f", text: "Gemeinschaftsgarten verbindet Familien aus vielen Ländern" },
  { key: "g", text: "Altes Schwimmbad wird in eine Konzerthalle verwandelt" },
  { key: "h", text: "Museum bietet kostenlose Abende mit Live-Musik an" },
  { key: "i", text: "Stadt schließt alle kleinen Theater am Stadtrand" },
  { key: "j", text: "Flohmarkt findet künftig nur noch im Internet statt" },
];

const t1Set3: LesenT1Block = {
  subtest: "lesen_t1",
  id: "dl2-t1-03-block",
  title: "Nachbarschaft, Kultur und Ehrenamt",
  instructionsDe:
    "Lesen Sie die fünf Texte und ordnen Sie jedem Text die passende Überschrift (a–j) zu. Jede Überschrift darf nur einmal verwendet werden.",
  headings: t1Set3Headings,
  texts: [
    {
      id: "dl2-t1-03-text1",
      label: "Text 1",
      body: "Nicht nur Romane und Sachbücher stehen in der Stadtbücherei in Linz zum Ausleihen bereit. Im neu eröffneten „Regal der Dinge“ können Mitglieder seit dem Frühjahr auch Bohrmaschinen, Nähmaschinen, Campingkocher oder eine Kuchenform kostenlos für eine Woche mit nach Hause nehmen. Gerade in kleinen Stadtwohnungen fehlt oft der Platz für selten genutzte Geräte. Die Leiterin freut sich über den großen Erfolg: Viele Menschen leihen ein Gerät lieber aus, statt es zu kaufen, um es nur einmal im Jahr zu benutzen.",
    },
    {
      id: "dl2-t1-03-text2",
      label: "Text 2",
      body: "Jeden Dienstagnachmittag besucht die siebzehnjährige Miriam gemeinsam mit anderen Jugendlichen ein Alten- und Pflegeheim in ihrem Viertel. Eine Stunde lang setzen sie sich zu den Bewohnerinnen und Bewohnern und lesen Kurzgeschichten, Zeitungsartikel oder Gedichte vor. Oft entwickeln sich daraus lange Gespräche über Reisen, Rezepte oder den Alltag von früher. Die Heimleitung betont, dass die regelmäßigen Besuche den älteren Menschen viel Lebensfreude schenken und auch den Jugendlichen selbst wertvolle Erfahrungen bringen.",
    },
    {
      id: "dl2-t1-03-text3",
      label: "Text 3",
      body: "Auf einer ehemaligen Parkplatzfläche am Rand von Bern bauen inzwischen über vierzig Familien zusammen Gemüse, Kräuter und Blumen an. Jeder hat ein eigenes Hochbeet, doch gegossen, gejätet und gefeiert wird gemeinsam. Da die Gärtnerinnen und Gärtner aus zwölf verschiedenen Ländern stammen, wachsen hier nicht nur Kartoffeln und Zucchini, sondern auch besondere Gewürzpflanzen. Am Erntedankfest bringen alle Gerichte nach Rezepten ihrer Großeltern mit und essen an einer langen Tafel unter Bäumen.",
    },
    {
      id: "dl2-t1-03-text4",
      label: "Text 4",
      body: "Viele junge Berufstätige schaffen es tagsüber kaum in eine Ausstellung. Deshalb öffnet das Kunstmuseum in Bremen jeden ersten Donnerstag im Monat seine Türen bis zweiundzwanzig Uhr – und der Eintritt ist an diesen Abenden komplett frei. Neben kurzen Führungen durch die aktuellen Räume spielen regionale Bands akustische Musik im Innenhof, und es gibt kalte Getränke. Seit der Einführung des Programms hat sich das Publikum deutlich verjüngt, und viele Gäste kommen sogar regelmäßig mit Freunden zurück.",
    },
    {
      id: "dl2-t1-03-text5",
      label: "Text 5",
      body: "Wer gerne singt, aber keine Noten lesen kann, ist beim offenen Stadtteilchor in Dresden genau richtig. Rund sechzig Nachbarinnen und Nachbarn proben jeden Mittwochabend Popballaden, Volkslieder und Filmsongs. Während die Frauenstimmen inzwischen bestens besetzt sind, fehlen dem Chorleiter allerdings noch Bass- und Tenorsänger für den großen Sommerauftritt im Park. Die Teilnahme kostet nur einen kleinen Beitrag für Kopien, und nach der Probe bleibt die Gruppe oft noch für ein Gespräch zusammen.",
    },
  ],
  items: [
    {
      id: "dl2-t1-03-q01",
      number: 1,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 1?",
      options: t1Set3Headings,
      answer: "a",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["bibliothek", "teilen"],
      explanationDe:
        "Text 1 stellt das „Regal der Dinge“ vor, in dem eine Bücherei Geräte wie Bohrmaschinen und Nähmaschinen verleiht.",
      explanationEn:
        "Text 1 describes a library lending tools and sewing machines alongside books, matching (a).",
      evidenceQuote: "auch Bohrmaschinen, Nähmaschinen, Campingkocher oder eine Kuchenform kostenlos für eine Woche mit nach Hause nehmen.",
      passageId: "dl2-t1-03-text1",
    },
    {
      id: "dl2-t1-03-q02",
      number: 2,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 2?",
      options: t1Set3Headings,
      answer: "d",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["ehrenamt", "generationen"],
      explanationDe:
        "Jugendliche gehen ehrenamtlich in ein Pflegeheim, um den Bewohnern Geschichten und Artikel vorzulesen.",
      explanationEn:
        "Youth volunteers read books and articles aloud to nursing home residents, matching (d).",
      evidenceQuote: "setzen sie sich zu den Bewohnerinnen und Bewohnern und lesen Kurzgeschichten, Zeitungsartikel oder Gedichte vor.",
      passageId: "dl2-t1-03-text2",
    },
    {
      id: "dl2-t1-03-q03",
      number: 3,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 3?",
      options: t1Set3Headings,
      answer: "f",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["nachbarschaft", "garten"],
      explanationDe:
        "Im Gemeinschaftsgarten gärtnern Familien aus zwölf verschiedenen Ländern Seite an Seite.",
      explanationEn:
        "A community garden brings together families from many countries, matching (f).",
      evidenceQuote: "Da die Gärtnerinnen und Gärtner aus zwölf verschiedenen Ländern stammen",
      passageId: "dl2-t1-03-text3",
    },
    {
      id: "dl2-t1-03-q04",
      number: 4,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 4?",
      options: t1Set3Headings,
      answer: "h",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["kultur", "museum"],
      explanationDe:
        "Einmal im Monat öffnet das Kunstmuseum abends gratis und bietet zusätzlich Live-Musik.",
      explanationEn:
        "The art museum hosts free evening openings with live music, matching (h).",
      evidenceQuote: "und der Eintritt ist an diesen Abenden komplett frei.",
      passageId: "dl2-t1-03-text4",
    },
    {
      id: "dl2-t1-03-q05",
      number: 5,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 5?",
      options: t1Set3Headings,
      answer: "c",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["musik", "freizeit"],
      explanationDe:
        "Der Stadtteilchor hat genug Frauenstimmen, sucht aber noch Männer für Bass und Tenor.",
      explanationEn:
        "The neighborhood choir urgently needs male singers (bass and tenor), matching (c).",
      evidenceQuote: "fehlen dem Chorleiter allerdings noch Bass- und Tenorsänger für den großen Sommerauftritt im Park.",
      passageId: "dl2-t1-03-text5",
    },
  ],
};

// --- T1 Set 4: Umwelt, Energie und Einkaufen ---
const t1Set4Headings: TextOption[] = [
  { key: "a", text: "Supermärkte bieten gerettetes Gemüse günstiger in Überraschungskisten an" },
  { key: "b", text: "Gebrauchte Kleidung erlebt bei jungen Käufern einen großen Trend" },
  { key: "c", text: "Neue Solaranlagen auf Mietdächern senken Stromkosten im Haus" },
  { key: "d", text: "Bürger protestieren gegen das Pflanzen von Bäumen im Park" },
  { key: "e", text: "Mehrwegbecher sollen bald im gesamten Land verboten werden" },
  { key: "f", text: "Städte schalten Straßenlaternen nachts teilweise sparsamer" },
  { key: "g", text: "Online-Shops liefern Pakete nur noch einmal im Monat" },
  { key: "h", text: "Bauern verkaufen frische Milch direkt über Automaten auf dem Dorf" },
  { key: "i", text: "Trinkwasser aus dem Hahn wird in Cafés abgeschafft" },
  { key: "j", text: "Schulen schaffen den Recycling-Unterricht ab" },
];

const t1Set4: LesenT1Block = {
  subtest: "lesen_t1",
  id: "dl2-t1-04-block",
  title: "Umwelt, Energie und Einkaufen",
  instructionsDe:
    "Lesen Sie die fünf Texte und ordnen Sie jedem Text die passende Überschrift (a–j) zu. Jede Überschrift darf nur einmal verwendet werden.",
  headings: t1Set4Headings,
  texts: [
    {
      id: "dl2-t1-04-text1",
      label: "Text 1",
      body: "Krumme Möhren, zu kleine Äpfel oder leicht reife Tomaten landen im Handel oft im Abfall, obwohl sie genauso gut schmecken wie perfekte Ware. Immer mehr Supermärkte und Bäckereien packen solche Lebensmittel deshalb am Abend in günstige Überraschungskisten. Kundinnen und Kunden reservieren die Pakete per App für drei bis fünf Euro und holen sie kurz vor Ladenschluss ab. Auf diese Weise werfen die Filialen spürbar weniger Essen weg, und Studierende oder Familien sparen beim täglichen Einkauf Geld.",
    },
    {
      id: "dl2-t1-04-text2",
      label: "Text 2",
      body: "Lange galten Solarmodule auf dem Hausdach vor allem als Vorteil für Eigenheimbesitzer. Durch ein neues Mieterstrom-Modell profitieren inzwischen jedoch auch zahlreiche Bewohnerinnen und Bewohner großer Mehrfamilienhäuser. Der Strom wird direkt auf dem Dach erzeugt, ohne Umwege ins Gebäude geleitet und dort zu einem festen, günstigeren Tarif verkauft. Eine Wohnungsbaugesellschaft in Stuttgart hat im letzten Jahr bereits dreißig Gebäude ausgestattet und meldet zufriedene Mieter, die spürbar weniger für ihre Energie bezahlen müssen.",
    },
    {
      id: "dl2-t1-04-text3",
      label: "Text 3",
      body: "Wer am Wochenende durch die Einkaufsstraßen in Wien oder Hamburg geht, sieht zwischen den großen Modeketten immer öfter moderne Secondhand-Läden. Besonders junge Menschen kaufen Jacken, Jeans und Pullover heute lieber gebraucht statt neu. Zum einen schätzen sie den besonderen Stil alter Stücke, zum anderen möchten sie Wasser und Chemikalien sparen, die bei der Produktion neuer Kleidung verbraucht werden. Auch Tauschpartys im Freundeskreis werden beliebter, weil man so den eigenen Schrank kostenlos auffrischen kann.",
    },
    {
      id: "dl2-t1-04-text4",
      label: "Text 4",
      body: "In vielen Gemeinden leuchtet die Straßenbeleuchtung auch mitten in der Nacht mit voller Kraft, obwohl kaum jemand unterwegs ist. Einige Kommunen in Süddeutschland testen nun moderne LED-Lampen mit Bewegungssensoren. Zwischen Mitternacht und fünf Uhr morgens dimmt sich das Licht auf dreißig Prozent herunter und wird erst heller, sobald sich ein Fußgänger oder ein Fahrrad nähert. Das spart nicht nur enorme Stromkosten, sondern schützt auch nachtaktive Insekten und Vögel, die von zu hellem Licht gestört werden.",
    },
    {
      id: "dl2-t1-04-text5",
      label: "Text 5",
      body: "Im kleinen Ort Wiesenbach gibt es schon seit Jahren keinen klassischen Dorfladen mehr. Trotzdem können die Bewohner rund um die Uhr frische Produkte vom Bauernhof nebenan kaufen. Eine Landwirtefamilie hat vor ihrem Tor eine kleine Holzhütte mit gekühlten Automaten aufgestellt, in denen Milch, Eier, Käse und saisonale Kartoffeln bereitliegen. Wer eigene Glasflaschen mitbringt, zapft sich einfach einen Liter Rohmilch ab. Die Einnahmen bleiben direkt im Dorf, und lange Autofahrten zum nächsten Supermarkt fallen weg.",
    },
  ],
  items: [
    {
      id: "dl2-t1-04-q01",
      number: 1,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 1?",
      options: t1Set4Headings,
      answer: "a",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["lebensmittel", "nachhaltigkeit"],
      explanationDe:
        "Text 1 beschreibt Überraschungskisten mit optisch nicht perfektem, aber gutem Essen zu günstigen Preisen.",
      explanationEn:
        "Text 1 describes discounted surprise boxes of rescued produce sold by supermarkets, matching (a).",
      evidenceQuote: "packen solche Lebensmittel deshalb am Abend in günstige Überraschungskisten.",
      passageId: "dl2-t1-04-text1",
    },
    {
      id: "dl2-t1-04-q02",
      number: 2,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 2?",
      options: t1Set4Headings,
      answer: "c",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["energie", "wohnen"],
      explanationDe:
        "Durch Solaranlagen auf Mehrfamilienhäusern zahlen auch Mieterinnen und Mieter weniger für Strom.",
      explanationEn:
        "Rooftop solar installations on apartment buildings reduce electricity bills for tenants, matching (c).",
      evidenceQuote: "und dort zu einem festen, günstigeren Tarif verkauft.",
      passageId: "dl2-t1-04-text2",
    },
    {
      id: "dl2-t1-04-q03",
      number: 3,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 3?",
      options: t1Set4Headings,
      answer: "b",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["mode", "umwelt"],
      explanationDe:
        "Immer mehr junge Menschen bevorzugen Secondhand-Kleidung aus Stil- und Umweltgründen.",
      explanationEn:
        "Young buyers increasingly choose second-hand clothing, matching heading (b).",
      evidenceQuote: "Besonders junge Menschen kaufen Jacken, Jeans und Pullover heute lieber gebraucht statt neu.",
      passageId: "dl2-t1-04-text3",
    },
    {
      id: "dl2-t1-04-q04",
      number: 4,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 4?",
      options: t1Set4Headings,
      answer: "f",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["stadt", "energiesparen"],
      explanationDe:
        "Gemeinden dimmen nachts moderne LED-Straßenlampen, um Strom und Natur zu schonen.",
      explanationEn:
        "Cities dim smart LED streetlights overnight to save energy, matching (f).",
      evidenceQuote: "dimmt sich das Licht auf dreißig Prozent herunter und wird erst heller, sobald sich ein Fußgänger oder ein Fahrrad nähert.",
      passageId: "dl2-t1-04-text4",
    },
    {
      id: "dl2-t1-04-q05",
      number: 5,
      subtest: "lesen_t1",
      realmId: 1,
      prompt: "Welche Überschrift passt am besten zu Text 5?",
      options: t1Set4Headings,
      answer: "h",
      grammarTags: ["leseverstehen_global", "wortschatz_alltag"],
      topicTags: ["landwirtschaft", "einkaufen"],
      explanationDe:
        "Eine Bauernfamilie verkauft Milch, Eier und Käse rund um die Uhr über Automaten vor dem Hof.",
      explanationEn:
        "Farmers sell fresh milk and local goods directly from village vending machines, matching (h).",
      evidenceQuote: "in denen Milch, Eier, Käse und saisonale Kartoffeln bereitliegen.",
      passageId: "dl2-t1-04-text5",
    },
  ],
};

// =============================================================================
// LESEN TEIL 2 — 4 Sets (20 Items)
// =============================================================================

// --- T2 Set 1: Gleitzeit und Homeoffice im Handwerk und Büro ---
const t2Set1: LesenT2Block = {
  subtest: "lesen_t2",
  id: "dl2-t2-01-block",
  title: "Gleitzeit und Homeoffice im Handwerk und Büro",
  instructionsDe:
    "Lesen Sie den folgenden Artikel und lösen Sie die fünf Aufgaben. Wählen Sie jeweils die richtige Antwort (a, b oder c).",
  article: {
    id: "dl2-t2-01-article",
    title: "Flexibel arbeiten: Was geht im Büro – und was im Handwerk?",
    body: `Seit einigen Jahren diskutieren Unternehmen in ganz Deutschland, Österreich und der Schweiz intensiv über neue Arbeitszeitmodelle. In vielen Büros gehören Gleitzeit und zwei Tage Homeoffice pro Woche inzwischen fast zum Standard. Wer morgens seine Kinder in die Kita bringt, startet einfach erst um neun Uhr und arbeitet dafür abends etwas länger. Auch das lästige Pendeln entfällt an manchen Tagen, was Zeit spart und die Straßen entlastet. Viele Angestellte berichten, dass sie sich im ruhigen Arbeitszimmer zu Hause besser auf komplexe Texte oder Tabellen konzentrieren können.

Doch schnell wurde klar, dass diese Freiheiten nicht für jede Branche gleich leicht umzusetzen sind. Eine Bäckerin, ein Elektriker oder eine Tischlerin kann die Arbeit schließlich nicht einfach am Laptop vom Küchentisch aus erledigen. Gerade im Handwerk fühlten sich viele Beschäftigte lange benachteiligt, weil sie dachten, moderne Flexibilität sei nur etwas für Bürojobs. Dabei herrscht in handwerklichen Betrieben seit Jahren ein starker Fachkräftemangel, sodass auch dort neue Ideen gefragt sind, um junge Menschen zu gewinnen.

Ein mittelständischer Heizungs- und Sanitärbetrieb aus Nürnberg zeigt inzwischen, dass es trotzdem geht. Vor zwei Jahren führte Geschäftsführer Frank Keller ein angepasstes Gleitzeitmodell ein. Zwischen neun und fünfzehn Uhr gilt eine Kernzeit, in der alle Teams für Kundentermine erreichbar sein müssen. Den Beginn und das Ende des Tages dürfen die Monteure aber in Absprache mit ihrer Gruppe verschieben. Zudem erledigt der Betrieb die Büroarbeit – etwa das Schreiben von Rechnungen oder Materialbestellungen – teilweise im Wechsel im Homeoffice. Einmal pro Woche übernimmt jeweils eine Meisterin oder ein Meister die Planung von zu Hause aus.

Die Erfahrungen nach vierundzwanzig Monaten fallen überwiegend positiv aus. Die Zahl der Bewerbungen auf freie Ausbildungsplätze hat sich fast verdoppelt, und der Krankenstand ist leicht gesunken. Trotzdem gibt es auch Herausforderungen: Notfälle wie geplatzte Wasserrohre halten sich nicht an Wunschzeiten, weshalb ein fairer Bereitschaftsdienst nötig bleibt. Außerdem verlangt mehr Freiheit eine gute Kommunikation im Team, damit alle Kollegen wissen, wer wann auf welcher Baustelle im Einsatz ist.`,
  },
  items: [
    {
      id: "dl2-t2-01-q01",
      number: 1,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was wird im ersten Absatz über Büroarbeit mit Gleitzeit und Homeoffice gesagt?",
      options: [
        { key: "a", text: "Sie erleichtert oft die Vereinbarkeit von Familie und Beruf." },
        { key: "b", text: "Sie führt dazu, dass alle Angestellten weniger Geld verdienen." },
        { key: "c", text: "Sie wird nur noch in kleinen Start-ups erlaubt." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
      topicTags: ["arbeitswelt", "homeoffice"],
      explanationDe:
        "Im ersten Absatz wird als Beispiel genannt, dass Eltern ihre Kinder morgens in die Kita bringen und später anfangen können.",
      explanationEn:
        "Paragraph 1 explains that parents can drop children at daycare and start later, making family life easier to balance.",
      evidenceQuote: "Wer morgens seine Kinder in die Kita bringt, startet einfach erst um neun Uhr und arbeitet dafür abends etwas länger.",
      passageId: "dl2-t2-01-article",
    },
    {
      id: "dl2-t2-01-q02",
      number: 2,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Warum suchen Handwerksbetriebe nach flexibleren Arbeitsmodellen?",
      options: [
        { key: "a", text: "Weil ihre Werkstätten nur noch dreimal pro Woche öffnen." },
        { key: "b", text: "Weil alle handwerklichen Aufgaben heute am Computer passieren." },
        { key: "c", text: "Weil sie zu wenige qualifizierte Fachkräfte finden." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail", "konnektoren"],
      topicTags: ["handwerk", "fachkraefte"],
      explanationDe:
        "Im zweiten Absatz steht, dass es im Handwerk einen starken Fachkräftemangel gibt und deshalb neue Ideen nötig sind.",
      explanationEn:
        "Paragraph 2 states that skilled crafts face a labor shortage and need new ideas to attract young workers.",
      evidenceQuote: "Dabei herrscht in handwerklichen Betrieben seit Jahren ein starker Fachkräftemangel, sodass auch dort neue Ideen gefragt sind",
      passageId: "dl2-t2-01-article",
    },
    {
      id: "dl2-t2-01-q03",
      number: 3,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Wie funktioniert das Homeoffice beim Nürnberger Sanitärbetrieb?",
      options: [
        { key: "a", text: "Organisatorische Aufgaben wie Planung werden abwechselnd zu Hause erledigt." },
        { key: "b", text: "Alle Monteure bleiben freitags komplett zu Hause." },
        { key: "c", text: "Nur der Geschäftsführer darf von zu Hause arbeiten." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
      topicTags: ["gleitzeit", "organisation"],
      explanationDe:
        "Laut Absatz drei erledigen die Meisterinnen und Meister die Büroarbeit und Planung im Wechsel einmal pro Woche im Homeoffice.",
      explanationEn:
        "Paragraph 3 notes that administrative and planning work rotates into home office once a week.",
      evidenceQuote: "Einmal pro Woche übernimmt jeweils eine Meisterin oder ein Meister die Planung von zu Hause aus.",
      passageId: "dl2-t2-01-article",
    },
    {
      id: "dl2-t2-01-q04",
      number: 4,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welchen Erfolg hatte der Betrieb nach zwei Jahren?",
      options: [
        { key: "a", text: "Der Betrieb konnte alle Notdienste komplett abschaffen." },
        { key: "b", text: "Es bewarben sich deutlich mehr Interessierte für eine Ausbildung." },
        { key: "c", text: "Die Arbeitszeiten wurden auf vier Stunden pro Tag reduziert." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail", "tempus_perfekt_praeteritum"],
      topicTags: ["ausbildung", "erfolg"],
      explanationDe:
        "Im vierten Absatz wird erwähnt, dass sich die Bewerbungen auf Ausbildungsplätze fast verdoppelt haben.",
      explanationEn:
        "Paragraph 4 states that applications for apprenticeships nearly doubled.",
      evidenceQuote: "Die Zahl der Bewerbungen auf freie Ausbildungsplätze hat sich fast verdoppelt",
      passageId: "dl2-t2-01-article",
    },
    {
      id: "dl2-t2-01-q05",
      number: 5,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welche Schwierigkeit nennt der Artikel zum Schluss?",
      options: [
        { key: "a", text: "Kunden akzeptieren keine Termine zwischen neun und fünfzehn Uhr." },
        { key: "b", text: "Die Mitarbeitenden wollen überhaupt nicht mehr im Team arbeiten." },
        { key: "c", text: "Dringende Reparaturen erfordern weiterhin einen Bereitschaftsdienst und gute Absprachen." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail", "nebensaetze"],
      topicTags: ["teamarbeit", "alltag"],
      explanationDe:
        "Bei Notfällen wie Rohrbrüchen sind feste Bereitschaftsdienste und eine gute Kommunikation im Team unerlässlich.",
      explanationEn:
        "Emergency repairs don't follow flexible schedules, requiring fair on-call duty and clear team communication.",
      evidenceQuote: "Notfälle wie geplatzte Wasserrohre halten sich nicht an Wunschzeiten, weshalb ein fairer Bereitschaftsdienst nötig bleibt.",
      passageId: "dl2-t2-01-article",
    },
  ],
};

// --- T2 Set 2: Wie digitale Bibliotheken das Lesen verändern ---
const t2Set2: LesenT2Block = {
  subtest: "lesen_t2",
  id: "dl2-t2-02-block",
  title: "Wie digitale Bibliotheken das Lesen verändern",
  instructionsDe:
    "Lesen Sie den folgenden Artikel und lösen Sie die fünf Aufgaben. Wählen Sie jeweils die richtige Antwort (a, b oder c).",
  article: {
    id: "dl2-t2-02-article",
    title: "Zwischen Papier und Bildschirm: Die Bibliothek von heute",
    body: `Früher war ein Besuch in der Stadtbibliothek mit festen Öffnungszeiten und schweren Taschen verbunden. Wer ein Buch am Sonntagabend auslesen wollte, aber vergessen hatte, es rechtzeitig zurückzubringen, musste mit Mahngebühren rechnen. Heute sieht die Realität in den meisten öffentlichen Büchereien ganz anders aus. Über digitale Verbundplattformen – im deutschsprachigen Raum häufig „Onleihe“ genannt – können Mitglieder rund um die Uhr E-Books, Hörbücher, Tageszeitungen und Fachzeitschriften direkt auf ihr Smartphone oder ihren Reader laden.

Der Komfort hat die Lesegewohnheiten deutlich verändert. Besonders Pendlerinnen und Pendler sowie Menschen mit kleiner Wohnung greifen immer häufiger zur digitalen Version. Wer im Urlaub drei dicke Romane mitnehmen möchte, trägt heute kein zusätzliches Gewicht mehr im Koffer. Außerdem endet die Leihfrist ganz automatisch: Die Datei lässt sich nach zwei oder drei Wochen einfach nicht mehr öffnen, sodass niemand mehr eine verspätete Rückgabe befürchten muss. Viele Bibliotheken bieten zudem mehrsprachige Bücher und spezielle Texte in großer Schrift für ältere oder sehbehinderte Leserinnen und Leser an.

Trotz dieses Erfolgs verschwinden gedruckte Bücher keineswegs aus den Regalen. Umfragen unter Bibliotheksnutzern zeigen, dass gerade Kinderbücher, Bildbände und Kochbücher weiterhin am liebsten auf Papier ausgeliehen werden. Viele Erwachsene sagen außerdem, dass sie am Abend nach einem langen Tag vor dem Computer bewusst eine Bildschirmpause suchen und lieber echte Seiten umblättern. Deshalb erleben viele Büchereien derzeit eine Art Wiederentdeckung als ruhige Orte zum Lernen, Arbeiten und Begegnen.

Ganz ohne Probleme verläuft der digitale Wandel allerdings nicht. Für die Bibliotheken sind die Lizenzen für neue E-Books oft deutlich teurer als der Kauf einer gedruckten Ausgabe, und manche Verlage erlauben nur eine begrenzte Zahl an Ausleihen pro Datei. Dadurch müssen Nutzer auf beliebte Bestseller manchmal mehrere Wochen warten – ganz ähnlich wie früher beim Papierbuch, wenn alle Exemplare verliehen waren. Dennoch sind sich Experten und Bibliotheksleitungen einig: Die Mischung aus analogem Treffpunkt und digitaler Ausleihe macht öffentliche Bibliotheken heute attraktiver denn je und erreicht sowohl junge Studierende als auch ältere Leserinnen und Leser.`,
  },
  items: [
    {
      id: "dl2-t2-02-q01",
      number: 1,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was beschreibt der Text als Vorteil der digitalen Ausleihe?",
      options: [
        { key: "a", text: "Man kann Medien jederzeit herunterladen und zahlt keine Mahngebühren bei Fristende." },
        { key: "b", text: "Alle digitalen Bücher dürfen für immer behalten werden." },
        { key: "c", text: "Man braucht keinen Bibliotheksausweis mehr." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
      topicTags: ["bibliotheken", "digital"],
      explanationDe:
        "Nutzer können Medien rund um die Uhr herunterladen, und die Leihfrist endet automatisch ohne Mahngebühren.",
      explanationEn:
        "Patrons can borrow 24/7 and files expire automatically so late fees are avoided.",
      evidenceQuote: "Außerdem endet die Leihfrist ganz automatisch: Die Datei lässt sich nach zwei oder drei Wochen einfach nicht mehr öffnen",
      passageId: "dl2-t2-02-article",
    },
    {
      id: "dl2-t2-02-q02",
      number: 2,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welche Zielgruppe profitiert laut dem zweiten Absatz besonders von der digitalen Schriftgröße?",
      options: [
        { key: "a", text: "Nur Schulkinder in der Grundschule." },
        { key: "b", text: "Ältere oder sehbehinderte Leserinnen und Leser." },
        { key: "c", text: "Vor allem Verlage und Buchhandlungen." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["barrierefreiheit", "lesen"],
      explanationDe:
        "Im Text werden ausdrücklich ältere oder sehbehinderte Menschen genannt.",
      explanationEn:
        "Paragraph 2 specifies older or visually impaired readers benefit from large-print digital texts.",
      evidenceQuote: "spezielle Texte in großer Schrift für ältere oder sehbehinderte Leserinnen und Leser an.",
      passageId: "dl2-t2-02-article",
    },
    {
      id: "dl2-t2-02-q03",
      number: 3,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Warum bleiben gedruckte Bücher weiterhin wichtig?",
      options: [
        { key: "a", text: "Weil E-Books auf Reisen verboten sind." },
        { key: "b", text: "Weil viele Menschen abends eine Pause vom Bildschirm möchten und bestimmte Bucharten auf Papier bevorzugen." },
        { key: "c", text: "Weil die digitalen Plattformen nachts abgeschaltet werden." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail", "nebensaetze"],
      topicTags: ["buecher", "gesundheit"],
      explanationDe:
        "Kinder-, Bild- und Kochbücher sowie der Wunsch nach einer Bildschirmpause sorgen für anhaltende Beliebtheit gedruckter Bücher.",
      explanationEn:
        "Illustrated books and the desire for a screen break keep printed books popular.",
      evidenceQuote: "dass sie am Abend nach einem langen Tag vor dem Computer bewusst eine Bildschirmpause suchen",
      passageId: "dl2-t2-02-article",
    },
    {
      id: "dl2-t2-02-q04",
      number: 4,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welches Problem haben Bibliotheken beim Kauf von E-Books?",
      options: [
        { key: "a", text: "Niemand möchte aktuelle Bestseller digital lesen." },
        { key: "b", text: "Smartphones können die Dateien nicht speichern." },
        { key: "c", text: "Digitale Lizenzen sind oft teurer und manchmal nur begrenzt ausleihbar." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["kosten", "verlage"],
      explanationDe:
        "Laut dem vierten Absatz sind E-Book-Lizenzen oft deutlich teurer als gedruckte Ausgaben, und manche Verlage begrenzen die Ausleihzahl.",
      explanationEn:
        "E-book licenses are often pricier than print copies and subject to borrowing limits.",
      evidenceQuote: "sind die Lizenzen für neue E-Books oft deutlich teurer als der Kauf einer gedruckten Ausgabe",
      passageId: "dl2-t2-02-article",
    },
    {
      id: "dl2-t2-02-q05",
      number: 5,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Wie schätzen Experten die Zukunft öffentlicher Bibliotheken ein?",
      options: [
        { key: "a", text: "Sie werden bald durch reine Online-Shops ersetzt." },
        { key: "b", text: "Sie sollten alle gedruckten Bücher innerhalb von zwei Jahren verkaufen." },
        { key: "c", text: "Gerade die Verbindung aus echtem Treffpunkt und digitaler Ausleihe macht sie attraktiv." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail", "leseverstehen_global"],
      topicTags: ["gesellschaft", "bildung"],
      explanationDe:
        "Der letzte Satz betont die Stärke der Kombination aus physischem Ort und digitalem Angebot.",
      explanationEn:
        "Experts agree that combining an in-person community hub with digital lending makes libraries more attractive than ever.",
      evidenceQuote: "Die Mischung aus analogem Treffpunkt und digitaler Ausleihe macht öffentliche Bibliotheken heute attraktiver denn je und erreicht sowohl junge Studierende als auch ältere Leserinnen und Leser.",
      passageId: "dl2-t2-02-article",
    },
  ],
};

// --- T2 Set 3: Gesund kochen im stressigen Arbeitsalltag ---
const t2Set3: LesenT2Block = {
  subtest: "lesen_t2",
  id: "dl2-t2-03-block",
  title: "Gesund kochen im stressigen Arbeitsalltag",
  instructionsDe:
    "Lesen Sie den folgenden Artikel und lösen Sie die fünf Aufgaben. Wählen Sie jeweils die richtige Antwort (a, b oder c).",
  article: {
    id: "dl2-t2-03-article",
    title: "Vorkochen statt Fast Food: Wie Berufstätige gesund durch die Woche kommen",
    body: `Wenn der Arbeitstag erst um achtzehn Uhr endet, fehlt vielen Berufstätigen schlicht die Energie, noch lange in der Küche zu stehen. Der Griff zur Tiefkühlpizza, zu einem belegten Brötchen vom Bahnhof oder zum Lieferdienst scheint dann oft die einfachste Lösung zu sein. Ernährungsberater beobachten jedoch, dass einseitiges Essen auf Dauer müde macht, wenig Konzentration fördert und das Haushaltsbudget spürbar belastet. Deshalb gewinnt ein einfacher Trick in immer mehr Wohnungen an Beliebtheit: das bewusste Vorkochen für mehrere Tage, oft auch „Meal Prep“ genannt.

Die Grundidee ist überraschend unkompliziert. Statt jeden Abend neu zu überlegen, was man kochen könnte, investieren viele Menschen am Sonntagnachmittag rund neunzig Minuten. Im Backofen gart ein großes Blech mit Paprika, Zucchini und Süßkartoffeln, während auf dem Herd Reis oder Linsen kochen und eine leichte Soße angerührt wird. Anschließend werden die Zutaten getrennt in luftdichte Glasbehälter gefüllt und im Kühlschrank gelagert. Unter der Woche lassen sich daraus jeden Tag in fünf Minuten verschiedene Mahlzeiten kombinieren – mal als warmer Teller, mal als frischer Salat fürs Büro.

Ein weiterer Vorteil zeigt sich beim Einkaufen. Wer mit einem klaren Wochenplan in den Supermarkt geht, kauft gezielter ein und wirft deutlich weniger verdorbene Lebensmittel weg. Besonders Familien berichten, dass abends weniger Stress entsteht, weil das Essen bereits fast fertig ist und alle früher gemeinsam am Tisch sitzen können. Viele Firmen unterstützen diesen Trend inzwischen sogar mit gut ausgestatteten Büroküchen, in denen mehrere Mikrowellen und ausreichend große Kühlschränke stehen.

Natürlich passt diese Methode nicht zu jedem Geschmack oder jedem Haushalt. Manche Menschen empfinden aufgewärmtes Essen als langweilig oder möchten nach einem langen Tag spontan entscheiden, worauf sie gerade Lust haben. Auch fehlt in kleinen WG-Küchen manchmal schlicht der Platz im Kühlschrank für viele Glasdosen. Ernährungsexperten empfehlen daher, es im Alltag nicht zu streng zu nehmen: Schon zwei oder drei vorbereitete Mittagessen pro Woche entlasten den Alltag erheblich, ohne die Freude am spontanen Kochen am Wochenende zu nehmen.`,
  },
  items: [
    {
      id: "dl2-t2-03-q01",
      number: 1,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welche Folgen hat häufiges Fast Food laut Ernährungsberatern?",
      options: [
        { key: "a", text: "Es verbessert den Schlaf und spart jeden Monat Strom." },
        { key: "b", text: "Es macht müde, senkt die Konzentration und kostet mehr Geld." },
        { key: "c", text: "Es führt dazu, dass man abends früher nach Hause geht." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail", "wortschatz_alltag"],
      topicTags: ["ernaehrung", "gesundheit"],
      explanationDe:
        "Im ersten Absatz nennen Ernährungsberater Müdigkeit, geringe Konzentration und höhere Kosten.",
      explanationEn:
        "Nutritionists say one-sided fast food causes fatigue, lower focus, and higher food spending.",
      evidenceQuote: "dass einseitiges Essen auf Dauer müde macht, wenig Konzentration fördert und das Haushaltsbudget spürbar belastet.",
      passageId: "dl2-t2-03-article",
    },
    {
      id: "dl2-t2-03-q02",
      number: 2,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Wie funktioniert „Meal Prep“ im beschriebenen Beispiel?",
      options: [
        { key: "a", text: "Man bereitet am Sonntag Grundzutaten vor und kombiniert sie unter der Woche neu." },
        { key: "b", text: "Man kocht jeden Morgen um fünf Uhr ein Drei-Gänge-Menü." },
        { key: "c", text: "Man bestellt alle Mahlzeiten für sieben Tage bei einem Lieferdienst." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["kochen", "alltag"],
      explanationDe:
        "Am Sonntagnachmittag werden Gemüse, Reis oder Linsen vorgekocht und getrennt aufbewahrt, um sie flexibel zu kombinieren.",
      explanationEn:
        "People cook base ingredients on Sunday afternoon and mix them into varied meals during the week.",
      evidenceQuote: "Unter der Woche lassen sich daraus jeden Tag in fünf Minuten verschiedene Mahlzeiten kombinieren",
      passageId: "dl2-t2-03-article",
    },
    {
      id: "dl2-t2-03-q03",
      number: 3,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welcher Vorteil beim Einkaufen wird im dritten Absatz genannt?",
      options: [
        { key: "a", text: "Man kauft gezielter ein und wirft weniger Lebensmittel weg." },
        { key: "b", text: "Supermärkte geben allen Kunden mit Wochenplan einen Rabatt." },
        { key: "c", text: "Man muss nur noch einmal im Monat einkaufen gehen." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["einkaufen", "nachhaltigkeit"],
      explanationDe:
        "Ein fester Wochenplan verhindert Spontankäufe und reduziert Lebensmittelverschwendung.",
      explanationEn:
        "Shopping with a weekly plan leads to more targeted purchases and less food waste.",
      evidenceQuote: "kauft gezielter ein und wirft deutlich weniger verdorbene Lebensmittel weg.",
      passageId: "dl2-t2-03-article",
    },
    {
      id: "dl2-t2-03-q04",
      number: 4,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Wie unterstützen manche Arbeitgeber ihre Beschäftigten?",
      options: [
        { key: "a", text: "Sie bezahlen allen Angestellten sonntags einen Kochkurs." },
        { key: "b", text: "Sie bieten gut ausgestattete Büroküchen mit Kühlschränken und Mikrowellen." },
        { key: "c", text: "Sie verbieten mitgebrachtes Essen aus Sicherheitsgründen." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail", "wortschatz_beruf"],
      topicTags: ["arbeit", "essen"],
      explanationDe:
        "Im dritten Absatz steht, dass Unternehmen Büroküchen mit mehreren Mikrowellen und großen Kühlschränken bereitstellen.",
      explanationEn:
        "Some employers provide office kitchens equipped with microwaves and large fridges.",
      evidenceQuote: "in denen mehrere Mikrowellen und ausreichend große Kühlschränke stehen.",
      passageId: "dl2-t2-03-article",
    },
    {
      id: "dl2-t2-03-q05",
      number: 5,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was raten Experten Menschen, die nicht die ganze Woche vorkochen möchten?",
      options: [
        { key: "a", text: "Mit nur zwei oder drei vorbereiteten Mahlzeiten pro Woche zu starten." },
        { key: "b", text: "Ganz auf warmes Mittagessen zu verzichten." },
        { key: "c", text: "Jeden Abend ausschließlich rohes Gemüse zu essen." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail", "infinitiv_mit_zu"],
      topicTags: ["tipps", "gesundheit"],
      explanationDe:
        "Experten empfehlen einen entspannten Einstieg mit wenigen vorbereiteten Mittagessen pro Woche.",
      explanationEn:
        "Experts advise keeping it flexible with just two or three prepped lunches per week.",
      evidenceQuote: "Schon zwei oder drei vorbereitete Mittagessen pro Woche entlasten den Alltag erheblich",
      passageId: "dl2-t2-03-article",
    },
  ],
};

// --- T2 Set 4: Barrierefreie Städte für Jung und Alt ---
const t2Set4: LesenT2Block = {
  subtest: "lesen_t2",
  id: "dl2-t2-04-block",
  title: "Barrierefreie Städte für Jung und Alt",
  instructionsDe:
    "Lesen Sie den folgenden Artikel und lösen Sie die fünf Aufgaben. Wählen Sie jeweils die richtige Antwort (a, b oder c).",
  article: {
    id: "dl2-t2-04-article",
    title: "Stufenlos durch die Stadt: Warum Barrierefreiheit allen nützt",
    body: `Wenn in einer Stadt über Barrierefreiheit gesprochen wird, denken viele zuerst an Menschen im Rollstuhl. Doch Stadtplanerinnen und Stadtplaner betonen heute, dass stufenlose Wege, breite Gehsteige und klare Orientierungssysteme weit mehr Gruppen helfen. Eltern mit Kinderwagen, Reisende mit schwerem Rollkoffer, ältere Menschen mit Rollator oder Verletzte auf Krücken profitieren jeden Tag von denselben Verbesserungen. Eine barrierefreie Umgebung bedeutet deshalb nicht nur Rücksicht auf eine Minderheit, sondern mehr Lebensqualität für die gesamte Bevölkerung.

Ein gutes Beispiel für gelungene Veränderungen findet sich in der österreichischen Stadt Salzburg. In den letzten fünf Jahren wurden über hundert Bushaltestellen umgebaut. Hohe Bordsteine erlauben jetzt ein ebenes Einsteigen ohne störende Lücke zwischen Gehweg und Fahrzeug. Gleichzeitig wurden neue Ansagen und besonders kontrastreiche Bildschirme installiert, damit auch sehbehinderte oder ortsfremde Fahrgäste sofort erkennen, wann ihr Bus kommt. In historischen Straßen mit altem Kopfsteinpflaster war das nicht einfach: Um den Charakter der Altstadt zu schützen, verlegte man spezielle glatte Natursteinplatten als schmale Spuren für Räder und Rollstühle.

Trotz solcher Fortschritte bleiben im Alltag noch zahlreiche Hindernisse bestehen. Oft sind es nicht die großen Bauwerke, sondern kleine Dinge, die den Weg versperren: falsch geparkte E-Scooter auf dem Gehweg, zu schmale Türen in älteren Bäckereien oder defekte Aufzüge in Bahnhöfen. Wenn ein Lift am Bahnhof tagelang ausfällt, kommen manche Fahrgäste schlicht nicht auf ihren Bahnsteig. Behindertenverbände fordern deshalb nicht nur bessere Neubauten, sondern auch schnellere Reparaturen und konsequente Kontrollen durch die Städte.

Wichtige Unterstützung kommt inzwischen auch von Freiwilligen, Vereinen und modernen digitalen Karten. Über kostenlose Apps tragen Nutzerinnen und Nutzer weltweit gemeinsam ein, welche Cafés eine Rampe haben, wo es barrierefreie Toiletten gibt und welcher Aufzug gerade außer Betrieb ist. Manche Städte ergänzen diese Daten bereits direkt auf ihren eigenen Internetseiten und informieren rechtzeitig über Baustellen. So können Menschen ihren Weg wesentlich entspannter planen, bevor sie das Haus verlassen – und entdecken dabei oft neue Lieblingsorte, die für alle wirklich offenstehen.`,
  },
  items: [
    {
      id: "dl2-t2-04-q01",
      number: 1,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was ist die Kernaussage des ersten Absatzes?",
      options: [
        { key: "a", text: "Stufenlose Eingänge sind nur in Neubaugebieten sinnvoll." },
        { key: "b", text: "Barrierefreie Wege erleichtern sehr vielen verschiedenen Menschen den Alltag." },
        { key: "c", text: "Nur Rollstuhlfahrerinnen und Rollstuhlfahrer nutzen Rampen." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_global", "leseverstehen_detail"],
      topicTags: ["barrierefreiheit", "stadt"],
      explanationDe:
        "Im ersten Absatz wird betont, dass neben Rollstuhlfahrenden auch Eltern, Reisende, Ältere und Verletzte profitieren.",
      explanationEn:
        "Paragraph 1 emphasizes that barrier-free design benefits many groups, including parents, travelers, seniors, and injured people.",
      evidenceQuote: "Eine barrierefreie Umgebung bedeutet deshalb nicht nur Rücksicht auf eine Minderheit, sondern mehr Lebensqualität für die gesamte Bevölkerung.",
      passageId: "dl2-t2-04-article",
    },
    {
      id: "dl2-t2-04-q02",
      number: 2,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Wie hat Salzburg das Problem mit dem historischen Kopfsteinpflaster gelöst?",
      options: [
        { key: "a", text: "Man hat die gesamte Altstadt für Fußgänger gesperrt." },
        { key: "b", text: "Man hat alle alten Steine durch schwarzen Asphalt ersetzt." },
        { key: "c", text: "Man hat glatte Natursteinspuren verlegt, um das Stadtbild zu bewahren." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["stadtplanung", "oesterreich"],
      explanationDe:
        "Zum Schutz der Altstadt wurden schmale, glatte Natursteinplatten als Fahrspuren eingesetzt.",
      explanationEn:
        "Salzburg installed smooth natural stone strips to preserve the historic look while easing rolling access.",
      evidenceQuote: "verlegte man spezielle glatte Natursteinplatten als schmale Spuren für Räder und Rollstühle.",
      passageId: "dl2-t2-04-article",
    },
    {
      id: "dl2-t2-04-q03",
      number: 3,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Welche alltäglichen Hindernisse nennt der dritte Absatz?",
      options: [
        { key: "a", text: "Zu viele Ampeln und zu breite Fahrradwege." },
        { key: "b", text: "Abgestellte E-Scooter, enge Ladentüren und kaputte Bahnhofsaufzüge." },
        { key: "c", text: "Fehlende Parkplätze für große Lieferwagen." },
      ],
      answer: "b",
      grammarTags: ["leseverstehen_detail", "adjektivdeklination"],
      topicTags: ["verkehr", "alltag"],
      explanationDe:
        "Im dritten Absatz werden falsch geparkte E-Scooter, schmale Türen und defekte Aufzüge genannt.",
      explanationEn:
        "Paragraph 3 cites misparked e-scooters, narrow bakery doors, and broken station elevators.",
      evidenceQuote: "falsch geparkte E-Scooter auf dem Gehweg, zu schmale Türen in älteren Bäckereien oder defekte Aufzüge in Bahnhöfen.",
      passageId: "dl2-t2-04-article",
    },
    {
      id: "dl2-t2-04-q04",
      number: 4,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Was fordern Behindertenverbände von den Städten?",
      options: [
        { key: "a", text: "Weniger Neubauten und niedrigere Buspreise." },
        { key: "b", text: "Dass alle Cafés auf eine Webseite verzichten." },
        { key: "c", text: "Schnellere Reparaturen und strengere Kontrollen im öffentlichen Raum." },
      ],
      answer: "c",
      grammarTags: ["leseverstehen_detail"],
      topicTags: ["gesellschaft", "politik"],
      explanationDe:
        "Neben besseren Neubauten wünschen sich die Verbände raschere Reparaturen und regelmäßige Kontrollen.",
      explanationEn:
        "Associations call for faster repairs and consistent municipal inspections.",
      evidenceQuote: "sondern auch schnellere Reparaturen und konsequente Kontrollen durch die Städte.",
      passageId: "dl2-t2-04-article",
    },
    {
      id: "dl2-t2-04-q05",
      number: 5,
      subtest: "lesen_t2",
      realmId: 4,
      prompt: "Wobei helfen die im vierten Absatz beschriebenen kostenlosen Apps?",
      options: [
        { key: "a", text: "Sie zeigen aktuelle Infos über Rampen, Toiletten und funktionierende Aufzüge." },
        { key: "b", text: "Sie reservieren automatisch Tische in günstigen Restaurants." },
        { key: "c", text: "Sie bestellen kostenlose Taxis für ältere Fahrgäste." },
      ],
      answer: "a",
      grammarTags: ["leseverstehen_detail", "indirekte_fragen"],
      topicTags: ["apps", "orientierung"],
      explanationDe:
        "Nutzer tragen gemeinsam ein, wo es Rampen oder barrierefreie Toiletten gibt und ob Aufzüge funktionieren.",
      explanationEn:
        "The apps crowdsource up-to-date information on ramps, accessible restrooms, and elevator outages.",
      evidenceQuote: "welche Cafés eine Rampe haben, wo es barrierefreie Toiletten gibt und welcher Aufzug gerade außer Betrieb ist.",
      passageId: "dl2-t2-04-article",
    },
  ],
};

// =============================================================================
// LESEN TEIL 3 — 3 Sets (30 Items, EXACTLY 2 "x" per set)
// =============================================================================

// --- T3 Set 1: Wohnen, Umzug & Nachbarschaftshilfe ---
const t3Set1Ads = [
  {
    id: "dl2-t3-01-ad-a",
    label: "a",
    title: "Umzugsservice „Starke Hände“ – Festpreis",
    body: "Sie planen einen Wohnungswechsel in Köln oder Umgebung? Unser erfahrenes Team bringt einen großen Transporter, Decken und Sackkarren mit. Auf Wunsch bauen wir Ihre Möbel fachgerecht ab und wieder auf. Auch kurzfristige Termine am Samstag sind ohne Aufpreis möglich. Kostenlose Besichtigung oder schnelle Beratung per WhatsApp. Transparente Festpreise ohne versteckte Kosten – fordern Sie jetzt Ihr Angebot an!",
  },
  {
    id: "dl2-t3-01-ad-b",
    label: "b",
    title: "WG-Zimmer in ruhiger Altbauwohnung",
    body: "Ab dem ersten Oktober wird in unserer sonnigen Dreier-WG in München-Sendling ein helles Zimmer mit zwanzig Quadratmetern frei. Die Wohnung besitzt eine moderne Einbauküche, ein Bad mit Wanne und einen großen Südbalkon. Wir sind zwei Berufstätige und suchen eine ordentliche, ruhige Mitbewohnerin ab fünfundzwanzig Jahren. Warmmiete: sechshundertsiebzig Euro inklusive WLAN. Besichtigungen finden diese Woche nach Vereinbarung abends statt.",
  },
  {
    id: "dl2-t3-01-ad-c",
    label: "c",
    title: "Nachbarschaftshilfe im Westend",
    body: "Brauchen Sie Unterstützung beim Einkaufen, beim Ausfüllen von Formularen oder bei kleinen Arbeiten im Garten? Unser gemeinnütziger Verein vermittelt zuverlässige Helferinnen und Helfer aus Ihrem eigenen Stadtviertel. Alle Einsätze sind kostenlos oder gegen eine freiwillige kleine Spende möglich. Sprechzeiten sind jeden Dienstag und Donnerstag von zehn bis dreizehn Uhr im Stadtteilbüro. Wir freuen uns auch über neue Freiwillige!",
  },
  {
    id: "dl2-t3-01-ad-d",
    label: "d",
    title: "Möbeltransporter selbst mieten – stundenweise",
    body: "Sie wollen Ihr Sofa oder einen neuen Schrank selbst abholen? Bei uns mieten Sie moderne Transporter in drei Größen schon ab neunundzwanzig Euro pro Stunde inklusive hundert Freikilometern. Ein normaler Führerschein der Klasse B reicht völlig aus. Die Abholung erfolgt flexibel rund um die Uhr über unsere Smartphone-App an vier Stationen in Hamburg. Versicherungsoptionen und Spanngurte können Sie direkt online dazubuchen.",
  },
  {
    id: "dl2-t3-01-ad-e",
    label: "e",
    title: "Zuverlässiger Schlüsseldienst – Tag und Nacht",
    body: "Ausgesperrt oder Schlüssel im Schloss abgebrochen? Unser regionaler Fachbetrieb öffnet zugefallene Wohnungstüren in der Regel innerhalb von dreißig Minuten – sauber und meist ohne Beschädigung. Wir arbeiten mit klaren Pauschalpreisen, die wir Ihnen bereits am Telefon nennen. Neben dem Notdienst beraten wir Eigentümer auch kostenlos zum Einbau moderner Sicherheitsschlösser und einbruchhemmender Fensterbeschläge in ganz Hannover.",
  },
  {
    id: "dl2-t3-01-ad-f",
    label: "f",
    title: "Haushaltsauflösung & Entrümpelung",
    body: "Wenn der Keller voll ist oder eine Wohnung nach einem Umzug leer geräumt werden muss, helfen wir schnell und diskret. Wir sortieren brauchbare Möbel und Bücher aus, spenden gut erhaltene Stücke an soziale Kaufhäuser und entsorgen den Rest umweltgerecht. Auf Wunsch übergeben wir die Räume komplett besenrein an Ihren Vermieter. Rufen Sie uns für einen kostenlosen Besichtigungstermin im Rhein-Main-Gebiet an.",
  },
  {
    id: "dl2-t3-01-ad-g",
    label: "g",
    title: "Helle 2-Zimmer-Wohnung mit Gartenanteil",
    body: "In einem gepflegten Vierfamilienhaus am Stadtrand von Graz vermieten wir ab sofort eine renovierte Zweizimmerwohnung mit achtundfünfzig Quadratmetern. Highlight ist die überdachte Terrasse mit kleinem eigenen Gartenstück sowie ein eigener Stellplatz direkt vor der Tür. Haustiere wie kleine Hunde oder Katzen sind nach Absprache herzlich willkommen. Miete inklusive Betriebskosten: achthundertzwanzig Euro. Ideal für Paare oder Einzelpersonen mit ruhigem Lebensstil.",
  },
  {
    id: "dl2-t3-01-ad-h",
    label: "h",
    title: "Reinigungsservice „Glanzpunkt“ für Privat",
    body: "Keine Zeit für den wöchentlichen Hausputz oder die Endreinigung vor der Wohnungsübergabe? Unsere festangestellten, versicherten Reinigungskräfte übernehmen Fenster, Böden, Bäder und Küchen zu fairen Stundenpreisen. Alle umweltfreundlichen Reinigungsmittel bringen wir natürlich selbst mit. Regelmäßige Haushaltsreinigung ist ab zwei Stunden pro Termin buchbar. Für Übergaben erstellen wir Ihnen auf Wunsch eine feste Abnahmegarantie gegenüber der Hausverwaltung.",
  },
  {
    id: "dl2-t3-01-ad-i",
    label: "i",
    title: "Lagerboxen sicher & trocken mieten",
    body: "Sie renovieren Ihre Wohnung oder ziehen für ein Jahr ins Ausland? In unserem modernen Self-Storage-Zentrum in Zürich mieten Sie saubere, beheizte Lagerabteile von zwei bis zwanzig Quadratmetern. Der Zugang ist täglich zwischen sechs und zweiundzwanzig Uhr per persönlichem Code möglich. Ihre Sachen sind rund um die Uhr alarmgesichert und versichert. Kurze Kündigungsfristen von nur zwei Wochen geben Ihnen volle Flexibilität.",
  },
  {
    id: "dl2-t3-01-ad-j",
    label: "j",
    title: "Hausmeister- & Kleinreparaturservice",
    body: "Der Wasserhahn tropft, eine Gardinenstange muss gebohrt werden oder das Türschloss klemmt? Unser gelernter Schreiner kümmert sich zuverlässig um kleine Reparaturen in Wohnung, Haus und Garten. Außerdem übernehmen wir für Wohngemeinschaften und Eigentümer den Winterdienst, die Rasenpflege und die Treppenhausreinigung. Faire Abrechnung im Viertelstundentakt, inklusive kurzer Anfahrtspauschale. Termine sind meistens schon innerhalb von drei Werktagen verfügbar.",
  },
  {
    id: "dl2-t3-01-ad-k",
    label: "k",
    title: "Möbelbörse „Zweite Chance“",
    body: "Suchen Sie einen günstigen Esstisch, ein Bücherregal oder eine gebrauchte Waschmaschine mit Garantie? In unserer großen Halle in Leipzig finden Sie täglich geprüfte Möbel und Elektrogeräte zu kleinen Preisen. Wer selbst gut erhaltene Stücke abgeben möchte, kann einfach Fotos schicken – bei Bedarf holen wir Spenden kostenlos direkt an Ihrer Haustür ab. Der gesamte Erlös unterstützt lokale Jugend- und Nachbarschaftsprojekte.",
  },
  {
    id: "dl2-t3-01-ad-l",
    label: "l",
    title: "Mietrechtsberatung für Mitglieder",
    body: "Haben Sie Fragen zu Ihrer Nebenkostenabrechnung, zu einer geplanten Mieterhöhung oder zu Schimmel in der Wohnung? Unsere erfahrenen Fachanwältinnen und Fachanwälte prüfen Ihre Verträge verständlich und vertreten Sie bei Bedarf auch schriftlich gegenüber dem Vermieter. Die Beratung ist sowohl telefonisch als auch persönlich in unserer Beratungsstelle möglich. Mit einer Jahresmitgliedschaft von achtundvierzig Euro sind sämtliche Erstgespräche bereits abgedeckt.",
  },
];

const t3Set1Options: TextOption[] = [
  ...t3Set1Ads.map((ad) => ({ key: ad.label, text: `Anzeige ${ad.label}: ${ad.title}` })),
  { key: "x", text: "Keine Anzeige passt." },
];

const t3Set1: LesenT3Block = {
  subtest: "lesen_t3",
  id: "dl2-t3-01-block",
  title: "Wohnen, Umzug & Nachbarschaftshilfe",
  instructionsDe:
    "Lesen Sie die zehn Situationen und die zwölf Anzeigen (a–l). Welche Anzeige passt zu welcher Situation? Für eine Situation gibt es nicht immer eine passende Anzeige. Markieren Sie in diesem Fall „x“ (Keine Anzeige passt.).",
  ads: t3Set1Ads,
  items: [
    {
      id: "dl2-t3-01-q01",
      number: 1,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie haben eine Wohnung in Köln gemietet und suchen Profis, die beim Umzug auch Ihre Schränke ab- und aufbauen.",
      options: t3Set1Options,
      answer: "a",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
      topicTags: ["umzug", "wohnen"],
      explanationDe:
        "Anzeige (a) bietet Umzüge in Köln mit Möbelabbau und -aufbau zum Festpreis an.",
      explanationEn:
        "Ad (a) offers moving services in Cologne including disassembling and reassembling furniture.",
      evidenceQuote: "Auf Wunsch bauen wir Ihre Möbel fachgerecht ab und wieder auf.",
      passageId: "dl2-t3-01-ad-a",
    },
    {
      id: "dl2-t3-01-q02",
      number: 2,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ihre Freundin sucht in Hamburg für drei Stunden ein Auto, um selbst ein neues Sofa zu transportieren.",
      options: t3Set1Options,
      answer: "d",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["transport", "mieten"],
      explanationDe:
        "Bei Anzeige (d) kann man in Hamburg Transporter stundenweise mit normalem Führerschein mieten.",
      explanationEn:
        "Ad (d) lets drivers rent moving vans by the hour in Hamburg via app.",
      evidenceQuote: "Sie wollen Ihr Sofa oder einen neuen Schrank selbst abholen? Bei uns mieten Sie moderne Transporter in drei Größen",
      passageId: "dl2-t3-01-ad-d",
    },
    {
      id: "dl2-t3-01-q03",
      number: 3,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ein älterer Nachbar braucht kostenlos Hilfe beim Ausfüllen eines wichtigen Formulars.",
      options: t3Set1Options,
      answer: "c",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["nachbarschaft", "hilfe"],
      explanationDe:
        "Anzeige (c) vermittelt ehrenamtliche Helfer aus dem Viertel, auch für Formulare.",
      explanationEn:
        "Ad (c) offers free neighborhood volunteer assistance including help with forms.",
      evidenceQuote: "Brauchen Sie Unterstützung beim Einkaufen, beim Ausfüllen von Formularen",
      passageId: "dl2-t3-01-ad-c",
    },
    {
      id: "dl2-t3-01-q04",
      number: 4,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie gehen für zehn Monate beruflich ins Ausland und möchten Ihre Möbel sicher und beheizt unterstellen.",
      options: t3Set1Options,
      answer: "i",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["lager", "wohnen"],
      explanationDe:
        "Anzeige (i) vermietet beheizte, alarmgesicherte Lagerabteile mit flexibler Kündigung.",
      explanationEn:
        "Ad (i) rents secure, heated storage units ideal for a stay abroad.",
      evidenceQuote: "Sie renovieren Ihre Wohnung oder ziehen für ein Jahr ins Ausland? In unserem modernen Self-Storage-Zentrum",
      passageId: "dl2-t3-01-ad-i",
    },
    {
      id: "dl2-t3-01-q05",
      number: 5,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie haben eine unerwartet hohe Nebenkostenabrechnung erhalten und brauchen rechtlichen Rat.",
      options: t3Set1Options,
      answer: "l",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_alltag"],
      topicTags: ["mietrecht", "beratung"],
      explanationDe:
        "Anzeige (l) bietet Mietrechtsberatung genau zu Fragen wie Nebenkostenabrechnung oder Mieterhöhung.",
      explanationEn:
        "Ad (l) provides tenant legal advice covering utility bills and rent increases.",
      evidenceQuote: "Haben Sie Fragen zu Ihrer Nebenkostenabrechnung, zu einer geplanten Mieterhöhung",
      passageId: "dl2-t3-01-ad-l",
    },
    {
      id: "dl2-t3-01-q06",
      number: 6,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie suchen einen privaten Malerbetrieb, der Ihr Wohnzimmer am Wochenende komplett neu streicht.",
      options: t3Set1Options,
      answer: "x",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["renovieren", "handwerk"],
      explanationDe:
        "Keine der zwölf Anzeigen bietet Malerarbeiten für ein Wohnzimmer an. Daher ist (x) richtig.",
      explanationEn:
        "None of the twelve ads offer residential painting services, so (x) is correct.",
      evidenceQuote: "einen privaten Malerbetrieb, der Ihr Wohnzimmer am Wochenende komplett neu streicht.",
    },
    {
      id: "dl2-t3-01-q07",
      number: 7,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ein Paar mit kleinem Hund sucht eine ruhige Zweizimmerwohnung mit Garten in Graz.",
      options: t3Set1Options,
      answer: "g",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["wohnung", "haustiere"],
      explanationDe:
        "Anzeige (g) vermietet eine Zweizimmerwohnung mit Garten in Graz, in der kleine Hunde erlaubt sind.",
      explanationEn:
        "Ad (g) lists a two-room apartment with a garden in Graz where small dogs are welcome.",
      evidenceQuote: "Haustiere wie kleine Hunde oder Katzen sind nach Absprache herzlich willkommen.",
      passageId: "dl2-t3-01-ad-g",
    },
    {
      id: "dl2-t3-01-q08",
      number: 8,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "In Ihrer Küche tropft der Wasserhahn und eine Gardinenstange soll angebracht werden.",
      options: t3Set1Options,
      answer: "j",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["reparatur", "haushalt"],
      explanationDe:
        "Anzeige (j) bietet einen zuverlässigen Hausmeisterservice genau für solche Kleinreparaturen.",
      explanationEn:
        "Ad (j) offers handyman repairs including dripping faucets and curtain rods.",
      evidenceQuote: "Der Wasserhahn tropft, eine Gardinenstange muss gebohrt werden",
      passageId: "dl2-t3-01-ad-j",
    },
    {
      id: "dl2-t3-01-q09",
      number: 9,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie ziehen aus und suchen jemanden, der die Wohnung vor der Übergabe gründlich putzt.",
      options: t3Set1Options,
      answer: "h",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["reinigung", "umzug"],
      explanationDe:
        "Anzeige (h) übernimmt Endreinigungen vor der Wohnungsübergabe inklusive Abnahmegarantie.",
      explanationEn:
        "Ad (h) handles move-out cleaning with a handover guarantee.",
      evidenceQuote: "oder die Endreinigung vor der Wohnungsübergabe? Unsere festangestellten, versicherten Reinigungskräfte",
      passageId: "dl2-t3-01-ad-h",
    },
    {
      id: "dl2-t3-01-q10",
      number: 10,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie möchten eine neue Einbauküche auf Maß planen lassen und direkt finanzieren.",
      options: t3Set1Options,
      answer: "x",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["kueche", "einkaufen"],
      explanationDe:
        "Keine Anzeige bietet die Planung und Finanzierung einer neuen Einbauküche an. Deshalb ist (x) richtig.",
      explanationEn:
        "None of the twelve ads offer custom kitchen planning or financing, so (x) is correct.",
      evidenceQuote: "eine neue Einbauküche auf Maß planen lassen und direkt finanzieren.",
    },
  ],
};

// --- T3 Set 2: Weiterbildung, IT-Kurse & Zertifikate ---
const t3Set2Ads = [
  {
    id: "dl2-t3-02-ad-a",
    label: "a",
    title: "Excel & Tabellenkalkulation für den Beruf",
    body: "Sicher arbeiten mit Formeln, Diagrammen und Pivot-Tabellen! Unser praxisnaher Abendkurs an der Volkshochschule Wien richtet sich an Berufstätige mit Grundkenntnissen. An sechs Terminen (immer mittwochs, achtzehn bis einundzwanzig Uhr) üben Sie an realistischen Bürobeispielen am eigenen Laptop oder Schulungsgerät. Teilnahmezertifikat inklusive. Die Kursgebühr von zweihundertvierzig Euro kann oft vom Arbeitgeber übernommen oder steuerlich abgesetzt werden. Maximal zehn Personen pro Gruppe.",
  },
  {
    id: "dl2-t3-02-ad-b",
    label: "b",
    title: "Python-Grundkurs – Live Online",
    body: "Einstieg in die Programmierung ganz ohne Vorkenntnisse! In diesem achtwöchigen Live-Webinar lernen Sie Schritt für Schritt die Grundlagen von Python, Datenverarbeitung und kleinen Automatisierungen. Jeden Dienstag- und Donnerstagabend erklärt ein erfahrener Softwareentwickler alle Beispiele live und beantwortet Fragen im Chat. Sämtliche Aufzeichnungen bleiben sechs Monate abrufbar. Preis: dreihundertneunzig Euro inklusive Übungsaufgaben und Abschlussprojekt für Ihr Portfolio.",
  },
  {
    id: "dl2-t3-02-ad-c",
    label: "c",
    title: "Vorbereitung auf die telc-B2-Prüfung",
    body: "Sie haben bereits gute B1-Kenntnisse und möchten bald die Prüfung telc Deutsch B2 bestehen? Unser Intensivkurs am Samstagvormittag trainiert gezielt Lesen, Hören, Sprachbausteine, Schreiben und den mündlichen Prüfungsteil. In kleinen Gruppen mit höchstens acht Teilnehmenden simulieren wir zweimal den echten Prüfungsablauf mit ausführlichem Einzel-Feedback. Start ist jeden Monat im Sprachzentrum Frankfurt. Prüfungsanmeldung ist direkt über unser Sekretariat möglich.",
  },
  {
    id: "dl2-t3-02-ad-d",
    label: "d",
    title: "Buchhaltung Kompakt mit Zertifikat",
    body: "Bereiten Sie sich optimal auf Aufgaben in Verwaltung und Rechnungswesen vor. In vier Wochenenden lernen Sie laufende Geschäftsfälle zu buchen, Rechnungen zu prüfen und Monatsabschlüsse vorzubereiten. Der Kurs kombiniert Präsenzunterricht in Stuttgart mit praktischen Übungen in einer gängigen Buchhaltungssoftware. Nach einer kurzen Abschlussprüfung erhalten Sie ein anerkanntes Zertifikat der Wirtschaftsakademie. Für Arbeitssuchende ist eine Förderung über Bildungsgutschein möglich.",
  },
  {
    id: "dl2-t3-02-ad-e",
    label: "e",
    title: "Cyber-Sicherheit im Büroalltag",
    body: "Wie erkennt man gefälschte E-Mails, schützt Kundendaten und nutzt sichere Passwörter? Dieses eintägige Seminar in Zürich richtet sich an alle Büroangestellten ohne technisches Studium. Unsere IT-Sicherheitsexpertin zeigt anschauliche Fallbeispiele aus kleinen und mittleren Betrieben und gibt eine Checkliste für den eigenen Arbeitsplatz mit. Beginn ist um neun Uhr, Ende um sechzehn Uhr dreißig inklusive Mittagspause, Kaffee und Seminarunterlagen.",
  },
  {
    id: "dl2-t3-02-ad-f",
    label: "f",
    title: "Präsentationstraining & sicheres Auftreten",
    body: "Lampenfieber vor Meetings oder Kundengesprächen? In unserem zweitägigen Workshop in Berlin lernen Sie, Vorträge klar aufzubauen, Ihre Stimme wirkungsvoll einzusetzen und sicher auf kritische Fragen zu reagieren. Durch kurze Videoaufnahmen und freundliches Feedback in der Gruppe erkennen Sie sofort Ihre Stärken. Ideal für Teamleitungen, Projektmitarbeiter und alle, die im Beruf überzeugender sprechen möchten. Nächster Termin: sechzehnter und siebzehnter Mai.",
  },
  {
    id: "dl2-t3-02-ad-g",
    label: "g",
    title: "Webdesign mit WordPress für Einsteiger",
    body: "Erstellen Sie Ihre erste eigene Firmen- oder Vereinswebsite ganz ohne komplizierten Code! An einem intensiven Wochenende im Medienhaus Dortmund richten Sie Schritt für Schritt Ihr Layout ein, binden Bilder rechtssicher ein und lernen die Grundlagen der Suchmaschinenoptimierung. Ein eigener Laptop sollte mitgebracht werden. Am Sonntagabend geht Ihre fertige Testseite online. Kurskosten: hundertachtzig Euro inklusive zwölf Wochen E-Mail-Support bei Fragen.",
  },
  {
    id: "dl2-t3-02-ad-h",
    label: "h",
    title: "Erste-Hilfe-Kurs für den Betrieb",
    body: "Braucht Ihre Firma zertifizierte Ersthelfer oder benötigen Sie einen aktuellen Nachweis für den Führerschein? Unser anerkanntes Ausbildungszentrum in München bietet jede Woche eintägige Kurse von acht Uhr dreißig bis sechzehn Uhr dreißig an. Auf dem Programm stehen Wundversorgung, stabile Seitenlage und Wiederbelebung mit modernen Übungspuppen. Bei betrieblichen Anmeldungen rechnen wir direkt mit der zuständigen Berufsgenossenschaft ab. Parkplätze befinden sich direkt hinter dem Gebäude.",
  },
  {
    id: "dl2-t3-02-ad-i",
    label: "i",
    title: "Bildbearbeitung mit modernen Tools (Abendkurs)",
    body: "Möchten Sie Produktfotos für den Online-Shop, Flyer oder Social-Media-Beiträge selbst professionell gestalten? In vier Abendterminen in Nürnberg zeigen wir Ihnen verständlich, wie Sie Farben korrigieren, Hintergründe entfernen und Texte ansprechend anordnen. Vorkenntnisse in Designprogrammen sind nicht erforderlich. Sie arbeiten in einem hellen Seminarraum an aktuellen Computern und nehmen am Ende Ihre eigenen fertigen Vorlagen auf einem USB-Stick mit nach Hause.",
  },
  {
    id: "dl2-t3-02-ad-j",
    label: "j",
    title: "Projektmanagement agil & klassisch",
    body: "Projekte pünktlich und im Budget abschließen: Unser berufsbegleitender Fernlehrgang vermittelt Ihnen Zeitplanung, Risikomanagement sowie moderne agile Methoden wie Scrum und Kanban. Sie lernen völlig flexibel in Ihrem eigenen Tempo über unser Online-Portal und treffen sich einmal pro Monat freiwillig zu einem virtuellen Austausch. Nach erfolgreichem Abschluss erhalten Sie ein Diplomzeugnis, das sich hervorragend für den nächsten Karriereschritt eignet.",
  },
  {
    id: "dl2-t3-02-ad-k",
    label: "k",
    title: "Individuelles Englisch-Training für das Büro",
    body: "Telefonate mit internationalen Kunden sicher führen und professionelle E-Mails schreiben: Unser Sprachtrainer mit Muttersprache Englisch kommt direkt zu Ihnen ins Unternehmen oder unterrichtet per Videokonferenz. Die Inhalte werden exakt an Ihre Branche – etwa Einkauf, Logistik oder IT – angepasst. Flexible Pakete ab zehn Unterrichtseinheiten ohne lange Vertragsbindung. Vereinbaren Sie jetzt eine kostenlose dreißigminütige Einstufung und Probestunde.",
  },
  {
    id: "dl2-t3-02-ad-l",
    label: "l",
    title: "Laptop- und Smartphone-Sprechstunde 60+",
    body: "Sie haben ein neues Gerät bekommen und wünschen sich verständliche Hilfe im kleinen Kreis? Jeden Freitagnachmittag beantworten wir in der Stadtbibliothek Salzburg geduldig Ihre persönlichen Fragen – von sicheren Einstellungen bis zum Sortieren von Urlaubsfotos. Bitte bringen Sie Ihr eigenes Handy oder Tablet geladen mit. Die Teilnahme ist komplett kostenfrei und erfordert keine vorherige Anmeldung. Ein kleines Café lädt anschließend zum Austausch ein.",
  },
];

const t3Set2Options: TextOption[] = [
  ...t3Set2Ads.map((ad) => ({ key: ad.label, text: `Anzeige ${ad.label}: ${ad.title}` })),
  { key: "x", text: "Keine Anzeige passt." },
];

const t3Set2: LesenT3Block = {
  subtest: "lesen_t3",
  id: "dl2-t3-02-block",
  title: "Weiterbildung, IT-Kurse & Zertifikate",
  instructionsDe:
    "Lesen Sie die zehn Situationen und die zwölf Anzeigen (a–l). Welche Anzeige passt zu welcher Situation? Für eine Situation gibt es nicht immer eine passende Anzeige. Markieren Sie in diesem Fall „x“ (Keine Anzeige passt.).",
  ads: t3Set2Ads,
  items: [
    {
      id: "dl2-t3-02-q01",
      number: 1,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie möchten nach der Arbeit in Wien lernen, wie man Pivot-Tabellen und Formeln sicher anwendet.",
      options: t3Set2Options,
      answer: "a",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_beruf"],
      topicTags: ["it", "weiterbildung"],
      explanationDe:
        "Anzeige (a) ist ein Abendkurs in Wien zu Excel-Formeln, Diagrammen und Pivot-Tabellen.",
      explanationEn:
        "Ad (a) is an evening course in Vienna covering Excel formulas and pivot tables.",
      evidenceQuote: "Sicher arbeiten mit Formeln, Diagrammen und Pivot-Tabellen! Unser praxisnaher Abendkurs an der Volkshochschule Wien",
      passageId: "dl2-t3-02-ad-a",
    },
    {
      id: "dl2-t3-02-q02",
      number: 2,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie haben noch nie programmiert und möchten abends live im Internet Python lernen.",
      options: t3Set2Options,
      answer: "b",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["programmieren", "online"],
      explanationDe:
        "Anzeige (b) bietet einen achtwöchigen Python-Grundkurs als Live-Webinar am Abend ohne Vorkenntnisse.",
      explanationEn:
        "Ad (b) is a live online Python beginner course held on weekday evenings.",
      evidenceQuote: "Einstieg in die Programmierung ganz ohne Vorkenntnisse! In diesem achtwöchigen Live-Webinar",
      passageId: "dl2-t3-02-ad-b",
    },
    {
      id: "dl2-t3-02-q03",
      number: 3,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ihre Chefin möchte, dass alle Bürokräfte lernen, gefälschte E-Mails sicher zu erkennen.",
      options: t3Set2Options,
      answer: "e",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_beruf"],
      topicTags: ["sicherheit", "buero"],
      explanationDe:
        "Anzeige (e) schult Büroangestellte ohne IT-Studium im Erkennen von Phishing-Mails und sicheren Passwörtern.",
      explanationEn:
        "Ad (e) trains office staff without technical backgrounds to spot fake emails.",
      evidenceQuote: "Wie erkennt man gefälschte E-Mails, schützt Kundendaten und nutzt sichere Passwörter?",
      passageId: "dl2-t3-02-ad-e",
    },
    {
      id: "dl2-t3-02-q04",
      number: 4,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie wollen in einem Jahr einen offiziellen Universitätsabschluss in Informatik machen.",
      options: t3Set2Options,
      answer: "x",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["studium", "informatik"],
      explanationDe:
        "Keine Anzeige bietet ein reguläres Universitätsstudium in Informatik an. Deshalb ist (x) richtig.",
      explanationEn:
        "None of the twelve ads offer a university degree in computer science, so (x) is correct.",
      evidenceQuote: "einen offiziellen Universitätsabschluss in Informatik machen.",
    },
    {
      id: "dl2-t3-02-q05",
      number: 5,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie sollen für Ihren Verein an einem Wochenende eine eigene Homepage ohne Programmierung erstellen.",
      options: t3Set2Options,
      answer: "g",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["webdesign", "verein"],
      explanationDe:
        "Anzeige (g) zeigt an einem Wochenende, wie man mit WordPress ohne Code eine Vereins- oder Firmenwebsite baut.",
      explanationEn:
        "Ad (g) teaches how to build a club or business website with WordPress without coding.",
      evidenceQuote: "Erstellen Sie Ihre erste eigene Firmen- oder Vereinswebsite ganz ohne komplizierten Code!",
      passageId: "dl2-t3-02-ad-g",
    },
    {
      id: "dl2-t3-02-q06",
      number: 6,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie sind im Job unsicher bei Vorträgen und möchten Ihr Auftreten mit Video-Feedback verbessern.",
      options: t3Set2Options,
      answer: "f",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_beruf"],
      topicTags: ["kommunikation", "karriere"],
      explanationDe:
        "Anzeige (f) trainiert Vorträge und sicheres Auftreten mithilfe von Videoaufnahmen und Gruppenfeedback.",
      explanationEn:
        "Ad (f) offers presentation training with video recording and group feedback.",
      evidenceQuote: "Durch kurze Videoaufnahmen und freundliches Feedback in der Gruppe erkennen Sie sofort Ihre Stärken.",
      passageId: "dl2-t3-02-ad-f",
    },
    {
      id: "dl2-t3-02-q07",
      number: 7,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie suchen eine kostenlose Sprechstunde für ältere Menschen mit Fragen zum eigenen Smartphone.",
      options: t3Set2Options,
      answer: "l",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["senioren", "technik"],
      explanationDe:
        "Anzeige (l) bietet jeden Freitag in Salzburg eine kostenlose Smartphone-Sprechstunde für 60+ an.",
      explanationEn:
        "Ad (l) runs a free smartphone and laptop help session for seniors in Salzburg.",
      evidenceQuote: "Die Teilnahme ist komplett kostenfrei und erfordert keine vorherige Anmeldung.",
      passageId: "dl2-t3-02-ad-l",
    },
    {
      id: "dl2-t3-02-q08",
      number: 8,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ihr Betrieb sucht einen anerkannten Kurs, in dem Beschäftigte Erste Hilfe üben können.",
      options: t3Set2Options,
      answer: "h",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["gesundheit", "betrieb"],
      explanationDe:
        "Anzeige (h) bildet zertifizierte betriebliche Ersthelfer an einem Tag aus.",
      explanationEn:
        "Ad (h) provides certified workplace first-aid training in one day.",
      evidenceQuote: "Braucht Ihre Firma zertifizierte Ersthelfer oder benötigen Sie einen aktuellen Nachweis für den Führerschein?",
      passageId: "dl2-t3-02-ad-h",
    },
    {
      id: "dl2-t3-02-q09",
      number: 9,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie wollen in Ihrem eigenen Tempo im Internet agile Projektmethoden wie Scrum lernen.",
      options: t3Set2Options,
      answer: "j",
      grammarTags: ["leseverstehen_selektiv", "wortschatz_beruf"],
      topicTags: ["projektmanagement", "fernstudium"],
      explanationDe:
        "Anzeige (j) ist ein flexibler Fernlehrgang über Scrum, Kanban und Zeitplanung.",
      explanationEn:
        "Ad (j) is a self-paced online course teaching Scrum, Kanban, and project management.",
      evidenceQuote: "vermittelt Ihnen Zeitplanung, Risikomanagement sowie moderne agile Methoden wie Scrum und Kanban.",
      passageId: "dl2-t3-02-ad-j",
    },
    {
      id: "dl2-t3-02-q10",
      number: 10,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie suchen einen privaten Intensivkurs für Französisch C1 vor einer Auswanderung nach Genf.",
      options: t3Set2Options,
      answer: "x",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["sprachen", "frankreich"],
      explanationDe:
        "In den Anzeigen gibt es nur Deutsch B2 und Business-Englisch, aber keinen Französischkurs. Daher ist (x) richtig.",
      explanationEn:
        "None of the twelve ads offer a French C1 course, so (x) is correct.",
      evidenceQuote: "einen privaten Intensivkurs für Französisch C1 vor einer Auswanderung nach Genf.",
    },
  ],
};

// --- T3 Set 3: Freizeit, Musik & Familienwochenende ---
const t3Set3Ads = [
  {
    id: "dl2-t3-03-ad-a",
    label: "a",
    title: "Mitmach-Zirkus für Kinder am Samstag",
    body: "Jonglieren, Seiltanzen und lustige Clownszenen: In unserer großen Zirkushalle in Freiburg dürfen Kinder zwischen sechs und zwölf Jahren selbst zu Artisten werden. Erfahrene Zirkuspädagogen begleiten alle Stationen spielerisch und ohne Leistungsdruck. Der Workshop findet jeden Samstag von zehn bis dreizehn Uhr statt; um zwölf Uhr dreißig zeigen die Kinder den Eltern eine kleine Vorstellung. Bequeme Sportkleidung und Trinkflasche bitte mitbringen. Beitrag: fünfzehn Euro pro Kind.",
  },
  {
    id: "dl2-t3-03-ad-b",
    label: "b",
    title: "Gitarrenkurs für erwachsene Anfänger",
    body: "Sie wollten schon immer am Lagerfeuer oder zu Hause Ihre Lieblingssongs begleiten? Unser kleiner Abendkurs in Augsburg bringt Ihnen in acht Wochen die wichtigsten Akkorde und einfachen Rhythmen auf der Akustikgitarre bei. Notenkenntnisse sind überhaupt nicht nötig! Falls Sie noch kein eigenes Instrument besitzen, können Sie für zwanzig Euro im Monat eine Leihgitarre reservieren. Die Stunden finden donnerstags von neunzehn bis zwanzig Uhr dreißig statt.",
  },
  {
    id: "dl2-t3-03-ad-c",
    label: "c",
    title: "Bauernhof-Erlebnistag für die ganze Familie",
    body: "Raus aus der Stadt und mitten in die Natur! Auf unserem familiengeführten Hof nahe Salzburg können Besucher am Sonntag ab neun Uhr Kühe füttern, Ziegen streicheln und im Stroh toben. Ab elf Uhr backen wir gemeinsam frisches Bauernbrot im Holzofen. Für Eltern gibt es Kaffee und hausgemachten Apfelkuchen auf der Sonnenterrasse. Der Eintritt kostet acht Euro für Erwachsene, Kinder unter vier Jahren sind gratis. Bitte Gummistiefel nicht vergessen!",
  },
  {
    id: "dl2-t3-03-ad-d",
    label: "d",
    title: "Kanuverleih auf der Lahn – Tagestouren",
    body: "Entdecken Sie eine der schönsten Flusslandschaften aus einer neuen Perspektive! Bei uns leihen Sie stabile Familienkanadier für zwei bis vier Personen inklusive Schwimmwesten, Paddeln und wasserdichter Tonne für Wertsachen. Nach einer kurzen Einweisung starten Sie entspannt flussabwärts. Am Zielpunkt holen wir Boote und Gäste bequem per Shuttlebus wieder ab. Reservierungen für Wochenenden empfehlen wir mindestens eine Woche im Voraus über unsere Internetseite.",
  },
  {
    id: "dl2-t3-03-ad-e",
    label: "e",
    title: "Nachtwächter-Führung durch die Altstadt",
    body: "Wenn die Geschäfte schließen, wird es geheimnisvoll in den engen Gassen von Basel. Unser kostümierter Stadtführer nimmt Sie jeden Freitag um zwanzig Uhr dreißig mit Laterne auf einen spannenden neunzigminütigen Rundgang. Hören Sie unterhaltsame Geschichten über alte Zünfte, geheime Brunnen und historische Brände. Die Tour ist auch für ältere Kinder ab neun Jahren gut geeignet und findet bei fast jedem Wetter statt. Tickets erhalten Sie online oder direkt vor Ort.",
  },
  {
    id: "dl2-t3-03-ad-f",
    label: "f",
    title: "Indoor-Kletterpark „Gipfelglück“",
    body: "Regenwetter am Wochenende? In unserer modernen Kletterhalle in Nürnberg warten über zweihundert Routen für Anfänger, Kinder und Profis. Für Einsteiger gibt es einen speziellen Boulderbereich mit weichen Matten, in dem man ganz ohne Seil und Partner üben kann. Kletterschuhe und Gurte leihen Sie günstig an der Rezeption. Sonntags findet vormittags außerdem ein betreutes Familienklettern mit günstigen Tageskarten für Eltern und Kinder statt.",
  },
  {
    id: "dl2-t3-03-ad-g",
    label: "g",
    title: "Offene Fahrrad-Selbsthilfewerkstatt",
    body: "Die Kette quietscht oder der Reifen hat ein Loch? Statt teuer zu reparieren, schrauben Sie bei uns unter Anleitung einfach selbst! Jeden Mittwoch von sechzehn bis zwanzig Uhr stehen Spezialwerkzeuge, Luftpumpen und ehrenamtliche Helfer im Jugendzentrum Bremen bereit. Kleine Ersatzteile wie Schläuche oder Bremsbeläge geben wir zum Einkaufspreis ab. Die Nutzung der Werkstatt ist kostenlos; über eine kleine Spende für Kaffee freuen wir uns sehr.",
  },
  {
    id: "dl2-t3-03-ad-h",
    label: "h",
    title: "Kammermusik-Sonntag im Parkschloss",
    body: "Genießen Sie klassische Musik in entspannter Atmosphäre! Am ersten Sonntag jedes Monats spielen junge Musikerinnen und Musiker Werke von Mozart, Schubert und Brahms im festlichen Gartensaal. Nach dem sechzigminütigen Konzert ohne Pause können Gäste bei einem Glas Saft oder Sekt mit den Künstlern ins Gespräch kommen. Der Eintritt kostet zwölf Euro; Jugendliche und Studierende zahlen nur die Hälfte. Wegen begrenzter Plätze bitten wir um vorherige Reservierung.",
  },
  {
    id: "dl2-t3-03-ad-i",
    label: "i",
    title: "Keramikwerkstatt – Töpfern für Groß und Klein",
    body: "Formen, bemalen und kreativ sein: In unserem gemütlichen Atelier in Dresden bieten wir sonntags ab vierzehn Uhr offene Töpfernachmittage für Eltern mit Kindern sowie für Erwachsene an. Ob Müslischale, Blumenvase oder kleine Tierfigur – alles wird im Ofen gebrannt und kann zwei Wochen später abgeholt werden. Im Preis von fünfundzwanzig Euro sind Ton, Glasuren und der Brand bereits komplett enthalten. Vorkenntnisse brauchen Sie keine.",
  },
  {
    id: "dl2-t3-03-ad-j",
    label: "j",
    title: "Sommer-Open-Air-Kino am See",
    body: "Decke einpacken und Filme unter freiem Himmel erleben! Von Juni bis August zeigen wir jeden Freitag- und Samstagabend beliebte Komödien, Familienfilme und aktuelle Arthouse-Produktionen auf einer großen Leinwand direkt am Ufer. Einlass ist ab zwanzig Uhr, der Film startet bei Sonnenuntergang. Frisches Popcorn und kalte Getränke gibt es an unserem Holzkiosk. Bei starkem Gewitter verschieben wir die Vorstellung und informieren rechtzeitig über unsere Homepage.",
  },
  {
    id: "dl2-t3-03-ad-k",
    label: "k",
    title: "Spielzeug- & Kinderkleidungs-Basar",
    body: "Am kommenden Sonntag von neun bis dreizehn Uhr verwandelt sich die Turnhalle der Grundschule in Graz in einen großen Familienbasar. Über sechzig Stände verkaufen gut erhaltene Jacken, Gummistiefel, Brettspiele, Bücher und Kinderfahrräder zu fairen Preisen. Selbst gebackener Kuchen und belegte Brötchen stehen im Foyer bereit; der Erlös geht an den Förderverein der Schule. Der Eintritt für Besucher ist frei, bitte bringen Sie eigene Taschen mit.",
  },
  {
    id: "dl2-t3-03-ad-l",
    label: "l",
    title: "Waldspaziergang mit Kräuterexpertin",
    body: "Welche Wildpflanzen darf man essen, und welche Bäume wachsen in unserer Region? Auf einer gemütlichen dreistündigen Wanderung durch den Stadtwald bei Bern zeigt Ihnen unsere Biologin spannende Naturgeheimnisse. Die Strecke ist kinderwagentauglich und auch für ältere Gäste leicht zu bewältigen. Unterwegs machen wir eine Pause und kosten selbst gemachten Kräuterquark mit frischem Brot. Treffpunkt ist sonntags um zehn Uhr am Forsthaus.",
  },
];

const t3Set3Options: TextOption[] = [
  ...t3Set3Ads.map((ad) => ({ key: ad.label, text: `Anzeige ${ad.label}: ${ad.title}` })),
  { key: "x", text: "Keine Anzeige passt." },
];

const t3Set3: LesenT3Block = {
  subtest: "lesen_t3",
  id: "dl2-t3-03-block",
  title: "Freizeit, Musik & Familienwochenende",
  instructionsDe:
    "Lesen Sie die zehn Situationen und die zwölf Anzeigen (a–l). Welche Anzeige passt zu welcher Situation? Für eine Situation gibt es nicht immer eine passende Anzeige. Markieren Sie in diesem Fall „x“ (Keine Anzeige passt.).",
  ads: t3Set3Ads,
  items: [
    {
      id: "dl2-t3-03-q01",
      number: 1,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie möchten ohne eigene Gitarre und ohne Notenkenntnisse abends einfache Akkorde lernen.",
      options: t3Set3Options,
      answer: "b",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["musik", "kurs"],
      explanationDe:
        "Anzeige (b) bietet einen Gitarrenkurs ohne Notenkenntnisse mit Leihgitarre an.",
      explanationEn:
        "Ad (b) offers a beginner guitar course requiring no sheet music, with rental guitars available.",
      evidenceQuote: "Notenkenntnisse sind überhaupt nicht nötig! Falls Sie noch kein eigenes Instrument besitzen, können Sie für zwanzig Euro im Monat eine Leihgitarre reservieren.",
      passageId: "dl2-t3-03-ad-b",
    },
    {
      id: "dl2-t3-03-q02",
      number: 2,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ihre zehnjährige Tochter interessiert sich für Jonglieren und möchte am Samstagvormittag etwas Neues ausprobieren.",
      options: t3Set3Options,
      answer: "a",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["kinder", "freizeit"],
      explanationDe:
        "Der Mitmach-Zirkus in Anzeige (a) richtet sich an Kinder von 6 bis 12 Jahren am Samstagvormittag.",
      explanationEn:
        "Ad (a) is a Saturday morning participatory circus workshop for kids aged 6 to 12.",
      evidenceQuote: "Jonglieren, Seiltanzen und lustige Clownszenen: In unserer großen Zirkushalle in Freiburg dürfen Kinder zwischen sechs und zwölf Jahren selbst zu Artisten werden.",
      passageId: "dl2-t3-03-ad-a",
    },
    {
      id: "dl2-t3-03-q03",
      number: 3,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Es regnet am Sonntag und Ihre Familie möchte sich trotzdem sportlich drinnen bewegen.",
      options: t3Set3Options,
      answer: "f",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["sport", "familie"],
      explanationDe:
        "Anzeige (f) ist eine moderne Kletterhalle mit betreutem Familienklettern am Sonntagvormittag.",
      explanationEn:
        "Ad (f) advertises an indoor climbing gym with supervised family climbing on Sundays.",
      evidenceQuote: "Regenwetter am Wochenende? In unserer modernen Kletterhalle in Nürnberg",
      passageId: "dl2-t3-03-ad-f",
    },
    {
      id: "dl2-t3-03-q04",
      number: 4,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie möchten ein gebrauchtes Schlagzeug kaufen und direkt in Graz abholen.",
      options: t3Set3Options,
      answer: "x",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["musik", "einkaufen"],
      explanationDe:
        "Keine Anzeige verkauft ein gebrauchtes Schlagzeug. Deshalb ist (x) richtig.",
      explanationEn:
        "None of the twelve ads sell a used drum kit, so (x) is correct.",
      evidenceQuote: "ein gebrauchtes Schlagzeug kaufen und direkt in Graz abholen.",
    },
    {
      id: "dl2-t3-03-q05",
      number: 5,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ein Paar mit Baby im Kinderwagen sucht am Sonntag einen gemütlichen Spaziergang mit Tipps zu Wildpflanzen.",
      options: t3Set3Options,
      answer: "l",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["natur", "familie"],
      explanationDe:
        "Anzeige (l) beschreibt eine kinderwagentaugliche Kräuterwanderung am Sonntagvormittag.",
      explanationEn:
        "Ad (l) is a stroller-friendly Sunday walk with an herb expert.",
      evidenceQuote: "Die Strecke ist kinderwagentauglich und auch für ältere Gäste leicht zu bewältigen.",
      passageId: "dl2-t3-03-ad-l",
    },
    {
      id: "dl2-t3-03-q06",
      number: 6,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie möchten in den Sommerferien abends draußen auf einer Decke einen Film schauen.",
      options: t3Set3Options,
      answer: "j",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["kino", "sommer"],
      explanationDe:
        "Anzeige (j) bietet Open-Air-Kino am See von Juni bis August.",
      explanationEn:
        "Ad (j) offers summer open-air cinema by the lake.",
      evidenceQuote: "Decke einpacken und Filme unter freiem Himmel erleben! Von Juni bis August zeigen wir",
      passageId: "dl2-t3-03-ad-j",
    },
    {
      id: "dl2-t3-03-q07",
      number: 7,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie suchen für Ihre zwei Kinder am Sonntag einen Bauernhof, auf dem sie Tiere füttern und Brot backen können.",
      options: t3Set3Options,
      answer: "c",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["bauernhof", "ausflug"],
      explanationDe:
        "Anzeige (c) lädt Familien sonntags zum Tierfüttern und Brotbacken im Holzofen ein.",
      explanationEn:
        "Ad (c) invites families on Sunday to feed farm animals and bake bread.",
      evidenceQuote: "Kühe füttern, Ziegen streicheln und im Stroh toben. Ab elf Uhr backen wir gemeinsam frisches Bauernbrot",
      passageId: "dl2-t3-03-ad-c",
    },
    {
      id: "dl2-t3-03-q08",
      number: 8,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie wollen am Sonntagnachmittag zusammen mit Ihrem Kind eine eigene Schale aus Ton herstellen.",
      options: t3Set3Options,
      answer: "i",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["kreativ", "familie"],
      explanationDe:
        "Anzeige (i) bietet offene Töpfernachmittage am Sonntag für Erwachsene und Kinder.",
      explanationEn:
        "Ad (i) offers Sunday pottery afternoons for parents and children.",
      evidenceQuote: "bieten wir sonntags ab vierzehn Uhr offene Töpfernachmittage für Eltern mit Kindern sowie für Erwachsene an.",
      passageId: "dl2-t3-03-ad-i",
    },
    {
      id: "dl2-t3-03-q09",
      number: 9,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Sie suchen ein Hotelzimmer mit Pool und Kinderbetreuung direkt an der Ostsee.",
      options: t3Set3Options,
      answer: "x",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["urlaub", "hotel"],
      explanationDe:
        "Keine der zwölf Anzeigen bewirbt ein Hotel an der Ostsee. Daher ist (x) richtig.",
      explanationEn:
        "None of the twelve ads advertise a Baltic Sea hotel with a pool, so (x) is correct.",
      evidenceQuote: "ein Hotelzimmer mit Pool und Kinderbetreuung direkt an der Ostsee.",
    },
    {
      id: "dl2-t3-03-q10",
      number: 10,
      subtest: "lesen_t3",
      realmId: 2,
      prompt: "Ihr Besuch aus dem Ausland mag klassische Musik und möchte nach dem Konzert kurz mit den Musikern sprechen.",
      options: t3Set3Options,
      answer: "h",
      grammarTags: ["leseverstehen_selektiv"],
      topicTags: ["kultur", "konzert"],
      explanationDe:
        "Nach dem Kammermusik-Konzert in Anzeige (h) können Gäste mit den Künstlern ins Gespräch kommen.",
      explanationEn:
        "Ad (h) hosts classical concerts followed by an opportunity to chat with the musicians.",
      evidenceQuote: "können Gäste bei einem Glas Saft oder Sekt mit den Künstlern ins Gespräch kommen.",
      passageId: "dl2-t3-03-ad-h",
    },
  ],
};

// =============================================================================
// EXPORT
// =============================================================================

export const lesenDrills2: DrillSet[] = [
  {
    id: "dl2-t1-01",
    title: "Digitalisierung und Medienalltag (Lesen T1)",
    subtest: "lesen_t1",
    realmId: 1,
    block: t1Set1,
  },
  {
    id: "dl2-t1-02",
    title: "Mobilität und Reisen in Europa (Lesen T1)",
    subtest: "lesen_t1",
    realmId: 1,
    block: t1Set2,
  },
  {
    id: "dl2-t1-03",
    title: "Nachbarschaft, Kultur und Ehrenamt (Lesen T1)",
    subtest: "lesen_t1",
    realmId: 1,
    block: t1Set3,
  },
  {
    id: "dl2-t1-04",
    title: "Umwelt, Energie und Einkaufen (Lesen T1)",
    subtest: "lesen_t1",
    realmId: 1,
    block: t1Set4,
  },
  {
    id: "dl2-t2-01",
    title: "Gleitzeit und Homeoffice im Handwerk und Büro (Lesen T2)",
    subtest: "lesen_t2",
    realmId: 4,
    block: t2Set1,
  },
  {
    id: "dl2-t2-02",
    title: "Wie digitale Bibliotheken das Lesen verändern (Lesen T2)",
    subtest: "lesen_t2",
    realmId: 4,
    block: t2Set2,
  },
  {
    id: "dl2-t2-03",
    title: "Gesund kochen im stressigen Arbeitsalltag (Lesen T2)",
    subtest: "lesen_t2",
    realmId: 4,
    block: t2Set3,
  },
  {
    id: "dl2-t2-04",
    title: "Barrierefreie Städte für Jung und Alt (Lesen T2)",
    subtest: "lesen_t2",
    realmId: 4,
    block: t2Set4,
  },
  {
    id: "dl2-t3-01",
    title: "Wohnen, Umzug & Nachbarschaftshilfe (Lesen T3)",
    subtest: "lesen_t3",
    realmId: 2,
    block: t3Set1,
  },
  {
    id: "dl2-t3-02",
    title: "Weiterbildung, IT-Kurse & Zertifikate (Lesen T3)",
    subtest: "lesen_t3",
    realmId: 2,
    block: t3Set2,
  },
  {
    id: "dl2-t3-03",
    title: "Freizeit, Musik & Familienwochenende (Lesen T3)",
    subtest: "lesen_t3",
    realmId: 2,
    block: t3Set3,
  },
];
