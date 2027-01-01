/**
 * Single-source-of-truth In-App Agent tool registry for DeutschDeck.
 * Shared across Desktop Express server, Static/Android adapter, UI executor, and unit tests.
 */

export type AgentToolRisk = "safe" | "confirm";

export type AgentViewId =
  | "map"
  | "daily"
  | "exams"
  | "studio"
  | "cheatsheet"
  | "mistakes";

export type AgentStudioTab =
  | "lesen"
  | "sprachbausteine"
  | "hoeren"
  | "schreiben"
  | "sprechen";

export type AgentObjectiveSubtest =
  | "lesen_t1"
  | "lesen_t2"
  | "lesen_t3"
  | "sprachbausteine_t1"
  | "sprachbausteine_t2"
  | "hoeren_t1"
  | "hoeren_t2"
  | "hoeren_t3";

export type AgentCheatTopicId =
  | "konnektoren"
  | "doppelkonnektoren"
  | "nebensaetze"
  | "infinitivsaetze"
  | "indirekte_fragen"
  | "relativsaetze"
  | "deklination"
  | "adjektivdeklination"
  | "praepositionen"
  | "verben_praep"
  | "verben_konjugation"
  | "tempus"
  | "konjunktiv_ii"
  | "passiv"
  | "wortbildung"
  | "redemittel";

export type AgentToolParamType = "string" | "number" | "boolean" | "array";

export interface AgentToolJsonSchema {
  type: "object";
  properties: Record<
    string,
    {
      type: AgentToolParamType;
      description: string;
      enum?: readonly string[];
      items?: { type: "string" };
      minimum?: number;
      maximum?: number;
    }
  >;
  required?: readonly string[];
}

export interface AgentToolDefinition {
  name: string;
  risk: AgentToolRisk;
  labelTr: string;
  labelEn: string;
  description: string;
  parameters: AgentToolJsonSchema;
}

export interface AgentToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
}

export interface AgentToolResult {
  id: string;
  name: string;
  ok: boolean;
  summary: string;
  data?: unknown;
  error?: string;
}

export interface AppStateSnapshot {
  view: AgentViewId;
  studioTab: AgentStudioTab;
  lang: "tr" | "en";
  theme: "parchment" | "moria";
  themeStyle: "standard" | "lotr";
  design: "modern" | "classic" | "lotr";
  platform: "desktop" | "mobile";
  displayName?: string;
  streakDays: number;
  totalXp: number;
  examDate: string | null;
  daysUntilExam: number | null;
  dailyGoalMinutes: number;
  activeMistakeCount: number;
  dueReviewCount: number;
  completedMockExams: number;
  totalMockExams: number;
  readinessWritten?: number;
  readinessOral?: number;
  weakGrammarTags?: string[];
  bookmarkedRuleCount?: number;
  masteredFlashcardCount?: number;
}

export const VALID_VIEWS: readonly AgentViewId[] = [
  "map",
  "daily",
  "exams",
  "studio",
  "cheatsheet",
  "mistakes",
] as const;

export const VALID_STUDIO_TABS: readonly AgentStudioTab[] = [
  "lesen",
  "sprachbausteine",
  "hoeren",
  "schreiben",
  "sprechen",
] as const;

export const VALID_OBJECTIVE_SUBTESTS: readonly AgentObjectiveSubtest[] = [
  "lesen_t1",
  "lesen_t2",
  "lesen_t3",
  "sprachbausteine_t1",
  "sprachbausteine_t2",
  "hoeren_t1",
  "hoeren_t2",
  "hoeren_t3",
] as const;

export const VALID_ALL_SUBTESTS: readonly string[] = [
  ...VALID_OBJECTIVE_SUBTESTS,
  "schreiben",
  "sprechen",
] as const;

export const VALID_CHEAT_TOPICS: readonly AgentCheatTopicId[] = [
  "konnektoren",
  "doppelkonnektoren",
  "nebensaetze",
  "infinitivsaetze",
  "indirekte_fragen",
  "relativsaetze",
  "deklination",
  "adjektivdeklination",
  "praepositionen",
  "verben_praep",
  "verben_konjugation",
  "tempus",
  "konjunktiv_ii",
  "passiv",
  "wortbildung",
  "redemittel",
] as const;

