import { GRAMMAR_TAG_LABELS, OBJECTIVE_SUBTESTS, SUBTEST_META } from "./constants.ts";
import type {
  BaseQuestion,
  GrammarTag,
  MistakeEntry,
  ObjectiveSubtestId,
  SubtestId,
} from "./types.ts";

export type TelcB1TopicId =
  | "arbeit_beruf"
  | "wohnen_nachbarschaft"
  | "alltag_einkaufen"
  | "gesundheit_sport"
  | "reisen_verkehr"
  | "familie_freunde"
  | "freizeit_kultur"
  | "bildung_kurse"
  | "ehrenamt_umwelt"
  | "termine_service"
  | "essen_leben"
  | "medien_regeln";

export interface TelcB1TopicMeta {
  id: TelcB1TopicId;
  labelDe: string;
  labelEn: string;
  labelTr: string;
  keywords: readonly string[];
  preferredSubtests: readonly ObjectiveSubtestId[];
  relatedGrammar: readonly GrammarTag[];
}

export const TELC_B1_TOPICS: readonly TelcB1TopicMeta[] = [
  {
    id: "arbeit_beruf",
    labelDe: "Arbeit & Beruf",
    labelEn: "Work & Career",
    labelTr: "İş ve Kariyer",
    keywords: [
      "arbeit", "arbeitgeber", "arbeitsmarkt", "arbeitswelt", "arbeitszeit", "arbeitszeiten",
      "beruf", "bewerbung", "betrieb", "betriebsrat", "buero", "büro", "einarbeitung",
      "fachkraefte", "ferienjob", "gleitzeit", "homeoffice", "karriere", "kollegen",
      "kompetenzen", "krankmeldung", "meeting", "minijob", "nebenjob", "personal",
      "praktikum", "produktivität", "projekt", "projekte", "projektmanagement",
      "quereinstieg", "schichtarbeit", "selbstständigkeit", "stelle", "team", "teamarbeit",
      "unternehmen", "vier-tage-woche", "vorstellungsgespräch", "work-life-balance",
    ],
    preferredSubtests: ["lesen_t2", "sprachbausteine_t2", "hoeren_t2"],
    relatedGrammar: ["wortschatz_beruf", "konjunktiv_ii", "passiv", "verben_mit_praepositionen"],
  },
  {
    id: "wohnen_nachbarschaft",
    labelDe: "Wohnen & Nachbarschaft",
    labelEn: "Housing & Neighborhood",
    labelTr: "Konut ve Komşuluk",
    keywords: [
      "apartment", "balkon", "balkonkraftwerk", "bauen", "garage", "garten", "haus",
      "haushalt", "hausmeister", "haustiere", "hausverwaltung", "heizung", "miete",
      "mieten", "mietrecht", "moebel", "möbel", "möbliert", "nachbarschaft", "renovieren",
      "renovierung", "sanierung", "smart-home", "sofa", "stuhl", "treppenhaus", "umzug",
      "unterkunft", "waschmaschine", "wg", "wohnen", "wohnung", "zeitmiete", "zimmer",
    ],
    preferredSubtests: ["lesen_t3", "sprachbausteine_t1", "hoeren_t3"],
    relatedGrammar: ["wechselpraepositionen", "relativsaetze", "adjektivdeklination"],
  },
  {
    id: "alltag_einkaufen",
    labelDe: "Alltag, Einkaufen & Reklamation",
    labelEn: "Shopping & Complaints",
    labelTr: "Günlük Yaşam ve Alışveriş",
    keywords: [
      "alltag", "angebot", "angebote", "bank", "banken", "beschwerde", "defekt",
      "einkauf", "einkaufen", "einzelhandel", "ersatz", "finanzen", "finanzierung",
      "garantie", "gebühren", "geld", "gewährleistung", "handel", "kaufen", "kleidung",
      "konsum", "kosten", "kunden", "kundenservice", "lieferung", "mangel", "mängel",
      "mode", "onlineshopping", "paket", "post", "qualität", "reklamation", "reparatur",
      "schaden", "sparen", "supermarkt", "tausch", "verbraucherrechte", "verbraucherschutz",
      "versand", "werkstatt", "werkzeug", "widerruf", "wochenmarkt",
    ],
    preferredSubtests: ["sprachbausteine_t2", "lesen_t3", "hoeren_t1"],
    relatedGrammar: ["wortschatz_alltag", "tempus_perfekt_praeteritum", "indirekte_fragen"],
  },
  {
    id: "gesundheit_sport",
    labelDe: "Gesundheit & Sport",
    labelEn: "Health & Sports",
    labelTr: "Sağlık ve Spor",
    keywords: [
      "angst", "apotheke", "arzt", "bewegung", "entspannung", "erholung", "erste-hilfe",
      "fitnessstudio", "gesundheit", "krankenkasse", "krankheit", "massage", "physiotherapie",
      "sauna", "schlaf", "schwimmen", "sport", "stress", "wandern", "yoga",
    ],
    preferredSubtests: ["lesen_t1", "lesen_t2", "hoeren_t2"],
    relatedGrammar: ["infinitiv_mit_zu", "konnektoren", "nebensaetze"],
  },
  {
    id: "reisen_verkehr",
    labelDe: "Reisen & Verkehr",
    labelEn: "Travel & Transport",
    labelTr: "Seyahat ve Ulaşım",
    keywords: [
      "ausflug", "auto", "autobahn", "bahn", "berge", "buchung", "camping", "carsharing",
      "checkin", "deutschlandticket", "eauto", "ebike", "europa", "fahrrad", "flug",
      "flughafen", "frankreich", "führerschein", "gepäck", "gleiswechsel", "hotel",
      "hubschrauber", "hütte", "infrastruktur", "lastenrad", "mitfahrapp", "mobilitaet",
      "mobilität", "nachtzug", "nahverkehr", "oesterreich", "orientierung", "pannen",
      "pendeln", "reise", "reisen", "richtung", "schweiz", "sommer", "straßenbahn",
      "tourismus", "transport", "uebernachten", "urlaub", "verkehr", "verkehrswende",
      "verspätung", "wetter", "wien", "winter",
    ],
    preferredSubtests: ["hoeren_t3", "lesen_t1", "sprachbausteine_t1"],
    relatedGrammar: ["wechselpraepositionen", "tempus_perfekt_praeteritum", "hoerverstehen_selektiv"],
  },
  {
    id: "familie_freunde",
    labelDe: "Familie & Freunde",
    labelEn: "Family & Friends",
    labelTr: "Aile ve Arkadaşlar",
    keywords: [
      "alter", "besuch", "besucher", "betreuung", "familie", "feier", "fest",
      "freude", "freunde", "freundschaft", "generationen", "hilfe", "hilfsbereitschaft",
      "jugend", "kinder", "kinderbetreuung", "kontakt", "senioren", "soziales",
    ],
    preferredSubtests: ["sprachbausteine_t1", "lesen_t1", "hoeren_t1"],
    relatedGrammar: ["n_deklination", "relativsaetze", "tempus_perfekt_praeteritum"],
  },
  {
    id: "freizeit_kultur",
    labelDe: "Freizeit & Kultur",
    labelEn: "Leisure & Culture",
    labelTr: "Boş Zaman ve Kültür",
    keywords: [
      "architektur", "ausstellung", "bibliothek", "bibliotheken", "buecher", "bücher",
      "dekoration", "eintritt", "ermäßigung", "feierabend", "fotografie", "freizeit",
      "führung", "geschichte", "handarbeit", "hobby", "kino", "konzert", "kreativ",
      "kreativitaet", "kultur", "lesen", "museum", "musik", "nähen", "outdoor",
      "stadt", "stadtteil", "theater", "tiere", "veranstaltung", "verein", "wochenende",
    ],
    preferredSubtests: ["lesen_t3", "hoeren_t3", "lesen_t1"],
    relatedGrammar: ["adjektivdeklination", "leseverstehen_selektiv", "leseverstehen_global"],
  },
  {
    id: "bildung_kurse",
    labelDe: "Bildung & Kurse",
    labelEn: "Education & Courses",
    labelTr: "Eğitim ve Kurslar",
    keywords: [
      "ausbildung", "bildung", "deutschkurs", "fernstudium", "kenntnisse", "kurs",
      "kurse", "kursteilnehmende", "lernen", "nachhilfe", "onlinekurs", "probestunde",
      "schule", "schulung", "spanisch", "sprache", "sprachen", "sprachkurs",
      "sprachschule", "studie", "studium", "tandem", "umschulung", "unterricht",
      "vorbereitung", "weiterbildung", "wissenschaft", "workshop", "üben",
    ],
    preferredSubtests: ["lesen_t3", "lesen_t2", "sprachbausteine_t2"],
    relatedGrammar: ["infinitiv_mit_zu", "nebensaetze", "konnektoren"],
  },
  {
    id: "ehrenamt_umwelt",
    labelDe: "Umwelt & Ehrenamt",
    labelEn: "Environment & Volunteering",
    labelTr: "Çevre ve Gönüllülük",
    keywords: [
      "abfall", "barrierefreiheit", "bauernhof", "bio", "bäume", "ehrenamt", "energie",
      "energiesparen", "feuerwehr", "foodsharing", "gemeinschaft", "gesellschaft",
      "klima", "landleben", "landwirtschaft", "lebensmittelrettung", "müll",
      "nachhaltigkeit", "natur", "naturschutz", "politik", "regenwasser", "regional",
      "regionalität", "repair-café", "solar", "sperrmüll", "stadtplanung", "sturm",
      "teilen", "umwelt", "verpackung", "wasser", "wirtschaft", "zukunft",
    ],
    preferredSubtests: ["lesen_t2", "hoeren_t2", "lesen_t1"],
    relatedGrammar: ["passiv", "konnektoren", "nebensaetze"],
  },
  {
    id: "termine_service",
    labelDe: "Termine, Behörden & Service",
    labelEn: "Appointments & Services",
    labelTr: "Randevu ve Resmi İşler",
    keywords: [
      "anfrage", "anmeldung", "ansage", "ansprechpartner", "ausweis", "behoerde",
      "behoerden", "behörden", "beratung", "bescheinigung", "besprechung", "brief",
      "dokumente", "durchsage", "email", "formell", "formeller_brief", "frist",
      "grußformel", "hoeflichkeit", "höflichkeit", "korrespondenz", "oeffnungszeiten",
      "öffnungszeiten", "organisation", "planung", "schlussformel", "service",
      "telefon", "termin", "termine", "unterlagen", "verwaltung", "warten", "zeit",
      "zeitraum",
    ],
    preferredSubtests: ["sprachbausteine_t2", "hoeren_t3", "sprachbausteine_t1"],
    relatedGrammar: ["indirekte_fragen", "konjunktiv_ii", "verben_mit_praepositionen"],
  },
  {
    id: "essen_leben",
    labelDe: "Essen & Einladungen",
    labelEn: "Food & Invitations",
    labelTr: "Yemek ve Davetler",
    keywords: [
      "backen", "brot", "bäckerei", "einladung", "ernaehrung", "ernährung", "essen",
      "fleisch", "gastronomie", "gemüsekiste", "getraenke", "kantine", "kochen",
      "kräuter", "kueche", "küche", "lebensmittel", "restaurant", "rezept",
      "speisekarte", "vegetarisch", "zutaten",
    ],
    preferredSubtests: ["sprachbausteine_t1", "lesen_t1", "hoeren_t1"],
    relatedGrammar: ["adjektivdeklination", "wortschatz_alltag", "n_deklination"],
  },
  {
    id: "medien_regeln",
    labelDe: "Medien, Technik & Regeln",
    labelEn: "Media, Tech & Rules",
    labelTr: "Medya, Teknoloji ve Kurallar",
    keywords: [
      "apps", "computer", "datenschutz", "digital", "digital-detox", "digitalisierung",
      "excel", "informatik", "interview", "it", "kamera", "ki", "kommunikation",
      "leitlinien", "medien", "medienkompetenz", "meinung", "online", "programm",
      "programmieren", "recht", "regeln", "sicherheit", "smartphone", "social_media",
      "technik", "verbot", "verlage", "warnung", "webdesign", "website",
    ],
    preferredSubtests: ["lesen_t2", "hoeren_t2", "sprachbausteine_t2"],
    relatedGrammar: ["passiv", "relativsaetze", "indirekte_fragen", "konnektoren"],
  },
] as const;

