import type { SpeakingScenario, WritingPrompt } from "../../shared/types.ts";

export const extraWritingPrompts2: WritingPrompt[] = [
  {
    id: "xw2-01",
    realmId: 4,
    title: "Reklamation eines defekten Fahrrads",
    register: "formell",
    contextDe:
      "Sie haben vor drei Wochen in einem Fahrradfachgeschäft ein neues Trekkingrad gekauft. Nach wenigen Fahrten treten mehrere Mängel auf, und Sie möchten schriftlich reklamieren.",
    stimulusTextDe: `Kundenservice Radhaus Nord GmbH
Bahnhofstraße 48, 28195 Bremen

Vielen Dank für Ihren Einkauf (Rechnungsnummer RN-2026-4189). Sollten innerhalb der gesetzlichen Gewährleistung Probleme an Ihrem Fahrrad auftreten, schreiben Sie uns bitte eine E-Mail an service@radhaus-nord.de und schildern Sie die Mängel möglichst genau.`,
    instructionsDe:
      "Schreiben Sie eine formelle Beschwerde-E-Mail an das Radhaus Nord. Bearbeiten Sie alle vier Leitpunkte und achten Sie auf eine höfliche, sachliche Ausdrucksweise sowie passende Anrede und Grußformel.",
    leitpunkte: [
      "Wann und welches Fahrrad Sie gekauft haben (inklusive Rechnungsnummer)",
      "Genaue Beschreibung der aufgetretenen Mängel",
      "Warum Sie das Fahrrad dringend im Alltag benötigen",
      "Konkrete Forderung (Reparatur, Umtausch oder Preisnachlass) und Terminvorschlag",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Sehr geehrte Damen und Herren,",
      "ich schreibe Ihnen bezüglich meines Fahrradkaufs vom …",
      "Leider musste ich bereits nach kurzer Zeit feststellen, dass …",
      "Sowohl … als auch … funktionieren nicht einwandfrei.",
      "Da ich täglich auf das Fahrrad angewiesen bin, bitte ich Sie um …",
      "Ich erwarte eine kostenlose Nachbesserung im Rahmen der Gewährleistung.",
      "Bitte teilen Sie mir bis zum … mit, wann ich das Rad vorbeibringen kann.",
      "Mit freundlichen Grüßen",
    ],
    musterloesungDe: `Sehr geehrte Damen und Herren,

ich schreibe Ihnen bezüglich meines neuen Trekkingrads vom Typ „Albatros City“, das ich am 4. November unter der Rechnungsnummer RN-2026-4189 in Ihrer Filiale in Bremen gekauft habe. Leider traten bereits nach wenigen Fahrten erhebliche Mängel auf.

Die Gangschaltung springt bei Steigungen regelmäßig zurück, und die vordere Scheibenbremse quietscht nicht nur laut, sondern bremst auch deutlich zu schwach. Zudem lässt sich das Rücklicht manchmal gar nicht einschalten. Da ich das Fahrrad jeden Tag für meinen Arbeitsweg benötige, ist die aktuelle Situation für mich sowohl unpraktisch als auch unsicher.

Im Rahmen der gesetzlichen Gewährleistung bitte ich Sie um eine kostenlose Reparatur oder, falls das nicht möglich ist, um einen Umtausch gegen ein fehlerfreies Modell. Bitte geben Sie mir bis kommenden Freitag Bescheid, ob ich das Rad am Samstagvormittag vorbeibringen kann.

Mit freundlichen Grüßen
Tarik Demir`,
  },
  {
    id: "xw2-02",
    realmId: 4,
    title: "Einladung zum Jubiläums-Brunch",
    register: "informell",
    contextDe:
      "Sie wohnen seit genau fünf Jahren in Ihrer Stadt und möchten diesen Anlass mit guten Freunden bei einem gemütlichen Sonntagsbrunch feiern.",
    stimulusTextDe: `Nachricht in der Freundesgruppe:
„Hey zusammen! Kaum zu glauben, dass du jetzt schon fünf Jahre hier wohnst – das sollten wir eigentlich feiern, oder? Sag doch einfach mal Bescheid, wann es dir passt!“ – Mia`,
    instructionsDe:
      "Schreiben Sie eine informelle E-Mail an Ihre Freundinnen und Freunde und laden Sie sie zum Jubiläums-Brunch ein. Gehen Sie auf alle vier Leitpunkte ein.",
    leitpunkte: [
      "Anlass der Einladung, Datum und Uhrzeit",
      "Ort des Brunches und Hinweis zur Anfahrt oder zum Eingang",
      "Was Sie vorbereiten und was die Gäste eventuell mitbringen können",
      "Bis wann die Gäste zusagen sollen und Bitte um Hinweis auf Allergien",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Liebe Freundinnen und Freunde,",
      "kaum zu glauben, aber ich lebe jetzt schon … Jahre hier!",
      "Aus diesem Anlass möchte ich euch herzlich zu einem … einladen.",
      "Es wäre toll, wenn jemand … mitbringen könnte.",
      "Gebt mir bitte bis spätestens … kurz Bescheid, ob ihr kommt.",
      "Schreibt mir auch, falls ihr etwas nicht esst oder Allergien habt.",
      "Ich freue mich schon riesig auf euch!",
    ],
    musterloesungDe: `Liebe Freundinnen und Freunde,

kaum zu glauben, aber nächste Woche wohne ich schon genau fünf Jahre hier in Leipzig! Das möchte ich unbedingt gemeinsam mit euch feiern und lade euch deshalb herzlich zu einem großen Jubiläums-Brunch ein. Wir treffen uns am Sonntag, dem 17. Mai, ab 10:30 Uhr bei mir zu Hause in der Lindenstraße 22. Falls die Haustür unten geschlossen ist, klingelt einfach bei „Kovács“ im zweiten Stock – die U-Bahn hält direkt um die Ecke.

Für frische Brötchen, Kaffee, Tee, Käse und hausgemachte Marmelade sorge ich natürlich selbst. Es wäre aber super, wenn jemand einen Obstsalat, ein paar Pancakes oder etwas Saft mitbringen könnte. Schreibt einfach kurz in die Gruppe, wer Lust hat, etwas beizusteuern.

Bitte gebt mir bis spätestens Mittwoch Bescheid, ob ihr Zeit habt. Teilt mir auch mit, falls jemand Allergien hat oder vegetarisch beziehungsweise vegan isst. Ich freue mich schon riesig auf einen entspannten Sonntag mit euch!

Herzliche Grüße
Nora`,
  },
  {
    id: "xw2-03",
    realmId: 4,
    title: "Anfrage für einen Betreuungsplatz in der Kita",
    register: "halbformell",
    contextDe:
      "Sie beginnen in wenigen Monaten eine neue Arbeitsstelle und suchen für Ihre dreijährige Tochter einen Halbtags- oder Ganztagsplatz in einer Kindertagesstätte.",
    stimulusTextDe: `Kindertagesstätte Sonnenblume (Graz)
Leitung: Frau Karin Hofer

Herzlich willkommen auf der Seite unserer Kita! Wir betreuen Kinder im Alter von ein bis sechs Jahren in kleinen Gruppen mit großem Garten. Bei Interesse an einem freien Platz senden Sie uns bitte eine kurze Anfrage per E-Mail an leitung@kita-sonnenblume.at.`,
    instructionsDe:
      "Schreiben Sie eine höfliche, halbformelle E-Mail an die Leiterin, Frau Hofer. Behandeln Sie alle vier Leitpunkte und achten Sie auf eine freundliche, klare Struktur.",
    leitpunkte: [
      "Kurze Vorstellung Ihrer Familie und Ihres Kindes (Alter, Interessen)",
      "Ab wann und wie viele Stunden täglich Sie die Betreuung benötigen",
      "Frage nach freien Plätzen, Kosten und einem Besichtigungstermin",
      "Ihre Kontaktdaten für Rückfragen",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Sehr geehrte Frau …, / Liebe Frau …,",
      "wir sind vor Kurzem auf Ihre Kita aufmerksam geworden.",
      "Unsere Tochter / Unser Sohn ist … Jahre alt und …",
      "Ab dem … benötigen wir eine Betreuung von … bis … Uhr.",
      "Mich würde besonders interessieren, ob …",
      "Hätten Sie vielleicht Zeit für einen kurzen Besichtigungstermin?",
      "Vielen Dank im Voraus für Ihre Rückmeldung.",
    ],
    musterloesungDe: `Sehr geehrte Frau Hofer,

wir haben viel Gutes über Ihre Kindertagesstätte gehört und vor allem Ihr schöner Garten hat uns auf der Website sofort gefallen. Deshalb möchte ich mich heute wegen eines Betreuungsplatzes für unsere Tochter Sofia erkundigen.

Sofia ist drei Jahre alt, sehr neugierig und spielt am liebsten draußen mit anderen Kindern. Sie malt außerdem gerne und singt oft Lieder. Da ich ab September wieder in Teilzeit arbeite, suchen wir ab dem 1. September einen Betreuungsplatz von Montag bis Freitag, idealerweise von 8:00 bis 14:30 Uhr.

Könnten Sie uns bitte mitteilen, ob im Herbst noch ein Platz frei ist und wie hoch die monatlichen Beiträge inklusive Mittagessen sind? Außerdem würden wir Ihre Kita sehr gerne einmal persönlich besuchen und das Team kennenlernen.

Sie erreichen mich werktags ab 15 Uhr telefonisch unter 0664 5502941 oder jederzeit per E-Mail. Über eine kurze Antwort würden wir uns sehr freuen.

Freundliche Grüße
Daniela Berger`,
  },
  {
    id: "xw2-04",
    realmId: 4,
    title: "Antwort auf ein Hilfsangebot vom Nachbarn",
    register: "informell",
    contextDe:
      "Sie haben sich beim Sport den Fuß verstaucht und können eine Woche lang kaum laufen. Ihr netter Nachbar hat Ihnen angeboten zu helfen.",
    stimulusTextDe: `Hallo!

Ich habe gestern im Treppenhaus gesehen, dass du auf Krücken läufst. Das tut mir total leid! Wenn du Hilfe beim Einkaufen, beim Müll oder beim Gassigehen brauchst, sag mir einfach Bescheid. Ich habe diese Woche nach der Arbeit genug Zeit.

Alles Gute und liebe Grüße
Tobias`,
    instructionsDe:
      "Antworten Sie Ihrem Nachbarn Tobias in einer freundlichen, informellen E-Mail. Gehen Sie auf alle vier Leitpunkte ein.",
    leitpunkte: [
      "Bedanken Sie sich herzlich und erzählen Sie kurz, was passiert ist.",
      "Sagen Sie konkret, wobei Tobias Ihnen helfen könnte.",
      "Schlagen Sie einen passenden Tag oder eine Uhrzeit vor.",
      "Wie Sie sich bei ihm bedanken möchten, wenn Sie wieder gesund sind.",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Vielen lieben Dank für dein nettes Angebot!",
      "Es ist wirklich toll, so hilfsbereite Nachbarn zu haben.",
      "Leider habe ich mir beim … den Fuß verstaucht.",
      "Wenn es dir keine Umstände macht, könntest du vielleicht …",
      "Am besten würde mir … gegen … Uhr passen.",
      "Sobald ich wieder laufen kann, lade ich dich herzlich zu … ein.",
      "Nochmals danke und bis bald!",
    ],
    musterloesungDe: `Lieber Tobias,

vielen lieben Dank für dein tolles Angebot! Ich habe mich wirklich sehr über deine Nachricht gefreut, weil es nicht selbstverständlich ist, so aufmerksame Nachbarn zu haben. Am Dienstag bin ich beim Joggen im Park auf einer nassen Wurzel ausgerutscht und habe mir den linken Knöchel stark verstaucht. Zum Glück ist nichts gebrochen, aber laut Ärztin muss ich den Fuß noch mindestens eine Woche ruhigstellen.

Tatsächlich wäre es eine riesige Hilfe, wenn du mir einmal im Supermarkt ein paar schwere Sachen wie Wasser, Milch, Obst und Brot mitbringen könntest. Das Geld gebe ich dir natürlich sofort bar zurück. Falls es dir passt, wäre Donnerstagabend gegen 18 Uhr super – ich schreibe dir vorher noch eine kurze Einkaufsliste.

Sobald ich wieder ohne Krücken laufen kann, lade ich dich als Dankeschön herzlich auf Kaffee und selbst gebackenen Kuchen ein!

Liebe Grüße
Samira`,
  },
  {
    id: "xw2-05",
    realmId: 6,
    title: "Bewerbung für einen Teilzeitjob im Café",
    register: "formell",
    contextDe:
      "Sie interessieren sich für eine Teilzeitstelle im Service und Verkauf eines beliebten Cafés in der Altstadt und senden eine schriftliche Bewerbung.",
    stimulusTextDe: `Bäckerei & Café Kornblume (Zürich)
Stellenausschreibung: Servicekraft (Teilzeit, 50 %)

Wir suchen per sofort oder nach Vereinbarung eine zuverlässige, kommunikative Person für unser Tagescafé (ca. 20 Stunden/Woche, flexibel nach Dienstplan). Ihre Aufgaben: Gäste bedienen, Kaffeespezialitäten zubereiten, Kasse führen. Bewerbungen bitte per E-Mail an jobs@cafe-kornblume.ch.`,
    instructionsDe:
      "Schreiben Sie eine formelle Bewerbungs-E-Mail an das Café Kornblume. Bearbeiten Sie alle vier Leitpunkte und achten Sie auf korrekte Form und höflichen Stil.",
    leitpunkte: [
      "Grund des Schreibens und gewünschter Arbeitsbeginn",
      "Ihre bisherigen Erfahrungen und Stärken im Umgang mit Kundschaft",
      "Ihre zeitliche Verfügbarkeit und Deutschkenntnisse",
      "Bitte um ein Vorstellungsgespräch sowie Erwähnung der Anhänge",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Sehr geehrte Damen und Herren,",
      "mit großem Interesse habe ich Ihre Stellenausschreibung gelesen.",
      "Hiermit bewerbe ich mich um die Teilzeitstelle als …",
      "In meiner früheren Tätigkeit konnte ich bereits Erfahrung in … sammeln.",
      "Zu meinen Stärken gehören Freundlichkeit, Zuverlässigkeit und Teamfähigkeit.",
      "Im Anhang finden Sie meinen Lebenslauf sowie meine Zeugnisse.",
      "Über eine Einladung zu einem persönlichen Gespräch freue ich mich sehr.",
      "Mit freundlichen Grüßen",
    ],
    musterloesungDe: `Sehr geehrte Damen und Herren,

mit großem Interesse habe ich Ihre Stellenausschreibung für eine Servicekraft in Teilzeit gelesen und bewerbe mich hiermit ab dem nächstmöglichen Termin bei Ihnen.

Ich habe bereits zwei Jahre in einer lebhaften Bäckerei gearbeitet und dort sowohl Gäste im Café bedient als auch die Kasse sicher geführt. Außerdem bereite ich gerne verschiedene Kaffeespezialitäten zu und behalte selbst in hektischen Morgenstunden einen ruhigen Kopf. Zu meinen Stärken zählen Freundlichkeit, Zuverlässigkeit und Freude am Kontakt mit Menschen.

Da ich aktuell nur nachmittags einen weiterführenden Deutschkurs besuche, kann ich unter der Woche vormittags sowie an Samstagen flexibel arbeiten. Meine Deutschkenntnisse liegen bereits auf gutem Niveau B1, und ich spreche außerdem Englisch und Spanisch.

Meinen Lebenslauf sowie mein Arbeitszeugnis finden Sie im Anhang dieser E-Mail. Über eine Einladung zu einem persönlichen Vorstellungsgespräch oder einem kurzen Probearbeiten würde ich mich sehr freuen.

Mit freundlichen Grüßen
Lukas Novak`,
  },
  {
    id: "xw2-06",
    realmId: 4,
    title: "Terminverschiebung in der Zahnarztpraxis",
    register: "halbformell",
    contextDe:
      "Sie haben nächste Woche einen Kontrolltermin bei Ihrer Zahnärztin, müssen diesen aber wegen einer kurzfristigen Dienstreise verschieben.",
    stimulusTextDe: `Terminerinnerung – Zahnarztpraxis Dr. Weber
Liebe Patientin, lieber Patient,

wir erinnern Sie an Ihren Vorsorgetermin am Mittwoch, 22. April, um 10:15 Uhr. Sollten Sie verhindert sein, bitten wir Sie, den Termin mindestens 24 Stunden vorher abzusagen oder zu verschieben: termin@praxis-weber.de.`,
    instructionsDe:
      "Schreiben Sie eine freundliche, halbformelle E-Mail an das Praxisteam von Dr. Weber. Behandeln Sie alle vier Leitpunkte.",
    leitpunkte: [
      "Bezug auf Ihren bestehenden Termin (Datum und Uhrzeit)",
      "Kurzer Grund für die Absage und Entschuldigung",
      "Zwei konkrete Alternativvorschläge für einen neuen Termin",
      "Frage nach der Bestätigung und Hinweis auf Ihre Telefonnummer",
    ],
    minWords: 120,
    maxWords: 180,
    redemittel: [
      "Liebes Praxisteam, / Sehr geehrte Damen und Herren,",
      "vielen Dank für die Erinnerung an meinen Termin am …",
      "Leider muss ich diesen Termin aus beruflichen Gründen verschieben.",
      "Es tut mir leid wegen der Umstände.",
      "Wäre bei Ihnen stattdessen am … oder am … noch etwas frei?",
      "Am besten passt es mir nachmittags ab … Uhr.",
      "Bitte bestätigen Sie mir den neuen Termin kurz per E-Mail.",
    ],
    musterloesungDe: `Liebes Praxisteam von Dr. Weber,

vielen Dank für die freundliche Erinnerung an meinen Vorsorgetermin am Mittwoch, dem 22. April, um 10:15 Uhr. Leider kann ich diesen Termin nicht wahrnehmen und muss Sie bitten, ihn zu verschieben.

Mein Arbeitgeber hat mir heute Morgen überraschend mitgeteilt, dass ich von Dienstag bis Donnerstag auf eine wichtige Schulung nach Frankfurt fahren muss. Es tut mir sehr leid wegen der kurzfristigen Umstände. Da es sich um eine regelmäßige Kontrolle handelt, würde ich den Termin aber gerne zeitnah nachholen.

Wäre bei Ihnen stattdessen am Freitag, dem 24. April, nachmittags ab 15:00 Uhr noch ein Termin frei? Alternativ hätte ich auch am darauffolgenden Dienstag, dem 28. April, vormittags zwischen 8:00 und 11:00 Uhr Zeit.

Bitte schicken Sie mir eine kurze Bestätigung per E-Mail oder rufen Sie mich unter 0152 4489103 an. Vielen Dank im Voraus!

Freundliche Grüße
Hanna Lindner`,
  },
];

