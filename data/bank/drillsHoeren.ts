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

const t1Set1Clips: AudioClip[] = [
  {
    id: "dh-t1-01-clip1",
    title: "Aussage 1: Pendeln mit dem Fahrrad",
    contextLabel: "Alltagsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-KatjaNeural",
        text: "Seitdem ich im Frühling mein neues Fahrrad gekauft habe, fahre ich fast jeden Tag damit ins Büro. Nur wenn es richtig stark regnet, nehme ich lieber die Straßenbahn. Die dreißig Minuten an der frischen Luft machen mich morgens sofort wach.",
      },
    ],
  },
  {
    id: "dh-t1-01-clip2",
    title: "Aussage 2: Schichtarbeit im Krankenhaus",
    contextLabel: "Alltagsäußerung (AT)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "AT",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-AT-JonasNeural",
        text: "Die Nachtschichten in der Klinik sind manchmal ziemlich anstrengend, besonders am Wochenende. Aber ich mag es sehr, dass ich dafür unter der Woche oft ganze Vormittage frei habe und in Ruhe einkaufen oder spazieren gehen kann.",
      },
    ],
  },
  {
    id: "dh-t1-01-clip3",
    title: "Aussage 3: Deutsch lernen mit Hörbüchern",
    contextLabel: "Alltagsäußerung (CH)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "CH",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-CH-LeniNeural",
        text: "Grammatikübungen im Buch finde ich ehrlich gesagt oft langweilig. Viel mehr hat mir geholfen, beim Kochen oder Putzen deutsche Hörbücher und Podcasts zu hören. Am Anfang habe ich nicht alles verstanden, aber inzwischen klappt es wunderbar.",
      },
    ],
  },
  {
    id: "dh-t1-01-clip4",
    title: "Aussage 4: Neue Wohnung gesucht",
    contextLabel: "Alltagsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-DE-KillianNeural",
        text: "Eigentlich wollte ich unbedingt eine Wohnung mit Balkon direkt im Zentrum finden. Aber die Mieten waren so hoch, dass ich jetzt etwas weiter draußen suche. Hauptsache, es gibt eine gute Busverbindung zur Universität.",
      },
    ],
  },
  {
    id: "dh-t1-01-clip5",
    title: "Aussage 5: Urlaub auf dem Bauernhof",
    contextLabel: "Alltagsäußerung (AT)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "AT",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-AT-IngridNeural",
        text: "Mit zwei kleinen Kindern wollten wir dieses Jahr keinen langen Flug buchen. Deshalb haben wir eine Woche auf einem Bauernhof in Tirol verbracht. Die Kinder durften morgens die Tiere füttern, und wir Eltern konnten endlich einmal wieder ausschlafen.",
      },
    ],
  },
];

const t1Set1: HoerenT1Block = {
  subtest: "hoeren_t1",
  id: "dh-t1-01-block",
  title: "Nachrichten aus Alltag und Beruf",
  instructionsDe:
    "Sie hören fünf kurze Aussagen. Sie hören jede Aussage nur einmal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 1,
  clips: t1Set1Clips,
  items: [
    {
      id: "dh-t1-01-q01",
      number: 1,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin fährt auch bei starkem Regen mit dem Fahrrad zur Arbeit.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["verkehr", "alltag"],
      explanationDe:
        "Bei starkem Regen nimmt sie lieber die Straßenbahn, nicht das Fahrrad.",
      explanationEn:
        "When it rains heavily, she prefers taking the tram rather than cycling.",
      evidenceQuote: "Nur wenn es richtig stark regnet, nehme ich lieber die Straßenbahn.",
      audioClipId: "dh-t1-01-clip1",
    },
    {
      id: "dh-t1-01-q02",
      number: 2,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Der Sprecher schätzt es, dass er durch seine Schichtarbeit unter der Woche vormittags Zeit hat.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_beruf"],
      topicTags: ["arbeit", "zeit"],
      explanationDe:
        "Er sagt ausdrücklich, dass er es mag, unter der Woche oft ganze Vormittage frei zu haben.",
      explanationEn:
        "He explicitly says he likes having whole weekday mornings off.",
      evidenceQuote: "Aber ich mag es sehr, dass ich dafür unter der Woche oft ganze Vormittage frei habe",
      audioClipId: "dh-t1-01-clip2",
    },
    {
      id: "dh-t1-01-q03",
      number: 3,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin lernt am liebsten mit Grammatikübungen aus einem Lehrbuch.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global"],
      topicTags: ["sprache", "lernen"],
      explanationDe:
        "Sie findet Grammatikübungen im Buch oft langweilig und lernt lieber mit Hörbüchern und Podcasts.",
      explanationEn:
        "She finds textbook grammar exercises boring and prefers audiobooks and podcasts.",
      evidenceQuote: "Grammatikübungen im Buch finde ich ehrlich gesagt oft langweilig.",
      audioClipId: "dh-t1-01-clip3",
    },
    {
      id: "dh-t1-01-q04",
      number: 4,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Der Sprecher sucht inzwischen außerhalb des Zentrums eine Wohnung mit guter Busverbindung.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global"],
      topicTags: ["wohnen", "studium"],
      explanationDe:
        "Wegen der hohen Mieten sucht er jetzt weiter draußen, wichtig ist ihm eine gute Busverbindung zur Uni.",
      explanationEn:
        "Because rents are too high, he now looks further out, as long as there is a good bus connection.",
      evidenceQuote: "dass ich jetzt etwas weiter draußen suche. Hauptsache, es gibt eine gute Busverbindung zur Universität.",
      audioClipId: "dh-t1-01-clip4",
    },
    {
      id: "dh-t1-01-q05",
      number: 5,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Familie ist dieses Jahr mit den Kindern in ein fernes Land geflogen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global"],
      topicTags: ["urlaub", "familie"],
      explanationDe:
        "Die Familie wollte keinen langen Flug und war stattdessen auf einem Bauernhof in Tirol.",
      explanationEn:
        "They avoided a long flight and spent a week on a farm in Tyrol instead.",
      evidenceQuote: "wollten wir dieses Jahr keinen langen Flug buchen. Deshalb haben wir eine Woche auf einem Bauernhof in Tirol verbracht.",
      audioClipId: "dh-t1-01-clip5",
    },
  ],
};

