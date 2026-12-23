import type {
  AudioClip,
  DrillSet,
  HoerenT1Block,
  HoerenT2Block,
  HoerenT3Block,
  TextOption,
} from "../../shared/types.ts";

const rfOptions: TextOption[] = [
  { key: "richtig", text: "richtig" },
  { key: "falsch", text: "falsch" },
];

// ---------------------------------------------------------------------------
// HOEREN TEIL 1 — 4 Sets x 5 Clips = 20 Items
// ---------------------------------------------------------------------------

const t1Set1Clips: AudioClip[] = [
  {
    id: "dh2-t1-01-clip1",
    title: "Aussage 1: Tandem-Partner im Café",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-KatjaNeural",
        text: "Ich habe zwei Jahre lang nur mit einer App gelernt, aber sobald jemand auf Spanisch mit mir gesprochen hat, war ich komplett blockiert. Erst als ich eine Tandem-Partnerin gefunden habe, hat sich das geändert. Wir treffen uns jeden Dienstag nach der Arbeit in einem kleinen Café, reden dreißig Minuten auf Deutsch und dreißig Minuten auf Spanisch. Fehler sind uns egal, Hauptsache wir bleiben im Gespräch.",
      },
    ],
  },
  {
    id: "dh2-t1-01-clip2",
    title: "Aussage 2: Sprachen lernen im Urlaub",
    contextLabel: "Meinungsäußerung (AT)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "AT",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-AT-JonasNeural",
        text: "Viele Freunde von mir buchen im Sommer einen Intensivkurs in Wien oder Salzburg, wenn sie eine neue Sprache lernen wollen. Für mich funktioniert das leider nicht, weil ich dort fast nur andere Lernende treffe. Viel schneller habe ich Italienisch gelernt, als ich drei Wochen allein bei einer Gastfamilie in Bologna gewohnt habe. Beim gemeinsamen Kochen und Einkaufen musste ich plötzlich jeden Tag frei sprechen, auch ohne perfektes Vokabular.",
      },
    ],
  },
  {
    id: "dh2-t1-01-clip3",
    title: "Aussage 3: Karteikarten auf dem Weg zur Arbeit",
    contextLabel: "Meinungsäußerung (CH)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "CH",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-CH-LeniNeural",
        text: "Wenn ich abends nach Hause komme, bin ich meistens viel zu müde für einen langen Sprachkurs. Deshalb lerne ich lieber in ganz kleinen Portionen unterwegs. Jeden Morgen im Zug nach Bern gehe ich zwanzig Minuten lang meine digitalen Karteikarten durch und wiederhole schwierige Wörter lautlos. Die ganzen Sätze, die ich mir dabei speichere, helfen mir im Büro viel mehr als einzelne Vokabeln aus einer Liste.",
      },
    ],
  },
  {
    id: "dh2-t1-01-clip4",
    title: "Aussage 4: Kinderbücher und Comics",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-DE-KillianNeural",
        text: "Manche Erwachsene schämen sich ein bisschen, wenn sie in der Bibliothek Kinderbücher oder Comics ausleihen. Mir hat genau das am Anfang am meisten geholfen, als ich Französisch gelernt habe. Die Dialoge sind kurz, man versteht dank der Bilder fast alles ohne Wörterbuch, und die Sätze sind genauso gebaut wie im echten Alltag. Romane lese ich erst seit diesem Jahr, nachdem ich mich mit den leichteren Geschichten sicher gefühlt habe.",
      },
    ],
  },
  {
    id: "dh2-t1-01-clip5",
    title: "Aussage 5: Singen und Serien mit Untertiteln",
    contextLabel: "Meinungsäußerung (AT)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "AT",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-AT-IngridNeural",
        text: "Meine Tochter meint immer, ich soll mir englische Serien ohne Untertitel ansehen, damit ich schneller lerne. Aber wenn ich zu viel nicht verstehe, schalte ich frustriert ab. Deshalb lasse ich am Anfang lieber die englischen Untertitel laufen und notiere mir höchstens fünf neue Ausdrücke pro Folge. Außerdem höre ich beim Bügeln gern englische Musik und lese den Text mit. Das verbessert meine Aussprache spürbar.",
      },
    ],
  },
];

const t1Set1: HoerenT1Block = {
  subtest: "hoeren_t1",
  id: "dh2-t1-01-block",
  title: "Meinungen zum Thema Sprachenlernen",
  instructionsDe:
    "Sie hören fünf kurze Aussagen. Sie hören jede Aussage nur einmal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 1,
  clips: t1Set1Clips,
  items: [
    {
      id: "dh2-t1-01-q01",
      number: 1,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin spricht mit ihrer Tandem-Partnerin jede Woche in beiden Sprachen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["sprachen", "lernen"],
      explanationDe:
        "Sie treffen sich jeden Dienstag und reden jeweils dreißig Minuten auf Deutsch und dreißig Minuten auf Spanisch.",
      explanationEn:
        "They meet every Tuesday and speak 30 minutes in German and 30 minutes in Spanish.",
      evidenceQuote: "reden dreißig Minuten auf Deutsch und dreißig Minuten auf Spanisch.",
      audioClipId: "dh2-t1-01-clip1",
    },
    {
      id: "dh2-t1-01-q02",
      number: 2,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Der Sprecher hält Intensivkurse im Inland für die schnellste Methode, eine Sprache zu lernen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "nebensaetze"],
      topicTags: ["sprachen", "reisen"],
      explanationDe:
        "Bei Intensivkursen trifft er fast nur andere Lernende; schneller ging es bei einer Gastfamilie in Italien.",
      explanationEn:
        "He says intensive courses do not work well for him; staying with a host family in Bologna helped him learn much faster.",
      evidenceQuote: "Für mich funktioniert das leider nicht, weil ich dort fast nur andere Lernende treffe.",
      audioClipId: "dh2-t1-01-clip2",
    },
    {
      id: "dh2-t1-01-q03",
      number: 3,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin lernt lieber ganze Sätze als einzelne Wörter aus einer Liste.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
      topicTags: ["sprachen", "alltag"],
      explanationDe:
        "Sie speichert ganze Sätze auf ihren Karteikarten, weil ihr diese im Büro mehr helfen als einzelne Vokabeln.",
      explanationEn:
        "She saves full sentences because they help her more at work than isolated words.",
      evidenceQuote: "helfen mir im Büro viel mehr als einzelne Vokabeln aus einer Liste.",
      audioClipId: "dh2-t1-01-clip3",
    },
    {
      id: "dh2-t1-01-q04",
      number: 4,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Der Sprecher hat von Anfang an dicke französische Romane gelesen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "tempus_perfekt_praeteritum"],
      topicTags: ["lesen", "sprachen"],
      explanationDe:
        "Am Anfang haben ihm Kinderbücher und Comics geholfen; Romane liest er erst seit diesem Jahr.",
      explanationEn:
        "He started with children's books and comics and only began reading novels this year.",
      evidenceQuote: "Romane lese ich erst seit diesem Jahr, nachdem ich mich mit den leichteren Geschichten sicher gefühlt habe.",
      audioClipId: "dh2-t1-01-clip4",
    },
    {
      id: "dh2-t1-01-q05",
      number: 5,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin schaut englische Serien gern mit englischen Untertiteln an.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["medien", "sprachen"],
      explanationDe:
        "Ohne Untertitel schaltet sie frustriert ab, deshalb lässt sie am Anfang die englischen Untertitel laufen.",
      explanationEn:
        "Without subtitles she gets frustrated, so she prefers keeping English subtitles on.",
      evidenceQuote: "Deshalb lasse ich am Anfang lieber die englischen Untertitel laufen",
      audioClipId: "dh2-t1-01-clip5",
    },
  ],
};

const t1Set2Clips: AudioClip[] = [
  {
    id: "dh2-t1-02-clip1",
    title: "Aussage 1: Gleitzeit im Büro",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-DE-FlorianMultilingualNeural",
        text: "Seit unsere Firma Gleitzeit eingeführt hat, bin ich morgens viel entspannter. Ich gehöre zu den Leuten, die früh wach sind. Deshalb sitze ich oft schon um halb acht am Schreibtisch. Der große Vorteil ist, dass ich nachmittags um vier gehen kann und noch genug Zeit für Sport oder einen Arzttermin habe. Nur die Kernzeit zwischen zehn und fünfzehn Uhr müssen alle im Team einhalten.",
      },
    ],
  },
  {
    id: "dh2-t1-02-clip2",
    title: "Aussage 2: Kurze Mittagspausen",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-AmalaNeural",
        text: "Früher habe ich mein Brot einfach neben dem Computer gegessen und dabei weiter E-Mails beantwortet. Meine Hausärztin hat mir aber klar gesagt, dass mein Kopf eine echte Pause braucht. Jetzt gehe ich jeden Mittag mindestens dreißig Minuten mit zwei Kolleginnen raus in den Park. Das Handy bleibt im Büro. Danach kann ich mich am Nachmittag deutlich besser konzentrieren und mache weniger Flüchtigkeitsfehler.",
      },
    ],
  },
  {
    id: "dh2-t1-02-clip3",
    title: "Aussage 3: Vier-Tage-Woche im Handwerk",
    contextLabel: "Meinungsäußerung (AT)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "AT",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-AT-JonasNeural",
        text: "Unser kleiner Tischlereibetrieb testet seit drei Monaten die Vier-Tage-Woche. Wir arbeiten von Montag bis Donnerstag jeweils zehn Stunden und haben dafür am Freitag komplett frei. Am Abend bin ich zwar müder als früher, aber das lange Wochenende ist für unsere ganze Familie Gold wert. Auch für die Baustellen ist es praktisch, weil wir nicht dauernd Werkzeuge ein- und auspacken müssen.",
      },
    ],
  },
  {
    id: "dh2-t1-02-clip4",
    title: "Aussage 4: Wochenenddienste im Einzelhandel",
    contextLabel: "Meinungsäußerung (CH)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "CH",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-CH-JanNeural",
        text: "In der Bäckerei fange ich an manchen Tagen schon um fünf Uhr früh an, und auch jeder zweite Samstag gehört dazu. Das hat natürlich Nachteile, wenn meine Kollegen am Freitagabend lang ausgehen wollen. Andererseits mag ich es, dass unsere Stadt unter der Woche vormittags nicht so voll ist. Wenn ich mittwochs frei habe, erledige ich alle Einkäufe in aller Ruhe ohne lange Schlangen.",
      },
    ],
  },
  {
    id: "dh2-t1-02-clip5",
    title: "Aussage 5: Feierabend ohne Diensthandy",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-SeraphinaMultilingualNeural",
        text: "Im Homeoffice passiert es schnell, dass man abends um neun noch einmal kurz auf den Laptop schaut. Damit ist bei mir seit letztem Jahr Schluss. Ich habe mit meiner Chefin vereinbart, dass ich nach achtzehn Uhr weder Nachrichten lese noch Anrufe annehme, außer es gibt einen echten Notfall bei einem Kunden. Seit ich mein Arbeitszimmer nach Feierabend abschließe, schlafe ich endlich wieder ruhig durch.",
      },
    ],
  },
];

