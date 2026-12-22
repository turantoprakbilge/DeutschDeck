import type { SpeakingScenario, WritingPrompt } from "../../shared/types.ts";

export const extraWritingPrompts: WritingPrompt[] = [
  {
    id: "xw-01",
    realmId: 4,
    title: "Absage einer Geburtstagseinladung",
    register: "informell",
    contextDe:
      "Ein guter Freund hat Sie zu seiner Geburtstagsfeier am nächsten Samstag eingeladen. Leider können Sie nicht kommen.",
    stimulusTextDe: `Hallo!

ich feiere am nächsten Samstag ab 19 Uhr meinen Geburtstag bei mir zu Hause im Garten. Es gibt Gegrilltes, Salate und gute Musik. Ich würde mich riesig freuen, wenn du kommst! Sag mir bitte kurz Bescheid, ob du Zeit hast und was du eventuell mitbringen kannst.

Liebe Grüße
Jonas`,
    instructionsDe:
      "Antworten Sie auf die E-Mail Ihres Freundes. Schreiben Sie etwas zu allen vier Punkten. Achten Sie auf einen freundlichen Ton, Anrede und Grußformel.",
    leitpunkte: [
      "Sagen Sie, warum Sie sich über die Einladung gefreut haben, aber leider nicht kommen können.",
      "Erklären Sie den Grund für Ihre Absage.",
      "Schlagen Sie ein neues Treffen nach dem Geburtstag vor (Wann und wo?).",
      "Machen Sie einen Vorschlag für ein kleines Geschenk oder eine Überraschung.",
    ],
    minWords: 80,
    maxWords: 180,
    redemittel: [
      "Vielen Dank für deine liebe Einladung zu …",
      "Ich habe mich sehr darüber gefreut, aber leider …",
      "Es tut mir wirklich leid, dass ich absagen muss, weil …",
      "Hast du vielleicht am … Zeit, damit wir nachfeiern können?",
      "Ich wünsche dir schon jetzt eine tolle Feier!",
    ],
    musterloesungDe: `Lieber Jonas,

vielen Dank für deine liebe Einladung zu deiner Geburtstagsfeier! Ich habe mich wirklich sehr darüber gefreut und hätte gerne mit dir im Garten gefeiert. Leider muss ich dir absagen, weil meine Schwester an genau diesem Wochenende umzieht und ich ihr fest versprochen habe, beim Tragen der Möbel zu helfen. Wir fahren schon am Freitagabend zu ihr in die neue Wohnung.

Es tut mir sehr leid, dass ich nicht dabei sein kann. Wie wäre es, wenn wir deinen Geburtstag am nächsten Freitag zusammen nachfeiern? Wir könnten in dein Lieblingsrestaurant gehen, und ich lade dich auf das Essen ein. Außerdem habe ich schon ein kleines Buchgeschenk für dich besorgt, das ich dir dann persönlich übergebe.

Ich wünsche dir schon jetzt eine wunderbare Feier mit gutem Wetter!

Herzliche Grüße
Lena`,
  },
  {
    id: "xw-02",
    realmId: 6,
    title: "Bewerbung um ein Praktikum im Café",
    register: "formell",
    contextDe:
      "Sie suchen einen Nebenjob oder ein Praktikum und haben eine Anzeige eines Cafés in der Nähe gesehen.",
    stimulusTextDe: `Café Sonnenschein sucht Aushilfe (m/w/d)

Für unser gemütliches Café in der Innenstadt suchen wir ab dem nächsten Monat eine freundliche Unterstützung für das Wochenende (Samstag und Sonntag, ca. 12 Stunden pro Woche). Erfahrung im Service ist wünschenswert, aber kein Muss. Bitte schicken Sie eine kurze Bewerbung per E-Mail an: kontakt@cafe-sonnenschein.de`,
    instructionsDe:
      "Schreiben Sie eine formelle E-Mail an das Café Sonnenschein. Bearbeiten Sie alle vier Leitpunkte und achten Sie auf passende Anrede und Grußformel.",
    leitpunkte: [
      "Grund für Ihr Schreiben (Bezug auf die Anzeige)",
      "Kurze Vorstellung Ihrer Person und bisherigen Erfahrungen",
      "Warum Sie in diesem Café arbeiten möchten und wann Sie Zeit haben",
      "Frage nach einem Vorstellungstermin und Kontaktmöglichkeiten",
    ],
    minWords: 80,
    maxWords: 180,
    redemittel: [
      "Sehr geehrte Damen und Herren,",
      "mit großem Interesse habe ich Ihre Anzeige … gelesen.",
      "Ich möchte mich hiermit um die Stelle als … bewerben.",
      "Ich habe bereits Erfahrung in …, weil …",
      "Über eine Einladung zu einem persönlichen Gespräch würde ich mich sehr freuen.",
    ],
    musterloesungDe: `Sehr geehrte Damen und Herren,

mit großem Interesse habe ich Ihre Anzeige für eine Aushilfe am Wochenende gelesen und möchte mich hiermit herzlich bei Ihnen bewerben.

Mein Name ist Emre Kaya, ich bin 26 Jahre alt und besuche zurzeit unter der Woche einen Deutschkurs auf dem Niveau B1. In meinem Heimatland habe ich bereits ein Jahr lang in einer kleinen Bäckerei gearbeitet und dort gelernt, freundlich mit Kundinnen und Kunden umzugehen, Getränke zuzubereiten und die Kasse zu bedienen.

Da ich am Wochenende immer Zeit habe, passt die Arbeitszeit von zwölf Stunden sehr gut zu meinem Alltag. Ihr Café kenne ich bereits als Gast, und die ruhige, herzliche Atmosphäre gefällt mir besonders gut.

Über die Möglichkeit eines persönlichen Vorstellungstermins in der nächsten Woche würde ich mich sehr freuen. Telefonisch erreichen Sie mich täglich ab 14 Uhr unter 0176 5550192.

Mit freundlichen Grüßen
Emre Kaya`,
  },
  {
    id: "xw-03",
    realmId: 4,
    title: "Defekte Kaffeemaschine reklamieren",
    register: "formell",
    contextDe:
      "Sie haben vor zwei Wochen im Internet eine Kaffeemaschine gekauft, die jetzt nicht mehr richtig funktioniert.",
    stimulusTextDe: `Kundenservice HausTechnik Online

Vielen Dank für Ihre Bestellung (Bestellnummer HT-77412). Sollten Sie Fragen zu Ihrem Gerät haben oder eine Reklamation melden wollen, senden Sie uns bitte eine Nachricht mit einer genauen Beschreibung des Problems.`,
    instructionsDe:
      "Schreiben Sie eine formelle Beschwerde-E-Mail an den Kundenservice. Behandeln Sie alle vier Leitpunkte höflich, aber bestimmt.",
    leitpunkte: [
      "Wann und welches Produkt Sie bestellt haben (mit Bestellnummer)",
      "Genaue Beschreibung des Fehlers / Problems",
      "Was Sie bereits selbst versucht haben",
      "Was Sie von der Firma erwarten (Umtausch, Reparatur oder Rückerstattung) und Frist",
    ],
    minWords: 80,
    maxWords: 180,
    redemittel: [
      "Ich schreibe Ihnen bezüglich meiner Bestellung …",
      "Leider funktioniert das Gerät nicht einwandfrei.",
      "Obwohl ich …, besteht das Problem weiterhin.",
      "Ich bitte Sie daher um einen kostenlosen Umtausch / eine Reparatur.",
      "Bitte geben Sie mir bis zum … Bescheid.",
    ],
    musterloesungDe: `Sehr geehrte Damen und Herren,

vor zwei Wochen habe ich in Ihrem Online-Shop unter der Bestellnummer HT-77412 eine Filterkaffeemaschine vom Typ „Aroma Plus“ bestellt. Das Gerät wurde schnell geliefert, aber leider funktioniert es seit gestern nicht mehr richtig.

Obwohl die Kontrolllampe leuchtet, wird das Wasser nicht heiß und es läuft kein Kaffee in die Kanne. Ich habe die Bedienungsanleitung genau gelesen, die Maschine ausgeschaltet, den Stecker neu eingesteckt und auch den Wassertank noch einmal gereinigt. Leider hat nichts davon geholfen.

Da die Maschine noch neu ist und unter die Garantie fällt, bitte ich Sie um einen kostenlosen Umtausch gegen ein neues Gerät oder um die Rückerstattung des Kaufbetrags. Bitte teilen Sie mir bis kommenden Freitag mit, wie ich die defekte Maschine kostenlos an Sie zurückschicken kann.

Mit freundlichen Grüßen
Sabine Hoffmann`,
  },
  {
    id: "xw-04",
    realmId: 6,
    title: "Bitte an die Hausverwaltung wegen Lärm",
    register: "halbformell",
    contextDe:
      "In Ihrer Wohnung über Ihnen finden seit zwei Wochen späte Bauarbeiten statt. Außerdem funktioniert die Lampe im Treppenhaus nicht.",
    stimulusTextDe: `Hausverwaltung Weber & Partner

Liebe Mieterinnen und Mieter, bitte informieren Sie uns per E-Mail über Mängel im Gebäude oder Störungen im Hausalltag, damit wir uns zeitnah darum kümmern können.`,
    instructionsDe:
      "Schreiben Sie eine E-Mail an Ihre Hausverwaltung. Achten Sie auf einen sachlichen, höflichen Ton und gehen Sie auf alle vier Punkte ein.",
    leitpunkte: [
      "Kurze Vorstellung (Name, Adresse/Wohnung) und Grund des Schreibens",
      "Problem mit dem Lärm aus der Wohnung über Ihnen (Wann? Wie oft?)",
      "Weiterer Mangel: defekte Beleuchtung im Treppenhaus",
      "Vorschlag bzw. Bitte um baldige Lösung und Rückmeldung",
    ],
    minWords: 80,
    maxWords: 180,
    redemittel: [
      "Sehr geehrte Frau Weber, / Sehr geehrtes Team der Hausverwaltung,",
      "ich wohne seit … in der … und möchte zwei Probleme melden.",
      "Es ist für mich besonders schwierig, weil ich früh aufstehen muss.",
      "Außerdem möchte ich darauf hinweisen, dass …",
      "Ich wäre Ihnen sehr dankbar, wenn Sie …",
    ],
    musterloesungDe: `Sehr geehrtes Team der Hausverwaltung,

mein Name ist Clara Lindner und ich wohne im zweiten Stock der Goethestraße 14. Ich schreibe Ihnen heute, weil es zwei Probleme im Haus gibt, die mich im Alltag sehr stören.

Erstens wird in der Wohnung direkt über mir seit fast zwei Wochen fast jeden Abend bis nach 22:30 Uhr laut gebohrt und gehämmert. Ich habe schon einmal geklingelt, aber niemand hat geöffnet. Da ich morgens um sechs Uhr zur Arbeit aufstehen muss, finde ich kaum noch Ruhe.

Zweitens ist die Lampe im Treppenhaus zwischen dem ersten und zweiten Stock seit Montag kaputt. Abends ist es dort sehr dunkel und gefährlich, besonders für unsere älteren Nachbarn.

Ich wäre Ihnen sehr dankbar, wenn Sie die Nachbarn über mir freundlich an die Hausordnung erinnern und einen Elektriker für die Lampe schicken könnten. Bitte geben Sie mir kurz Bescheid, wann das erledigt wird.

Freundliche Grüße
Clara Lindner`,
  },
  {
    id: "xw-05",
    realmId: 4,
    title: "Urlaubsgrüße und Hilfe beim Blumengießen",
    register: "informell",
    contextDe:
      "Sie fahren bald für zwei Wochen in den Urlaub und bitten Ihre Nachbarin oder Ihren Nachbarn, auf Ihre Wohnung aufzupassen.",
    stimulusTextDe: `Notiz im Kopf: Sie fliegen in zehn Tagen für zwei Wochen nach Spanien. Sie haben Zimmerpflanzen, einen kleinen Balkon und erwarten vielleicht noch einen wichtigen Brief.`,
    instructionsDe:
      "Schreiben Sie eine freundliche E-Mail oder Nachricht an Ihre Nachbarin / Ihren Nachbarn und bearbeiten Sie alle vier Leitpunkte.",
    leitpunkte: [
      "Sagen Sie, wohin und wie lange Sie in den Urlaub fahren.",
      "Bitten Sie um Hilfe mit den Pflanzen und der Post.",
      "Erklären Sie genau, wie oft gegossen werden muss und wo der Schlüssel ist.",
      "Bieten Sie ein kleines Dankeschön an (z. B. Mitbringsel oder Gegengefallen).",
    ],
    minWords: 80,
    maxWords: 180,
    redemittel: [
      "Liebe/r …, ich habe eine kleine Bitte an dich.",
      "Könntest du vielleicht … übernehmen?",
      "Den Ersatzschlüssel könnte ich dir am … vorbeibringen.",
      "Wenn du möchtest, bringe ich dir gern etwas aus … mit.",
      "Vielen Dank schon im Voraus!",
    ],
    musterloesungDe: `Liebe Katrin,

ich hoffe, dir geht es gut! In zehn Tagen ist es endlich so weit: Ich fahre vom 12. bis zum 26. August für zwei Wochen nach Spanien. Deshalb habe ich eine kleine Bitte an dich.

Hättest du Zeit, während meines Urlaubs meinen Briefkasten zu leeren und zwei Mal pro Woche meine Pflanzen im Wohnzimmer und auf dem Balkon zu gießen? Die Blumen auf dem Balkon brauchen bei warmem Wetter etwas mehr Wasser, die Pflanzen drinnen nur wenig. Ich stelle die Gießkanne direkt in die Küche, damit du nicht suchen musst.

Wenn es für dich passt, könnte ich dir den Ersatzschlüssel am nächsten Sonntagabend vorbeibringen. Natürlich gieße ich das nächste Mal auch gerne deine Blumen, wenn du wegfährst, und ich bringe dir ein kleines Mitbringsel aus Spanien mit!

Sag mir kurz Bescheid, ob das klappt. Vielen Dank schon jetzt!

Liebe Grüße
Marco`,
  },
  {
    id: "xw-06",
    realmId: 6,
    title: "Terminverschiebung beim Deutschkurs-Sekretariat",
    register: "halbformell",
    contextDe:
      "Sie besuchen einen Deutschkurs und haben nächste Woche ein wichtiges Beratungsgespräch sowie einen Zwischentest. Wegen eines Arzttermins müssen Sie verschieben.",
    stimulusTextDe: `Liebe Kursteilnehmerin, lieber Kursteilnehmer,

Ihr persönliches Beratungsgespräch zur B1-Prüfungsvorbereitung findet am Mittwoch, dem 14. Mai, um 14:30 Uhr in Raum 204 statt. Bitte bestätigen Sie kurz Ihren Termin.

Freundliche Grüße
Sekretariat Sprachzentrum Nord`,
    instructionsDe:
      "Antworten Sie auf die E-Mail des Sekretariats. Gehen Sie auf alle vier Punkte ein und achten Sie auf ein passendes halbformelles Register.",
    leitpunkte: [
      "Dank für die Einladung / den Terminvorschlag",
      "Grund, warum Sie am Mittwoch um 14:30 Uhr nicht kommen können",
      "Zwei alternative Zeitvorschläge für das Gespräch",
      "Frage zu den Lernmaterialien oder dem kommenden Zwischentest",
    ],
    minWords: 80,
    maxWords: 180,
    redemittel: [
      "Vielen Dank für Ihre Nachricht und den Terminvorschlag.",
      "Leider muss ich den Termin am … verschieben, da …",
      "Wäre es möglich, das Gespräch stattdessen am … zu führen?",
      "Außerdem hätte ich noch eine kurze Frage zu …",
      "Ich freue mich auf Ihre Rückmeldung.",
    ],
    musterloesungDe: `Sehr geehrte Damen und Herren,

vielen Dank für Ihre Nachricht und die Einladung zum persönlichen Beratungsgespräch am 14. Mai. Leider kann ich diesen Termin um 14:30 Uhr nicht wahrnehmen, weil ich genau zu dieser Zeit einen wichtigen Zahnarzttermin habe, den ich schon vor mehreren Wochen vereinbart habe.

Wäre es möglich, das Gespräch um einen Tag zu verschieben? Ich hätte sowohl am Donnerstag, dem 15. Mai, ab 13:30 Uhr als auch am Freitagvormittag zwischen 9:00 und 11:30 Uhr gut Zeit.

Außerdem wollte ich mich noch kurz erkundigen, ob Sie mir vorab die Übungsblätter für den Zwischentest per E-Mail schicken könnten, damit ich mich am Wochenende optimal vorbereiten kann.

Vielen Dank für Ihr Verständnis und Ihre Mühe!

Freundliche Grüße
Nadia Benali`,
  },
];

