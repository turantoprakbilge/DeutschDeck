import type {
  GermanVoiceMeta,
  GrammarTag,
  GrammarTagLabel,
  ObjectiveSubtestId,
  RealmInfo,
  SubtestId,
  SubtestMeta,
  TtsProvider,
  WritingGradeLetter,
} from "./types.ts";

export const SUBTEST_META: Record<SubtestId, SubtestMeta> = {
  lesen_t1: {
    id: "lesen_t1",
    labelDe: "Lesen Teil 1: Globalverstehen",
    labelEn: "Reading Part 1: Global Comprehension",
    shortLabelDe: "Lesen T1",
    shortLabelEn: "Reading P1",
    section: "lesen",
    itemCount: 5,
    weightPerItem: 5,
    maxPoints: 25,
    descriptionDe: "5 kurze Texte den passenden Überschriften (a–j) zuordnen.",
    descriptionEn: "Match 5 short texts to the best headings (a–j).",
  },
  lesen_t2: {
    id: "lesen_t2",
    labelDe: "Lesen Teil 2: Detailverstehen",
    labelEn: "Reading Part 2: Detailed Comprehension",
    shortLabelDe: "Lesen T2",
    shortLabelEn: "Reading P2",
    section: "lesen",
    itemCount: 5,
    weightPerItem: 5,
    maxPoints: 25,
    descriptionDe: "Einen längeren Artikel lesen und 5 Multiple-Choice-Aufgaben (a–c) lösen.",
    descriptionEn: "Read one longer article and answer 5 multiple-choice questions (a–c).",
  },
  lesen_t3: {
    id: "lesen_t3",
    labelDe: "Lesen Teil 3: Selektives Verstehen",
    labelEn: "Reading Part 3: Selective Comprehension",
    shortLabelDe: "Lesen T3",
    shortLabelEn: "Reading P3",
    section: "lesen",
    itemCount: 10,
    weightPerItem: 2.5,
    maxPoints: 25,
    descriptionDe: "10 Situationen den passenden Anzeigen (a–l) oder x zuordnen.",
    descriptionEn: "Match 10 situations to classified ads (a–l) or x (no match).",
  },
  sprachbausteine_t1: {
    id: "sprachbausteine_t1",
    labelDe: "Sprachbausteine Teil 1: Lückentext",
    labelEn: "Language Elements Part 1: Cloze Multiple Choice",
    shortLabelDe: "SB T1",
    shortLabelEn: "Grammar P1",
    section: "sprachbausteine",
    itemCount: 10,
    weightPerItem: 1.5,
    maxPoints: 15,
    descriptionDe: "10 Lücken in einem persönlichen Brief per Auswahl (a–c) ergänzen.",
    descriptionEn: "Complete 10 gaps in a personal letter using options (a–c).",
  },
  sprachbausteine_t2: {
    id: "sprachbausteine_t2",
    labelDe: "Sprachbausteine Teil 2: Wortkasten",
    labelEn: "Language Elements Part 2: Word Bank Cloze",
    shortLabelDe: "SB T2",
    shortLabelEn: "Grammar P2",
    section: "sprachbausteine",
    itemCount: 10,
    weightPerItem: 1.5,
    maxPoints: 15,
    descriptionDe: "10 Lücken aus einem Wortkasten mit 15 Begriffen (a–o) ausfüllen.",
    descriptionEn: "Fill 10 gaps in a formal letter from a 15-word bank (a–o).",
  },
  hoeren_t1: {
    id: "hoeren_t1",
    labelDe: "Hören Teil 1: Globalverstehen",
    labelEn: "Listening Part 1: Global Comprehension",
    shortLabelDe: "Hören T1",
    shortLabelEn: "Listening P1",
    section: "hoeren",
    itemCount: 5,
    weightPerItem: 5,
    maxPoints: 25,
    playLimitExam: 1,
    descriptionDe: "5 kurze Äußerungen einmal hören und richtig/falsch entscheiden.",
    descriptionEn: "Hear 5 short statements once and decide richtig/falsch.",
  },
  hoeren_t2: {
    id: "hoeren_t2",
    labelDe: "Hören Teil 2: Detailverstehen",
    labelEn: "Listening Part 2: Detailed Comprehension",
    shortLabelDe: "Hören T2",
    shortLabelEn: "Listening P2",
    section: "hoeren",
    itemCount: 10,
    weightPerItem: 2.5,
    maxPoints: 25,
    playLimitExam: 2,
    descriptionDe: "Ein längeres Gespräch zweimal hören und 10 Aussagen prüfen.",
    descriptionEn: "Hear an extended dialogue or interview twice and judge 10 statements.",
  },
  hoeren_t3: {
    id: "hoeren_t3",
    labelDe: "Hören Teil 3: Selektives Verstehen",
    labelEn: "Listening Part 3: Selective Comprehension",
    shortLabelDe: "Hören T3",
    shortLabelEn: "Listening P3",
    section: "hoeren",
    itemCount: 5,
    weightPerItem: 5,
    maxPoints: 25,
    playLimitExam: 2,
    descriptionDe: "5 Durchsagen oder Nachrichten zweimal hören und richtig/falsch markieren.",
    descriptionEn: "Hear 5 announcements or messages twice and mark richtig/falsch.",
  },
  schreiben: {
    id: "schreiben",
    labelDe: "Schreiben: Brief oder E-Mail",
    labelEn: "Writing: Letter or Email",
    shortLabelDe: "Schreiben",
    shortLabelEn: "Writing",
    section: "schreiben",
    itemCount: 1,
    weightPerItem: 45,
    maxPoints: 45,
    descriptionDe: "Eine Antwort zu allen vier Leitpunkten verfassen (30 Minuten).",
    descriptionEn: "Write a response addressing all four guiding points (30 minutes).",
  },
  sprechen: {
    id: "sprechen",
    labelDe: "Sprechen: Mündliche Prüfung",
    labelEn: "Speaking: Oral Examination",
    shortLabelDe: "Sprechen",
    shortLabelEn: "Speaking",
    section: "sprechen",
    itemCount: 3,
    weightPerItem: 25,
    maxPoints: 75,
    descriptionDe: "Teil 1: Kontaktaufnahme (15 P.), Teil 2: Gespräch (30 P.), Teil 3: Planung (30 P.).",
    descriptionEn: "Part 1: Introductions (15 pts), Part 2: Discussion (30 pts), Part 3: Planning (30 pts).",
  },
};