const t1Set2: HoerenT1Block = {
  subtest: "hoeren_t1",
  id: "dh2-t1-02-block",
  title: "Meinungen zum Thema Arbeitszeiten und Pause",
  instructionsDe:
    "Sie hören fünf kurze Aussagen. Sie hören jede Aussage nur einmal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 1,
  clips: t1Set2Clips,
  items: [
    {
      id: "dh2-t1-02-q01",
      number: 1,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "In der Firma des Sprechers dürfen die Mitarbeitenden auch während der Kernzeit frei wählen, ob sie arbeiten.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
      topicTags: ["arbeit", "zeit"],
      explanationDe:
        "Zwischen zehn und fünfzehn Uhr gilt eine Kernzeit, die alle im Team einhalten müssen.",
      explanationEn:
        "Everyone on the team must be available during the core hours from 10 a.m. to 3 p.m.",
      evidenceQuote: "Nur die Kernzeit zwischen zehn und fünfzehn Uhr müssen alle im Team einhalten.",
      audioClipId: "dh2-t1-02-clip1",
    },
    {
      id: "dh2-t1-02-q02",
      number: 2,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin lässt ihr Handy in der Mittagspause inzwischen im Büro liegen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["gesundheit", "arbeit"],
      explanationDe:
        "Sie geht jeden Mittag mit zwei Kolleginnen in den Park und lässt das Handy im Büro.",
      explanationEn:
        "She goes to the park with two colleagues at lunch and leaves her phone at the office.",
      evidenceQuote: "Das Handy bleibt im Büro.",
      audioClipId: "dh2-t1-02-clip2",
    },
    {
      id: "dh2-t1-02-q03",
      number: 3,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Der Tischlereibetrieb arbeitet seit drei Monaten weniger Stunden pro Tag.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
      topicTags: ["arbeit", "familie"],
      explanationDe:
        "Von Montag bis Donnerstag arbeiten sie jeweils zehn Stunden, dafür haben sie am Freitag frei.",
      explanationEn:
        "They work ten hours a day from Monday to Thursday in exchange for Fridays off.",
      evidenceQuote: "Wir arbeiten von Montag bis Donnerstag jeweils zehn Stunden und haben dafür am Freitag komplett frei.",
      audioClipId: "dh2-t1-02-clip3",
    },
    {
      id: "dh2-t1-02-q04",
      number: 4,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Der Sprecher muss jedes zweite Wochenende am Samstag in der Bäckerei arbeiten.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
      topicTags: ["arbeit", "alltag"],
      explanationDe:
        "Er sagt ausdrücklich, dass auch jeder zweite Samstag zu seinen Arbeitstagen gehört.",
      explanationEn:
        "He explicitly states that every second Saturday is part of his schedule.",
      evidenceQuote: "und auch jeder zweite Samstag gehört dazu.",
      audioClipId: "dh2-t1-02-clip4",
    },
    {
      id: "dh2-t1-02-q05",
      number: 5,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin ist nach achtzehn Uhr überhaupt nicht mehr erreichbar, auch nicht bei einem Notfall.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "konnektoren"],
      topicTags: ["homeoffice", "arbeit"],
      explanationDe:
        "Bei einem echten Notfall bei einem Kunden macht sie eine Ausnahme.",
      explanationEn:
        "She makes an exception if there is a real emergency with a client.",
      evidenceQuote: "außer es gibt einen echten Notfall bei einem Kunden.",
      audioClipId: "dh2-t1-02-clip5",
    },
  ],
};

const t1Set3Clips: AudioClip[] = [
  {
    id: "dh2-t1-03-clip1",
    title: "Aussage 1: Nachbarschafts-Chat im Wohnhaus",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-DE-ConradNeural",
        text: "Unser Mietshaus hat seit einem Jahr eine gemeinsame Chatgruppe. Am Anfang dachte ich, da wird den ganzen Tag nur gemeckert, wenn jemand im Flur Schuhe stehen lässt. Zum Glück ist das gar nicht so. Meistens leiht sich jemand Werkzeug aus, fragt nach einem freien Parkplatz oder gibt übrig gebliebenes Brot weiter. Letzte Woche hat eine Nachbarin sogar spontan meine Pakete angenommen, als mein Zug Verspätung hatte.",
      },
    ],
  },
  {
    id: "dh2-t1-03-clip2",
    title: "Aussage 2: Wohnen im Erdgeschoss",
    contextLabel: "Meinungsäußerung (AT)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "AT",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-AT-IngridNeural",
        text: "Als wir in unsere Erdgeschosswohnung gezogen sind, haben alle Verwandten uns gewarnt, dass es bestimmt laut und dunkel sein würde. Aber für uns mit dem Kinderwagen und den vielen Einkäufen ist es ein riesiger Vorteil, keine Treppen steigen zu müssen. Außerdem haben wir eine kleine Terrasse zum ruhigen Innenhof hinaus. Nur im Winter müssen wir ein bisschen mehr heizen, weil unter dem Wohnzimmer gleich der Keller liegt.",
      },
    ],
  },
  {
    id: "dh2-t1-03-clip3",
    title: "Aussage 3: Umzug vom Zentrum aufs Land",
    contextLabel: "Meinungsäußerung (CH)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "CH",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-CH-JanNeural",
        text: "Vor zwei Jahren sind wir aus der engen Stadtwohnung in ein altes Haus auf dem Land gezogen. Die Ruhe am Morgen und der eigene Garten sind herrlich, und unsere Katze liebt es natürlich auch. Allerdings habe ich den Weg zur Arbeit unterschätzt. Ohne Auto geht hier fast nichts, weil der Bus am Abend nur noch alle zwei Stunden fährt. Deswegen vermisse ich manchmal die kurzen Wege in der Stadt.",
      },
    ],
  },
  {
    id: "dh2-t1-03-clip4",
    title: "Aussage 4: Wohngemeinschaft mit Älteren",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-KatjaNeural",
        text: "Während meines Studiums habe ich über ein besonderes Programm bei einer älteren Dame gewohnt. Ich habe nur eine ganz kleine Miete bezahlt und ihr dafür ein paar Stunden pro Woche geholfen, zum Beispiel beim Einkaufen oder beim Erklären des neuen Tablets. Wir haben oft zusammen zu Abend gegessen und viel gelacht. Ich würde so ein Wohnprojekt sofort wieder machen, statt in einem teuren Einzimmerapartment zu sitzen.",
      },
    ],
  },
  {
    id: "dh2-t1-03-clip5",
    title: "Aussage 5: Hausordnung und Ruhezeiten",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-DE-KillianNeural",
        text: "Ich finde es völlig in Ordnung, wenn Nachbarn am Wochenende mal Geburtstag feiern. Trotzdem wünsche ich mir, dass man vorher kurz Bescheid gibt, am besten mit einem Zettel an der Haustür. Vor zwei Wochen lief über meiner Wohnung bis zwei Uhr nachts laute Musik, obwohl ich am nächsten Morgen früh rausmusste. Wenn ich gewusst hätte, dass es eine Feier ist, hätte ich mich mit Ohrstöpseln einfach besser vorbereiten können.",
      },
    ],
  },
];

const t1Set3: HoerenT1Block = {
  subtest: "hoeren_t1",
  id: "dh2-t1-03-block",
  title: "Meinungen zum Thema Nachbarschaft und Wohnen",
  instructionsDe:
    "Sie hören fünf kurze Aussagen. Sie hören jede Aussage nur einmal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 1,
  clips: t1Set3Clips,
  items: [
    {
      id: "dh2-t1-03-q01",
      number: 1,
      subtest: "hoeren_t1",
      realmId: 5,
      prompt: "In der Chatgruppe des Mietshauses wird vor allem über Probleme im Treppenhaus gestritten.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["nachbarschaft", "wohnen"],
      explanationDe:
        "Er hatte das zuerst befürchtet, aber tatsächlich helfen sich die Nachbarn in der Gruppe gegenseitig aus.",
      explanationEn:
        "He feared constant complaints at first, but neighbors mainly use the group to lend tools and help each other.",
      evidenceQuote: "Zum Glück ist das gar nicht so. Meistens leiht sich jemand Werkzeug aus",
      audioClipId: "dh2-t1-03-clip1",
    },
    {
      id: "dh2-t1-03-q02",
      number: 2,
      subtest: "hoeren_t1",
      realmId: 5,
      prompt: "Die Erdgeschosswohnung ist laut der Sprecherin besonders mit Kinderwagen sehr praktisch.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["wohnen", "familie"],
      explanationDe:
        "Ohne Treppen zu steigen ist es für sie mit Kinderwagen und Einkäufen ein großer Vorteil.",
      explanationEn:
        "Not having to climb stairs is a huge advantage with a stroller and heavy groceries.",
      evidenceQuote: "für uns mit dem Kinderwagen und den vielen Einkäufen ist es ein riesiger Vorteil, keine Treppen steigen zu müssen.",
      audioClipId: "dh2-t1-03-clip2",
    },
    {
      id: "dh2-t1-03-q03",
      number: 3,
      subtest: "hoeren_t1",
      realmId: 5,
      prompt: "Der Sprecher ist mit der Busverbindung an seinem neuen Wohnort auf dem Land sehr zufrieden.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "nebensaetze"],
      topicTags: ["wohnen", "verkehr"],
      explanationDe:
        "Ohne Auto geht fast nichts, weil der Bus am Abend nur noch alle zwei Stunden fährt.",
      explanationEn:
        "He misses short distances in the city because the evening bus only runs every two hours.",
      evidenceQuote: "weil der Bus am Abend nur noch alle zwei Stunden fährt.",
      audioClipId: "dh2-t1-03-clip3",
    },
    {
      id: "dh2-t1-03-q04",
      number: 4,
      subtest: "hoeren_t1",
      realmId: 5,
      prompt: "Die Sprecherin hat im Studium gar keine Miete bezahlt, sondern nur im Haushalt geholfen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "tempus_perfekt_praeteritum"],
      topicTags: ["wohnen", "studium"],
      explanationDe:
        "Sie hat eine kleine Miete bezahlt und zusätzlich ein paar Stunden pro Woche geholfen.",
      explanationEn:
        "She still paid a small rent in addition to helping out a few hours each week.",
      evidenceQuote: "Ich habe nur eine ganz kleine Miete bezahlt und ihr dafür ein paar Stunden pro Woche geholfen",
      audioClipId: "dh2-t1-03-clip4",
    },
    {
      id: "dh2-t1-03-q05",
      number: 5,
      subtest: "hoeren_t1",
      realmId: 5,
      prompt: "Der Sprecher hätte kein Problem mit Partys, wenn die Nachbarn sie rechtzeitig ankündigen würden.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "konjunktiv_ii"],
      topicTags: ["nachbarschaft", "alltag"],
      explanationDe:
        "Er findet gelegentliche Feiern in Ordnung, wünscht sich aber vorher kurz Bescheid, etwa mit einem Zettel.",
      explanationEn:
        "He doesn't mind weekend parties if neighbors give advance notice so he can prepare.",
      evidenceQuote: "Trotzdem wünsche ich mir, dass man vorher kurz Bescheid gibt, am besten mit einem Zettel an der Haustür.",
      audioClipId: "dh2-t1-03-clip5",
    },
  ],
};