export const VALID_GRAMMAR_TAGS: readonly string[] = [
  "wechselpraepositionen",
  "nebensaetze",
  "relativsaetze",
  "konjunktiv_ii",
  "passiv",
  "adjektivdeklination",
  "verben_mit_praepositionen",
  "konnektoren",
  "tempus_perfekt_praeteritum",
  "infinitiv_mit_zu",
  "n_deklination",
  "indirekte_fragen",
  "wortschatz_alltag",
  "wortschatz_beruf",
  "leseverstehen_global",
  "leseverstehen_detail",
  "leseverstehen_selektiv",
  "hoerverstehen_global",
  "hoerverstehen_detail",
  "hoerverstehen_selektiv",
] as const;

export const AGENT_TOOLS: readonly AgentToolDefinition[] = [
  {
    name: "navigate_view",
    risk: "safe",
    labelTr: "Sayfaya Git",
    labelEn: "Navigate View",
    description:
      "Navigate DeutschDeck to a top-level view. Optionally open a specific Practice Studio tab when view='studio'.",
    parameters: {
      type: "object",
      properties: {
        view: {
          type: "string",
          enum: VALID_VIEWS,
          description: "Target view ID.",
        },
        studioTab: {
          type: "string",
          enum: VALID_STUDIO_TABS,
          description: "Optional tab inside the Practice Studio view.",
        },
      },
      required: ["view"],
    },
  },
  {
    name: "set_studio_filters",
    risk: "safe",
    labelTr: "Stüdyo Filtrelerini Ayarla",
    labelEn: "Set Studio Filters",
    description:
      "Switch Practice Studio tab and/or filter drills by subtest part, grammar domain tag, or D-A-CH listening region.",
    parameters: {
      type: "object",
      properties: {
        tab: {
          type: "string",
          enum: VALID_STUDIO_TABS,
          description: "Studio skill tab.",
        },
        subFilter: {
          type: "string",
          enum: ["all", ...VALID_OBJECTIVE_SUBTESTS],
          description: "Filter to a specific subtest part or 'all'.",
        },
        grammarTag: {
          type: "string",
          enum: ["all", ...VALID_GRAMMAR_TAGS],
          description: "Filter Sprachbausteine drills by B1 grammar domain tag.",
        },
        regionFilter: {
          type: "string",
          enum: ["ALL", "DE", "AT", "CH"],
          description: "Filter Hören audio clips by D-A-CH region.",
        },
      },
    },
  },
  {
    name: "open_cheatsheet_topic",
    risk: "safe",
    labelTr: "Gramer Konusunu Aç",
    labelEn: "Open Cheat Sheet Topic",
    description:
      "Open the interactive B1 Grammar Cheat Sheet directly on one of the 16 grammar pillars, optionally selecting its tab or exercise mode.",
    parameters: {
      type: "object",
      properties: {
        topicId: {
          type: "string",
          enum: VALID_CHEAT_TOPICS,
          description: "Cheat sheet topic ID (e.g. konnektoren, praepositionen, passiv, konjunktiv_ii).",
        },
        tab: {
          type: "string",
          enum: ["guide", "practice", "labs", "flashcards"],
          description: "Panel tab inside the topic.",
        },
        practiceKind: {
          type: "string",
          enum: ["mc", "order", "match", "error", "grid"],
          description: "Practice game kind when tab='practice'.",
        },
      },
      required: ["topicId"],
    },
  },
  {
    name: "open_ambient_screendeck",
    risk: "safe",
    labelTr: "Ambient Ekranı Aç/Kapat",
    labelEn: "Toggle Ambient Screen-Deck",
    description: "Open or close the OLED-safe Ambient B1 Learning Nuggets screensaver overlay.",
    parameters: {
      type: "object",
      properties: {
        action: {
          type: "string",
          enum: ["open", "close"],
          description: "Whether to open or close the Ambient Screen-Deck.",
        },
      },
    },
  },
  {
    name: "open_settings",
    risk: "safe",
    labelTr: "Ayarları Aç",
    labelEn: "Open Settings",
    description: "Open the DeutschDeck Settings dialog.",
    parameters: {
      type: "object",
      properties: {
        section: {
          type: "string",
          enum: ["ai", "voice", "appearance", "ambient", "backup"],
          description: "Optional settings section hint.",
        },
      },
    },
  },
  {
    name: "set_appearance",
    risk: "safe",
    labelTr: "Görünümü Güncelle",
    labelEn: "Update Appearance",
    description:
      "Change color theme (parchment=light, moria=dark), theme style (standard/lotr), design preset (modern/classic/lotr), UI language (tr/en), or study visuals toggle.",
    parameters: {
      type: "object",
      properties: {
        theme: {
          type: "string",
          enum: ["parchment", "moria"],
          description: "Color mode: parchment (Light) or moria (Dark).",
        },
        style: {
          type: "string",
          enum: ["standard", "lotr"],
          description: "Theme style: standard (clean Studio) or lotr (Storybook).",
        },
        design: {
          type: "string",
          enum: ["modern", "classic", "lotr"],
          description: "Design preset.",
        },
        lang: {
          type: "string",
          enum: ["tr", "en"],
          description: "Interface language: tr (Turkish) or en (English).",
        },
        studyVisuals: {
          type: "boolean",
          description: "Enable or disable study illustrations.",
        },
      },
    },
  },
  {
    name: "set_ui_language",
    risk: "safe",
    labelTr: "Arayüz Dilini Değiştir",
    labelEn: "Switch UI Language",
    description: "Switch DeutschDeck interface and Cheat Sheet explanation language between Turkish (tr) and English (en).",
    parameters: {
      type: "object",
      properties: {
        lang: {
          type: "string",
          enum: ["tr", "en"],
          description: "Target UI language code.",
        },
      },
      required: ["lang"],
    },
  },
  {
    name: "get_study_status",
    risk: "safe",
    labelTr: "Çalışma Durumunu Getir",
    labelEn: "Get Study Status",
    description:
      "Fetch the learner's live DeutschDeck dashboard metrics: streak, XP, exam countdown, mastery percentages per subtest, active/due mistake counts, and weakest grammar tags.",
    parameters: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "search_study_content",
    risk: "safe",
    labelTr: "İçerik Ara",
    labelEn: "Search Study Content",
    description:
      "Search available mock exams, drills, writing prompts, speaking scenarios, and cheat sheet topics by keyword to retrieve exact IDs before launching them.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Keyword to search (e.g. 'Brief', 'Wechselpräpositionen', 'Passiv', 'Hören', 'Modelltest 2').",
        },
        kind: {
          type: "string",
          enum: ["all", "exams", "drills", "writing", "speaking", "cheatsheet"],
          description: "Restrict search to a content category.",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "start_daily_quest",
    risk: "safe",
    labelTr: "Günlük Pratiği Başlat",
    labelEn: "Start Daily Practice",
    description: "Open today's adaptive Daily Practice quest view.",
    parameters: {
      type: "object",
      properties: {
        refresh: {
          type: "boolean",
          description: "Whether to reload quest state from storage/server.",
        },
      },
    },
  },
  {
    name: "start_mock_exam",
    risk: "safe",
    labelTr: "Deneme Sınavını Başlat",
    labelEn: "Start Mock Exam",
    description:
      "Launch a timed telc Deutsch B1 mock exam by exact examId or order number (1–6), optionally choosing a section mode.",
    parameters: {
      type: "object",
      properties: {
        examId: {
          type: "string",
          description: "Exact mock exam ID (from search_study_content).",
        },
        order: {
          type: "number",
          minimum: 1,
          maximum: 6,
          description: "Mock exam number 1 to 6 if examId is not provided.",
        },
        mode: {
          type: "string",
          enum: ["full_written", "lesen_sb", "hoeren", "schreiben"],
          description: "Timed exam mode. Default: full_written.",
        },
      },
    },
  },
  {
    name: "launch_drill",
    risk: "safe",
    labelTr: "Alıştırmayı Başlat",
    labelEn: "Launch Drill",
    description:
      "Launch a practice drill modal by exact drillId, or match the best drill by subtest and/or topic query.",
    parameters: {
      type: "object",
      properties: {
        drillId: {
          type: "string",
          description: "Exact drill ID (from search_study_content).",
        },
        subtest: {
          type: "string",
          enum: VALID_OBJECTIVE_SUBTESTS,
          description: "Optional subtest filter if drillId is omitted.",
        },
        query: {
          type: "string",
          description: "Optional title/topic keyword if drillId is omitted.",
        },
      },
    },
  },
  {
    name: "start_spaced_review",
    risk: "safe",
    labelTr: "Aralıklı Tekrarı Başlat",
    labelEn: "Start Spaced Review",
    description:
      "Open the Practice Runner with active/improving mistakes from the Mistake Ledger for spaced-repetition review.",
    parameters: {
      type: "object",
      properties: {
        maxItems: {
          type: "number",
          minimum: 1,
          maximum: 20,
          description: "Maximum number of mistakes to include (default 8).",
        },
        status: {
          type: "string",
          enum: ["active", "improving"],
          description: "Filter mistakes by status (default: active & improving).",
        },
      },
    },
  },
  {
    name: "forge_ai_practice_set",
    risk: "safe",
    labelTr: "AI Pratik Seti Oluştur",
    labelEn: "Create AI Practice Set",
    description:
      "Generate a fresh AI telc B1 objective practice set for a custom topic and subtest, then open it in the Practice Runner.",
    parameters: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "German or English study topic (e.g. 'Arzttermin', 'Umzug & Wohnung', 'Konjunktiv II').",
        },
        subtest: {
          type: "string",
          enum: VALID_OBJECTIVE_SUBTESTS,
          description: "Target telc B1 objective subtest format.",
        },
        grammarTags: {
          type: "array",
          items: { type: "string" },
          description: "Optional list of grammar domain tags.",
        },
      },
      required: ["topic", "subtest"],
    },
  },
  {
    name: "forge_followup_set",
    risk: "safe",
    labelTr: "Hatalardan Telafi Seti Oluştur",
    labelEn: "Forge Follow-up Set",
    description:
      "Generate a targeted AI follow-up drill focusing on the learner's weakest grammar tags and mistakes, then open it.",
    parameters: {
      type: "object",
      properties: {
        focusTags: {
          type: "array",
          items: { type: "string" },
          description: "Optional grammar tags to target; defaults to weakest tags.",
        },
        subtest: {
          type: "string",
          enum: VALID_OBJECTIVE_SUBTESTS,
          description: "Optional target subtest format.",
        },
        count: {
          type: "number",
          minimum: 4,
          maximum: 10,
          description: "Number of items to generate (default 6).",
        },
      },
    },
  },
  {
    name: "speak_german",
    risk: "safe",
    labelTr: "Almanca Seslendir",
    labelEn: "Speak German",
    description: "Read a German word, phrase, or sentence aloud using DeutschDeck's Neural German TTS engine.",
    parameters: {
      type: "object",
      properties: {
        text: {
          type: "string",
          description: "German text to pronounce clearly.",
        },
        rate: {
          type: "number",
          minimum: 0.7,
          maximum: 1.25,
          description: "Playback rate (default 0.96).",
        },
      },
      required: ["text"],
    },
  },
  {
    name: "bookmark_cheatsheet_rule",
    risk: "safe",
    labelTr: "Kuralı Yer İmlerine Ekle",
    labelEn: "Bookmark Grammar Rule",
    description: "Bookmark or unbookmark a Cheat Sheet grammar rule for quick exam-day review.",
    parameters: {
      type: "object",
      properties: {
        ruleId: {
          type: "string",
          description: "Exact Cheat Sheet rule ID.",
        },
        bookmarked: {
          type: "boolean",
          description: "True to bookmark, false to remove bookmark (omit to toggle).",
        },
      },
      required: ["ruleId"],
    },
  },
  {
    name: "mark_flashcard",
    risk: "safe",
    labelTr: "Kartı İşaretle",
    labelEn: "Mark Flashcard",
    description: "Mark a Cheat Sheet flashcard as mastered or needing more practice.",
    parameters: {
      type: "object",
      properties: {
        cardId: {
          type: "string",
          description: "Exact flashcard ID.",
        },
        mastered: {
          type: "boolean",
          description: "True if mastered, false to unmark.",
        },
      },
      required: ["cardId", "mastered"],
    },
  },
  {
    name: "list_mistakes",
    risk: "safe",
    labelTr: "Hata Defterini Listele",
    labelEn: "List Mistakes",
    description: "List entries from the learner's Mistake Ledger with optional status, subtest, or grammar tag filters.",
    parameters: {
      type: "object",
      properties: {
        status: {
          type: "string",
          enum: ["active", "improving", "mastered"],
          description: "Filter by mastery status.",
        },
        subtest: {
          type: "string",
          enum: VALID_ALL_SUBTESTS,
          description: "Filter by telc B1 subtest.",
        },
        tag: {
          type: "string",
          enum: VALID_GRAMMAR_TAGS,
          description: "Filter by grammar domain tag.",
        },
        limit: {
          type: "number",
          minimum: 1,
          maximum: 30,
          description: "Maximum entries to return (default 10).",
        },
      },
    },
  },
  {
    name: "delete_mistake",
    risk: "confirm",
    labelTr: "Hata Kaydını Sil",
    labelEn: "Delete Mistake Entry",
    description:
      "Permanently delete a specific entry from the learner's Mistake Ledger. Requires explicit user confirmation.",
    parameters: {
      type: "object",
      properties: {
        questionId: {
          type: "string",
          description: "Exact questionId of the mistake entry to delete.",
        },
      },
      required: ["questionId"],
    },
  },
  {
    name: "update_profile_settings",
    risk: "safe",
    labelTr: "Profil Ayarlarını Güncelle",
    labelEn: "Update Profile Settings",
    description:
      "Update non-secret learner profile preferences such as display name, target exam date (YYYY-MM-DD or null), daily study goal minutes, or TTS provider.",
    parameters: {
      type: "object",
      properties: {
        displayName: {
          type: "string",
          description: "Learner's display name (1–60 chars).",
        },
        examDate: {
          type: "string",
          description: "Target telc B1 exam date in YYYY-MM-DD format, or empty string to clear.",
        },
        dailyGoalMinutes: {
          type: "number",
          minimum: 3,
          maximum: 120,
          description: "Daily study goal in minutes (5, 10, 15, etc.).",
        },
        ttsProvider: {
          type: "string",
          enum: ["gemini", "mistral", "qwen", "fish", "custom", "edge", "elevenlabs", "openai"],
          description: "Preferred German TTS provider.",
        },
      },
    },
  },
  {
    name: "reset_progress",
    risk: "confirm",
    labelTr: "Tüm İlerlemeyi Sıfırla",
    labelEn: "Reset All Progress",
    description:
      "Permanently erase all exam sessions, attempts, streaks, XP, and mistake entries. Requires explicit user confirmation.",
    parameters: {
      type: "object",
      properties: {
        reason: {
          type: "string",
          description: "Optional brief explanation shown in the confirmation card.",
        },
      },
    },
  },
] as const;