export const OBJECTIVE_SUBTESTS: readonly ObjectiveSubtestId[] = [
  "lesen_t1",
  "lesen_t2",
  "lesen_t3",
  "sprachbausteine_t1",
  "sprachbausteine_t2",
  "hoeren_t1",
  "hoeren_t2",
  "hoeren_t3",
] as const;

export const SECTION_MAX_POINTS = {
  lesen: 75,
  sprachbausteine: 30,
  hoeren: 75,
  schreiben: 45,
  writtenTotal: 225,
  oralTotal: 75,
  grandTotal: 300,
} as const;

export const TELC_PASS_THRESHOLDS = {
  written: 135,
  oral: 45,
  writing: 27,
  grandTotal: 180,
  sehrGut: 270,
  gut: 240,
  befriedigend: 210,
  ausreichend: 180,
} as const;

export const REALMS: readonly RealmInfo[] = [
  {
    id: 1,
    nameDe: "Das Auenland",
    nameEn: "The Shire",
    subtitle: "Alltag, Lesen-Einstieg & Grundsätze",
    subtests: ["lesen_t1", "sprachbausteine_t1"],
    grammarFocus: [
      "wortschatz_alltag",
      "leseverstehen_global",
      "nebensaetze",
      "tempus_perfekt_praeteritum",
    ],
    mapX: 80,
    mapY: 225,
    description:
      "Beginne deine Reise in ruhigen Briefen und kurzen Alltagstexten, um Hauptaussagen sicher zu erkennen.",
  },
  {
    id: 2,
    nameDe: "Bree",
    nameEn: "Bree",
    subtitle: "Anzeigen, Nachrichten & Erste Gespräche",
    subtests: ["lesen_t3", "hoeren_t1"],
    grammarFocus: [
      "leseverstehen_selektiv",
      "hoerverstehen_global",
      "wechselpraepositionen",
      "wortschatz_alltag",
    ],
    mapX: 200,
    mapY: 115,
    description:
      "Im Gasthaus zum Tänzelnden Pony trainierst du selektives Lesen von Anzeigen und einmaliges Globalhören.",
  },
  {
    id: 3,
    nameDe: "Die Wetterspitze",
    nameEn: "Weathertop",
    subtitle: "Präzise Lücken & Verb-Präpositionen",
    subtests: ["sprachbausteine_t1", "sprachbausteine_t2"],
    grammarFocus: [
      "verben_mit_praepositionen",
      "adjektivdeklination",
      "konnektoren",
      "n_deklination",
    ],
    mapX: 325,
    mapY: 210,
    description:
      "Behalte den Überblick in stürmischen Grammatik-Lückentexten mit Präpositionen, Endungen und Konnektoren.",
  },
  {
    id: 4,
    nameDe: "Bruchtal",
    nameEn: "Rivendell",
    subtitle: "Tiefes Lesen, Briefe & Höfliche Form",
    subtests: ["lesen_t2", "schreiben"],
    grammarFocus: [
      "leseverstehen_detail",
      "relativsaetze",
      "infinitiv_mit_zu",
      "indirekte_fragen",
    ],
    mapX: 450,
    mapY: 95,
    description:
      "In den Hallen von Bruchtal meisterst du anspruchsvolle Zeitungsartikel und strukturierte telc-Briefe.",
  },
  {
    id: 5,
    nameDe: "Die Minen von Moria",
    nameEn: "The Mines of Moria",
    subtitle: "Tiefenhören & Durchsagen in D-A-CH",
    subtests: ["hoeren_t2", "hoeren_t3"],
    grammarFocus: [
      "hoerverstehen_detail",
      "hoerverstehen_selektiv",
      "passiv",
      "tempus_perfekt_praeteritum",
    ],
    mapX: 570,
    mapY: 225,
    description:
      "Folge Stimmen aus Deutschland, Österreich und der Schweiz durch lange Interviews und Hallendurchsagen.",
  },
  {
    id: 6,
    nameDe: "Lothlórien",
    nameEn: "Lothlórien",
    subtitle: "Stil, Konjunktiv II & Sprachbausteine",
    subtests: ["sprachbausteine_t2", "schreiben"],
    grammarFocus: [
      "konjunktiv_ii",
      "passiv",
      "wortschatz_beruf",
      "adjektivdeklination",
    ],
    mapX: 695,
    mapY: 110,
    description:
      "Verfeinere Ausdrucksfähigkeit, Registerwechsel und Wortkasten-Strategien für überzeugende Texte.",
  },
  {
    id: 7,
    nameDe: "Edoras",
    nameEn: "Edoras",
    subtitle: "Freies Sprechen & Gemeinsames Planen",
    subtests: ["sprechen", "hoeren_t2"],
    grammarFocus: [
      "konjunktiv_ii",
      "konnektoren",
      "indirekte_fragen",
      "wortschatz_beruf",
    ],
    mapX: 815,
    mapY: 210,
    description:
      "Bereite dich auf Kontaktaufnahme, Meinungsäußerung und gemeinsame Planung in der mündlichen Prüfung vor.",
  },
  {
    id: 8,
    nameDe: "Minas Tirith",
    nameEn: "Minas Tirith",
    subtitle: "Gesamtsimulation & Prüfungssieg",
    subtests: [
      "lesen_t1",
      "lesen_t2",
      "lesen_t3",
      "sprachbausteine_t1",
      "sprachbausteine_t2",
      "hoeren_t1",
      "hoeren_t2",
      "hoeren_t3",
      "schreiben",
      "sprechen",
    ],
    grammarFocus: [
      "leseverstehen_detail",
      "hoerverstehen_detail",
      "nebensaetze",
      "relativsaetze",
    ],
    mapX: 925,
    mapY: 95,
    description:
      "Die weiße Stadt der vollen 300-Punkte-Simulation: beweise deine B1-Sicherheit unter echten Zeitlimits.",
  },
] as const;