const t1Set4Clips: AudioClip[] = [
  {
    id: "dh2-t1-04-clip1",
    title: "Aussage 1: Zelten in den Bergen",
    contextLabel: "Meinungsäußerung (CH)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "CH",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-CH-LeniNeural",
        text: "Mein Mann schwärmt jedes Jahr vom Zelten am See, aber für mich war der letzte Sommer ehrlich gesagt zu anstrengend. Auf der dünnen Luftmatratze habe ich schlecht geschlafen, und als es in der dritten Nacht stark geregnet hat, waren sogar unsere Schuhe nass. Nächstes Jahr möchte ich wieder in einer kleinen Ferienwohnung übernachten. Wandern gehe ich trotzdem sehr gern, aber abends brauche ich einfach ein trockenes Bett.",
      },
    ],
  },
  {
    id: "dh2-t1-04-clip2",
    title: "Aussage 2: Wohnmobil mieten",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-DE-FlorianMultilingualNeural",
        text: "Ein eigenes Wohnmobil wäre mir viel zu teuer, weil es die meiste Zeit im Jahr nur auf dem Parkplatz stehen würde. Stattdessen mieten wir uns einmal im Frühling eins für zwei Wochen und fahren damit flexibel Richtung Ostsee. Wenn uns ein Ort gefällt, bleiben wir einfach eine Nacht länger, und bei schlechtem Wetter reisen wir weiter. Das kostet zwar fast so viel wie ein einfaches Hotel, fühlt sich aber nach echter Freiheit an.",
      },
    ],
  },
  {
    id: "dh2-t1-04-clip3",
    title: "Aussage 3: Camping mit Kindern",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-AmalaNeural",
        text: "Früher bin ich immer in große Strandhotels geflogen, aber seit wir Kinder haben, lieben wir einfache Campingplätze. Unsere beiden Jungs lernen dort sofort andere Kinder kennen und sind den ganzen Tag draußen in der Natur. Sie brauchen weder einen großen Pool noch teures Animationsprogramm. Für uns Eltern ist es dadurch viel entspannter als im Restaurant, wo die Kleinen nicht still sitzen wollen.",
      },
    ],
  },
  {
    id: "dh2-t1-04-clip4",
    title: "Aussage 4: Urlaub auf Balkonien",
    contextLabel: "Meinungsäußerung (AT)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "AT",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-AT-JonasNeural",
        text: "Diesen August sind wir bewusst gar nicht weggefahren, sondern einfach zu Hause geblieben. Zuerst dachte ich, es würde langweilig werden, aber das Gegenteil war der Fall. Wir haben lauter Tagesausflüge in der Umgebung gemacht, sind mit der Bahn an neue Badeseen gefahren und haben endlich das Museum besucht, das wir schon seit Jahren sehen wollten. Nach dem Urlaub waren wir viel erholter als nach einer stressigen Flugreise.",
      },
    ],
  },
  {
    id: "dh2-t1-04-clip5",
    title: "Aussage 5: Vorbuchen auf Campingplätzen",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-SeraphinaMultilingualNeural",
        text: "Viele Leute glauben, beim Camping könnte man immer spontan losfahren und sich einfach irgendeinen Platz aussuchen. In der Nebensaison stimmt das vielleicht noch, aber im Juli und August sieht es leider anders aus. Vorletztes Jahr mussten wir am Bodensee drei Stunden lang von Platz zu Platz fahren, weil überall alles ausgebucht war. Seitdem reserviere ich unseren Stellplatz lieber schon im Februar online.",
      },
    ],
  },
];

const t1Set4: HoerenT1Block = {
  subtest: "hoeren_t1",
  id: "dh2-t1-04-block",
  title: "Meinungen zum Thema Urlaub und Camping",
  instructionsDe:
    "Sie hören fünf kurze Aussagen. Sie hören jede Aussage nur einmal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 1,
  clips: t1Set4Clips,
  items: [
    {
      id: "dh2-t1-04-q01",
      number: 1,
      subtest: "hoeren_t1",
      realmId: 7,
      prompt: "Die Sprecherin möchte im nächsten Urlaub lieber in einer Ferienwohnung als im Zelt schlafen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["urlaub", "camping"],
      explanationDe:
        "Nach einer unbequemen und nassen Zeltwoche möchte sie nächstes Jahr wieder in einer Ferienwohnung übernachten.",
      explanationEn:
        "After a wet, uncomfortable night in a tent, she wants to stay in a holiday apartment next year.",
      evidenceQuote: "Nächstes Jahr möchte ich wieder in einer kleinen Ferienwohnung übernachten.",
      audioClipId: "dh2-t1-04-clip1",
    },
    {
      id: "dh2-t1-04-q02",
      number: 2,
      subtest: "hoeren_t1",
      realmId: 7,
      prompt: "Der Sprecher verzichtet darauf, ein Wohnmobil zu kaufen, weil er im Urlaub am liebsten im Hotel übernachtet.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "konjunktiv_ii"],
      topicTags: ["urlaub", "kosten"],
      explanationDe:
        "Er kauft keins, weil es die meiste Zeit ungenutzt stehen würde; stattdessen mietet er einmal im Frühling ein Wohnmobil.",
      explanationEn:
        "He avoids buying one because it would sit parked most of the year, and rents one every spring instead.",
      evidenceQuote: "weil es die meiste Zeit im Jahr nur auf dem Parkplatz stehen würde. Stattdessen mieten wir uns einmal im Frühling eins",
      audioClipId: "dh2-t1-04-clip2",
    },
    {
      id: "dh2-t1-04-q03",
      number: 3,
      subtest: "hoeren_t1",
      realmId: 7,
      prompt: "Für die Kinder der Sprecherin ist ein Campingplatz mit großem Animationsprogramm besonders wichtig.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["familie", "camping"],
      explanationDe:
        "Sie sagt ausdrücklich, dass die Kinder weder einen großen Pool noch ein teures Animationsprogramm brauchen.",
      explanationEn:
        "She says her boys do not need a huge pool or expensive entertainment programs.",
      evidenceQuote: "Sie brauchen weder einen großen Pool noch teures Animationsprogramm.",
      audioClipId: "dh2-t1-04-clip3",
    },
    {
      id: "dh2-t1-04-q04",
      number: 4,
      subtest: "hoeren_t1",
      realmId: 7,
      prompt: "Der Sprecher war im August sehr froh über seinen Urlaub zu Hause.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "tempus_perfekt_praeteritum"],
      topicTags: ["urlaub", "freizeit"],
      explanationDe:
        "Er machte Tagesausflüge in der Umgebung und war danach viel erholter als nach einer Flugreise.",
      explanationEn:
        "He did day trips nearby and felt much more rested than after a stressful flight.",
      evidenceQuote: "Nach dem Urlaub waren wir viel erholter als nach einer stressigen Flugreise.",
      audioClipId: "dh2-t1-04-clip4",
    },
    {
      id: "dh2-t1-04-q05",
      number: 5,
      subtest: "hoeren_t1",
      realmId: 7,
      prompt: "Die Sprecherin sucht sich ihren Stellplatz im Sommer erst kurzfristig vor Ort aus.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["camping", "urlaub"],
      explanationDe:
        "Nach schlechten Erfahrungen mit ausgebuchten Plätzen reserviert sie ihren Stellplatz jetzt schon im Februar online.",
      explanationEn:
        "After struggling to find a spot in peak season, she now books her pitch online back in February.",
      evidenceQuote: "Seitdem reserviere ich unseren Stellplatz lieber schon im Februar online.",
      audioClipId: "dh2-t1-04-clip5",
    },
  ],
};

// ---------------------------------------------------------------------------
// HOEREN TEIL 2 — 3 Multi-Speaker Radio Interviews x 10 Items = 30 Items
// ---------------------------------------------------------------------------

const t2Set1Clip: AudioClip = {
  id: "dh2-t2-01-clip",
  title: "Radio-Interview: Nachhaltiges Bauen in Österreich",
  contextLabel: "Radio-Gespräch (DE / AT)",
  playLimitExam: 2,
  prepSeconds: 30,
  region: "D-A-CH",
  segments: [
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Herzlich willkommen zu unserem Umweltmagazin am Nachmittag. Heute geht es um die Frage, wie wir in Zukunft klimafreundlicher wohnen können. Mein Gast ist der Architekt Markus Lindner aus Graz, der sich seit zwölf Jahren auf nachhaltiges Bauen mit Holz spezialisiert hat. Herr Lindner, warum erlebt Holz als Baumaterial in Österreich gerade so ein großes Comeback?",
      pauseAfterMs: 400,
    },
    {
      speaker: "Markus Lindner",
      voice: "de-AT-JonasNeural",
      text: "Grüß Gott und danke für die Einladung. Das hat mehrere Gründe. Erstens wächst Holz bei uns direkt vor der Haustür nach, wir müssen es nicht um die halbe Welt transportieren. Zweitens speichert ein Holzhaus über Jahrzehnte hinweg CO2, während bei der Herstellung von Zement sehr viel Energie verbraucht wird. Außerdem lässt sich ein Holzhaus viel schneller aufbauen, weil die Wände in der Fabrik genau vorbereitet werden.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Viele Menschen machen sich aber Sorgen, dass ein Holzhaus bei einem Brand gefährlicher ist oder im Winter schlechter warm hält. Stimmt das denn?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Markus Lindner",
      voice: "de-AT-JonasNeural",
      text: "Das hören wir fast bei jedem ersten Kundengespräch, aber moderne Holzbauten sind tatsächlich sehr sicher. Dicke Holzbalken brennen im Ernstfall langsam und berechenbar, sodass die Feuerwehr genau planen kann. Und was die Wärme betrifft: Mit einer guten Dämmung aus Zellulose oder Schafwolle verbrauchen unsere Häuser im Winter deutlich weniger Heizenergie als alte Ziegelbauten.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Wie sieht es mit den Kosten aus? Kann sich eine ganz normale Familie überhaupt so ein nachhaltiges Haus leisten?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Markus Lindner",
      voice: "de-AT-JonasNeural",
      text: "Ganz ehrlich: Beim Bau selbst ist ein modernes Holzhaus im Moment etwa zehn bis fünfzehn Prozent teurer als ein Standardhaus aus Beton. Dafür gibt es aber in fast jedem Bundesland gute Förderungen vom Staat, wenn man bestimmte Umweltstandards erfüllt. Und wenn man über zwanzig Jahre die niedrigeren Strom- und Heizkosten dazurechnet, rechnet sich die Investition am Ende meistens doch.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Sie bauen nicht nur neue Einfamilienhäuser, sondern sanieren auch alte Gebäude in der Stadt. Welche Fehler machen Eigentümer beim Umbau am häufigsten?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Markus Lindner",
      voice: "de-AT-JonasNeural",
      text: "Der größte Fehler ist, sofort die komplette Heizung zu tauschen, ohne vorher die Fenster und das Dach zu prüfen. Wenn die Wärme durch dünne Scheiben entweicht, hilft auch die modernste Wärmepumpe wenig. Wir erstellen deshalb immer zuerst einen genauen Energieplan und achten darauf, welche alten Materialien wir wiederverwenden können, zum Beispiel alte Ziegel oder Holzböden.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Und zum Schluss: Haben Sie ein aktuelles Projekt in der Steiermark, auf das Sie besonders stolz sind?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Markus Lindner",
      voice: "de-AT-JonasNeural",
      text: "Ja, wir haben gerade einen kleinen Kindergarten mit drei Gruppen komplett aus regionalem Fichtenholz fertiggestellt. Auf dem Dach gibt es eine Solaranlage, und der Garten wurde gemeinsam mit den Eltern angelegt. Die Erzieherinnen haben mir letzte Woche erzählt, dass die Luft in den Räumen viel angenehmer ist und es sogar ruhiger klingt, wenn dreißig Kinder gleichzeitig spielen.",
      pauseAfterMs: 400,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Das klingt wunderbar. Herzlichen Dank, Herr Lindner, für die spannenden Einblicke in Ihre Arbeit!",
    },
  ],
};