const t1Set2Clips: AudioClip[] = [
  {
    id: "dh-t1-02-clip1",
    title: "Aussage 1: Kleidung im Secondhand-Laden",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-AmalaNeural",
        text: "Früher habe ich mir fast jeden Monat etwas Neues bestellt. Heute gehe ich viel lieber in Secondhand-Läden. Man findet dort richtig besondere Einzelstücke, spart Geld und schont nebenbei auch noch die Umwelt.",
      },
    ],
  },
  {
    id: "dh-t1-02-clip2",
    title: "Aussage 2: Zeitungen auf Papier",
    contextLabel: "Meinungsäußerung (CH)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "CH",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-CH-JanNeural",
        text: "Unter der Woche lese ich die Nachrichten schnell am Handy im Zug. Aber am Sonntagmorgen gehört für mich einfach eine gedruckte Zeitung zum Frühstück dazu. Da nehme ich mir gern eine ganze Stunde Zeit.",
      },
    ],
  },
  {
    id: "dh-t1-02-clip3",
    title: "Aussage 3: Barzahlung vs. Karte",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-DE-ConradNeural",
        text: "Ich bezahle im Supermarkt und beim Bäcker fast nur noch mit der Karte. Es geht schnell, und ich muss nicht ständig Kleingeld suchen. Nur auf dem Wochenmarkt habe ich zur Sicherheit immer ein paar Euro in bar dabei.",
      },
    ],
  },
  {
    id: "dh-t1-02-clip4",
    title: "Aussage 4: Filme im Original",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-SeraphinaMultilingualNeural",
        text: "Wenn ich ins Kino gehe, wähle ich meistens Vorstellungen in der Originalsprache mit Untertiteln. Die Stimmen der Schauspieler klingen dann einfach natürlicher, und ganz nebenbei verbessere ich mein Hörverstehen.",
      },
    ],
  },
  {
    id: "dh-t1-02-clip5",
    title: "Aussage 5: Einkaufsliste per App",
    contextLabel: "Meinungsäußerung (DE)",
    playLimitExam: 1,
    prepSeconds: 10,
    region: "DE",
    segments: [
      {
        speaker: "Sprecher",
        voice: "de-DE-FlorianMultilingualNeural",
        text: "Mein Mann und ich benutzen eine gemeinsame App für unsere Einkaufsliste. Wenn jemand merkt, dass die Milch leer ist, schreibt er es sofort hinein. So vergessen wir nichts mehr und kaufen auch nichts doppelt ein.",
      },
    ],
  },
];