export const AGENT_TOOL_MAP = new Map<string, AgentToolDefinition>(
  AGENT_TOOLS.map((t) => [t.name, t]),
);

export function getAgentToolDef(name: string): AgentToolDefinition | undefined {
  return AGENT_TOOL_MAP.get(name);
}

export function isConfirmTool(name: string): boolean {
  return AGENT_TOOL_MAP.get(name)?.risk === "confirm";
}

function toGeminiSchema(schema: AgentToolJsonSchema): Record<string, unknown> {
  const properties: Record<string, unknown> = {};
  for (const [key, prop] of Object.entries(schema.properties)) {
    const out: Record<string, unknown> = {
      type: prop.type.toUpperCase(),
      description: prop.description,
    };
    if (prop.enum) out.enum = [...prop.enum];
    if (prop.items) out.items = { type: prop.items.type.toUpperCase() };
    properties[key] = out;
  }
  const result: Record<string, unknown> = {
    type: "OBJECT",
    properties,
  };
  if (schema.required && schema.required.length > 0) {
    result.required = [...schema.required];
  }
  return result;
}

export function toGeminiFunctionDeclarations(): Array<{
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}> {
  return AGENT_TOOLS.map((tool) => ({
    name: tool.name,
    description: tool.description,
    parameters: toGeminiSchema(tool.parameters),
  }));
}