const t2Set1: HoerenT2Block = {
  subtest: "hoeren_t2",
  id: "dh2-t2-01-block",
  title: "Interview: Nachhaltiges Bauen in Österreich",
  instructionsDe:
    "Sie hören ein Radio-Interview. Sie hören das Gespräch zweimal. Entscheiden Sie beim Hören, ob die zehn Aussagen richtig oder falsch sind.",
  playLimitExam: 2,
  clip: t2Set1Clip,
  items: [
    {
      id: "dh2-t2-01-q01",
      number: 1,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Markus Lindner arbeitet seit zwölf Jahren als Architekt für nachhaltigen Holzbau in Graz.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "wortschatz_beruf"],
      topicTags: ["architektur", "umwelt"],
      explanationDe:
        "Die Moderatorin stellt ihn als Architekten aus Graz vor, der sich seit zwölf Jahren auf nachhaltiges Bauen mit Holz spezialisiert hat.",
      explanationEn:
        "The host introduces him as an architect in Graz specializing in sustainable timber construction for 12 years.",
      evidenceQuote: "der Architekt Markus Lindner aus Graz, der sich seit zwölf Jahren auf nachhaltiges Bauen mit Holz spezialisiert hat.",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q02",
      number: 2,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Das Holz für die österreichischen Projekte muss meistens aus Übersee importiert werden.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["umwelt", "bauen"],
      explanationDe:
        "Holz wächst direkt vor der Haustür nach und muss nicht um die halbe Welt transportiert werden.",
      explanationEn:
        "Timber grows locally and does not have to be shipped halfway around the world.",
      evidenceQuote: "Erstens wächst Holz bei uns direkt vor der Haustür nach, wir müssen es nicht um die halbe Welt transportieren.",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q03",
      number: 3,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Der Aufbau eines Holzhauses dauert deutlich kürzer, weil die Wände schon in der Fabrik vorbereitet werden.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "passiv"],
      topicTags: ["bauen", "technik"],
      explanationDe:
        "Herr Lindner erklärt, dass sich ein Holzhaus viel schneller aufbauen lässt, weil die Wände in der Fabrik vorbereitet werden.",
      explanationEn:
        "Prefabricated factory walls make assembling a wooden house much faster.",
      evidenceQuote: "weil die Wände in der Fabrik genau vorbereitet werden.",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q04",
      number: 4,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Moderne Holzhäuser brauchen im Winter mehr Heizenergie als alte Ziegelbauten.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["energie", "wohnen"],
      explanationDe:
        "Mit guter Dämmung verbrauchen Holzhäuser im Winter deutlich weniger Heizenergie als alte Ziegelbauten.",
      explanationEn:
        "Properly insulated timber houses consume significantly less heating energy than old brick buildings.",
      evidenceQuote: "verbrauchen unsere Häuser im Winter deutlich weniger Heizenergie als alte Ziegelbauten.",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q05",
      number: 5,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Die Baukosten für ein modernes Holzhaus sind derzeit ungefähr zehn bis fünfzehn Prozent höher als bei einem Betonhaus.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["kosten", "bauen"],
      explanationDe:
        "Er sagt offen, dass der Bau selbst etwa zehn bis fünfzehn Prozent teurer ist als ein Standardhaus aus Beton.",
      explanationEn:
        "He admits that initial construction is currently about 10–15% more expensive than a standard concrete house.",
      evidenceQuote: "etwa zehn bis fünfzehn Prozent teurer als ein Standardhaus aus Beton.",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q06",
      number: 6,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Für nachhaltige Neubauten gibt es in Österreich keine staatliche Unterstützung.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["kosten", "politik"],
      explanationDe:
        "In fast jedem Bundesland gibt es staatliche Förderungen, wenn Umweltstandards eingehalten werden.",
      explanationEn:
        "Almost every Austrian federal state offers subsidies when certain environmental standards are met.",
      evidenceQuote: "Dafür gibt es aber in fast jedem Bundesland gute Förderungen vom Staat",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q07",
      number: 7,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Laut Herrn Lindner sollte man beim Umbau zuerst die Heizung austauschen und erst danach die Fenster prüfen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail", "infinitiv_mit_zu"],
      topicTags: ["energie", "sanierung"],
      explanationDe:
        "Genau das nennt er als größten Fehler: Zuerst muss man Fenster und Dach prüfen, bevor man die Heizung tauscht.",
      explanationEn:
        "Replacing the heating system before checking windows and roof is the biggest mistake owners make.",
      evidenceQuote: "Der größte Fehler ist, sofort die komplette Heizung zu tauschen, ohne vorher die Fenster und das Dach zu prüfen.",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q08",
      number: 8,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Bei der Sanierung versucht sein Büro, brauchbare alte Materialien wie Ziegel oder Holzböden wiederzuverwenden.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["nachhaltigkeit", "bauen"],
      explanationDe:
        "Im Energieplan wird geprüft, welche alten Materialien wiederverwendet werden können.",
      explanationEn:
        "They look for old materials such as bricks or wooden floors that can be reused.",
      evidenceQuote: "welche alten Materialien wir wiederverwenden können, zum Beispiel alte Ziegel oder Holzböden.",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q09",
      number: 9,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Der neue Kindergarten wurde komplett aus regionalem Fichtenholz gebaut.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "passiv"],
      topicTags: ["bildung", "umwelt"],
      explanationDe:
        "Herr Lindner berichtet, dass sie gerade einen Kindergarten komplett aus regionalem Fichtenholz fertiggestellt haben.",
      explanationEn:
        "They just completed a three-group kindergarten built entirely from local spruce.",
      evidenceQuote: "einen kleinen Kindergarten mit drei Gruppen komplett aus regionalem Fichtenholz fertiggestellt.",
      audioClipId: "dh2-t2-01-clip",
    },
    {
      id: "dh2-t2-01-q10",
      number: 10,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Die Erzieherinnen im neuen Kindergarten beschweren sich darüber, dass es in den Räumen viel zu laut hallt.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["alltag", "bauen"],
      explanationDe:
        "Im Gegenteil: Die Luft ist angenehmer und es klingt sogar ruhiger, wenn viele Kinder spielen.",
      explanationEn:
        "On the contrary, the teachers say the air is better and it even sounds quieter when 30 kids play.",
      evidenceQuote: "dass die Luft in den Räumen viel angenehmer ist und es sogar ruhiger klingt",
      audioClipId: "dh2-t2-01-clip",
    },
  ],
};

const t2Set2Clip: AudioClip = {
  id: "dh2-t2-02-clip",
  title: "Radio-Interview: Eine Fahrradtour durch die Schweiz",
  contextLabel: "Radio-Gespräch (DE / CH)",
  playLimitExam: 2,
  prepSeconds: 30,
  region: "D-A-CH",
  segments: [
    {
      speaker: "Moderator",
      voice: "de-DE-FlorianMultilingualNeural",
      text: "Hallo und willkommen zu unserem Reisepodcast. Heute spreche ich mit Nora Keller aus Basel. Sie hat im vergangenen Sommer eine dreiwöchige Velotour quer durch die Schweiz gemacht, ganz ohne E-Bike. Nora, wie viele Kilometer bist du insgesamt gefahren und wie bist du überhaupt auf diese Idee gekommen?",
      pauseAfterMs: 400,
    },
    {
      speaker: "Nora Keller",
      voice: "de-CH-LeniNeural",
      text: "Hallo zusammen! Insgesamt waren es knapp sechshundert Kilometer, vom Bodensee bis an den Genfersee. Eigentlich wollte ich nach Spanien fliegen, aber als ich meine Urlaubsplanung gemacht habe, merkte ich, wie wenig ich mein eigenes Land wirklich kenne. Ein Freund hat mir dann seine alten Fahrradtaschen geliehen, und zwei Wochen später bin ich einfach in Konstanz gestartet.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderator",
      voice: "de-DE-FlorianMultilingualNeural",
      text: "Sechshundert Kilometer durch die Berge ohne Motor klingen ziemlich anstrengend. Hast du dafür vorher monatelang trainiert?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Nora Keller",
      voice: "de-CH-LeniNeural",
      text: "Nein, überhaupt nicht! Ich fahre zwar im Alltag jeden Tag ins Büro, aber mehr als zehn Kilometer war ich vorher selten am Stück unterwegs. Deshalb habe ich meine Etappen bewusst kurz geplant, meistens zwischen dreißig und fünfzig Kilometern am Tag. Und wenn ein Pass wirklich zu steil war, durfte das Velo auch mal im Zug oder im Postauto mitfahren.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderator",
      voice: "de-DE-FlorianMultilingualNeural",
      text: "Wo hast du nachts übernachtet? In Hotels oder klassisch im Zelt?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Nora Keller",
      voice: "de-CH-LeniNeural",
      text: "Ich hatte mein leichtes Zelt dabei und habe die meiste Zeit auf Campingplätzen an Seen übernachtet. Zweimal hat es aber so stark gewittert, dass ich froh war, spontan ein Bett in einer Jugendherberge zu buchen. Dort habe ich auch andere Reisende getroffen und gute Tipps für ruhige Nebenstraßen bekommen.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderator",
      voice: "de-DE-FlorianMultilingualNeural",
      text: "Gab es unterwegs auch schwierige Momente, in denen du am liebsten abgebrochen hättest?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Nora Keller",
      voice: "de-CH-LeniNeural",
      text: "Ja, einmal kurz vor Fribourg! Ich hatte am gleichen Nachmittag eine Panne am Hinterreifen und dann auch noch meine Regenjacke im Gasthaus vergessen. Zum Glück hat mir ein Bauer aus dem Dorf sofort seinen Schuppen geöffnet, mir Werkzeug gegeben und mir sogar einen heißen Tee gebracht. Ohne diese Hilfe wäre ich völlig durchnässt erst nachts angekommen.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderator",
      voice: "de-DE-FlorianMultilingualNeural",
      text: "Was würdest du Hörerinnen und Hörern raten, die selbst so eine Radreise in der Schweiz planen?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Nora Keller",
      voice: "de-CH-LeniNeural",
      text: "Nehmt auf keinen Fall zu viel Gepäck mit! Ich hatte am Anfang drei verschiedene Bücher und viel zu viele Pullover dabei, die ich nie angezogen habe. Und schaut euch vorher die offiziellen Fahrradwege an. Die sind in der Schweiz perfekt ausgeschildert, und an vielen Bahnhöfen kann man im Notfall Ersatzteile kaufen oder das Fahrrad zur Reparatur abgeben.",
      pauseAfterMs: 400,
    },
    {
      speaker: "Moderator",
      voice: "de-DE-FlorianMultilingualNeural",
      text: "Super Tipps! Vielen Dank, Nora, für das tolle Gespräch und gute Fahrt für die nächste Tour!",
    },
  ],
};