const t1Set2: HoerenT1Block = {
  subtest: "hoeren_t1",
  id: "dh-t1-02-block",
  title: "Stimmen zum Thema Einkaufen und Medien",
  instructionsDe:
    "Sie hören fünf kurze Aussagen. Sie hören jede Aussage nur einmal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 1,
  clips: t1Set2Clips,
  items: [
    {
      id: "dh-t1-02-q01",
      number: 1,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin kauft heute lieber gebrauchte Kleidung, statt jeden Monat neue Sachen zu bestellen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global", "wortschatz_alltag"],
      topicTags: ["einkaufen", "nachhaltigkeit"],
      explanationDe:
        "Sie geht heute viel lieber in Secondhand-Läden, um Geld zu sparen und die Umwelt zu schonen.",
      explanationEn:
        "She now prefers thrift shops over ordering new clothes every month.",
      evidenceQuote: "Heute gehe ich viel lieber in Secondhand-Läden.",
      audioClipId: "dh-t1-02-clip1",
    },
    {
      id: "dh-t1-02-q02",
      number: 2,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Der Sprecher liest auch am Sonntagmorgen ausschließlich Nachrichten auf dem Handy.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global"],
      topicTags: ["medien", "alltag"],
      explanationDe:
        "Nur unter der Woche liest er am Handy; sonntags gehört eine gedruckte Zeitung zum Frühstück dazu.",
      explanationEn:
        "On Sunday mornings he insists on reading a printed newspaper at breakfast.",
      evidenceQuote: "Aber am Sonntagmorgen gehört für mich einfach eine gedruckte Zeitung zum Frühstück dazu.",
      audioClipId: "dh-t1-02-clip2",
    },
    {
      id: "dh-t1-02-q03",
      number: 3,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Auf dem Wochenmarkt hat der Sprecher vorsichtshalber noch Bargeld dabei.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global"],
      topicTags: ["einkaufen", "geld"],
      explanationDe:
        "Obwohl er meistens mit Karte zahlt, nimmt er für den Wochenmarkt immer Bargeld mit.",
      explanationEn:
        "He keeps some cash on him specifically for the weekly market.",
      evidenceQuote: "Nur auf dem Wochenmarkt habe ich zur Sicherheit immer ein paar Euro in bar dabei.",
      audioClipId: "dh-t1-02-clip3",
    },
    {
      id: "dh-t1-02-q04",
      number: 4,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Die Sprecherin sieht sich Filme im Kino lieber synchronisiert auf Deutsch an.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_global"],
      topicTags: ["kino", "medien"],
      explanationDe:
        "Sie wählt meistens Vorstellungen in der Originalsprache mit Untertiteln.",
      explanationEn:
        "She prefers movies in their original language with subtitles.",
      evidenceQuote: "wähle ich meistens Vorstellungen in der Originalsprache mit Untertiteln.",
      audioClipId: "dh-t1-02-clip4",
    },
    {
      id: "dh-t1-02-q05",
      number: 5,
      subtest: "hoeren_t1",
      realmId: 2,
      prompt: "Mit der gemeinsamen App vermeiden der Sprecher und sein Mann doppelte Einkäufe.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_global"],
      topicTags: ["alltag", "technik"],
      explanationDe:
        "Durch die geteilte App vergessen sie nichts und kaufen nichts doppelt.",
      explanationEn:
        "The shared app prevents them from forgetting items or buying duplicates.",
      evidenceQuote: "So vergessen wir nichts mehr und kaufen auch nichts doppelt ein.",
      audioClipId: "dh-t1-02-clip5",
    },
  ],
};