export function validateAgentToolCall(
  name: string,
  rawArgs: unknown,
): { ok: true; tool: AgentToolDefinition; args: Record<string, unknown> } | { ok: false; error: string } {
  const def = AGENT_TOOL_MAP.get(String(name || "").trim());
  if (!def) {
    return { ok: false, error: `Unknown tool: ${String(name)}` };
  }
  const args: Record<string, unknown> =
    rawArgs && typeof rawArgs === "object" && !Array.isArray(rawArgs)
      ? (rawArgs as Record<string, unknown>)
      : {};

  for (const reqKey of def.parameters.required ?? []) {
    const v = args[reqKey];
    if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
      return { ok: false, error: `Missing required argument "${reqKey}" for ${def.name}.` };
    }
  }

  for (const [key, spec] of Object.entries(def.parameters.properties)) {
    const v = args[key];
    if (v === undefined || v === null) continue;
    if (spec.type === "string") {
      if (typeof v !== "string") {
        return { ok: false, error: `Argument "${key}" for ${def.name} must be a string.` };
      }
      if (spec.enum && !spec.enum.includes(v)) {
        return { ok: false, error: `Invalid value "${v}" for "${key}" in ${def.name}.` };
      }
    } else if (spec.type === "number") {
      const n = typeof v === "number" ? v : Number(v);
      if (!Number.isFinite(n)) {
        return { ok: false, error: `Argument "${key}" for ${def.name} must be a number.` };
      }
      if (spec.minimum !== undefined && n < spec.minimum) {
        return { ok: false, error: `Argument "${key}" for ${def.name} must be >= ${spec.minimum}.` };
      }
      if (spec.maximum !== undefined && n > spec.maximum) {
        return { ok: false, error: `Argument "${key}" for ${def.name} must be <= ${spec.maximum}.` };
      }
      args[key] = n;
    } else if (spec.type === "boolean") {
      if (typeof v !== "boolean") {
        return { ok: false, error: `Argument "${key}" for ${def.name} must be a boolean.` };
      }
    } else if (spec.type === "array") {
      if (!Array.isArray(v) || v.some((item) => typeof item !== "string")) {
        return { ok: false, error: `Argument "${key}" for ${def.name} must be a string array.` };
      }
    }
  }

  return { ok: true, tool: def, args };
}