const t2Set2: HoerenT2Block = {
  subtest: "hoeren_t2",
  id: "dh2-t2-02-block",
  title: "Interview: Eine Fahrradtour durch die Schweiz",
  instructionsDe:
    "Sie hören ein Radio-Interview. Sie hören das Gespräch zweimal. Entscheiden Sie beim Hören, ob die zehn Aussagen richtig oder falsch sind.",
  playLimitExam: 2,
  clip: t2Set2Clip,
  items: [
    {
      id: "dh2-t2-02-q01",
      number: 1,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Nora Keller hat für ihre dreiwöchige Reise durch die Schweiz ein E-Bike gemietet.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["reisen", "sport"],
      explanationDe:
        "Der Moderator betont ausdrücklich, dass sie die dreiwöchige Tour ganz ohne E-Bike gemacht hat.",
      explanationEn:
        "She completed the three-week cycling trip without an e-bike.",
      evidenceQuote: "eine dreiwöchige Velotour quer durch die Schweiz gemacht, ganz ohne E-Bike.",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q02",
      number: 2,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Die Strecke führte Nora vom Bodensee bis an den Genfersee.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "wechselpraepositionen"],
      topicTags: ["reisen", "schweiz"],
      explanationDe:
        "Sie fuhr insgesamt knapp 600 Kilometer vom Bodensee bis an den Genfersee.",
      explanationEn:
        "Her route went from Lake Constance to Lake Geneva.",
      evidenceQuote: "Insgesamt waren es knapp sechshundert Kilometer, vom Bodensee bis an den Genfersee.",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q03",
      number: 3,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Nora hatte ursprünglich geplant, in ihrem Urlaub nach Spanien zu fliegen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "tempus_perfekt_praeteritum"],
      topicTags: ["urlaub", "planung"],
      explanationDe:
        "Zuerst wollte sie nach Spanien fliegen, merkte aber, wie wenig sie ihr eigenes Land kennt.",
      explanationEn:
        "She originally wanted to fly to Spain before deciding to explore Switzerland instead.",
      evidenceQuote: "Eigentlich wollte ich nach Spanien fliegen",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q04",
      number: 4,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Sie musste vorher jeden Tag über fünfzig Kilometer für die Tour trainieren.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["sport", "alltag"],
      explanationDe:
        "Sie hat nicht extra trainiert und fuhr vorher selten mehr als zehn Kilometer am Stück.",
      explanationEn:
        "She did not do special training beforehand and rarely rode more than 10 km at a stretch.",
      evidenceQuote: "aber mehr als zehn Kilometer war ich vorher selten am Stück unterwegs.",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q05",
      number: 5,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Bei besonders steilen Bergen hat Nora das Fahrrad manchmal im Zug oder im Postauto mitgenommen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["verkehr", "reisen"],
      explanationDe:
        "Wenn ein Pass zu steil war, durfte ihr Velo auch mal im Zug oder Postauto mitfahren.",
      explanationEn:
        "When a mountain pass was too steep, she sometimes took her bike on a train or postal bus.",
      evidenceQuote: "durfte das Velo auch mal im Zug oder im Postauto mitfahren.",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q06",
      number: 6,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Nora hat während der gesamten drei Wochen ausschließlich im Zelt geschlafen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["camping", "uebernachten"],
      explanationDe:
        "Bei starken Gewittern buchte sie zweimal ein Bett in einer Jugendherberge.",
      explanationEn:
        "Twice during heavy thunderstorms she stayed at a youth hostel instead.",
      evidenceQuote: "Zweimal hat es aber so stark gewittert, dass ich froh war, spontan ein Bett in einer Jugendherberge zu buchen.",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q07",
      number: 7,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Kurz vor Fribourg hatte Nora eine Reifenpanne und vergaß außerdem ihre Regenjacke.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "tempus_perfekt_praeteritum"],
      topicTags: ["reisen", "pannen"],
      explanationDe:
        "Am selben Nachmittag passierten beide Missgeschicke kurz vor Fribourg.",
      explanationEn:
        "She got a flat rear tire and left her rain jacket behind at an inn on the same afternoon.",
      evidenceQuote: "Ich hatte am gleichen Nachmittag eine Panne am Hinterreifen und dann auch noch meine Regenjacke im Gasthaus vergessen.",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q08",
      number: 8,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Bei der Panne musste Nora ihr kaputtes Fahrrad mehrere Stunden lang allein in die nächste Stadt schieben.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["hilfsbereitschaft", "reisen"],
      explanationDe:
        "Ein Bauer half ihr sofort in seinem Schuppen mit Werkzeug und gab ihr sogar einen heißen Tee.",
      explanationEn:
        "A local farmer opened his shed, lent her tools, and brought her hot tea.",
      evidenceQuote: "hat mir ein Bauer aus dem Dorf sofort seinen Schuppen geöffnet, mir Werkzeug gegeben",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q09",
      number: 9,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Nora empfiehlt anderen Radreisenden, weniger Gepäck einzupacken als sie selbst.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "infinitiv_mit_zu"],
      topicTags: ["tipps", "reisen"],
      explanationDe:
        "Sie rät ausdrücklich, nicht zu viel Gepäck mitzunehmen, weil sie selbst unnötige Bücher und Pullover dabei hatte.",
      explanationEn:
        "She warns against overpacking after carrying unused books and sweaters herself.",
      evidenceQuote: "Nehmt auf keinen Fall zu viel Gepäck mit!",
      audioClipId: "dh2-t2-02-clip",
    },
    {
      id: "dh2-t2-02-q10",
      number: 10,
      subtest: "hoeren_t2",
      realmId: 7,
      prompt: "Laut Nora sind die offiziellen Fahrradwege in der Schweiz schlecht ausgeschildert.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["schweiz", "verkehr"],
      explanationDe:
        "Sie lobt, dass die offiziellen Fahrradwege in der Schweiz perfekt ausgeschildert sind.",
      explanationEn:
        "She says official cycling paths in Switzerland are perfectly signposted.",
      evidenceQuote: "Die sind in der Schweiz perfekt ausgeschildert",
      audioClipId: "dh2-t2-02-clip",
    },
  ],
};

const t2Set3Clip: AudioClip = {
  id: "dh2-t2-03-clip",
  title: "Radio-Interview: Ehrenamt bei der Feuerwehr und Tafel",
  contextLabel: "Radio-Gespräch (DE)",
  playLimitExam: 2,
  prepSeconds: 30,
  region: "DE",
  segments: [
    {
      speaker: "Moderatorin",
      voice: "de-DE-AmalaNeural",
      text: "Guten Abend zu unserer Reihe „Engagiert vor Ort“. Heute bei mir im Studio ist Stefan Hartmann. Er arbeitet hauptberuflich als Elektriker, aber in seiner Freizeit hilft er sowohl bei der Freiwilligen Feuerwehr als auch einmal pro Woche bei der örtlichen Tafel. Herr Hartmann, wie schaffen Sie das alles zeitlich?",
      pauseAfterMs: 400,
    },
    {
      speaker: "Stefan Hartmann",
      voice: "de-DE-ConradNeural",
      text: "Guten Abend! Das fragen mich viele Freunde. Man braucht vor allem gute Absprachen zu Hause und einen verständnisvollen Arbeitgeber. Wenn der Piepser von der Feuerwehr während der Arbeitszeit losgeht, darf ich meinen Einsatzplatz verlassen, solange kein Kunde in Gefahr ist. Meine Firma wird dafür sogar von der Gemeinde unterstützt.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-AmalaNeural",
      text: "Wie sind Sie denn zuerst zur Tafel gekommen? Die meisten verbinden ehrenamtliche Einsätze ja eher mit der Feuerwehr.",
      pauseAfterMs: 350,
    },
    {
      speaker: "Stefan Hartmann",
      voice: "de-DE-ConradNeural",
      text: "Vor vier Jahren hatte ich eine Verletzung am Knie und durfte ein paar Monate nicht bei schweren Feuerwehrübungen mitmachen. Damals suchte die Tafel in unserer Kleinstadt dringend Fahrer, die morgens Lebensmittel von den Supermärkten abholen. Ich habe es ausprobiert und bin einfach dabei geblieben, weil das Team so herzlich ist.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-AmalaNeural",
      text: "Was für Aufgaben übernehmen Sie dort genau? Verteilen Sie die Lebensmittel auch selbst an die Besucherinnen und Besucher?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Stefan Hartmann",
      voice: "de-DE-ConradNeural",
      text: "Meistens bin ich am Donnerstagmorgen mit unserem kleinen Lieferwagen unterwegs und fahre fünf Bäckereien und drei Supermärkte an. Danach helfen alle beim Sortieren, denn verdorbene Sachen dürfen natürlich nicht ausgegeben werden. Am Nachmittag bleibe ich noch manchmal zum Austeilen, aber meistens machen das unsere älteren Helferinnen, die viele Familien schon beim Namen kennen.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-AmalaNeural",
      text: "Haben Sie bei der Feuerwehr im letzten Jahr besonders viele Einsätze gehabt?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Stefan Hartmann",
      voice: "de-DE-ConradNeural",
      text: "Ja, vor allem wegen der starken Stürme im Sommer. Wir mussten dutzende umgestürzte Bäume von den Straßen räumen und vollgelaufene Keller auspumpen. Echte Hausbrände waren zum Glück nur wenige dabei. Mindestens genauso viel Zeit nehmen aber unsere Übungsabende jeden zweiten Mittwoch ein, damit jeder Handgriff sitzt.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-AmalaNeural",
      text: "Was sagen Sie Menschen, die gern ehrenamtlich helfen würden, aber denken, sie hätten zu wenig Zeit?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Stefan Hartmann",
      voice: "de-DE-ConradNeural",
      text: "Niemand muss gleich zwei Ämter übernehmen wie ich. Schon zwei Stunden im Monat helfen einem Verein enorm weiter. Außerdem bekommt man so viel zurück: echte Freundschaften, neue Fähigkeiten und das gute Gefühl, dass man in seiner eigenen Stadt wirklich etwas bewegt. Man sollte einfach mal zu einem Infoabend gehen.",
      pauseAfterMs: 400,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-AmalaNeural",
      text: "Ein wunderbares Schlusswort. Vielen Dank für Ihren Einsatz und dafür, dass Sie heute bei uns waren, Herr Hartmann!",
    },
  ],
};