const t2Clip: AudioClip = {
  id: "dh-t2-01-clip",
  title: "Radio-Interview: Urban Gardening und Gemeinschaftsgärten",
  contextLabel: "Radio-Gespräch (DE / AT)",
  playLimitExam: 2,
  prepSeconds: 30,
  region: "D-A-CH",
  segments: [
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Herzlich willkommen zu unserem Kulturmagazin! Heute sprechen wir über Gemeinschaftsgärten mitten in der Stadt. Zu Gast ist Herr Thomas Gruber, der vor fünf Jahren das Projekt „Grüne Insel“ in Wien mitgegründet hat. Herr Gruber, wie hat alles angefangen?",
      pauseAfterMs: 400,
    },
    {
      speaker: "Thomas Gruber",
      voice: "de-AT-JonasNeural",
      text: "Guten Tag! Die Idee entstand, als ein altes Parkgelände in unserer Nachbarschaft jahrelang leer stand. Ein paar Nachbarn haben gefragt, ob wir dort Hochbeete aufstellen dürfen. Zuerst mussten wir viel Papierkram mit der Stadt erledigen, aber nach sechs Monaten bekamen wir endlich die Genehmigung.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Und wer gärtnert heute bei Ihnen? Sind das vor allem Rentnerinnen und Rentner?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Thomas Gruber",
      voice: "de-AT-JonasNeural",
      text: "Das denken viele, aber bei uns ist es eine ganz bunte Mischung. Etwa vierzig Haushalte machen aktiv mit: Familien mit kleinen Kindern, Studierende aus dem Wohnheim nebenan und natürlich auch ältere Menschen mit viel Erfahrung. Gerade der Austausch zwischen den Generationen macht unseren Garten so besonders.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Was bauen Sie denn an? Reicht die Ernte für den ganzen Sommer?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Thomas Gruber",
      voice: "de-AT-JonasNeural",
      text: "Wir bauen vor allem Tomaten, Zucchini, Kräuter und Erdbeeren an. Man wird davon natürlich nicht komplett satt, das ist auch nicht das Ziel. Jede Familie zahlt dreißig Euro im Jahr für Wasser und Werkzeuge, und dafür teilen wir alles, was reif ist. Im September feiern wir außerdem immer ein großes Erntedankfest für die ganze Straße.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Gibt es bei so vielen Menschen manchmal auch Streit, zum Beispiel ums Gießen?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Thomas Gruber",
      voice: "de-AT-JonasNeural",
      text: "Klar, am Anfang gab es schon kleine Diskussionen, weil einige im Urlaub vergessen hatten, Ersatz zu suchen. Seitdem führen wir einen einfachen Wochenplan in einem geschützten Kasten am Eingangstor. Außerdem treffen wir uns jeden ersten Sonntag im Monat um elf Uhr, um Aufgaben zu verteilen und neue Ideen zu besprechen.",
      pauseAfterMs: 450,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Müssen Interessierte schon Gartenerfahrung mitbringen, wenn sie mitmachen wollen?",
      pauseAfterMs: 350,
    },
    {
      speaker: "Thomas Gruber",
      voice: "de-AT-JonasNeural",
      text: "Überhaupt nicht! Wir zeigen neuen Mitgliedern alles Schritt für Schritt. Leider sind im Moment alle Beete vergeben, aber man kann sich auf unsere Warteliste setzen lassen. Und beim offenen Gießen am Mittwochabend darf jeder einfach vorbeikommen und helfen.",
      pauseAfterMs: 400,
    },
    {
      speaker: "Moderatorin",
      voice: "de-DE-SeraphinaMultilingualNeural",
      text: "Vielen Dank, Herr Gruber, für dieses sympathische Gespräch und viel Erfolg für den nächsten Sommer!",
    },
  ],
};