export function buildAppActionCatalogPrompt(): string {
  const lines = AGENT_TOOLS.map((t) => {
    const params = Object.entries(t.parameters.properties)
      .map(([k, p]) => {
        const req = t.parameters.required?.includes(k) ? "*" : "";
        const enumHint = p.enum ? `(${p.enum.slice(0, 8).join("|")}${p.enum.length > 8 ? "|…" : ""})` : "";
        return `${k}${req}:${p.type}${enumHint}`;
      })
      .join(", ");
    const riskTag = t.risk === "confirm" ? " [REQUIRES_USER_CONFIRM]" : "";
    return `- ${t.name}(${params})${riskTag}: ${t.description}`;
  });

  return [
    "IN-APP AGENT TOOLS:",
    "You can directly control DeutschDeck when helpful by emitting one or more fenced blocks in this exact format:",
    "```app-action",
    '{"tool": "<tool_name>", "args": { ... }}',
    "```",
    "Rules:",
    "- Only call tools listed below. Never invent tool names or parameters.",
    "- Emit ```app-action blocks only when performing a real in-app action or inspecting live data. Do NOT emit them for purely explanatory grammar questions.",
    "- For [REQUIRES_USER_CONFIRM] tools (delete_mistake, reset_progress), emit the block and explain briefly that the user will see an inline confirmation card before it executes.",
    "- When you receive a [TOOL_RESULTS] message, use those results to answer concisely in the active UI language without repeating already executed tool calls.",
    "Available tools:",
    ...lines,
  ].join("\n");
}