export const extraSpeakingScenarios: SpeakingScenario[] = [
  {
    id: "xs-01",
    realmId: 7,
    title: "Homeoffice: Zukunft der Arbeit oder Isolation?",
    part1Topics: [
      "Vorstellung (Name, Herkunft, Wohnort)",
      "Beruf oder Studium und Arbeitsalltag",
      "Sprachenlernen (Warum Deutsch?)",
      "Freizeit und Hobbys am Wochenende",
    ],
    part2: {
      topicDe: "Sollen mehr Menschen regelmäßig von zu Hause aus arbeiten?",
      candidateACard: {
        titleDe: "Pro Homeoffice",
        authorRole: "Markus, 34, Softwareentwickler",
        statementDe:
          "Seit ich drei Tage pro Woche im Homeoffice arbeite, spare ich täglich zwei Stunden Pendelzeit und bin viel entspannter und produktiver.",
        guidingPoints: [
          "Fassen Sie die Aussage kurz zusammen.",
          "Nennen Sie Vorteile von Homeoffice (Zeit, Konzentration, Familie).",
          "Berichten Sie von Ihren eigenen Erfahrungen.",
          "Reagieren Sie auf die Meinung Ihres Partners.",
        ],
      },
      candidateBCard: {
        titleDe: "Kritik an zu viel Homeoffice",
        authorRole: "Sabine, 42, Teamleiterin",
        statementDe:
          "Wenn alle nur noch zu Hause sitzen, fehlt der persönliche Austausch. Neue Kolleginnen und Kollegen lernen die Firma kaum richtig kennen.",
        guidingPoints: [
          "Fassen Sie die Aussage kurz zusammen.",
          "Nennen Sie Nachteile von reinem Homeoffice (Teamgefühl, Abgrenzung Beruf/Privat).",
          "Nennen Sie Beispiele aus Ihrem Land oder Arbeitsalltag.",
          "Schlagen Sie einen Kompromiss vor.",
        ],
      },
    },
    part3: {
      taskDe: "Abschiedsgeschenk und kleine Feier für einen Kollegen planen",
      situationDe:
        "Ihr Kollege Herr Weber wechselt nächste Woche in eine andere Abteilung. Sie und Ihr Gesprächspartner möchten gemeinsam einen kleinen Abschied organisieren.",
      checklistDe: [
        "Wann und wo soll der Abschied stattfinden?",
        "Was möchten Sie zu essen und zu trinken besorgen?",
        "Welches gemeinsame Geschenk passt zu Herrn Weber?",
        "Wer informiert die anderen Kolleginnen und Kollegen?",
      ],
    },
    redemittel: {
      part1: [
        "Ich heiße … und komme ursprünglich aus …",
        "Zurzeit arbeite ich als … / besuche ich einen Deutschkurs.",
        "In meiner Freizeit spiele ich gerne …",
      ],
      part2: [
        "In meinem Text geht es um das Thema …",
        "Einerseits hat … viele Vorteile, andererseits …",
        "Da stimme ich dir zu, aber man muss auch bedenken, dass …",
      ],
      part3: [
        "Ich schlage vor, dass wir …",
        "Was hältst du davon, wenn wir …?",
        "Gut, dann übernehme ich … und du kümmerst dich um …",
      ],
    },
  },
  {
    id: "xs-02",
    realmId: 7,
    title: "Handys im Klassenzimmer verbieten?",
    part1Topics: [
      "Name und Wohnort",
      "Schule und Ausbildung",
      "Wünsche und Pläne für die Zukunft",
      "Lieblingsmedien und Internetnutzung",
    ],
    part2: {
      topicDe: "Sollten Smartphones an Schulen komplett verboten werden?",
      candidateACard: {
        titleDe: "Pro Handyverbot",
        authorRole: "Thomas, 49, Lehrer",
        statementDe:
          "Smartphones lenken im Unterricht ständig ab. Seit wir sie morgens einsammeln, reden die Schülerinnen und Schüler in der Pause wieder miteinander.",
        guidingPoints: [
          "Erklären Sie die Position von Thomas.",
          "Nennen Sie Gründe für ein Verbot (Konzentration, Mobbing, Pausen).",
          "Beschreiben Sie die Situation an Schulen in Ihrem Heimatland.",
          "Beziehen Sie Ihren Partner aktiv ins Gespräch ein.",
        ],
      },
      candidateBCard: {
        titleDe: "Pro sinnvolle Handynutzung",
        authorRole: "Jana, 18, Abiturientin",
        statementDe:
          "Verbote bringen nichts. Wir sollten in der Schule lernen, wie man das Handy verantwortungsvoll nutzt und Informationen kritisch prüft.",
        guidingPoints: [
          "Erklären Sie die Position von Jana.",
          "Nennen Sie Vorteile digitaler Geräte im Unterricht (Wörterbücher, Recherche).",
          "Teilen Sie Ihre persönliche Meinung dazu.",
          "Überlegen Sie gemeinsam gute Regeln für die Schule.",
        ],
      },
    },
    part3: {
      taskDe: "Gemeinsamer Kochabend mit dem Deutschkurs",
      situationDe:
        "Am Ende des Kurses möchten Sie mit allen Teilnehmerinnen und Teilnehmern einen internationalen Kochabend veranstalten.",
      checklistDe: [
        "Datum, Uhrzeit und Ort (Wohnung oder Gemeinschaftsküche?)",
        "Welche Gerichte sollen gekocht werden (auch vegetarisch)?",
        "Wer kauft die Zutaten ein und wie teilen wir die Kosten?",
        "Brauchen wir Musik oder kleine Spiele?",
      ],
    },
    redemittel: {
      part1: [
        "Ich lebe seit … Jahren in …",
        "Früher bin ich in … zur Schule gegangen.",
        "Für die Zukunft wünsche ich mir …",
      ],
      part2: [
        "Die Autorin / Der Autor vertritt die Meinung, dass …",
        "Aus eigener Erfahrung kann ich sagen, dass …",
        "Könnte man nicht einen Kompromiss finden, zum Beispiel …?",
      ],
      part3: [
        "Hast du am … schon etwas vor?",
        "Wir könnten eine Liste machen, damit jeder etwas mitbringt.",
        "Wollen wir die Kosten einfach durch alle teilen?",
      ],
    },
  },
  {
    id: "xs-03",
    realmId: 7,
    title: "Urlaub mit dem Zug oder mit dem Flugzeug?",
    part1Topics: [
      "Herkunft und Familie",
      "Reisen und schöne Urlaubserlebnisse",
      "Alltag unter der Woche",
      "Essen und Kochen",
    ],
    part2: {
      topicDe: "Sollten wir aus Umweltgründen häufiger mit dem Zug statt mit dem Flugzeug reisen?",
      candidateACard: {
        titleDe: "Pro Bahnreisen",
        authorRole: "Miriam, 29, Umweltberaterin",
        statementDe:
          "Bahnfahren ist deutlich klimafreundlicher als Fliegen. Außerdem kann ich im Zug entspannt lesen und komme direkt im Stadtzentrum an.",
        guidingPoints: [
          "Fassen Sie Miriams Argumente zusammen.",
          "Welche Vorteile bietet der Zug im Urlaub?",
          "Reisen Sie persönlich lieber mit Zug, Auto oder Flugzeug?",
          "Reagieren Sie auf die Gegenargumente.",
        ],
      },
      candidateBCard: {
        titleDe: "Probleme bei langen Zugreisen",
        authorRole: "Stefan, 38, Verkaufsleiter",
        statementDe:
          "Oft sind internationale Zugtickets viel teurer als Billigflüge, und Verspätungen machen die Reise unnötig stressig.",
        guidingPoints: [
          "Fassen Sie Stefans Kritik zusammen.",
          "Welche Probleme gibt es bei Zugreisen in Europa?",
          "Was müsste sich ändern, damit mehr Menschen Bahn fahren?",
          "Formulieren Sie ein gemeinsames Fazit.",
        ],
      },
    },
    part3: {
      taskDe: "Wochenendausflug in eine andere Stadt planen",
      situationDe:
        "Sie und Ihr Partner möchten zusammen ein Wochenende (Samstag und Sonntag) in einer interessanten Stadt verbringen.",
      checklistDe: [
        "Welche Stadt wählen Sie und wie fahren Sie dorthin?",
        "Wo möchten Sie übernachten (Hotel, Hostel, Ferienwohnung)?",
        "Was wollen Sie besichtigen oder unternehmen?",
        "Wie hoch ist das Budget pro Person?",
      ],
    },
    redemittel: {
      part1: [
        "Am liebsten reise ich nach …, weil …",
        "Mein letzter Urlaub war in …",
        "Unter der Woche habe ich meistens wenig Zeit zum Kochen.",
      ],
      part2: [
        "Ein wichtiger Punkt in meinem Beitrag ist …",
        "Ich verstehe das Problem mit den Preisen, trotzdem …",
        "Meiner Ansicht nach sollte die Politik …",
      ],
      part3: [
        "Wie wäre es, wenn wir mit dem Regionalzug fahren?",
        "Sollen wir schon heute nach einer Unterkunft schauen?",
        "Wann treffen wir uns am Samstagmorgen am Bahnhof?",
      ],
    },
  },
  {
    id: "xs-04",
    realmId: 7,
    title: "Wohnen in der Großstadt oder auf dem Land?",
    part1Topics: [
      "Wohnung und Nachbarschaft",
      "Sport und Gesundheit",
      "Warum lernen Sie Deutsch?",
      "Wochenendaktivitäten",
    ],
    part2: {
      topicDe: "Wo lebt man besser: in der Großstadt oder auf dem Land?",
      candidateACard: {
        titleDe: "Pro Großstadt",
        authorRole: "Leila, 24, Studentin",
        statementDe:
          "In der Stadt habe ich alles direkt vor der Tür: Arbeit, Kultur, gute Busverbindungen und viele verschiedene Menschen.",
        guidingPoints: [
          "Geben Sie Leilas Aussage kurz wieder.",
          "Welche Vorteile bietet das Stadtleben für junge Leute?",
          "Welche Nachteile sehen Sie (z. B. Miete, Lärm)?",
          "Fragen Sie Ihren Partner nach seiner Erfahrung.",
        ],
      },
      candidateBCard: {
        titleDe: "Pro Landleben",
        authorRole: "Heinrich, 55, Tischler",
        statementDe:
          "Auf dem Land kennt man seine Nachbarn, die Luft ist sauber und die Kinder können sicher im Garten spielen.",
        guidingPoints: [
          "Geben Sie Heinrichs Aussage kurz wieder.",
          "Für wen ist das Landleben besonders geeignet?",
          "Welche Schwierigkeiten gibt es ohne Auto auf dem Land?",
          "Wo würden Sie selbst am liebsten wohnen?",
        ],
      },
    },
    part3: {
      taskDe: "Einweihungsparty für eine gemeinsame Freundin organisieren",
      situationDe:
        "Ihre gemeinsame Freundin Anna ist in eine neue Wohnung gezogen. Sie möchten für sie eine kleine Überraschungs-Einweihungsparty planen.",
      checklistDe: [
        "Tag und Uhrzeit festlegen (und Anna diskret einladen)",
        "Wie viele Gäste kommen und wer kauft Getränke?",
        "Welches praktische Geschenk für die Wohnung kaufen Sie?",
        "Wer hilft beim Aufräumen am Ende?",
      ],
    },
    redemittel: {
      part1: [
        "Ich wohne in einer …-Zimmer-Wohnung im Zentrum / am Stadtrand.",
        "Um fit zu bleiben, mache ich zweimal pro Woche …",
        "Deutsch ist wichtig für meinen Beruf / mein Studium.",
      ],
      part2: [
        "Das Thema „Stadt oder Land“ ist heute sehr aktuell.",
        "Für Familien ist das Land oft ideal, während …",
        "Ich habe selbst sowohl … als auch … erlebt.",
      ],
      part3: [
        "Ich finde, wir sollten ihr etwas Praktisches schenken, zum Beispiel …",
        "Kannst du die Einladungen in der Gruppe verschicken?",
        "Super, dann machen wir es genau so!",
      ],
    },
  },
  {
    id: "xs-05",
    realmId: 7,
    title: "Online-Einkaufen vs. Geschäfte in der Innenstadt",
    part1Topics: [
      "Herkunft und bisherige Wohnorte",
      "Einkaufen und Konsumgewohnheiten",
      "Freunde und Familie",
      "Lieblingsjahreszeit",
    ],
    part2: {
      topicDe: "Kaufen wir zu viel im Internet ein?",
      candidateACard: {
        titleDe: "Pro lokale Geschäfte",
        authorRole: "Claudia, 51, Buchhändlerin",
        statementDe:
          "Wenn alle nur noch online bestellen, sterben unsere Innenstädte. Persönliche Beratung und echte Begegnungen kann keine Webseite ersetzen.",
        guidingPoints: [
          "Fassen Sie Claudias Sorge zusammen.",
          "Warum sind kleine Geschäfte wichtig für eine Stadt?",
          "Wo kaufen Sie Kleidung, Bücher und Lebensmittel am liebsten?",
          "Reagieren Sie auf die Argumente fürs Online-Shopping.",
        ],
      },
      candidateBCard: {
        titleDe: "Pro Online-Shopping",
        authorRole: "Kevin, 27, Krankenpfleger",
        statementDe:
          "Nach der Schicht haben die Geschäfte oft schon geschlossen. Im Internet kann ich rund um die Uhr Preise vergleichen und finde auch spezielle Produkte.",
        guidingPoints: [
          "Fassen Sie Kevins Argumente zusammen.",
          "Welche praktischen Vorteile bietet das Online-Einkaufen?",
          "Welche Probleme gibt es bei Rücksendungen und Verpackungen?",
          "Überlegen Sie, wie man beides gut kombinieren kann.",
        ],
      },
    },
    part3: {
      taskDe: "Nachbarschafts-Flohmarkt im Innenhof planen",
      situationDe:
        "In Ihrem Wohnhaus möchten Sie mit Ihrem Nachbarn am nächsten Sonntag einen kleinen Flohmarkt im Hof organisieren.",
      checklistDe: [
        "Genehmigung der Hausverwaltung einholen",
        "Werbung machen (Zettel im Hausflur?)",
        "Was wird verkauft (Kleidung, Bücher, Spielzeug)?",
        "Plan B bei schlechtem Wetter (Keller oder anderer Tag?)",
      ],
    },
    redemittel: {
      part1: [
        "Kleidung probiere ich am liebsten direkt im Geschäft an.",
        "Meine Lieblingsjahreszeit ist der …, weil …",
        "Am Wochenende besuche ich gerne meine Familie.",
      ],
      part2: [
        "Bei diesem Thema gibt es zwei ganz unterschiedliche Perspektiven.",
        "Ein großer Nachteil des Online-Handels ist der viele Verpackungsmüll.",
        "Deshalb finde ich die Kombination aus beidem am besten.",
      ],
      part3: [
        "Zuerst sollten wir die Hausverwaltung fragen, ob wir den Hof nutzen dürfen.",
        "Ich kann einen kleinen Flyer gestalten und ausdrucken.",
        "Falls es regnet, verschieben wir es einfach um eine Woche.",
      ],
    },
  },
  {
    id: "xs-06",
    realmId: 7,
    title: "Fremdsprachen lernen mit Apps oder im Kurs?",
    part1Topics: [
      "Vorstellung und Berufsziel",
      "Erfahrungen mit Fremdsprachen",
      "Technische Geräte im Alltag",
      "Lesen, Kino oder Musik",
    ],
    part2: {
      topicDe: "Kann man eine Fremdsprache genauso gut mit einer App lernen wie in einem Kurs?",
      candidateACard: {
        titleDe: "Pro Sprachkurs",
        authorRole: "Beatrice, 40, Dozentin",
        statementDe:
          "Eine Sprache lernt man nur durch echtes Sprechen. In einem Kurs bekommt man sofort Korrekturen und verliert die Angst vor Fehlern.",
        guidingPoints: [
          "Erklären Sie Beatrices Standpunkt.",
          "Welche Vorteile bietet ein Kurs mit Lehrkraft und Gruppe?",
          "Was hilft Ihnen persönlich beim Deutschlernen am meisten?",
          "Sprechen Sie über Motivation und Regelmäßigkeit.",
        ],
      },
      candidateBCard: {
        titleDe: "Pro Sprach-Apps",
        authorRole: "Daniel, 25, Informatiker",
        statementDe:
          "Mit einer App kann ich flexibel in der U-Bahn Vokabeln wiederholen. Für Berufstätige mit wenig Zeit ist das die beste Lösung.",
        guidingPoints: [
          "Erklären Sie Daniels Standpunkt.",
          "Wann sind Apps besonders praktisch und nützlich?",
          "Was können Apps noch nicht so gut leisten?",
          "Entwerfen Sie gemeinsam die beste Lernmethode.",
        ],
      },
    },
    part3: {
      taskDe: "Eine Lerngruppe für die telc-B1-Prüfung gründen",
      situationDe:
        "Sie und Ihr Partner bereiten sich beide auf die telc-B1-Prüfung vor und möchten eine feste wöchentliche Lerngruppe gründen.",
      checklistDe: [
        "Wie oft und wo treffen Sie sich (Bibliothek, Café, online)?",
        "Welche Prüfungsteile üben Sie zusammen (Sprechen, Schreiben, Hören)?",
        "Welche Bücher oder Materialien nutzen Sie?",
        "Suchen Sie noch weitere Mitglieder aus dem Kurs?",
      ],
    },
    redemittel: {
      part1: [
        "Ich spreche bereits … und lerne seit … Deutsch.",
        "Besonders schwer finde ich …, aber … macht mir Spaß.",
        "Wenn ich abends nach Hause komme, höre ich gern Podcasts.",
      ],
      part2: [
        "Meiner Meinung nach ergänzen sich Apps und Kurse sehr gut.",
        "Für die Aussprache und das freie Sprechen braucht man echte Menschen.",
        "In meiner eigenen Vorbereitung nutze ich …",
      ],
      part3: [
        "Wollen wir uns einmal pro Woche für zwei Stunden in der Bibliothek treffen?",
        "Beim Sprechen könnten wir uns gegenseitig Feedback geben.",
        "Ich schreibe eine Nachricht in die Kursgruppe und frage, wer mitmachen will.",
      ],
    },
  },
];