export const GRAMMAR_TAG_LABELS: Record<GrammarTag, GrammarTagLabel> = {
  wechselpraepositionen: {
    de: "Wechselpräpositionen",
    en: "Two-Way Prepositions",
    category: "grammar",
  },
  nebensaetze: {
    de: "Nebensätze",
    en: "Subordinate Clauses",
    category: "grammar",
  },
  relativsaetze: {
    de: "Relativsätze",
    en: "Relative Clauses",
    category: "grammar",
  },
  konjunktiv_ii: {
    de: "Konjunktiv II",
    en: "Subjunctive II (Polite / Hypothetical)",
    category: "grammar",
  },
  passiv: {
    de: "Passiv",
    en: "Passive Voice",
    category: "grammar",
  },
  adjektivdeklination: {
    de: "Adjektivdeklination",
    en: "Adjective Declension",
    category: "grammar",
  },
  verben_mit_praepositionen: {
    de: "Verben mit Präpositionen",
    en: "Verbs with Prepositions",
    category: "grammar",
  },
  konnektoren: {
    de: "Konnektoren",
    en: "Connectors",
    category: "grammar",
  },
  tempus_perfekt_praeteritum: {
    de: "Tempus (Perfekt / Präteritum)",
    en: "Past Tenses (Perfekt / Präteritum)",
    category: "grammar",
  },
  infinitiv_mit_zu: {
    de: "Infinitiv mit zu",
    en: "Infinitive Clauses with zu",
    category: "grammar",
  },
  n_deklination: {
    de: "n-Deklination",
    en: "Weak Noun (n-) Declension",
    category: "grammar",
  },
  indirekte_fragen: {
    de: "Indirekte Fragen",
    en: "Indirect Questions",
    category: "grammar",
  },
  wortschatz_alltag: {
    de: "Wortschatz Alltag",
    en: "Everyday Vocabulary",
    category: "vocabulary",
  },
  wortschatz_beruf: {
    de: "Wortschatz Beruf",
    en: "Work & Career Vocabulary",
    category: "vocabulary",
  },
  leseverstehen_global: {
    de: "Leseverstehen global",
    en: "Reading for Gist",
    category: "reading",
  },
  leseverstehen_detail: {
    de: "Leseverstehen detailliert",
    en: "Reading for Detail",
    category: "reading",
  },
  leseverstehen_selektiv: {
    de: "Leseverstehen selektiv",
    en: "Selective Reading",
    category: "reading",
  },
  hoerverstehen_global: {
    de: "Hörverstehen global",
    en: "Listening for Gist",
    category: "listening",
  },
  hoerverstehen_detail: {
    de: "Hörverstehen detailliert",
    en: "Listening for Detail",
    category: "listening",
  },
  hoerverstehen_selektiv: {
    de: "Hörverstehen selektiv",
    en: "Selective Listening",
    category: "listening",
  },
};