export function scrubAgentSecrets(input: string): string {
  return String(input || "")
    .replace(/AIza[0-9A-Za-z\-_]{20,}/g, "[REDACTED_KEY]")
    .replace(/sk-[0-9A-Za-z\-_]{16,}/g, "[REDACTED_KEY]")
    .replace(/(["']?(?:geminiApiKey|mistralApiKey|qwenApiKey|dashscopeApiKey|openrouterApiKey|fishApiKey|elevenlabsApiKey|openaiApiKey|aiProxyToken|vaultToken|apiKey|authorization|x-goog-api-key|x-deck-vault-token)["']?\s*[:=]\s*["']?)([^"',\s}\]]+)/gi, "$1[REDACTED]");
}

export function buildAppSnapshotPrompt(snapshot?: Partial<AppStateSnapshot> | null): string {
  if (!snapshot) return "";
  const safe: Record<string, unknown> = {
    view: snapshot.view,
    studioTab: snapshot.studioTab,
    uiLanguage: snapshot.lang,
    theme: snapshot.theme,
    themeStyle: snapshot.themeStyle,
    design: snapshot.design,
    platform: snapshot.platform,
    displayName: typeof snapshot.displayName === "string" ? scrubAgentSecrets(snapshot.displayName) : undefined,
    streakDays: snapshot.streakDays,
    totalXp: snapshot.totalXp,
    examDate: snapshot.examDate,
    daysUntilExam: snapshot.daysUntilExam,
    dailyGoalMinutes: snapshot.dailyGoalMinutes,
    activeMistakeCount: snapshot.activeMistakeCount,
    dueReviewCount: snapshot.dueReviewCount,
    completedMockExams: snapshot.completedMockExams,
    totalMockExams: snapshot.totalMockExams,
    readinessWritten: snapshot.readinessWritten,
    readinessOral: snapshot.readinessOral,
    weakGrammarTags: snapshot.weakGrammarTags?.slice(0, 6),
    bookmarkedRuleCount: snapshot.bookmarkedRuleCount,
    masteredFlashcardCount: snapshot.masteredFlashcardCount,
  };
  return `LIVE_APP_STATE: ${scrubAgentSecrets(JSON.stringify(safe))}`;
}

const APP_ACTION_FENCE_RE = /```app-action\s*([\s\S]*?)```/gi;

export function parseAppActionBlocks(text: string): {
  cleanText: string;
  calls: AgentToolCall[];
} {
  const calls: AgentToolCall[] = [];
  let seq = 0;
  const clean = String(text || "").replace(APP_ACTION_FENCE_RE, (_full, inner: string) => {
    const trimmed = inner.trim();
    try {
      const parsed = JSON.parse(trimmed) as {
        tool?: string;
        name?: string;
        args?: Record<string, unknown>;
      };
      const toolName = String(parsed.tool ?? parsed.name ?? "").trim();
      const validated = validateAgentToolCall(toolName, parsed.args ?? {});
      if (validated.ok) {
        seq += 1;
        calls.push({
          id: `act-${Date.now().toString(36)}-${seq}`,
          name: validated.tool.name,
          args: validated.args,
        });
      }
    } catch {
      // Ignore malformed fence JSON
    }
    return "";
  });

  return {
    cleanText: clean.replace(/\n{3,}/g, "\n\n").trim(),
    calls,
  };
}

/**
 * Strips completed AND currently streaming ```app-action ... fences so raw JSON never flickers in chat prose.
 */
export function stripAppActionBlocks(text: string, isStreaming = false): string {
  let out = String(text || "").replace(APP_ACTION_FENCE_RE, "");
  if (isStreaming) {
    const partialIdx = out.search(/```app-action\b/i);
    if (partialIdx >= 0) {
      out = out.slice(0, partialIdx);
    } else {
      // Hide dangling prefix like "```app" at the very tail during streaming
      out = out.replace(/```a(?:p(?:p(?:-(?:a(?:c(?:t(?:i(?:o(?:n)?)?)?)?)?)?)?)?)?$/i, "");
    }
  }
  return out.replace(/\n{3,}/g, "\n\n").trim();
}