const t2Set3: HoerenT2Block = {
  subtest: "hoeren_t2",
  id: "dh2-t2-03-block",
  title: "Interview: Ehrenamt bei der Feuerwehr und Tafel",
  instructionsDe:
    "Sie hören ein Radio-Interview. Sie hören das Gespräch zweimal. Entscheiden Sie beim Hören, ob die zehn Aussagen richtig oder falsch sind.",
  playLimitExam: 2,
  clip: t2Set3Clip,
  items: [
    {
      id: "dh2-t2-03-q01",
      number: 1,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Stefan Hartmann arbeitet beruflich bei der Feuerwehr.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail", "wortschatz_beruf"],
      topicTags: ["beruf", "ehrenamt"],
      explanationDe:
        "Hauptberuflich ist er Elektriker; bei der Freiwilligen Feuerwehr hilft er in seiner Freizeit.",
      explanationEn:
        "He works full-time as an electrician and volunteers at the fire department in his free time.",
      evidenceQuote: "Er arbeitet hauptberuflich als Elektriker, aber in seiner Freizeit hilft er sowohl bei der Freiwilligen Feuerwehr",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q02",
      number: 2,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Bei einem Feuerwehreinsatz darf Herr Hartmann seinen Arbeitsplatz in der Regel verlassen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "konnektoren"],
      topicTags: ["arbeit", "ehrenamt"],
      explanationDe:
        "Er darf bei einem Alarm gehen, solange kein Kunde in Gefahr ist; die Gemeinde unterstützt die Firma dafür.",
      explanationEn:
        "He is allowed to leave work during an alert as long as no customer is put at risk.",
      evidenceQuote: "darf ich meinen Einsatzplatz verlassen, solange kein Kunde in Gefahr ist.",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q03",
      number: 3,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Herr Hartmann kam wegen einer Knieverletzung zuerst zur örtlichen Tafel.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "tempus_perfekt_praeteritum"],
      topicTags: ["gesundheit", "ehrenamt"],
      explanationDe:
        "Wegen einer Knieverletzung konnte er vor vier Jahren keine schweren Feuerwehrübungen machen und half als Fahrer bei der Tafel aus.",
      explanationEn:
        "A knee injury kept him from heavy fire drills, so he began driving for the food bank.",
      evidenceQuote: "Vor vier Jahren hatte ich eine Verletzung am Knie und durfte ein paar Monate nicht bei schweren Feuerwehrübungen mitmachen.",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q04",
      number: 4,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Jeden Donnerstagmorgen holt er Lebensmittel von fünf Supermärkten und drei Bäckereien ab.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["ehrenamt", "alltag"],
      explanationDe:
        "Es ist umgekehrt: Er fährt fünf Bäckereien und drei Supermärkte an.",
      explanationEn:
        "He visits five bakeries and three supermarkets, not the other way around.",
      evidenceQuote: "und fahre fünf Bäckereien und drei Supermärkte an.",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q05",
      number: 5,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Die abgeholten Lebensmittel werden vor der Ausgabe gemeinsam sortiert.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "passiv"],
      topicTags: ["ehrenamt", "essen"],
      explanationDe:
        "Nach der Fahrt helfen alle beim Sortieren, damit keine verdorbenen Lebensmittel ausgegeben werden.",
      explanationEn:
        "Everyone helps sort the food so spoiled items are never distributed.",
      evidenceQuote: "Danach helfen alle beim Sortieren, denn verdorbene Sachen dürfen natürlich nicht ausgegeben werden.",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q06",
      number: 6,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Am Nachmittag verteilt vor allem Herr Hartmann selbst die Taschen an die Familien.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["ehrenamt", "gemeinschaft"],
      explanationDe:
        "Meistens übernehmen die älteren Helferinnen das Austeilen; er bleibt nur manchmal dabei.",
      explanationEn:
        "Usually the older volunteers hand out the food because they know many families by name.",
      evidenceQuote: "aber meistens machen das unsere älteren Helferinnen, die viele Familien schon beim Namen kennen.",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q07",
      number: 7,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Im letzten Jahr rückte die Feuerwehr vor allem wegen großer Hausbrände aus.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["wetter", "feuerwehr"],
      explanationDe:
        "Die meisten Einsätze waren Sturmschäden (umgestürzte Bäume und vollgelaufene Keller); Hausbrände waren nur wenige dabei.",
      explanationEn:
        "Most callouts were storm-related rather than house fires.",
      evidenceQuote: "vor allem wegen der starken Stürme im Sommer.",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q08",
      number: 8,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Die Übungsabende der Freiwilligen Feuerwehr finden jeden zweiten Mittwoch statt.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["termine", "feuerwehr"],
      explanationDe:
        "Er nennt ausdrücklich den Rhythmus: jeden zweiten Mittwoch.",
      explanationEn:
        "Training evenings take place every second Wednesday.",
      evidenceQuote: "unsere Übungsabende jeden zweiten Mittwoch ein",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q09",
      number: 9,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Laut Herrn Hartmann sollte man sich mindestens zehn Stunden pro Woche ehrenamtlich engagieren.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["ehrenamt", "zeit"],
      explanationDe:
        "Er betont, dass schon zwei Stunden im Monat einem Verein sehr weiterhelfen.",
      explanationEn:
        "He emphasizes that even two hours per month make a big difference.",
      evidenceQuote: "Schon zwei Stunden im Monat helfen einem Verein enorm weiter.",
      audioClipId: "dh2-t2-03-clip",
    },
    {
      id: "dh2-t2-03-q10",
      number: 10,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Herr Hartmann schlägt Interessierten vor, einfach einmal einen Infoabend zu besuchen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["tipps", "ehrenamt"],
      explanationDe:
        "Am Ende rät er Interessierten, einfach mal zu einem Infoabend zu gehen.",
      explanationEn:
        "He suggests simply attending an information evening to get started.",
      evidenceQuote: "Man sollte einfach mal zu einem Infoabend gehen.",
      audioClipId: "dh2-t2-03-clip",
    },
  ],
};

// ---------------------------------------------------------------------------
// HOEREN TEIL 3 — 4 Sets x 5 Clips = 20 Items
// ---------------------------------------------------------------------------

const t3Set1Clips: AudioClip[] = [
  {
    id: "dh2-t3-01-clip1",
    title: "Durchsage 1: ICE nach Frankfurt",
    contextLabel: "Bahnhofsdurchsage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-DE-KatjaNeural",
        text: "Achtung am Gleis 7. Der ICE 592 nach Frankfurt Hauptbahnhof über Mannheim hat heute voraussichtlich fünfundzwanzig Minuten Verspätung. Grund ist eine kurzfristige Streckensperrung wegen eines umgestürzten Baumes. Fahrgäste mit Anschlusszügen nach Köln oder Düsseldorf erreichen alternativ den Regionalexpress um 16 Uhr 12 ab Gleis 3. Wir bitten um Entschuldigung.",
      },
    ],
  },
  {
    id: "dh2-t3-01-clip2",
    title: "Durchsage 2: Gate-Änderung am Flughafen Wien",
    contextLabel: "Flughafendurchsage (AT)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "AT",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-AT-IngridNeural",
        text: "Eine wichtige Durchsage für die Passagiere des Fluges OS 205 nach Hamburg, geplante Abflugzeit 11 Uhr 40. Aufgrund eines technischen Wechsels findet das Einsteigen heute nicht an Gate F12, sondern an Gate G04 im zweiten Stock statt. Die Abflugzeit bleibt unverändert. Bitte beachten Sie, dass der Weg dorthin ungefähr zehn Minuten dauert.",
      },
    ],
  },
  {
    id: "dh2-t3-01-clip3",
    title: "Durchsage 3: Tram-Ersatzbus in Zürich",
    contextLabel: "Nahverkehrsansage (CH)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "CH",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-CH-JanNeural",
        text: "Liebe Fahrgäste der Tramlinie 11. Wegen Gleisarbeiten ist die Strecke zwischen Bahnhof Enge und Messe bis voraussichtlich Freitagabend unterbrochen. Ein Ersatzbus verkehrt alle acht Minuten ab der provisorischen Haltestelle vor dem Haupteingang. Bitte beachten Sie, dass im Ersatzbus keine Fahrräder mitgenommen werden können. Ihr normales Ticket bleibt selbstverständlich gültig.",
      },
    ],
  },
  {
    id: "dh2-t3-01-clip4",
    title: "Durchsage 4: Speisewagen im Eurocity",
    contextLabel: "Zugdurchsage (AT)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "AT",
    segments: [
      {
        speaker: "Zugbegleiter",
        voice: "de-AT-JonasNeural",
        text: "Sehr geehrte Reisende, willkommen im Eurocity nach München Hauptbahnhof. Wegen einer Störung im Wassersystem ist unser Bordrestaurant heute leider nur eingeschränkt geöffnet. Warme Speisen können wir nicht anbieten, aber kalte Getränke, belegte Brötchen und Kaffee erhalten Sie noch bis Rosenheim. Wir akzeptieren ausschließlich Kartenzahlung und danken für Ihr Verständnis.",
      },
    ],
  },
  {
    id: "dh2-t3-01-clip5",
    title: "Durchsage 5: Park-and-Ride-Shuttle",
    contextLabel: "Durchsage im Bus (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Fahrer",
        voice: "de-DE-KillianNeural",
        text: "Nächster Halt: Parkplatz Nord, Endstation des Messe-Shuttles. Bitte achten Sie beim Aussteigen darauf, keine persönlichen Gegenstände liegen zu lassen. Der letzte Bus zurück zum Messegelände fährt heute bereits um 19 Uhr 30 ab, da die Hallen früher schließen. Wer später in die Innenstadt möchte, nutzt bitte die S-Bahn-Linie S4 an der Kreuzung.",
      },
    ],
  },
];

const t3Set1: HoerenT3Block = {
  subtest: "hoeren_t3",
  id: "dh2-t3-01-block",
  title: "Bahn, Flughafen und Nahverkehr",
  instructionsDe:
    "Sie hören fünf Durchsagen oder Nachrichten. Sie hören jede Nachricht zweimal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 2,
  clips: t3Set1Clips,
  items: [
    {
      id: "dh2-t3-01-q01",
      number: 1,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Der ICE 592 nach Frankfurt hat wegen einer Signalstörung Verspätung.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["bahn", "verkehr"],
      explanationDe:
        "Der Grund ist eine Streckensperrung wegen eines umgestürzten Baumes, keine Signalstörung.",
      explanationEn:
        "The delay is caused by a fallen tree blocking the track, not a signal fault.",
      evidenceQuote: "Grund ist eine kurzfristige Streckensperrung wegen eines umgestürzten Baumes.",
      audioClipId: "dh2-t3-01-clip1",
    },
    {
      id: "dh2-t3-01-q02",
      number: 2,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Der Flug nach Hamburg startet heute trotz des Gate-Wechsels pünktlich um 11 Uhr 40.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["flughafen", "reisen"],
      explanationDe:
        "Nur das Gate ändert sich von F12 auf G04; die Abflugzeit bleibt unverändert.",
      explanationEn:
        "Only the boarding gate changes; the departure time stays at 11:40 a.m.",
      evidenceQuote: "Die Abflugzeit bleibt unverändert.",
      audioClipId: "dh2-t3-01-clip2",
    },
    {
      id: "dh2-t3-01-q03",
      number: 3,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Fahrgäste dürfen ihr Fahrrad im Ersatzbus der Tramlinie 11 mitnehmen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["nahverkehr", "fahrrad"],
      explanationDe:
        "Die Durchsage weist ausdrücklich darauf hin, dass im Ersatzbus keine Fahrräder mitgenommen werden können.",
      explanationEn:
        "Bicycles are explicitly not permitted on the replacement bus.",
      evidenceQuote: "dass im Ersatzbus keine Fahrräder mitgenommen werden können.",
      audioClipId: "dh2-t3-01-clip3",
    },
    {
      id: "dh2-t3-01-q04",
      number: 4,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Im Bordrestaurant kann man heute noch Kaffee und belegte Brötchen mit Karte bezahlen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["bahn", "essen"],
      explanationDe:
        "Es gibt zwar keine warmen Speisen, aber Getränke, Brötchen und Kaffee gegen Kartenzahlung.",
      explanationEn:
        "Hot meals are unavailable, but drinks, sandwiches, and coffee can be bought by card.",
      evidenceQuote: "aber kalte Getränke, belegte Brötchen und Kaffee erhalten Sie noch bis Rosenheim. Wir akzeptieren ausschließlich Kartenzahlung",
      audioClipId: "dh2-t3-01-clip4",
    },
    {
      id: "dh2-t3-01-q05",
      number: 5,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Nach 19 Uhr 30 fährt kein Shuttlebus mehr zurück zum Messegelände.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["nahverkehr", "termine"],
      explanationDe:
        "Der letzte Bus zurück zum Messegelände fährt heute bereits um 19 Uhr 30 ab.",
      explanationEn:
        "The last shuttle back to the exhibition center departs at 7:30 p.m.",
      evidenceQuote: "Der letzte Bus zurück zum Messegelände fährt heute bereits um 19 Uhr 30 ab",
      audioClipId: "dh2-t3-01-clip5",
    },
  ],
};