const t2Set1: HoerenT2Block = {
  subtest: "hoeren_t2",
  id: "dh-t2-01-block",
  title: "Radio-Interview: Urban Gardening",
  instructionsDe:
    "Sie hören ein Radio-Interview. Sie hören das Gespräch zweimal. Entscheiden Sie beim Hören, ob die zehn Aussagen richtig oder falsch sind.",
  playLimitExam: 2,
  clip: t2Clip,
  items: [
    {
      id: "dh-t2-01-q01",
      number: 1,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Das Projekt „Grüne Insel“ wurde vor fünf Jahren in Wien mitgegründet.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail", "tempus_perfekt_praeteritum"],
      topicTags: ["garten", "stadt"],
      explanationDe:
        "Die Moderatorin sagt in der Begrüßung, dass Herr Gruber das Projekt vor fünf Jahren in Wien mitgegründet hat.",
      explanationEn:
        "The host states that Mr. Gruber co-founded 'Grüne Insel' in Vienna five years ago.",
      evidenceQuote: "der vor fünf Jahren das Projekt „Grüne Insel“ in Wien mitgegründet hat.",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q02",
      number: 2,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Die Genehmigung der Stadt kam schon nach wenigen Tagen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["verwaltung", "garten"],
      explanationDe:
        "Es dauerte sechs Monate und viel Papierkram, bis die Genehmigung erteilt wurde.",
      explanationEn:
        "It took six months and plenty of paperwork to receive the city's approval.",
      evidenceQuote: "aber nach sechs Monaten bekamen wir endlich die Genehmigung.",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q03",
      number: 3,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "In dem Garten arbeiten fast ausschließlich ältere Menschen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["generationen", "nachbarschaft"],
      explanationDe:
        "Herr Gruber betont, dass es eine bunte Mischung aus Familien, Studierenden und älteren Menschen ist.",
      explanationEn:
        "He emphasizes it is a diverse mix of families, students, and older adults.",
      evidenceQuote: "bei uns ist es eine ganz bunte Mischung. Etwa vierzig Haushalte machen aktiv mit: Familien mit kleinen Kindern, Studierende aus dem Wohnheim nebenan und natürlich auch ältere Menschen",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q04",
      number: 4,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Etwa vierzig Haushalte beteiligen sich aktiv am Garten.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["garten", "gemeinschaft"],
      explanationDe:
        "Herr Gruber nennt ausdrücklich die Zahl von etwa vierzig aktiven Haushalten.",
      explanationEn:
        "He explicitly says around forty households actively participate.",
      evidenceQuote: "Etwa vierzig Haushalte machen aktiv mit",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q05",
      number: 5,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Der Jahresbeitrag von dreißig Euro pro Familie wird für Wasser und Werkzeuge genutzt.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["kosten", "garten"],
      explanationDe:
        "Jede Familie zahlt 30 Euro pro Jahr für Wasser und gemeinsame Werkzeuge.",
      explanationEn:
        "Each family pays €30 per year to cover water and tools.",
      evidenceQuote: "Jede Familie zahlt dreißig Euro im Jahr für Wasser und Werkzeuge",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q06",
      number: 6,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Im Sommer verkauft die Gruppe ihr Gemüse auf dem Wochenmarkt.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["essen", "gemeinschaft"],
      explanationDe:
        "Das Gemüse wird nicht verkauft, sondern untereinander geteilt.",
      explanationEn:
        "They do not sell the harvest; they share everything that ripens among the members.",
      evidenceQuote: "und dafür teilen wir alles, was reif ist.",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q07",
      number: 7,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Seit einigen Konflikten am Anfang gibt es einen Wochenplan am Eingangstor.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["organisation", "garten"],
      explanationDe:
        "Zur besseren Abstimmung hängt nun ein Wochenplan in einem geschützten Kasten am Eingangstor.",
      explanationEn:
        "They now keep a weekly schedule in a protected box at the entrance gate.",
      evidenceQuote: "Seitdem führen wir einen einfachen Wochenplan in einem geschützten Kasten am Eingangstor.",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q08",
      number: 8,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Die Mitglieder treffen sich jeden Samstagabend, um Aufgaben zu verteilen.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["termine", "organisation"],
      explanationDe:
        "Die Treffen finden jeden ersten Sonntag im Monat um elf Uhr statt.",
      explanationEn:
        "Meetings take place on the first Sunday of each month at 11 a.m.",
      evidenceQuote: "treffen wir uns jeden ersten Sonntag im Monat um elf Uhr",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q09",
      number: 9,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Neue Mitglieder müssen bereits viel Erfahrung mit Gartenarbeit haben.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["einstieg", "lernen"],
      explanationDe:
        "Man braucht keine Erfahrung; neuen Mitgliedern wird alles Schritt für Schritt gezeigt.",
      explanationEn:
        "No experience is required; new members are shown everything step by step.",
      evidenceQuote: "Überhaupt nicht! Wir zeigen neuen Mitgliedern alles Schritt für Schritt.",
      audioClipId: "dh-t2-01-clip",
    },
    {
      id: "dh-t2-01-q10",
      number: 10,
      subtest: "hoeren_t2",
      realmId: 5,
      prompt: "Wer einfach einmal mithelfen möchte, kann am Mittwochabend zum offenen Gießen kommen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_detail"],
      topicTags: ["ehrenamt", "termine"],
      explanationDe:
        "Am Mittwochabend findet das offene Gießen statt, zu dem jeder vorbeikommen darf.",
      explanationEn:
        "Anyone is welcome to drop by and help during open watering on Wednesday evenings.",
      evidenceQuote: "Und beim offenen Gießen am Mittwochabend darf jeder einfach vorbeikommen und helfen.",
      audioClipId: "dh-t2-01-clip",
    },
  ],
};