export const ALL_GRAMMAR_TAGS: readonly GrammarTag[] = Object.keys(
  GRAMMAR_TAG_LABELS,
) as GrammarTag[];

const KEYWORD_TO_TOPIC_ID = new Map<string, TelcB1TopicId>();
for (const topic of TELC_B1_TOPICS) {
  for (const kw of topic.keywords) {
    KEYWORD_TO_TOPIC_ID.set(kw.toLowerCase(), topic.id);
  }
}

export function mapQuestionToTopicIds(question: BaseQuestion): TelcB1TopicId[] {
  const matched = new Set<TelcB1TopicId>();
  for (const rawTag of question.topicTags) {
    const key = rawTag.trim().toLowerCase();
    const direct = KEYWORD_TO_TOPIC_ID.get(key);
    if (direct) matched.add(direct);
  }
  return Array.from(matched);
}

export type CoverageStatus = "unseen" | "weak" | "improving" | "strong";

export interface GrammarCoverageItem {
  tag: GrammarTag;
  labelDe: string;
  labelEn: string;
  category: "grammar" | "vocabulary" | "reading" | "listening";
  bankTotal: number;
  attempted: number;
  correct: number;
  accuracyPct: number | null;
  activeMistakes: number;
  status: CoverageStatus;
  priorityScore: number;
}