const t3Set2Clips: AudioClip[] = [
  {
    id: "dh2-t3-02-clip1",
    title: "Ansage 1: Hausarztpraxis Blutabnahme",
    contextLabel: "Telefonansage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Ansage",
        voice: "de-DE-AmalaNeural",
        text: "Sie sind mit der Hausarztpraxis am Lindenplatz verbunden. Unsere offene Sprechstunde findet montags bis donnerstags von 8 bis 11 Uhr statt. Wenn Sie zur Blutabnahme kommen, erscheinen Sie bitte nüchtern bis spätestens 9 Uhr 30. Denken Sie unbedingt an Ihre Versichertenkarte und, falls vorhanden, an Ihren aktuellen Medikamentenplan.",
      },
    ],
  },
  {
    id: "dh2-t3-02-clip2",
    title: "Nachricht 2: Apotheke Bestellung abholen",
    contextLabel: "Mailbox-Nachricht (CH)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "CH",
    segments: [
      {
        speaker: "Apothekerin",
        voice: "de-CH-LeniNeural",
        text: "Grüezi Herr Meier, hier spricht die Bahnhof-Apotheke. Ihre bestellte Salbe ist heute Nachmittag endlich eingetroffen und liegt am Nebenschalter für Sie bereit. Wir haben werktags bis 19 Uhr und am Samstag bis 16 Uhr geöffnet. Bitte bringen Sie Ihr rosa Rezept vom Arzt mit, sonst dürfen wir das Medikament leider nicht abgeben.",
      },
    ],
  },
  {
    id: "dh2-t3-02-clip3",
    title: "Ansage 3: Bürgeramt Terminvergabe",
    contextLabel: "Telefonansage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Ansage",
        voice: "de-DE-ConradNeural",
        text: "Willkommen beim Bürgeramt der Stadt Heidelberg. Ohne vorherige Terminvereinbarung können wir derzeit leider keine Anträge für Reisepässe oder Personalausweise bearbeiten. Freie Termine werden jeden Montagmorgen ab 7 Uhr 30 auf unserer Website freigeschaltet. Bereits fertige Ausweise können Sie jedoch ohne Termin am Schnellschalter im Erdgeschoss abholen.",
      },
    ],
  },
  {
    id: "dh2-t3-02-clip4",
    title: "Nachricht 4: Physiotherapie Terminverschiebung",
    contextLabel: "Mailbox-Nachricht (AT)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "AT",
    segments: [
      {
        speaker: "Empfang",
        voice: "de-AT-IngridNeural",
        text: "Guten Tag Frau Bauer, hier meldet sich die Praxis Physio Aktiv in Linz. Ihr Termin morgen um 15 Uhr muss leider kurzfristig ausfallen, weil Ihre Therapeutin erkrankt ist. Wir könnten Ihnen stattdessen diesen Freitag um 10 Uhr 15 oder nächsten Dienstag um 17 Uhr anbieten. Bitte rufen Sie uns bis morgen Mittag kurz zurück.",
      },
    ],
  },
  {
    id: "dh2-t3-02-clip5",
    title: "Ansage 5: Impfberatung im Gesundheitsamt",
    contextLabel: "Telefonansage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Ansage",
        voice: "de-DE-FlorianMultilingualNeural",
        text: "Sie erreichen die Impfberatung des Gesundheitsamtes. Eine telefonische Auskunft ist montags und mittwochs von 13 bis 16 Uhr möglich. Für eine persönliche Beratung vor einer Fernreise vereinbaren Sie bitte mindestens sechs Wochen vor Abflug einen Termin per E-Mail und senden uns vorab ein Foto Ihres Impfpasses sowie Ihr genaues Reiseziel.",
      },
    ],
  },
];

const t3Set2: HoerenT3Block = {
  subtest: "hoeren_t3",
  id: "dh2-t3-02-block",
  title: "Arztpraxis, Apotheke und Behörde",
  instructionsDe:
    "Sie hören fünf Durchsagen oder Nachrichten. Sie hören jede Nachricht zweimal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 2,
  clips: t3Set2Clips,
  items: [
    {
      id: "dh2-t3-02-q01",
      number: 1,
      subtest: "hoeren_t3",
      realmId: 2,
      prompt: "Patienten für die Blutabnahme sollen bis spätestens 9 Uhr 30 in die Praxis kommen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["gesundheit", "termine"],
      explanationDe:
        "Für die Blutabnahme gilt die Frist bis spätestens 9 Uhr 30, und man soll nüchtern erscheinen.",
      explanationEn:
        "Blood-test patients should arrive fasting by 9:30 a.m. at the latest.",
      evidenceQuote: "erscheinen Sie bitte nüchtern bis spätestens 9 Uhr 30.",
      audioClipId: "dh2-t3-02-clip1",
    },
    {
      id: "dh2-t3-02-q02",
      number: 2,
      subtest: "hoeren_t3",
      realmId: 2,
      prompt: "Herr Meier kann die bestellte Salbe auch ohne Arztrezept in der Apotheke abholen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["gesundheit", "apotheke"],
      explanationDe:
        "Ohne das rosa Rezept vom Arzt darf die Apotheke das Medikament nicht abgeben.",
      explanationEn:
        "He must bring the pink doctor's prescription, otherwise they cannot hand out the medication.",
      evidenceQuote: "Bitte bringen Sie Ihr rosa Rezept vom Arzt mit, sonst dürfen wir das Medikament leider nicht abgeben.",
      audioClipId: "dh2-t3-02-clip2",
    },
    {
      id: "dh2-t3-02-q03",
      number: 3,
      subtest: "hoeren_t3",
      realmId: 2,
      prompt: "Fertige Personalausweise kann man beim Bürgeramt ohne Termin abholen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["behoerde", "alltag"],
      explanationDe:
        "Nur für neue Anträge braucht man einen Termin; fertige Ausweise liegen am Schnellschalter ohne Termin bereit.",
      explanationEn:
        "Completed ID cards can be picked up without an appointment at the express counter.",
      evidenceQuote: "Bereits fertige Ausweise können Sie jedoch ohne Termin am Schnellschalter im Erdgeschoss abholen.",
      audioClipId: "dh2-t3-02-clip3",
    },
    {
      id: "dh2-t3-02-q04",
      number: 4,
      subtest: "hoeren_t3",
      realmId: 2,
      prompt: "Die Physiotherapiepraxis schlägt Frau Bauer als Ersatztermin Montagmorgen vor.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["gesundheit", "termine"],
      explanationDe:
        "Die angebotenen Ersatztermine sind Freitag um 10:15 Uhr oder nächster Dienstag um 17:00 Uhr.",
      explanationEn:
        "They offer Friday at 10:15 a.m. or next Tuesday at 5:00 p.m., not Monday morning.",
      evidenceQuote: "diesen Freitag um 10 Uhr 15 oder nächsten Dienstag um 17 Uhr anbieten.",
      audioClipId: "dh2-t3-02-clip4",
    },
    {
      id: "dh2-t3-02-q05",
      number: 5,
      subtest: "hoeren_t3",
      realmId: 2,
      prompt: "Wer eine persönliche Impfberatung für eine Fernreise braucht, soll sich sechs Wochen vorher per E-Mail melden.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["reisen", "gesundheit"],
      explanationDe:
        "Die Ansage bittet um eine Terminvereinbarung per E-Mail mindestens sechs Wochen vor Abflug.",
      explanationEn:
        "Travelers should email to schedule an appointment at least six weeks before departure.",
      evidenceQuote: "vereinbaren Sie bitte mindestens sechs Wochen vor Abflug einen Termin per E-Mail",
      audioClipId: "dh2-t3-02-clip5",
    },
  ],
};

const t3Set3Clips: AudioClip[] = [
  {
    id: "dh2-t3-03-clip1",
    title: "Ansage 1: Sommerkino im Park",
    contextLabel: "Telefonansage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Ansage",
        voice: "de-DE-SeraphinaMultilingualNeural",
        text: "Willkommen beim Freiluftkino im Stadtpark. Einlass ist jeden Abend ab 20 Uhr, der Film startet bei Einbruch der Dunkelheit gegen 21 Uhr 15. Decken und kleine Snacks dürfen Sie gerne selbst mitbringen, Glasflaschen sind auf dem Gelände jedoch nicht erlaubt. Bei starkem Regen verschieben wir die Vorstellung in den großen Saal des Kulturzentrums.",
      },
    ],
  },
  {
    id: "dh2-t3-03-clip2",
    title: "Durchsage 2: Stadtmuseum Schließzeit",
    contextLabel: "Museumsdurchsage (AT)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "AT",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-AT-JonasNeural",
        text: "Liebe Besucherinnen und Besucher, unser Museum schließt heute in fünfzehn Minuten um 18 Uhr. Bitte begeben Sie sich langsam Richtung Ausgang und vergessen Sie nicht, Ihre Jacken und Taschen an der Garderobe abzuholen. Den Museumsshop finden Sie direkt links neben der Kasse. Morgen haben wir wieder von 10 bis 20 Uhr für Sie geöffnet.",
      },
    ],
  },
  {
    id: "dh2-t3-03-clip3",
    title: "Nachricht 3: Theatervorstellung verschoben",
    contextLabel: "Mailbox-Nachricht (CH)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "CH",
    segments: [
      {
        speaker: "Theaterkasse",
        voice: "de-CH-JanNeural",
        text: "Guten Tag, hier spricht die Kasse des Schauspielhauses. Leider muss die Vorstellung am Donnerstagabend wegen eines Wasserschadens auf der Bühne ausfallen. Ihre Karten behalten automatisch ihre Gültigkeit für den Ersatztermin am kommenden Mittwoch um 19 Uhr 30. Falls Ihnen dieses Datum nicht passt, erstatten wir Ihnen den vollen Preis bis Ende des Monats zurück.",
      },
    ],
  },
  {
    id: "dh2-t3-03-clip4",
    title: "Ansage 4: Stadtbibliothek Ausleihe",
    contextLabel: "Telefonansage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Ansage",
        voice: "de-DE-KatjaNeural",
        text: "Sie sind mit der Stadtbibliothek verbunden. Ab sofort können Sie ausgeliehene Bücher und Hörbücher rund um die Uhr am neuen Rückgabeautomaten vor dem Nebeneingang abgeben. Wenn Sie Medien verlängern möchten, erledigen Sie das am besten bequem über Ihr Online-Konto. Bitte beachten Sie, dass unser Lesesaal diesen Samstag wegen einer Autorenlesung erst um 13 Uhr öffnet.",
      },
    ],
  },
  {
    id: "dh2-t3-03-clip5",
    title: "Durchsage 5: Konzert im Stadion",
    contextLabel: "Veranstaltungsdurchsage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-DE-KillianNeural",
        text: "Hallo liebe Konzertgäste! Schön, dass ihr alle da seid. Die Vorband beginnt pünktlich um 19 Uhr, die Hauptgruppe kommt um 20 Uhr 30 auf die Bühne. Bitte haltet eure digitalen Tickets am Einlass bereit und stellt die Bildschirmhelligkeit hoch. Nach dem Konzert fahren zusätzliche Sonderzüge alle zehn Minuten zurück Richtung Hauptbahnhof.",
      },
    ],
  },
];