const t3Set1Clips: AudioClip[] = [
  {
    id: "dh-t3-01-clip1",
    title: "Durchsage 1: Bahnsteigänderung",
    contextLabel: "Bahnhofsdurchsage (AT)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "AT",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-AT-IngridNeural",
        text: "Achtung auf Gleis 4. Der Intercity 718 nach Salzburg Hauptbahnhof, planmäßige Abfahrt 14 Uhr 22, fährt heute nicht von Gleis 4, sondern wegen Bauarbeiten von Gleis 9 ab. Bitte beachten Sie auch die geänderte Wagenreihung: Die erste Klasse befindet sich heute ganz am Zuganfang.",
      },
    ],
  },
  {
    id: "dh-t3-01-clip2",
    title: "Nachricht 2: Anrufbeantworter Zahnarztpraxis",
    contextLabel: "Telefonansage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Ansage",
        voice: "de-DE-KatjaNeural",
        text: "Sie sind mit der Zahnarztpraxis Dr. Weber verbunden. Wegen einer Fortbildung bleibt unsere Praxis am Donnerstag und Freitag dieser Woche geschlossen. Ab Montag um 8 Uhr sind wir wieder für Sie da. In dringenden Notfällen wenden Sie sich bitte an den zahnärztlichen Notdienst unter der Nummer 0800 123 456.",
      },
    ],
  },
  {
    id: "dh-t3-01-clip3",
    title: "Durchsage 3: Möbelhaus",
    contextLabel: "Kaufhausdurchsage (CH)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "CH",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-CH-JanNeural",
        text: "Liebe Kundinnen und Kunden, wir schließen unser Einrichtungshaus in genau zwanzig Minuten um 20 Uhr. Bitte begeben Sie sich mit Ihren Waren zu den Kassen im Erdgeschoss. Unser Restaurant hat bereits geschlossen, die Warenausgabe bleibt jedoch noch bis 20 Uhr 30 für Sie geöffnet.",
      },
    ],
  },
  {
    id: "dh-t3-01-clip4",
    title: "Nachricht 4: Paketlieferung",
    contextLabel: "Mailbox-Nachricht (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Anrufer",
        voice: "de-DE-ConradNeural",
        text: "Guten Tag, hier spricht Herr Klein vom Lieferdienst. Ich habe gerade versucht, Ihr Bücherregal auszuliefern, aber leider war niemand zu Hause. Ich habe das Paket bei Ihrer Nachbarin Frau Berger im ersten Stock abgegeben. Sie können es dort ab 18 Uhr abholen.",
      },
    ],
  },
  {
    id: "dh-t3-01-clip5",
    title: "Durchsage 5: Verkehrsinfo",
    contextLabel: "Radiodurchsage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Sprecherin",
        voice: "de-DE-AmalaNeural",
        text: "Und hier die aktuelle Verkehrsmeldung: Auf der Autobahn A8 Richtung Stuttgart kommt es zwischen dem Dreieck Leonberg und der Ausfahrt Rutesheim wegen eines Unfalls zu sechs Kilometern Stau. Ortskundige Autofahrer werden gebeten, das Gebiet über die Bundesstraße B295 zu umfahren.",
      },
    ],
  },
];

const t3Set1: HoerenT3Block = {
  subtest: "hoeren_t3",
  id: "dh-t3-01-block",
  title: "Durchsagen und Anrufbeantworter (D-A-CH)",
  instructionsDe:
    "Sie hören fünf Durchsagen oder Nachrichten. Sie hören jede Nachricht zweimal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 2,
  clips: t3Set1Clips,
  items: [
    {
      id: "dh-t3-01-q01",
      number: 1,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Der Zug nach Salzburg fährt heute von Gleis 9 ab.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["bahn", "verkehr"],
      explanationDe:
        "Wegen Bauarbeiten fährt der IC 718 von Gleis 9 statt von Gleis 4 ab.",
      explanationEn:
        "Due to construction, the train to Salzburg departs from platform 9.",
      evidenceQuote: "sondern wegen Bauarbeiten von Gleis 9 ab.",
      audioClipId: "dh-t3-01-clip1",
    },
    {
      id: "dh-t3-01-q02",
      number: 2,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Die Zahnarztpraxis ist am Freitag wieder normal geöffnet.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["gesundheit", "termine"],
      explanationDe:
        "Die Praxis ist sowohl am Donnerstag als auch am Freitag geschlossen und öffnet erst am Montag wieder.",
      explanationEn:
        "The clinic is closed both Thursday and Friday and reopens on Monday.",
      evidenceQuote: "bleibt unsere Praxis am Donnerstag und Freitag dieser Woche geschlossen.",
      audioClipId: "dh-t3-01-clip2",
    },
    {
      id: "dh-t3-01-q03",
      number: 3,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Die Warenausgabe ist länger geöffnet als die Kassen.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["einkaufen", "oeffnungszeiten"],
      explanationDe:
        "Das Haus schließt um 20 Uhr, die Warenausgabe bleibt aber bis 20:30 Uhr offen.",
      explanationEn:
        "The store closes at 8 p.m., while goods pickup remains open until 8:30 p.m.",
      evidenceQuote: "die Warenausgabe bleibt jedoch noch bis 20 Uhr 30 für Sie geöffnet.",
      audioClipId: "dh-t3-01-clip3",
    },
    {
      id: "dh-t3-01-q04",
      number: 4,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Das Paket muss in der Postfiliale im Zentrum abgeholt werden.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["post", "nachbarschaft"],
      explanationDe:
        "Herr Klein hat das Paket bei der Nachbarin Frau Berger im ersten Stock abgegeben.",
      explanationEn:
        "The package was left with neighbor Ms. Berger on the first floor.",
      evidenceQuote: "Ich habe das Paket bei Ihrer Nachbarin Frau Berger im ersten Stock abgegeben.",
      audioClipId: "dh-t3-01-clip4",
    },
    {
      id: "dh-t3-01-q05",
      number: 5,
      subtest: "hoeren_t3",
      realmId: 5,
      prompt: "Auf der Autobahn A8 Richtung Stuttgart gibt es wegen Bauarbeiten einen Stau.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["verkehr", "auto"],
      explanationDe:
        "Die Ursache für den Stau ist ein Unfall, nicht Bauarbeiten.",
      explanationEn:
        "The traffic jam is caused by an accident, not construction work.",
      evidenceQuote: "wegen eines Unfalls zu sechs Kilometern Stau.",
      audioClipId: "dh-t3-01-clip5",
    },
  ],
};