export interface TopicCoverageItem {
  id: TelcB1TopicId;
  labelDe: string;
  labelEn: string;
  labelTr: string;
  bankTotal: number;
  attempted: number;
  correct: number;
  accuracyPct: number | null;
  activeMistakes: number;
  status: CoverageStatus;
  priorityScore: number;
  preferredSubtests: readonly ObjectiveSubtestId[];
  relatedGrammar: readonly GrammarTag[];
}

export interface WeakSpotPlan {
  subtest: ObjectiveSubtestId;
  focusTags: GrammarTag[];
  topicId: TelcB1TopicId;
  topicDe: string;
  topicEn: string;
  topicTr: string;
  reasonEn: string;
  reasonTr: string;
  suggestedCount: number;
  signature: string;
}

export interface TopicCoverageReport {
  grammar: GrammarCoverageItem[];
  topics: TopicCoverageItem[];
  coveredGrammarCount: number;
  totalGrammarCount: number;
  strongGrammarCount: number;
  weakGrammarCount: number;
  coveredTopicCount: number;
  totalTopicCount: number;
  weakTopicCount: number;
  coveragePct: number;
  weakSpotPlan: WeakSpotPlan;
  uncoveredGrammarTags: GrammarTag[];
  weakGrammarTagsRanked: GrammarTag[];
  priorityTopicKeywords: string[];
}