export const GERMAN_VOICES: readonly GermanVoiceMeta[] = [
  {
    id: "de-DE-FlorianMultilingualNeural",
    label: "Florian (DE)",
    region: "DE",
    gender: "male",
    roleHint: "Warm narrator, radio host, or friendly conversation partner",
  },
  {
    id: "de-DE-SeraphinaMultilingualNeural",
    label: "Seraphina (DE)",
    region: "DE",
    gender: "female",
    roleHint: "Clear examiner, interview moderator, or studio speaker",
  },
  {
    id: "de-DE-ConradNeural",
    label: "Conrad (DE)",
    region: "DE",
    gender: "male",
    roleHint: "Measured formal voice for announcements, experts, or bosses",
  },
  {
    id: "de-DE-KatjaNeural",
    label: "Katja (DE)",
    region: "DE",
    gender: "female",
    roleHint: "Natural everyday voice for voicemail, colleagues, or service desks",
  },
  {
    id: "de-DE-KillianNeural",
    label: "Killian (DE)",
    region: "DE",
    gender: "male",
    roleHint: "Youthful conversational voice for students or casual callers",
  },
  {
    id: "de-DE-AmalaNeural",
    label: "Amala (DE)",
    region: "DE",
    gender: "female",
    roleHint: "Bright expressive voice for interviews, opinions, or radio tips",
  },
  {
    id: "de-DE-ChristophNeural",
    label: "Christoph (DE)",
    region: "DE",
    gender: "male",
    roleHint: "Natural calm German male voice for dialogues and news reports",
  },
  {
    id: "de-DE-TanjaNeural",
    label: "Tanja (DE)",
    region: "DE",
    gender: "female",
    roleHint: "Friendly clear German female voice for everyday messages and podcasts",
  },
  {
    id: "de-AT-JonasNeural",
    label: "Jonas (AT)",
    region: "AT",
    gender: "male",
    roleHint: "Austrian German male speaker for regional listening realism",
  },
  {
    id: "de-AT-IngridNeural",
    label: "Ingrid (AT)",
    region: "AT",
    gender: "female",
    roleHint: "Austrian German female speaker for announcements and interviews",
  },
  {
    id: "de-CH-JanNeural",
    label: "Jan (CH)",
    region: "CH",
    gender: "male",
    roleHint: "Swiss High German male speaker for D-A-CH variety",
  },
  {
    id: "de-CH-LeniNeural",
    label: "Leni (CH)",
    region: "CH",
    gender: "female",
    roleHint: "Swiss High German female speaker for D-A-CH variety",
  },
] as const;