const t3Set2Clips: AudioClip[] = [
  {
    id: "dh-t3-02-clip1",
    title: "Nachricht 1: Sprachschule Kurswechsel",
    contextLabel: "Mailbox-Nachricht (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Sekretariat",
        voice: "de-DE-FlorianMultilingualNeural",
        text: "Hallo Frau Novak, hier spricht das Sekretariat der Sprachschule. Ihr B1-Kurs findet heute Abend nicht in Raum 102, sondern im zweiten Stock in Raum 208 statt. Der Beginn bleibt wie gewohnt um 18 Uhr 15. Bitte bringen Sie Ihr Arbeitsbuch mit.",
      },
    ],
  },
  {
    id: "dh-t3-02-clip2",
    title: "Durchsage 2: Flug nach Zürich",
    contextLabel: "Flughafendurchsage (CH)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "CH",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-CH-LeniNeural",
        text: "Letzter Aufruf für die Fluggäste des Fluges LX 1072 nach Zürich. Bitte begeben Sie sich umgehend zum Ausgang B14. Das Einsteigen wird in fünf Minuten beendet. Passagiere, die noch Unterstützung beim Gepäck benötigen, melden sich bitte direkt beim Personal am Gate.",
      },
    ],
  },
  {
    id: "dh-t3-02-clip3",
    title: "Nachricht 3: Konzertkarten",
    contextLabel: "Telefonansage (AT)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "AT",
    segments: [
      {
        speaker: "Ansage",
        voice: "de-AT-JonasNeural",
        text: "Willkommen bei der Ticket-Hotline des Stadttheaters. Für das Sommerkonzert am Samstag gibt es nur noch wenige Restkarten an der Abendkasse. Die Abendkasse öffnet eine Stunde vor Beginn, also um 18 Uhr 30. Reservierte Karten müssen bis spätestens 19 Uhr abgeholt werden.",
      },
    ],
  },
  {
    id: "dh-t3-02-clip4",
    title: "Nachricht 4: Wettervorhersage",
    contextLabel: "Radiowetter (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Meteorologe",
        voice: "de-DE-KillianNeural",
        text: "Und nun das Wetter für morgen: Der Vormittag beginnt in ganz Norddeutschland freundlich und sonnig bei angenehmen zwanzig Grad. Am späten Nachmittag ziehen jedoch von Westen her dunkle Wolken auf, und gegen Abend sind kräftige Regenschauer und einzelne Gewitter möglich.",
      },
    ],
  },
  {
    id: "dh-t3-02-clip5",
    title: "Durchsage 5: Museum",
    contextLabel: "Museumsdurchsage (DE)",
    playLimitExam: 2,
    prepSeconds: 15,
    region: "DE",
    segments: [
      {
        speaker: "Durchsage",
        voice: "de-DE-SeraphinaMultilingualNeural",
        text: "Liebe Besucherinnen und Besucher, in zehn Minuten beginnt unsere kostenlose Führung durch die Sonderausstellung „Architektur im Wandel“. Treffpunkt ist die große Halle im Erdgeschoss neben dem Garderobenschalter. Bitte geben Sie große Rucksäcke vorab kostenlos ab.",
      },
    ],
  },
];