const t3Set3: HoerenT3Block = {
  subtest: "hoeren_t3",
  id: "dh2-t3-03-block",
  title: "Kultur, Kino und Veranstaltungen",
  instructionsDe:
    "Sie hören fünf Durchsagen oder Nachrichten. Sie hören jede Nachricht zweimal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 2,
  clips: t3Set3Clips,
  items: [
    {
      id: "dh2-t3-03-q01",
      number: 1,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Besucher des Freiluftkinos dürfen eigene Snacks, aber keine Glasflaschen mitbringen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["kino", "freizeit"],
      explanationDe:
        "Decken und kleine Snacks sind erlaubt, Glasflaschen hingegen nicht.",
      explanationEn:
        "Blankets and small snacks are allowed, while glass bottles are prohibited.",
      evidenceQuote: "Decken und kleine Snacks dürfen Sie gerne selbst mitbringen, Glasflaschen sind auf dem Gelände jedoch nicht erlaubt.",
      audioClipId: "dh2-t3-03-clip1",
    },
    {
      id: "dh2-t3-03-q02",
      number: 2,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Morgen ist das Stadtmuseum noch länger geöffnet als heute.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["museum", "oeffnungszeiten"],
      explanationDe:
        "Heute schließt das Museum um 18 Uhr, morgen bleibt es bis 20 Uhr geöffnet.",
      explanationEn:
        "Today it closes at 6 p.m., whereas tomorrow it is open until 8 p.m.",
      evidenceQuote: "Morgen haben wir wieder von 10 bis 20 Uhr für Sie geöffnet.",
      audioClipId: "dh2-t3-03-clip2",
    },
    {
      id: "dh2-t3-03-q03",
      number: 3,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Wer am Ersatztermin des Theaters keine Zeit hat, bekommt nur die Hälfte des Ticketpreises zurück.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["theater", "kosten"],
      explanationDe:
        "Die Theaterkasse erstattet bis Ende des Monats den vollen Preis zurück.",
      explanationEn:
        "If the new date does not work, they refund the full ticket price.",
      evidenceQuote: "erstatten wir Ihnen den vollen Preis bis Ende des Monats zurück.",
      audioClipId: "dh2-t3-03-clip3",
    },
    {
      id: "dh2-t3-03-q04",
      number: 4,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Ausgeliehene Bücher können inzwischen auch nachts am Rückgabeautomaten zurückgegeben werden.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["bibliothek", "alltag"],
      explanationDe:
        "Der neue Rückgabeautomat vor dem Nebeneingang ist rund um die Uhr nutzbar.",
      explanationEn:
        "Books and audiobooks can now be returned 24/7 at the new return machine.",
      evidenceQuote: "rund um die Uhr am neuen Rückgabeautomaten vor dem Nebeneingang abgeben.",
      audioClipId: "dh2-t3-03-clip4",
    },
    {
      id: "dh2-t3-03-q05",
      number: 5,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Die Hauptgruppe steht bereits um 19 Uhr auf der Bühne.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["konzert", "termine"],
      explanationDe:
        "Um 19 Uhr beginnt die Vorband; die Hauptgruppe spielt erst um 20 Uhr 30.",
      explanationEn:
        "The opening act starts at 7 p.m.; the headliner goes on at 8:30 p.m.",
      evidenceQuote: "Die Vorband beginnt pünktlich um 19 Uhr, die Hauptgruppe kommt um 20 Uhr 30 auf die Bühne.",
      audioClipId: "dh2-t3-03-clip5",
    },
  ],
};

const t3Set4Clips: AudioClip[] = [
  {
    id: "dh2-t3-04-clip1",
    title: "Nachricht 1: Waschmaschinenlieferung",
    contextLabel: "Mailbox-Nachricht (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Spedition",
        voice: "de-DE-ConradNeural",
        text: "Guten Tag, hier spricht die Spedition Brandt. Wir liefern Ihre neue Waschmaschine am Donnerstag zwischen 9 und 13 Uhr. Bitte stellen Sie sicher, dass die Zufahrt frei ist und jemand zu Hause ist, um die Lieferung entgegenzunehmen. Unser Team bringt das Gerät bis in die Wohnung und nimmt auf Wunsch auch Ihre alte Maschine kostenlos mit.",
      },
    ],
  },
  {
    id: "dh2-t3-04-clip2",
    title: "Nachricht 2: Fahrradwerkstatt fertig",
    contextLabel: "Mailbox-Nachricht (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Werkstatt",
        voice: "de-DE-FlorianMultilingualNeural",
        text: "Hallo Frau Yılmaz, hier ist die Fahrradwerkstatt Speiche. Die Bremsen und die Gangschaltung an Ihrem Rad sind wieder komplett repariert. Die Rechnung beträgt insgesamt 78 Euro. Sie können es ab sofort bis Freitag 18 Uhr 30 bei uns abholen. Bitte beachten Sie, dass wir abends leider keine EC-Kartenlesegeräte benutzen können. Bringen Sie also am besten Bargeld mit.",
      },
    ],
  },
  {
    id: "dh2-t3-04-clip3",
    title: "Durchsage 3: Wochenmarkt Sonderaktion",
    contextLabel: "Durchsage im Markt (AT)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "AT",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-AT-IngridNeural",
        text: "Liebe Besucherinnen und Besucher der Markthalle! Zwischen 16 und 17 Uhr gibt es am Blumenstand neben dem Haupteingang alle frischen Rosensträuße zum halben Preis. Außerdem möchten wir Sie darauf hinweisen, dass der Käsestand von Familie Gruber heute ausnahmsweise in Halle B zu finden ist. Wir wünschen Ihnen noch einen schönen Einkauf.",
      },
    ],
  },
  {
    id: "dh2-t3-04-clip4",
    title: "Nachricht 4: Reinigung Anzug abholbereit",
    contextLabel: "Mailbox-Nachricht (CH)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "CH",
    segments: [
      {
        speaker: "Reinigung",
        voice: "de-CH-LeniNeural",
        text: "Grüezi Herr Weber, hier ist die Textilreinigung Glanz. Ihr blauer Anzug und die zwei weißen Hemden sind gereinigt und gebügelt. Der kleine Kaffeefleck auf dem Sakko ging problemlos raus. Denken Sie bei der Abholung bitte an Ihren Abholschein. Da wir nächsten Montag wegen Inventur geschlossen haben, wäre es gut, wenn Sie noch diese Woche vorbeikommen.",
      },
    ],
  },
  {
    id: "dh2-t3-04-clip5",
    title: "Nachricht 5: Buchhandlung Bestellung",
    contextLabel: "Mailbox-Nachricht (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Buchhandlung",
        voice: "de-DE-AmalaNeural",
        text: "Guten Tag, hier spricht die Buchhandlung Leselust. Leider ist der bestellte Reiseführer für Österreich derzeit beim Verlag vergriffen und erst wieder in zwei Wochen lieferbar. Das Kochbuch und die Kinderbücher aus Ihrer Bestellung liegen jedoch schon bei uns an der Kasse bereit. Rufen Sie uns gern kurz an, ob wir alles zusammen zurücklegen sollen.",
      },
    ],
  },
];

const t3Set4: HoerenT3Block = {
  subtest: "hoeren_t3",
  id: "dh2-t3-04-block",
  title: "Geschäft, Lieferung und Mailbox-Nachrichten",
  instructionsDe:
    "Sie hören fünf Durchsagen oder Nachrichten. Sie hören jede Nachricht zweimal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 2,
  clips: t3Set4Clips,
  items: [
    {
      id: "dh2-t3-04-q01",
      number: 1,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Die Mitnahme der alten Waschmaschine kostet einen kleinen Aufpreis.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["einkaufen", "service"],
      explanationDe:
        "Die Spedition nimmt die alte Maschine auf Wunsch kostenlos mit.",
      explanationEn:
        "The delivery team takes away the old washing machine free of charge upon request.",
      evidenceQuote: "und nimmt auf Wunsch auch Ihre alte Maschine kostenlos mit.",
      audioClipId: "dh2-t3-04-clip1",
    },
    {
      id: "dh2-t3-04-q02",
      number: 2,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Frau Yılmaz soll am Abend lieber Bargeld zur Fahrradwerkstatt mitbringen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["einkaufen", "geld"],
      explanationDe:
        "Abends funktionieren keine EC-Kartenlesegeräte, deshalb bittet die Werkstatt um Bargeld.",
      explanationEn:
        "They cannot use card readers in the evening, so she should bring cash.",
      evidenceQuote: "dass wir abends leider keine EC-Kartenlesegeräte benutzen können. Bringen Sie also am besten Bargeld mit.",
      audioClipId: "dh2-t3-04-clip2",
    },
    {
      id: "dh2-t3-04-q03",
      number: 3,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Frische Rosensträuße kosten in der Markthalle zwischen 16 und 17 Uhr nur die Hälfte.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["einkaufen", "angebote"],
      explanationDe:
        "Zwischen 16 und 17 Uhr gibt es alle frischen Rosensträuße am Blumenstand zum halben Preis.",
      explanationEn:
        "Fresh rose bouquets are half price between 4 and 5 p.m.",
      evidenceQuote: "alle frischen Rosensträuße zum halben Preis.",
      audioClipId: "dh2-t3-04-clip3",
    },
    {
      id: "dh2-t3-04-q04",
      number: 4,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Die Textilreinigung ist nächsten Montag wegen Urlaubs geschlossen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["service", "oeffnungszeiten"],
      explanationDe:
        "Die Reinigung schließt am Montag wegen Inventur, nicht wegen Urlaubs.",
      explanationEn:
        "The dry cleaner is closed next Monday for inventory, not vacation.",
      evidenceQuote: "Da wir nächsten Montag wegen Inventur geschlossen haben",
      audioClipId: "dh2-t3-04-clip4",
    },
    {
      id: "dh2-t3-04-q05",
      number: 5,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Der bestellte Reiseführer für Österreich liegt bereits an der Kasse bereit.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["einkaufen", "buecher"],
      explanationDe:
        "Nur das Kochbuch und die Kinderbücher sind da; der Reiseführer ist vergriffen und erst in zwei Wochen lieferbar.",
      explanationEn:
        "Only the cookbook and children's books are ready; the travel guide is out of stock for two weeks.",
      evidenceQuote: "Leider ist der bestellte Reiseführer für Österreich derzeit beim Verlag vergriffen und erst wieder in zwei Wochen lieferbar.",
      audioClipId: "dh2-t3-04-clip5",
    },
  ],
};

// ---------------------------------------------------------------------------
// EXPORT (11 DrillSets = 70 Items)
// ---------------------------------------------------------------------------

export const hoerenDrills2: DrillSet[] = [
  {
    id: "dh2-t1-01",
    title: "Meinungen zum Thema Sprachenlernen (Hören T1)",
    subtest: "hoeren_t1",
    realmId: 2,
    block: t1Set1,
  },
  {
    id: "dh2-t1-02",
    title: "Meinungen zum Thema Arbeitszeiten und Pause (Hören T1)",
    subtest: "hoeren_t1",
    realmId: 2,
    block: t1Set2,
  },
  {
    id: "dh2-t1-03",
    title: "Meinungen zum Thema Nachbarschaft und Wohnen (Hören T1)",
    subtest: "hoeren_t1",
    realmId: 5,
    block: t1Set3,
  },
  {
    id: "dh2-t1-04",
    title: "Meinungen zum Thema Urlaub und Camping (Hören T1)",
    subtest: "hoeren_t1",
    realmId: 7,
    block: t1Set4,
  },
  {
    id: "dh2-t2-01",
    title: "Interview: Nachhaltiges Bauen in Österreich (Hören T2)",
    subtest: "hoeren_t2",
    realmId: 5,
    block: t2Set1,
  },
  {
    id: "dh2-t2-02",
    title: "Interview: Eine Fahrradtour durch die Schweiz (Hören T2)",
    subtest: "hoeren_t2",
    realmId: 7,
    block: t2Set2,
  },
  {
    id: "dh2-t2-03",
    title: "Interview: Ehrenamt bei der Feuerwehr und Tafel (Hören T2)",
    subtest: "hoeren_t2",
    realmId: 5,
    block: t2Set3,
  },
  {
    id: "dh2-t3-01",
    title: "Bahn, Flughafen und Nahverkehr (Hören T3)",
    subtest: "hoeren_t3",
    realmId: 5,
    block: t3Set1,
  },
  {
    id: "dh2-t3-02",
    title: "Arztpraxis, Apotheke und Behörde (Hören T3)",
    subtest: "hoeren_t3",
    realmId: 2,
    block: t3Set2,
  },
  {
    id: "dh2-t3-03",
    title: "Kultur, Kino und Veranstaltungen (Hören T3)",
    subtest: "hoeren_t3",
    realmId: 7,
    block: t3Set3,
  },
  {
    id: "dh2-t3-04",
    title: "Geschäft, Lieferung und Mailbox-Nachrichten (Hören T3)",
    subtest: "hoeren_t3",
    realmId: 5,
    block: t3Set4,
  },
];