export interface CoverageAttemptInput {
  questionId: string;
  subtest: SubtestId;
  isCorrect: boolean;
  grammarTags: GrammarTag[];
  createdAt?: string;
}

export interface ComputeTopicCoverageInput {
  allQuestions: BaseQuestion[];
  attempts: CoverageAttemptInput[];
  mistakes: MistakeEntry[];
  rotationOffset?: number;
}

function classifyCoverage(
  attempted: number,
  accuracyPct: number | null,
  activeMistakes: number,
): CoverageStatus {
  if (attempted === 0 && activeMistakes === 0) return "unseen";
  if (activeMistakes > 0 && (accuracyPct === null || accuracyPct < 75)) return "weak";
  if (accuracyPct !== null && accuracyPct < 65) return "weak";
  if (attempted >= 3 && activeMistakes === 0 && accuracyPct !== null && accuracyPct >= 80) {
    return "strong";
  }
  return "improving";
}

function computePriorityScore(
  status: CoverageStatus,
  attempted: number,
  accuracyPct: number | null,
  activeMistakes: number,
): number {
  let score = 0;
  // Unresolved mistakes are highest priority
  score += activeMistakes * 30;
  if (status === "weak") {
    score += 50 + (100 - (accuracyPct ?? 0)) * 0.6;
  } else if (status === "unseen") {
    // Ensure unseen telc B1 topics/grammar get systematically introduced
    score += 42;
  } else if (status === "improving") {
    score += 15 + Math.max(0, 85 - (accuracyPct ?? 60)) * 0.4;
  } else {
    score += Math.max(0, 10 - attempted * 0.5);
  }
  return Math.round(score * 10) / 10;
}