const t3Set2: HoerenT3Block = {
  subtest: "hoeren_t3",
  id: "dh-t3-02-block",
  title: "Reise, Service und Veranstaltungen",
  instructionsDe:
    "Sie hören fünf Durchsagen oder Nachrichten. Sie hören jede Nachricht zweimal. Entscheiden Sie, ob die Aussage richtig oder falsch ist.",
  playLimitExam: 2,
  clips: t3Set2Clips,
  items: [
    {
      id: "dh-t3-02-q01",
      number: 1,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Der B1-Kurs beginnt heute Abend früher als sonst.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["kurs", "termine"],
      explanationDe:
        "Nur der Raum ändert sich (208 statt 102); die Uhrzeit bleibt wie gewohnt um 18:15 Uhr.",
      explanationEn:
        "Only the room changes; the start time remains 6:15 p.m.",
      evidenceQuote: "Der Beginn bleibt wie gewohnt um 18 Uhr 15.",
      audioClipId: "dh-t3-02-clip1",
    },
    {
      id: "dh-t3-02-q02",
      number: 2,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Das Boarding für den Flug nach Zürich endet in fünf Minuten.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["reisen", "flughafen"],
      explanationDe:
        "Es ist der letzte Aufruf: Das Einsteigen wird in fünf Minuten beendet.",
      explanationEn:
        "This is the final call; boarding closes in five minutes.",
      evidenceQuote: "Das Einsteigen wird in fünf Minuten beendet.",
      audioClipId: "dh-t3-02-clip2",
    },
    {
      id: "dh-t3-02-q03",
      number: 3,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Reservierte Karten für das Konzert müssen spätestens um 19 Uhr abgeholt werden.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["kultur", "termine"],
      explanationDe:
        "Die Ansage nennt 19 Uhr als spätesten Zeitpunkt für die Abholung reservierter Tickets.",
      explanationEn:
        "Reserved tickets must be picked up by 7 p.m. at the latest.",
      evidenceQuote: "Reservierte Karten müssen bis spätestens 19 Uhr abgeholt werden.",
      audioClipId: "dh-t3-02-clip3",
    },
    {
      id: "dh-t3-02-q04",
      number: 4,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Morgen bleibt es in Norddeutschland den ganzen Tag trocken und sonnig.",
      options: rfOptions,
      answer: "falsch",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["wetter"],
      explanationDe:
        "Nur der Vormittag ist sonnig; gegen Abend sind kräftige Regenschauer und Gewitter möglich.",
      explanationEn:
        "Clouds arrive in the late afternoon, with heavy showers and thunderstorms possible by evening.",
      evidenceQuote: "gegen Abend sind kräftige Regenschauer und einzelne Gewitter möglich.",
      audioClipId: "dh-t3-02-clip4",
    },
    {
      id: "dh-t3-02-q05",
      number: 5,
      subtest: "hoeren_t3",
      realmId: 7,
      prompt: "Die Führung durch die Sonderausstellung kostet keinen Eintritt.",
      options: rfOptions,
      answer: "richtig",
      grammarTags: ["hoerverstehen_selektiv"],
      topicTags: ["kultur", "museum"],
      explanationDe:
        "Die Durchsage kündigt ausdrücklich eine kostenlose Führung an.",
      explanationEn:
        "The announcement explicitly states the guided tour is free of charge.",
      evidenceQuote: "in zehn Minuten beginnt unsere kostenlose Führung durch die Sonderausstellung",
      audioClipId: "dh-t3-02-clip5",
    },
  ],
};

export const hoerenDrills: DrillSet[] = [
  {
    id: "dh-t1-01",
    title: "Nachrichten aus Alltag und Beruf (Hören T1)",
    subtest: "hoeren_t1",
    realmId: 2,
    block: t1Set1,
  },
  {
    id: "dh-t1-02",
    title: "Einkaufen und Medien (Hören T1)",
    subtest: "hoeren_t1",
    realmId: 2,
    block: t1Set2,
  },
  {
    id: "dh-t2-01",
    title: "Radio-Interview: Urban Gardening (Hören T2)",
    subtest: "hoeren_t2",
    realmId: 5,
    block: t2Set1,
  },
  {
    id: "dh-t3-01",
    title: "Durchsagen und Anrufbeantworter (Hören T3)",
    subtest: "hoeren_t3",
    realmId: 5,
    block: t3Set1,
  },
  {
    id: "dh-t3-02",
    title: "Reise, Service und Veranstaltungen (Hören T3)",
    subtest: "hoeren_t3",
    realmId: 7,
    block: t3Set2,
  },
];