export const WRITING_GRADE_POINTS: Record<WritingGradeLetter, number> = {
  A: 5,
  B: 3,
  C: 1,
  D: 0,
};

export const EXAM_DURATIONS = {
  fullWrittenSeconds: 9000,
  lesenSprachbausteineSeconds: 5400,
  hoerenSeconds: 1800,
  schreibenSeconds: 1800,
  sprechenPrepSeconds: 1200,
  sprechenSeconds: 900,
} as const;

export interface TtsProviderMeta {
  id: TtsProvider;
  label: string;
  shortLabel: string;
  badge: string;
  qualityLabel: string;
  description: string;
  requiresApiKey: boolean;
  requiresUrl?: boolean;
  supportsMultiSpeaker: boolean;
}

export const TTS_PROVIDER_META: Record<TtsProvider, TtsProviderMeta> = {
  gemini: {
    id: "gemini",
    label: "Gemini 3.8 Flash TTS",
    shortLabel: "Gemini 3.8",
    badge: "Free Tier · Default",
    qualityLabel: "24 kHz Studio WAV · ~1,289 Elo",
    description:
      "Best free natural German quality in Google AI Studio: single-pass 2-speaker dialogues, real breathing & pausing, and per-scene Hochdeutsch / D-A-CH style direction. Auto-falls back to Fish / Local / Edge HD if no key is set.",
    requiresApiKey: true,
    supportsMultiSpeaker: true,
  },
  fish: {
    id: "fish",
    label: "Fish Audio S3 Pro",
    shortLabel: "Fish S3 Pro",
    badge: "Free Dev Tier",
    qualityLabel: "MP3 · ~95.8% Pronunciation",
    description:
      "Top pronunciation accuracy across 68 languages including German. Supports s3-pro-free ($0 fair-use dev tier), s3-pro, and expressive Drama 3.",
    requiresApiKey: true,
    supportsMultiSpeaker: true,
  },
  custom: {
    id: "custom",
    label: "Local Open-Source TTS",
    shortLabel: "Local TTS",
    badge: "100% Free · Offline",
    qualityLabel: "Kokoro-German / Qwen3-TTS",
    description:
      "Self-hosted OpenAI-compatible /v1/audio/speech server with separate male & female voices: Kokoro-82M German v1.1 (fast CPU: dm_bernd / df_eva) or Qwen3-TTS (Apache 2.0, GPU recommended).",
    requiresApiKey: false,
    requiresUrl: true,
    supportsMultiSpeaker: true,
  },
  edge: {
    id: "edge",
    label: "Edge Neural 96k HD",
    shortLabel: "Edge HD",
    badge: "No Key Fallback",
    qualityLabel: "24 kHz · Distinct Voices",
    description:
      "Zero-key Microsoft neural German voices with no artificial pitch shifting — authentic DE / AT / CH speaker separation whenever no cloud key or local server is configured.",
    requiresApiKey: false,
    supportsMultiSpeaker: true,
  },
  elevenlabs: {
    id: "elevenlabs",
    label: "ElevenLabs v4",
    shortLabel: "ElevenLabs v4",
    badge: "Paid · #1 Elo",
    qualityLabel: "44.1 kHz · ~1,327 Elo",
    description:
      "Benchmark-leading commercial realism with eleven_v4 (or eleven_v4_turbo / eleven_multilingual_v2) across distinct male and female German personas.",
    requiresApiKey: true,
    supportsMultiSpeaker: true,
  },
  openai: {
    id: "openai",
    label: "OpenAI gpt-4o-mini-tts",
    shortLabel: "OpenAI TTS",
    badge: "Paid · Instructed",
    qualityLabel: "MP3 · Directed Hochdeutsch",
    description:
      "Natural B1 Hochdeutsch steered by German prosody instructions across contrasting speaker voices (onyx, coral, ash, nova, echo, sage).",
    requiresApiKey: true,
    supportsMultiSpeaker: true,
  },
};

export const TTS_PROVIDER_ORDER: readonly TtsProvider[] = [
  "gemini",
  "fish",
  "custom",
  "edge",
  "elevenlabs",
  "openai",
] as const;