function pickSubtestForTagsAndTopic(
  focusTags: GrammarTag[],
  topic: TelcB1TopicMeta,
  subtestAccuracy: Map<ObjectiveSubtestId, { attempted: number; correct: number }>,
  rotationOffset: number,
): ObjectiveSubtestId {
  // Check tag category hint first
  const hasListeningTag = focusTags.some((t) => t.startsWith("hoerverstehen_"));
  const hasReadingTag = focusTags.some((t) => t.startsWith("leseverstehen_"));
  const hasGrammarTag = focusTags.some(
    (t) =>
      !t.startsWith("hoerverstehen_") &&
      !t.startsWith("leseverstehen_"),
  );

  let pool: ObjectiveSubtestId[] = [];
  if (hasListeningTag) {
    pool = ["hoeren_t1", "hoeren_t3", "hoeren_t2"];
  } else if (hasReadingTag && !hasGrammarTag) {
    pool = ["lesen_t2", "lesen_t1", "lesen_t3"];
  } else if (hasGrammarTag && !hasReadingTag) {
    pool = ["sprachbausteine_t1", "sprachbausteine_t2"];
  } else {
    pool = [...topic.preferredSubtests];
  }

  // Prefer the weakest / least-attempted subtest in the matching pool
  const scored = pool.map((st, idx) => {
    const stat = subtestAccuracy.get(st);
    const attempted = stat?.attempted ?? 0;
    const acc = attempted > 0 ? (stat!.correct / attempted) * 100 : 50;
    const priority = attempted === 0 ? 45 : Math.max(0, 100 - acc);
    return { st, priority, idx };
  });

  scored.sort((a, b) => b.priority - a.priority || a.idx - b.idx);

  if (rotationOffset > 0 && scored.length > 1) {
    const safeOffset = Math.abs(rotationOffset) % scored.length;
    return scored[safeOffset].st;
  }
  return scored[0]?.st ?? "sprachbausteine_t1";
}