export const extraSpeakingScenarios2: SpeakingScenario[] = [
  {
    id: "xs2-01",
    realmId: 7,
    title: "Bargeldloses Bezahlen",
    part1Topics: [
      "Name, Herkunft und Wohnort",
      "Familie und Freunde",
      "Beruf oder aktueller Sprachkurs",
      "Einkaufsgewohnheiten im Alltag",
      "Pläne für das nächste Wochenende",
    ],
    part2: {
      topicDe: "Sollte man in Geschäften und Restaurants bald nur noch mit Karte oder Smartphone bezahlen können?",
      candidateACard: {
        titleDe: "Pro bargeldloses Bezahlen",
        authorRole: "Markus, 34, Bäckereiinhaber",
        statementDe:
          "Seit die meisten Kunden mit Karte oder Handy zahlen, geht es an der Kasse viel schneller. Außerdem muss ich abends nicht mehr stundenlang Münzen zählen oder zur Bank fahren.",
        guidingPoints: [
          "Fassen Sie die Meinung von Markus mit eigenen Worten zusammen.",
          "Nennen Sie Vorteile von Kartenzahlung und Mobile Payment.",
          "Erzählen Sie, wie Sie selbst meistens bezahlen.",
          "Fragen Sie Ihren Partner nach seiner Erfahrung.",
        ],
      },
      candidateBCard: {
        titleDe: "Pro Bargeld behalten",
        authorRole: "Helga, 68, Rentnerin",
        statementDe:
          "Mit Bargeld habe ich genau im Blick, wie viel Geld ich ausgebe. Außerdem funktioniert ein Schein auch dann, wenn das Internet ausfällt oder mein Akku leer ist.",
        guidingPoints: [
          "Erklären Sie die Bedenken von Helga.",
          "Nennen Sie Vorteile von Münzen und Scheinen im Alltag.",
          "Erzählen Sie, wie in Ihrem Heimatland bezahlt wird.",
          "Diskutieren Sie gemeinsam über eine gute Lösung für alle Generationen.",
        ],
      },
    },
    part3: {
      taskDe: "Gemeinsamer Ausflug mit einer kleinen Besuchergruppe",
      situationDe:
        "Bekannte aus dem Ausland besuchen Sie für zwei Tage. Sie möchten gemeinsam einen schönen Tagesausflug planen und vorher klären, wie Sie alles organisieren und bezahlen.",
      checklistDe: [
        "Wohin soll der Ausflug gehen (Stadt, See oder Berge)?",
        "Wann treffen wir uns und wie reisen wir an?",
        "Welche Aktivitäten oder Sehenswürdigkeiten planen wir?",
        "Wo essen wir zu Mittag (Picknick oder Restaurant)?",
        "Wie bezahlen wir Tickets und Essen (Karte, App oder Bargeld)?",
        "Was passiert bei schlechtem Wetter?",
      ],
    },
    redemittel: {
      part1: [
        "Ich heiße … und wohne seit … in …",
        "Am liebsten kaufe ich im Supermarkt / auf dem Wochenmarkt ein.",
        "Am Wochenende möchte ich gerne …",
        "Ich zahle im Alltag meistens mit …",
        "Das ist für mich besonders praktisch, weil …",
      ],
      part2: [
        "In meinem Text berichtet …, dass …",
        "Ein großer Vorteil des bargeldlosen Bezahlens ist, dass …",
        "Auf der anderen Seite darf man nicht vergessen, dass …",
        "Wie ist das eigentlich bei dir? Hast du immer Bargeld dabei?",
        "Meiner Meinung nach wäre es am besten, wenn beide Möglichkeiten bleiben.",
      ],
      part3: [
        "Ich schlage vor, wir fahren mit dem Zug nach …",
        "Wollen wir für den Notfall auch etwas Bargeld mitnehmen?",
        "Was hältst du davon, wenn wir zuerst … besichtigen?",
        "Bei Regen könnten wir stattdessen ein Museum besuchen.",
        "Okay, dann buche ich die Tickets online und du überlegst dir ein Café.",
      ],
    },
  },
  {
    id: "xs2-02",
    realmId: 7,
    title: "Haustiere im Alltag",
    part1Topics: [
      "Vorstellung und Wohnsituation",
      "Freizeit und Bewegung an der frischen Luft",
      "Erfahrungen mit Tieren in der Familie",
      "Alltag zwischen Arbeit und Zuhause",
      "Reiseziele und Urlaubsplanung",
    ],
    part2: {
      topicDe: "Bereichern Haustiere unser Leben oder bedeuten sie in der Stadt zu viel Verantwortung?",
      candidateACard: {
        titleDe: "Haustiere machen glücklich",
        authorRole: "Klara, 27, Grafikerin",
        statementDe:
          "Mein Hund zwingt mich jeden Tag nach draußen, egal wie das Wetter ist. Seit ich ihn habe, kenne ich fast alle Nachbarn und fühle mich viel weniger gestresst.",
        guidingPoints: [
          "Geben Sie Klaras Meinung kurz wieder.",
          "Welche positiven Wirkungen haben Haustiere auf Menschen?",
          "Hatten Sie selbst schon einmal ein Haustier?",
          "Stellen Sie Ihrem Partner eine passende Rückfrage.",
        ],
      },
      candidateBCard: {
        titleDe: "Haustiere kosten Zeit und Geld",
        authorRole: "Stefan, 42, Krankenpfleger",
        statementDe:
          "Wer im Schichtdienst arbeitet und in einer kleinen Stadtwohnung lebt, hat oft zu wenig Zeit für ein Tier. Außerdem sind Tierarztkosten in den letzten Jahren stark gestiegen.",
        guidingPoints: [
          "Fassen Sie Stefans Argumente zusammen.",
          "Welche Schwierigkeiten gibt es bei der Tierhaltung in der Stadt?",
          "Wie wird das Thema Haustiere in Ihrem Heimatland gesehen?",
          "Überlegen Sie, welches Tier zu welchem Lebensstil passt.",
        ],
      },
    },
    part3: {
      taskDe: "Auf den Hund eines Freundes aufpassen",
      situationDe:
        "Ein guter Freund muss für drei Tage verreisen und hat Sie beide gebeten, gemeinsam auf seinen freundlichen Hund „Bello“ aufzupassen.",
      checklistDe: [
        "Wann holen wir Bello ab und wo schläft er?",
        "Wer geht morgens, mittags und abends mit ihm spazieren?",
        "Was frisst der Hund und wie oft bekommt er Futter?",
        "Welche Regeln gelten in der Wohnung?",
        "Was brauchen wir noch (Leine, Decke, Spielzeug)?",
        "Was machen wir, falls Bello krank wird oder etwas passiert?",
      ],
    },
    redemittel: {
      part1: [
        "Ich wohne in einer Wohnung mit / ohne Balkon.",
        "In meiner Kindheit hatten wir eine Katze / einen Hund / kein Tier.",
        "Ich gehe in meiner Freizeit gerne im Park spazieren.",
        "Wenn ich in den Urlaub fahre, plane ich gerne frühzeitig.",
        "Verantwortung zu übernehmen ist mir sehr wichtig.",
      ],
      part2: [
        "Die Person auf meiner Karte findet, dass …",
        "Ein Haustier kann gegen Einsamkeit helfen, allerdings …",
        "Man sollte sich vor dem Kauf genau überlegen, ob …",
        "Denkst du, dass jede Wohnung für ein Tier geeignet ist?",
        "Ich sehe das ähnlich, weil …",
      ],
      part3: [
        "Ich kann den Morgenspaziergang übernehmen, bevor ich zur Arbeit gehe.",
        "Würde es dir passen, wenn wir uns mittags abwechseln?",
        "Wir sollten unseren Freund unbedingt nach der Nummer des Tierarztes fragen.",
        "Gute Idee, wir schreiben uns alle wichtigen Infos einfach auf.",
        "Dann bleibt Bello am ersten Tag bei dir und ab Freitag bei mir.",
      ],
    },
  },
  {
    id: "xs2-03",
    realmId: 7,
    title: "Lernen im Internet",
    part1Topics: [
      "Name und aktueller Wohnort",
      "Schul- und Bildungsweg",
      "Wie Sie persönlich am besten Deutsch lernen",
      "Umgang mit Laptop, Tablet und Apps",
      "Berufliche Wünsche für die Zukunft",
    ],
    part2: {
      topicDe: "Sind Online-Kurse genauso gut wie klassischer Unterricht im Klassenzimmer?",
      candidateACard: {
        titleDe: "Pro Online-Lernen",
        authorRole: "Leila, 24, Studentin",
        statementDe:
          "Mit Online-Kursen spare ich mir jeden Tag eine Stunde Fahrtweg. Ich kann Videos pausieren, Notizen machen und genau dann lernen, wenn ich mich am besten konzentriere.",
        guidingPoints: [
          "Erklären Sie Leilas Sichtweise.",
          "Welche Vorteile bieten Apps, Videos und Online-Kurse?",
          "Nutzen Sie selbst digitale Lernangebote?",
          "Fragen Sie Ihren Partner nach seinen Lernerfahrungen.",
        ],
      },
      candidateBCard: {
        titleDe: "Pro Präsenzunterricht",
        authorRole: "Peter, 51, Weiterbildungsleiter",
        statementDe:
          "Im echten Kursraum traut man sich eher zu sprechen und lernt durch den direkten Austausch mit anderen. Allein vor dem Bildschirm verliert man schnell die Motivation.",
        guidingPoints: [
          "Geben Sie Peters Argumente wieder.",
          "Warum ist der persönliche Kontakt beim Lernen wichtig?",
          "Welche Probleme können beim Lernen zu Hause auftreten?",
          "Überlegen Sie, ob eine Mischung aus beidem sinnvoll wäre.",
        ],
      },
    },
    part3: {
      taskDe: "Eine gemeinsame Lerngruppe für die B1-Prüfung gründen",
      situationDe:
        "Sie beide bereiten sich auf die telc-B1-Prüfung vor und möchten eine kleine Lerngruppe mit vier anderen Kursteilnehmenden organisieren.",
      checklistDe: [
        "Präsenztreffen in der Bibliothek oder online per Video?",
        "Wie oft und an welchen Tagen treffen wir uns?",
        "Welche Prüfungsteile (Lesen, Hören, Schreiben, Sprechen) üben wir wann?",
        "Welche Materialien oder Apps benutzen wir?",
        "Wer erstellt die Einladung und die Chatgruppe?",
        "Wie bleiben alle motiviert (z. B. kleine Pausen oder Kaffee)?",
      ],
    },
    redemittel: {
      part1: [
        "Ich lerne am liebsten morgens / abends, weil ich dann ruhiger bin.",
        "Besonders hilfreich finde ich Vokabel-Apps und Podcasts.",
        "Nach dem B1-Kurs möchte ich gerne …",
        "In meinem Beruf braucht man viel digitale Erfahrung.",
        "Mir fällt das Sprechen leichter als das Schreiben.",
      ],
      part2: [
        "Laut meinem Text hat das Online-Lernen den Vorteil, dass …",
        "Ich stimme dir zu, dass es zu Hause oft schwerer ist, motiviert zu bleiben.",
        "Gerade bei Fremdsprachen braucht man echten Austausch.",
        "Welche Erfahrung hast du mit Videokursen gemacht?",
        "Vielleicht wäre ein Hybrid-Kurs die beste Kombination.",
      ],
      part3: [
        "Sollen wir uns zweimal pro Woche für anderthalb Stunden treffen?",
        "Am Dienstag könnten wir online üben und am Samstag in der Bibliothek.",
        "Jeder bereitet ein kleines Thema für den Teil Sprechen vor.",
        "Ich kann eine Chatgruppe anlegen und alle einladen.",
        "Einverstanden! Nach einer Stunde machen wir immer zehn Minuten Pause.",
      ],
    },
  },
  {
    id: "xs2-04",
    realmId: 7,
    title: "Auto oder Fahrrad in der Stadt",
    part1Topics: [
      "Herkunft und bisherige Wohnorte",
      "Ihr täglicher Weg zur Arbeit oder zum Kurs",
      "Sport und Gesundheit im Alltag",
      "Umweltbewusstes Verhalten",
      "Wünsche für eine lebenswerte Stadt",
    ],
    part2: {
      topicDe: "Braucht man in Großstädten überhaupt noch ein eigenes Auto oder reicht das Fahrrad?",
      candidateACard: {
        titleDe: "Pro Fahrrad in der Stadt",
        authorRole: "Jana, 31, Architektin",
        statementDe:
          "Mit dem Rad stehe ich nie im Stau, bleibe fit und bin oft sogar schneller als mit dem Auto. Parkplatzsuche und hohe Benzinkosten kenne ich gar nicht mehr.",
        guidingPoints: [
          "Fassen Sie Janas Erfahrungen zusammen.",
          "Welche Vorteile hat das Fahrrad für Mensch und Umwelt?",
          "Fahren Sie in der Stadt gerne Fahrrad?",
          "Gehen Sie auf mögliche Risiken oder Nachteile ein.",
        ],
      },
      candidateBCard: {
        titleDe: "Ohne Auto geht es nicht immer",
        authorRole: "Martin, 45, Handwerker und Vater",
        statementDe:
          "Wenn man zwei kleine Kinder, Werkzeuge oder einen Großeinkauf transportieren muss, ist ein Auto unverzichtbar. Bei Eis, Schnee und Starkregen ist Radfahren einfach gefährlich.",
        guidingPoints: [
          "Erklären Sie Martins Perspektive.",
          "In welchen Situationen ist ein Auto praktisch oder notwendig?",
          "Wie ist die Verkehrssituation in Ihrem Heimatland?",
          "Diskutieren Sie Alternativen wie Carsharing oder E-Lastenräder.",
        ],
      },
    },
    part3: {
      taskDe: "Eine Radtour mit Freunden am Sonntag planen",
      situationDe:
        "Das Wetter soll am kommenden Sonntag sonnig und warm sein. Sie möchten mit einer Gruppe von fünf Freunden eine entspannte Fahrradtour ins Grüne machen.",
      checklistDe: [
        "Wohin führt die Route und wie lang soll die Tour sein?",
        "Um wie viel Uhr und wo treffen wir uns?",
        "Braucht jemand noch ein Leihrad oder eine Pumpe?",
        "Was nehmen wir an Essen, Trinken und Ausrüstung mit?",
        "Wo planen wir eine Pause (Biergarten oder Picknickwiese)?",
        "Wer informiert alle über die genaue Strecke?",
      ],
    },
    redemittel: {
      part1: [
        "Für meinen Weg zur Arbeit brauche ich ungefähr … Minuten.",
        "Im Sommer fahre ich gerne Rad, aber im Winter nehme ich die Bahn.",
        "Bewegung im Alltag tut mir sehr gut.",
        "Mir ist wichtig, dass Städte grün und leise bleiben.",
        "Am Wochenende unternehme ich gerne etwas draußen.",
      ],
      part2: [
        "Auf meiner Karte betont …, dass …",
        "Einerseits ist das Fahrrad klimafreundlich und günstig, andererseits …",
        "Für Familien oder ältere Menschen ist der Umstieg nicht immer leicht.",
        "Wie siehst du die Rolle von Bussen und Bahnen?",
        "Ich denke, Carsharing ist für viele Stadtmenschen eine tolle Lösung.",
      ],
      part3: [
        "Wir könnten den Radweg entlang des Flusses nehmen – der ist schön flach.",
        "Eine Strecke von etwa 25 Kilometern schaffen alle gut.",
        "Ich bringe eine Luftpumpe und ein kleines Reparaturset mit.",
        "Jeder packt selbst Wasser und eine Regenjacke ein.",
        "Super, dann treffen wir uns um 10 Uhr vor dem Hauptbahnhof!",
      ],
    },
  },
  {
    id: "xs2-05",
    realmId: 7,
    title: "Saisonales Einkaufen",
    part1Topics: [
      "Name, Familie und Alltag",
      "Lieblingsessen und Kochen",
      "Wochenmärkte oder Supermärkte in Ihrer Nähe",
      "Erinnerungen an typische Gerichte aus der Heimat",
      "Nachhaltigkeit im Haushalt",
    ],
    part2: {
      topicDe: "Sollten wir beim Einkaufen stärker auf regionale und saisonale Lebensmittel achten?",
      candidateACard: {
        titleDe: "Pro regional und saisonal",
        authorRole: "Eva, 39, Biobäuerin",
        statementDe:
          "Erdbeeren im Winter schmecken nach nichts und legen tausende Kilometer zurück. Wer regional und nach Saison einkauft, unterstützt lokale Betriebe und isst frischer.",
        guidingPoints: [
          "Erklären Sie Evas Standpunkt.",
          "Welche Vorteile haben regionale und saisonale Produkte?",
          "Achten Sie beim Einkaufen auf die Herkunft der Lebensmittel?",
          "Beziehen Sie Ihren Partner aktiv ins Gespräch ein.",
        ],
      },
      candidateBCard: {
        titleDe: "Vielfalt und Preis sind wichtiger",
        authorRole: "Kemal, 28, Kochlehrling",
        statementDe:
          "Bio-Produkte vom Wochenmarkt sind oft teuer, und nicht jeder kann sie sich leisten. Außerdem liebe ich die Auswahl im Supermarkt, wenn ich internationale Rezepte ausprobieren möchte.",
        guidingPoints: [
          "Fassen Sie Kemals Argumente zusammen.",
          "Warum greifen viele Menschen lieber zu günstigeren Importwaren?",
          "Wie wird in Ihrem Heimatland eingekauft (Märkte vs. Supermarkt)?",
          "Suchen Sie nach einem realistischen Kompromiss.",
        ],
      },
    },
    part3: {
      taskDe: "Ein saisonales Abendessen für Freunde vorbereiten",
      situationDe:
        "Am Freitagabend kommen vier Freunde zu Besuch. Sie beide möchten ein leckeres, möglichst saisonales Menü kochen und gemeinsam alles organisieren.",
      checklistDe: [
        "Welches Menü kochen wir (Vorspeise, Hauptgericht, Dessert)?",
        "Berücksichtigen wir vegetarische oder vegane Wünsche?",
        "Wo kaufen wir die Zutaten ein (Wochenmarkt, Hofladen, Supermarkt)?",
        "Wie hoch ist unser Budget und wie teilen wir die Kosten?",
        "Wann treffen wir uns zum Kochen und wer übernimmt welche Aufgabe?",
        "Welche Getränke passen zum Essen?",
      ],
    },
    redemittel: {
      part1: [
        "Ich koche mehrmals pro Woche frisch zu Hause.",
        "Mein Lieblingsgericht ist …, weil es einfach und lecker ist.",
        "Samstags gehe ich manchmal über den Wochenmarkt.",
        "Beim Einkaufen achte ich sowohl auf den Preis als auch auf die Qualität.",
        "In meiner Familie spielt gemeinsames Essen eine große Rolle.",
      ],
      part2: [
        "Mein Text spricht sich klar für … aus.",
        "Wichtige Argumente sind der Geschmack und der Klimaschutz.",
        "Trotzdem verstehe ich, dass das Budget bei vielen knapp ist.",
        "Kaufst du lieber im Supermarkt oder auf dem Markt ein?",
        "Ein guter Kompromiss wäre, Obst und Gemüse lokal zu kaufen.",
      ],
      part3: [
        "Wie wäre es mit einer Kürbissuppe und einem frischen Ofengemüse?",
        "Das können auch unsere vegetarischen Freunde problemlos essen.",
        "Ich gehe am Freitagmorgen auf den Markt und besorge das Gemüse.",
        "Du könntest dich um das Brot, die Getränke und das Dessert kümmern.",
        "Die Kassenbons legen wir zusammen und teilen alles fair durch zwei.",
      ],
    },
  },
  {
    id: "xs2-06",
    realmId: 7,
    title: "Schichtarbeit und Freizeit",
    part1Topics: [
      "Name, Beruf und aktuelle Tätigkeit",
      "Arbeitszeiten und Tagesablauf",
      "Hobbys und Ausgleich nach der Arbeit",
      "Freunde treffen und Sozialleben",
      "Gesundheit und guter Schlaf",
    ],
    part2: {
      topicDe: "Hat Schichtarbeit mehr Vor- oder Nachteile für das Privatleben?",
      candidateACard: {
        titleDe: "Auch Schichtarbeit hat Vorteile",
        authorRole: "Anja, 33, Flugbegleiterin",
        statementDe:
          "Durch meine wechselnden Schichten habe ich oft vormittags frei. Dann sind das Schwimmbad, die Arztpraxis und der Supermarkt angenehm leer. Die Zuschläge helfen außerdem beim Sparen.",
        guidingPoints: [
          "Erklären Sie Anjas Argumente.",
          "Welche Vorteile können wechselnde Arbeitszeiten haben?",
          "Könnten Sie sich vorstellen, im Schichtdienst zu arbeiten?",
          "Fragen Sie Ihren Partner nach seiner Arbeitszeiterfahrung.",
        ],
      },
      candidateBCard: {
        titleDe: "Schwierig für Gesundheit und Familie",
        authorRole: "Robert, 48, Produktionsmitarbeiter",
        statementDe:
          "Nach der Nachtschicht schlafe ich am Tag schlecht, und am Wochenende verpasse ich oft Geburtstage oder Spiele meiner Kinder. Auf Dauer macht mich dieser Rhythmus müde.",
        guidingPoints: [
          "Geben Sie Roberts Probleme mit eigenen Worten wieder.",
          "Welche Folgen kann Schichtarbeit für Familie und Gesundheit haben?",
          "Welche Berufe brauchen unbedingt Schichtdienst?",
          "Überlegen Sie, wie Arbeitgeber Schichtkräfte besser unterstützen könnten.",
        ],
      },
    },
    part3: {
      taskDe: "Ein gemeinsames Hobby mit unterschiedlichen Arbeitszeiten planen",
      situationDe:
        "Sie beide arbeiten zu sehr unterschiedlichen Zeiten (eine Person im Büro, eine im Schichtdienst), möchten aber trotzdem regelmäßig zusammen Sport machen oder etwas unternehmen.",
      checklistDe: [
        "Welches Hobby oder welche Sportart passt zu uns beiden?",
        "Welche Wochentage und Uhrzeiten sind für beide machbar?",
        "Wie planen wir bei wechselnden Dienstplänen flexibel?",
        "Wo treffen wir uns (Fitnessstudio, Park oder Verein)?",
        "Brauchen wir eine spezielle Mitgliedschaft oder einen flexiblen Tarif?",
        "Was machen wir, wenn jemand nach einer Spätschicht zu müde ist?",
      ],
    },
    redemittel: {
      part1: [
        "Normalerweise arbeite ich von … bis … Uhr.",
        "Nach der Arbeit entspanne ich mich am liebsten mit …",
        "Ausreichend Schlaf ist mir sehr wichtig, um fit zu bleiben.",
        "Manchmal ist es schwer, alle Termine mit Freunden abzustimmen.",
        "Ich mag es, wenn mein Tag eine klare Struktur hat.",
      ],
      part2: [
        "Die Aussage auf meiner Karte zeigt, dass …",
        "Für Menschen ohne Kinder kann Schichtarbeit sogar attraktiv sein.",
        "Andererseits leidet das Familienleben stark unter Nacht- und Wochenendschichten.",
        "Hättest du lieber feste Bürozeiten oder wechselnde Schichten?",
        "Wichtig sind vor allem eine gerechte Bezahlung und genug Erholungszeit.",
      ],
      part3: [
        "Am besten suchen wir uns ein flexibles Angebot ohne feste Kurszeiten.",
        "Wir können jeden Sonntag kurz den Dienstplan für die nächste Woche vergleichen.",
        "Wenn du Frühschicht hast, könnten wir uns abends im Park treffen.",
        "Alternativ ist Schwimmen am frühen Morgen eine gute Idee.",
        "Und falls jemand völlig erschöpft ist, verschieben wir das Training einfach.",
      ],
    },
  },
];