export function computeTopicCoverageReport(
  input: ComputeTopicCoverageInput,
): TopicCoverageReport {
  const questionById = new Map<string, BaseQuestion>();
  const grammarBankTotals = new Map<GrammarTag, number>();
  const topicBankTotals = new Map<TelcB1TopicId, number>();

  for (const tag of ALL_GRAMMAR_TAGS) grammarBankTotals.set(tag, 0);
  for (const topic of TELC_B1_TOPICS) topicBankTotals.set(topic.id, 0);

  for (const q of input.allQuestions) {
    questionById.set(q.id, q);
    for (const tag of q.grammarTags) {
      grammarBankTotals.set(tag, (grammarBankTotals.get(tag) ?? 0) + 1);
    }
    for (const topicId of mapQuestionToTopicIds(q)) {
      topicBankTotals.set(topicId, (topicBankTotals.get(topicId) ?? 0) + 1);
    }
  }

  const grammarAttempts = new Map<GrammarTag, { attempted: number; correct: number }>();
  const topicAttempts = new Map<TelcB1TopicId, { attempted: number; correct: number }>();
  const subtestAccuracy = new Map<ObjectiveSubtestId, { attempted: number; correct: number }>();

  for (const a of input.attempts) {
    const q = questionById.get(a.questionId);
    const tags = a.grammarTags && a.grammarTags.length > 0 ? a.grammarTags : (q?.grammarTags ?? []);
    for (const tag of tags) {
      const cur = grammarAttempts.get(tag) ?? { attempted: 0, correct: 0 };
      cur.attempted += 1;
      if (a.isCorrect) cur.correct += 1;
      grammarAttempts.set(tag, cur);
    }
    if (q) {
      for (const topicId of mapQuestionToTopicIds(q)) {
        const cur = topicAttempts.get(topicId) ?? { attempted: 0, correct: 0 };
        cur.attempted += 1;
        if (a.isCorrect) cur.correct += 1;
        topicAttempts.set(topicId, cur);
      }
    }
    if ((OBJECTIVE_SUBTESTS as readonly string[]).includes(a.subtest)) {
      const st = a.subtest as ObjectiveSubtestId;
      const cur = subtestAccuracy.get(st) ?? { attempted: 0, correct: 0 };
      cur.attempted += 1;
      if (a.isCorrect) cur.correct += 1;
      subtestAccuracy.set(st, cur);
    }
  }

  const grammarMistakes = new Map<GrammarTag, number>();
  const topicMistakes = new Map<TelcB1TopicId, number>();

  for (const m of input.mistakes) {
    if (m.status === "mastered") continue;
    for (const tag of m.grammarTags) {
      grammarMistakes.set(tag, (grammarMistakes.get(tag) ?? 0) + 1);
    }
    const q = questionById.get(m.questionId);
    if (q) {
      for (const topicId of mapQuestionToTopicIds(q)) {
        topicMistakes.set(topicId, (topicMistakes.get(topicId) ?? 0) + 1);
      }
    } else {
      for (const rawTopic of m.topicTags) {
        const topicId = KEYWORD_TO_TOPIC_ID.get(rawTopic.trim().toLowerCase());
        if (topicId) topicMistakes.set(topicId, (topicMistakes.get(topicId) ?? 0) + 1);
      }
    }
  }

  const grammar: GrammarCoverageItem[] = ALL_GRAMMAR_TAGS.map((tag) => {
    const stat = grammarAttempts.get(tag) ?? { attempted: 0, correct: 0 };
    const activeMistakes = grammarMistakes.get(tag) ?? 0;
    const accuracyPct =
      stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
    const status = classifyCoverage(stat.attempted, accuracyPct, activeMistakes);
    return {
      tag,
      labelDe: GRAMMAR_TAG_LABELS[tag].de,
      labelEn: GRAMMAR_TAG_LABELS[tag].en,
      category: GRAMMAR_TAG_LABELS[tag].category,
      bankTotal: grammarBankTotals.get(tag) ?? 0,
      attempted: stat.attempted,
      correct: stat.correct,
      accuracyPct,
      activeMistakes,
      status,
      priorityScore: computePriorityScore(status, stat.attempted, accuracyPct, activeMistakes),
    };
  }).sort((a, b) => b.priorityScore - a.priorityScore || a.attempted - b.attempted);

  const topics: TopicCoverageItem[] = TELC_B1_TOPICS.map((meta) => {
    const stat = topicAttempts.get(meta.id) ?? { attempted: 0, correct: 0 };
    const activeMistakes = topicMistakes.get(meta.id) ?? 0;
    const accuracyPct =
      stat.attempted > 0 ? Math.round((stat.correct / stat.attempted) * 100) : null;
    const status = classifyCoverage(stat.attempted, accuracyPct, activeMistakes);
    return {
      id: meta.id,
      labelDe: meta.labelDe,
      labelEn: meta.labelEn,
      labelTr: meta.labelTr,
      bankTotal: topicBankTotals.get(meta.id) ?? 0,
      attempted: stat.attempted,
      correct: stat.correct,
      accuracyPct,
      activeMistakes,
      status,
      priorityScore: computePriorityScore(status, stat.attempted, accuracyPct, activeMistakes),
      preferredSubtests: meta.preferredSubtests,
      relatedGrammar: meta.relatedGrammar,
    };
  }).sort((a, b) => b.priorityScore - a.priorityScore || a.attempted - b.attempted);

  const coveredGrammarCount = grammar.filter((g) => g.attempted > 0).length;
  const strongGrammarCount = grammar.filter((g) => g.status === "strong").length;
  const weakGrammarCount = grammar.filter((g) => g.status === "weak").length;
  const coveredTopicCount = topics.filter((t) => t.attempted > 0).length;
  const weakTopicCount = topics.filter((t) => t.status === "weak").length;
  const totalUnits = grammar.length + topics.length;
  const coveragePct =
    totalUnits > 0 ? Math.round(((coveredGrammarCount + coveredTopicCount) / totalUnits) * 100) : 0;

  const rotation = Math.abs(input.rotationOffset ?? 0);
  const weakGrammarItems = grammar.filter((g) => g.status === "weak");
  const unseenGrammarItems = grammar.filter((g) => g.status === "unseen");

  const topicCandidates = topics.length > 0 ? topics : [];
  const chosenTopicItem =
    topicCandidates[rotation % Math.min(topicCandidates.length, 3)] ?? topics[0];
  const chosenTopicMeta =
    TELC_B1_TOPICS.find((t) => t.id === chosenTopicItem.id) ?? TELC_B1_TOPICS[0];

  // Pick 2-3 focus grammar tags: blend weakest + unseen so ALL B1 topics get covered over time
  const focusTags: GrammarTag[] = [];
  const addFocus = (tag: GrammarTag) => {
    if (!focusTags.includes(tag) && focusTags.length < 3) focusTags.push(tag);
  };
  if (weakGrammarItems.length > 0) {
    addFocus(weakGrammarItems[rotation % weakGrammarItems.length].tag);
    if (weakGrammarItems.length > 1) {
      addFocus(weakGrammarItems[(rotation + 1) % weakGrammarItems.length].tag);
    }
  }
  if (unseenGrammarItems.length > 0 && focusTags.length < 3) {
    addFocus(unseenGrammarItems[rotation % unseenGrammarItems.length].tag);
  }
  for (const rel of chosenTopicMeta.relatedGrammar) {
    if (focusTags.length >= 3) break;
    addFocus(rel);
  }
  for (const g of grammar) {
    if (focusTags.length >= 3) break;
    addFocus(g.tag);
  }

  const chosenSubtest = pickSubtestForTagsAndTopic(
    focusTags,
    chosenTopicMeta,
    subtestAccuracy,
    rotation,
  );

  const primaryGrammarLabel = GRAMMAR_TAG_LABELS[focusTags[0]]?.de ?? focusTags[0];
  const hasRealWeakness = weakGrammarItems.length > 0 || chosenTopicItem.status === "weak";
  const reasonEn = hasRealWeakness
    ? chosenTopicItem.activeMistakes > 0 || weakGrammarItems[0]?.activeMistakes
      ? `Targets ${primaryGrammarLabel} in ${chosenTopicMeta.labelEn} based on your recent mistakes.`
      : `Low accuracy in ${primaryGrammarLabel} (${SUBTEST_META[chosenSubtest].shortLabelEn}).`
    : coveredGrammarCount < grammar.length || coveredTopicCount < topics.length
      ? `Covers new telc B1 area: ${primaryGrammarLabel} · ${chosenTopicMeta.labelEn}.`
      : `Reinforces ${primaryGrammarLabel} across ${chosenTopicMeta.labelEn}.`;

  const reasonTr = hasRealWeakness
    ? chosenTopicItem.activeMistakes > 0 || weakGrammarItems[0]?.activeMistakes
      ? `Son hatalarına göre ${chosenTopicMeta.labelTr} konusunda ${primaryGrammarLabel} odaklı.`
      : `${primaryGrammarLabel} alanında düşük doğruluk (${SUBTEST_META[chosenSubtest].shortLabelDe}).`
    : coveredGrammarCount < grammar.length || coveredTopicCount < topics.length
      ? `Henüz çalışılmamış telc B1 konusu: ${primaryGrammarLabel} · ${chosenTopicMeta.labelTr}.`
      : `${chosenTopicMeta.labelTr} bağlamında ${primaryGrammarLabel} pekiştirmesi.`;

  const weakSpotPlan: WeakSpotPlan = {
    subtest: chosenSubtest,
    focusTags,
    topicId: chosenTopicMeta.id,
    topicDe: chosenTopicMeta.labelDe,
    topicEn: chosenTopicMeta.labelEn,
    topicTr: chosenTopicMeta.labelTr,
    reasonEn,
    reasonTr,
    suggestedCount: 6,
    signature: `${chosenSubtest}:${chosenTopicMeta.id}:${focusTags.join(",")}`,
  };

  const priorityTopicKeywords = topics
    .filter((t) => t.status === "weak" || t.status === "unseen")
    .slice(0, 4)
    .flatMap((t) => {
      const meta = TELC_B1_TOPICS.find((m) => m.id === t.id);
      return meta ? meta.keywords.slice(0, 12) : [];
    });

  return {
    grammar,
    topics,
    coveredGrammarCount,
    totalGrammarCount: grammar.length,
    strongGrammarCount,
    weakGrammarCount,
    coveredTopicCount,
    totalTopicCount: topics.length,
    weakTopicCount,
    coveragePct,
    weakSpotPlan,
    uncoveredGrammarTags: unseenGrammarItems.map((g) => g.tag),
    weakGrammarTagsRanked: grammar
      .filter((g) => g.status === "weak" || g.activeMistakes > 0)
      .map((g) => g.tag),
    priorityTopicKeywords,
  };
}

export function pickTargetedBankQuestions(params: {
  allQuestions: BaseQuestion[];
  focusTags?: GrammarTag[];
  topicId?: TelcB1TopicId;
  subtest?: ObjectiveSubtestId;
  seenQuestionIds?: Set<string>;
  count?: number;
}): BaseQuestion[] {
  const count = Math.max(4, Math.min(12, params.count ?? 6));
  const tagSet = new Set<GrammarTag>(params.focusTags ?? []);
  const seen = params.seenQuestionIds ?? new Set<string>();
  const topicMeta = params.topicId
    ? TELC_B1_TOPICS.find((t) => t.id === params.topicId)
    : undefined;
  const keywordSet = new Set<string>(
    topicMeta ? topicMeta.keywords.map((k) => k.toLowerCase()) : [],
  );

  const scored = params.allQuestions.map((q) => {
    let score = 0;
    if (params.subtest && q.subtest === params.subtest) score += 28;
    const tagMatches = q.grammarTags.filter((t) => tagSet.has(t)).length;
    score += tagMatches * 22;
    if (keywordSet.size > 0) {
      const topicMatches = q.topicTags.filter((t) => keywordSet.has(t.toLowerCase())).length;
      if (topicMatches > 0) score += 18 + Math.min(8, topicMatches * 2);
    }
    if (!seen.has(q.id)) score += 15;
    return { q, score };
  });

  scored.sort((a, b) => b.score - a.score || a.q.id.localeCompare(b.q.id));

  const picked: BaseQuestion[] = [];
  const usedIds = new Set<string>();
  for (const entry of scored) {
    if (picked.length >= count) break;
    if (entry.score <= 0) break;
    if (usedIds.has(entry.q.id)) continue;
    usedIds.add(entry.q.id);
    picked.push(entry.q);
  }
  if (picked.length < count) {
    for (const q of params.allQuestions) {
      if (picked.length >= count) break;
      if (usedIds.has(q.id)) continue;
      usedIds.add(q.id);
      picked.push(q);
    }
  }
  return picked;
}
