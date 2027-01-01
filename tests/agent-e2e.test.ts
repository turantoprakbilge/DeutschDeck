import { describe, it, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Server } from "node:http";

import { AGENT_TOOLS, VALID_CHEAT_TOPICS, buildAppActionCatalogPrompt,
  buildAppSnapshotPrompt,
  isConfirmTool,
  parseAppActionBlocks,
  scrubAgentSecrets,
  stripAppActionBlocks,
  toGeminiFunctionDeclarations,
  validateAgentToolCall,
  type AgentToolCall,
  type AppStateSnapshot,
} from "../shared/agent-tools.ts";
import { createApp } from "../server/app.ts";
import type { GeneratedSet, ThemeId } from "../shared/types.ts";
import {
  clearPendingAppActions,
  consumePendingAppAction,
  onAppAction,
} from "../src/lib/actionBus.ts";
import { executeAgentTool, type AppAgentContext } from "../src/lib/appAgent.ts";
import type { ContentSummary, DashboardResponse } from "../src/lib/api.ts";
import { CHEAT_TOPICS } from "../src/data/cheatSheet/index.ts";
import { NEUTRAL_MODULES, type ThemeStyle } from "../src/lib/themeStyle.tsx";

// ---------------------------------------------------------------------------
// Minimal Browser Globals Mock (localStorage, window, document, speechSynthesis)
// ---------------------------------------------------------------------------

function installBrowserMocks() {
  const store = new Map<string, string>();
  const spoken: Array<{ text: string; rate?: number }> = [];
  const listeners = new Map<string, Set<EventListener>>();

  const localStorage = {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, String(v));
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
    key: (i: number) => Array.from(store.keys())[i] ?? null,
    get length() {
      return store.size;
    },
  };

  class MockSpeechSynthesisUtterance {
    text: string;
    lang = "de-DE";
    rate = 1;
    constructor(text: string) {
      this.text = text;
    }
  }

  const speechSynthesis = {
    cancel: () => {},
    speak: (u: { text: string; rate?: number }) => {
      spoken.push({ text: u.text, rate: u.rate });
    },
    getVoices: () => [{ name: "Google Deutsch Natural", lang: "de-DE" }],
  };

  const windowObj = {
    localStorage,
    speechSynthesis,
    location: { hostname: "localhost", hash: "" },
    addEventListener: (ev: string, cb: EventListener) => {
      if (!listeners.has(ev)) listeners.set(ev, new Set());
      listeners.get(ev)!.add(cb);
    },
    removeEventListener: (ev: string, cb: EventListener) => {
      listeners.get(ev)?.delete(cb);
    },
    dispatchEvent: (ev: { type: string }) => {
      listeners.get(ev.type)?.forEach((cb) => cb(ev as unknown as Event));
      return true;
    },
    setTimeout,
    clearTimeout,
  };

  const documentObj = {
    documentElement: {
      lang: "en",
      dataset: {} as Record<string, string>,
    },
  };

  (globalThis as Record<string, unknown>).window = windowObj;
  (globalThis as Record<string, unknown>).localStorage = localStorage;
  (globalThis as Record<string, unknown>).document = documentObj;
  (globalThis as Record<string, unknown>).speechSynthesis = speechSynthesis;
  (globalThis as Record<string, unknown>).SpeechSynthesisUtterance = MockSpeechSynthesisUtterance;

  return { store, spoken, windowObj, documentObj };
}

function makeFakeGeneratedSet(subtest: GeneratedSet["subtest"], topic: string): GeneratedSet {
  return {
    id: `gen_e2e_${subtest}`,
    titleDe: `KI-Übung: ${topic}`,
    titleEn: `AI Practice: ${topic}`,
    subtest,
    realmId: 3,
    difficulty: "b1_exam",
    source: "agy",
    grammarFocus: ["konnektoren"],
    createdAt: new Date().toISOString(),
    block: {
      subtest: "sprachbausteine_t1",
      id: `blk_${subtest}`,
      title: `KI-Übung: ${topic}`,
      instructionsDe: "Ergänzen Sie die Lücken.",
      letter: {
        id: "p_gen_1",
        title: "E-Mail",
        body: "Liebe Anna, ich komme morgen, [1] es regnet.",
      },
      items: [
        {
          id: "q_gen_1",
          subtest: "sprachbausteine_t1",
          realmId: 3,
          number: 1,
          prompt: "Lücke 1",
          options: [
            { key: "a", text: "obwohl" },
            { key: "b", text: "deshalb" },
            { key: "c", text: "denn" },
          ],
          answer: "a",
          explanationDe: "Verb steht am Ende → obwohl.",
          explanationEn: "Verb at the end → obwohl.",
          evidenceQuote: "es regnet",
          grammarTags: ["konnektoren"],
          topicTags: ["alltag"],
        },
      ],
    },
  };
}

function createAgentCtx(
  content: ContentSummary,
  dashboard: DashboardResponse,
  stateLog: {
    lang: "tr" | "en";
    theme: ThemeId;
    themeStyle: ThemeStyle;
    design: "modern" | "classic" | "lotr";
    launchedDrills: string[];
    startedSets: string[];
    refreshed: number;
  },
): AppAgentContext {
  return {
    get lang() {
      return stateLog.lang;
    },
    view: "map",
    studioTab: "lesen",
    get theme() {
      return stateLog.theme;
    },
    get themeStyle() {
      return stateLog.themeStyle;
    },
    dashboard,
    content,
    setLang: (l) => {
      stateLog.lang = l;
      (globalThis as { document?: { documentElement: { lang: string } } }).document!.documentElement.lang = l;
    },
    applyTheme: (t) => {
      stateLog.theme = t;
    },
    setThemeStyle: (s) => {
      stateLog.themeStyle = s;
    },
    applyDesignPreset: (p) => {
      stateLog.design = p;
      stateLog.themeStyle = p === "lotr" ? "lotr" : "standard";
    },
    refreshDashboard: () => {
      stateLog.refreshed += 1;
    },
    onLaunchDrill: (id) => {
      stateLog.launchedDrills.push(id);
    },
    onStartGeneratedSet: (s) => {
      stateLog.startedSets.push(s.id);
    },
  };
}

const EXPECTED_TOOLS = [
  "navigate_view",
  "set_studio_filters",
  "open_cheatsheet_topic",
  "open_ambient_screendeck",
  "open_settings",
  "set_appearance",
  "set_ui_language",
  "get_study_status",
  "search_study_content",
  "start_daily_quest",
  "start_mock_exam",
  "launch_drill",
  "start_spaced_review",
  "forge_ai_practice_set",
  "forge_followup_set",
  "speak_german",
  "bookmark_cheatsheet_rule",
  "mark_flashcard",
  "list_mistakes",
  "delete_mistake",
  "update_profile_settings",
  "reset_progress",
] as const;

// ---------------------------------------------------------------------------
// 1. Registry, Schema Conversion, Fence Parsing & Secret Scrubbing
// ---------------------------------------------------------------------------

describe("In-App Agent Registry, Schemas & Security", () => {
  it("registers 22 unique tools matching the expected contract and confirm gates", () => {
    assert.ok(AGENT_TOOLS.length >= 20);
    assert.equal(AGENT_TOOLS.length, EXPECTED_TOOLS.length);
    const names = new Set(AGENT_TOOLS.map((t) => t.name));
    assert.equal(names.size, AGENT_TOOLS.length);

    for (const expected of EXPECTED_TOOLS) {
      assert.ok(names.has(expected), `Missing tool: ${expected}`);
    }
    for (const tool of AGENT_TOOLS) {
      assert.ok(tool.labelTr.trim().length > 0, `Empty labelTr on ${tool.name}`);
      assert.ok(tool.labelEn.trim().length > 0, `Empty labelEn on ${tool.name}`);
      assert.ok(tool.description.trim().length > 10, `Weak description on ${tool.name}`);
    }

    assert.equal(isConfirmTool("delete_mistake"), true);
    assert.equal(isConfirmTool("reset_progress"), true);
    assert.equal(isConfirmTool("navigate_view"), false);
    assert.equal(isConfirmTool("update_profile_settings"), false);
    // Ensure VALID_CHEAT_TOPICS matches actual CHEAT_TOPICS 1:1 (prevents drift!)
    const realTopicIds = CHEAT_TOPICS.map((t) => t.id).sort();
    assert.deepEqual([...VALID_CHEAT_TOPICS].sort(), realTopicIds);
  });

  it("converts all 22 tools cleanly to Gemini functionDeclarations schemas", () => {
    const decls = toGeminiFunctionDeclarations();
    assert.equal(decls.length, AGENT_TOOLS.length);
    for (const d of decls) {
      assert.equal(d.parameters.type, "OBJECT");
      assert.equal(typeof d.parameters.properties, "object");
      const props = d.parameters.properties as Record<string, { type: string; items?: { type: string } }>;
      for (const p of Object.values(props)) {
        assert.ok(["STRING", "NUMBER", "BOOLEAN", "ARRAY"].includes(p.type));
        if (p.type === "ARRAY") {
          assert.equal(p.items?.type, "STRING");
        }
      }
    }
    const catalog = buildAppActionCatalogPrompt();
    assert.match(catalog, /REQUIRES_USER_CONFIRM/);
    assert.match(catalog, /delete_mistake/);
    assert.match(catalog, /reset_progress/);
  });

  it("validates args strictly and rejects unknown tools, bad enums, and out-of-range numbers", () => {
    assert.equal(validateAgentToolCall("nonexistent_tool", {}).ok, false);
    assert.equal(validateAgentToolCall("navigate_view", {}).ok, false);
    assert.equal(validateAgentToolCall("navigate_view", { view: "invalid_view" }).ok, false);
    assert.equal(validateAgentToolCall("start_mock_exam", { order: 99 }).ok, false);
    assert.equal(validateAgentToolCall("forge_ai_practice_set", { topic: "Umzug", subtest: "lesen_t1", grammarTags: [123] }).ok, false);

    const ok = validateAgentToolCall("start_mock_exam", { order: "2", mode: "hoeren" });
    assert.equal(ok.ok, true);
    if (ok.ok) assert.equal(ok.args.order, 2);
  });

  it("parses multiple ```app-action blocks, ignores invalid JSON, and strips streaming fences", () => {
    const mixed = [
      "Tamam, hemen açıyorum.",
      "```app-action",
      '{"tool":"navigate_view","args":{"view":"studio","studioTab":"hoeren"}}',
      "```",
      "```app-action",
      "{bad json",
      "```",
      "```app-action",
      '{"tool":"speak_german","args":{"text":"Guten Tag!"}}',
      "```",
      "Bitti!",
    ].join("\n");

    const parsed = parseAppActionBlocks(mixed);
    assert.equal(parsed.calls.length, 2);
    assert.equal(parsed.calls[0].name, "navigate_view");
    assert.equal(parsed.calls[1].name, "speak_german");
    assert.ok(!parsed.cleanText.includes("app-action"));
    assert.ok(parsed.cleanText.includes("Tamam, hemen açıyorum."));
    assert.ok(parsed.cleanText.includes("Bitti!"));

    assert.equal(
      stripAppActionBlocks('Hazır!\n```app-action\n{"tool":"navi', true),
      "Hazır!",
    );
    assert.equal(
      stripAppActionBlocks("Hazır!```app", true),
      "Hazır!",
    );
  });

  it("scrubs API keys and vault tokens from snapshots and tool output", () => {
    const dirty = JSON.stringify({
      geminiApiKey: "AIzaSyFAKEKEY123456789012345678901234",
      vaultToken: "vt_super_secret_token",
      note: "leak sk-1234567890abcdefghij",
    });
    const scrubbed = scrubAgentSecrets(dirty);
    assert.ok(!scrubbed.includes("AIzaSyFAKEKEY"));
    assert.ok(!scrubbed.includes("vt_super_secret_token"));
    assert.ok(!scrubbed.includes("sk-1234567890abcdefghij"));
    assert.ok(scrubbed.includes("[REDACTED"));

    const snapPrompt = buildAppSnapshotPrompt({
      view: "map",
      lang: "tr",
      displayName: "Toprak AIzaSyFAKEKEY123456789012345678901234",
      geminiApiKey: "AIzaSHOULD_BE_DROPPED",
      aiProxyToken: "secret_proxy",
    } as unknown as Partial<AppStateSnapshot>);
    assert.ok(!snapPrompt.includes("AIzaSyFAKEKEY"));
    assert.ok(!snapPrompt.includes("AIzaSHOULD_BE_DROPPED"));
    assert.ok(!snapPrompt.includes("secret_proxy"));
  });
});

// ---------------------------------------------------------------------------
// 2. Desktop Express Server E2E — All 22 Tools + Confirm Gates + actionBus
// ---------------------------------------------------------------------------

describe("Desktop Server E2E (all 22 agent tools + ephemeral SQLite DB)", () => {
  let server: Server;
  let baseUrl: string;
  let tempDir: string;
  let dbHandle: ReturnType<typeof createApp>["db"];
  let origFetch: typeof globalThis.fetch;
  let browser: ReturnType<typeof installBrowserMocks>;

  before(async () => {
    browser = installBrowserMocks();
    origFetch = globalThis.fetch;
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "deutschdeck-agent-e2e-"));
    const created = createApp({ dbPath: path.join(tempDir, "agent-e2e.sqlite") });
    dbHandle = created.db;

    await new Promise<void>((resolve) => {
      server = created.app.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = server.address();
    assert.ok(addr && typeof addr === "object");
    baseUrl = `http://127.0.0.1:${addr.port}`;

    // Route relative /api/... calls from src/lib/api.ts directly to the ephemeral Express server,
    // mocking only LLM generation & neural TTS synth endpoints so the test runs fast, offline & deterministically.
    const ttsCalls: Array<{ text: string; voice?: string }> = [];
    (browser as unknown as { ttsCalls: typeof ttsCalls }).ttsCalls = ttsCalls;
    globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (url === "/api/audio/speak") {
        const parsedBody = init?.body ? (JSON.parse(String(init.body)) as { text: string; voice?: string }) : { text: "" };
        ttsCalls.push(parsedBody);
        return new Response(new Uint8Array([0xff, 0xf3]), { status: 200, headers: { "Content-Type": "audio/mpeg" } });
      }
      if (url === "/api/ai/generate-practice" || url === "/api/ai/generate-followup") {
        const parsedBody = init?.body ? (JSON.parse(String(init.body)) as { subtest?: GeneratedSet["subtest"]; topic?: string }) : {};
        const set = makeFakeGeneratedSet(parsedBody.subtest ?? "sprachbausteine_t1", parsedBody.topic ?? "Wiederholung");
        return new Response(JSON.stringify(set), { status: 200, headers: { "Content-Type": "application/json" } });
      }
      if (url.startsWith("/")) {
        return origFetch(`${baseUrl}${url}`, init);
      }
      return origFetch(input, init);
    }) as typeof fetch;
  });

  after(async () => {
    globalThis.fetch = origFetch;
    await new Promise<void>((resolve) => server.close(() => resolve()));
    try { dbHandle.close(); } catch { /* ignore */ }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  beforeEach(() => {
    clearPendingAppActions();
    browser.store.clear();
    browser.spoken.length = 0;
  });

  it("executes EVERY SINGLE ONE of the 22 tools cleanly against the real Express server", async () => {
    // Fetch real content & dashboard from ephemeral server
    const content = (await (await fetch("/api/content/summary")).json()) as ContentSummary;
    const dashboard = (await (await fetch("/api/dashboard")).json()) as DashboardResponse;

    // Seed a real mistake via /api/attempts using a real question from the bank
    const qLookup = (await (await fetch("/api/daily-quest")).json()) as {
      items: Array<{ question: { id: string; answer: string } }>;
    };
    const sampleQ = qLookup.items[0].question;
    const wrongAns = sampleQ.answer.toLowerCase() === "a" ? "b" : "a";
    const attRes = await fetch("/api/attempts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: sampleQ.id, userAnswer: wrongAns, mode: "drill" }),
    });
    assert.equal(attRes.status, 200);

    const stateLog = {
      lang: "tr" as "tr" | "en",
      theme: "parchment" as ThemeId,
      themeStyle: "standard" as ThemeStyle,
      design: "modern" as "modern" | "classic" | "lotr",
      launchedDrills: [] as string[],
      startedSets: [] as string[],
      refreshed: 0,
    };
    const ctx = createAgentCtx(content, dashboard, stateLog);

    const events: string[] = [];
    const offs = [
      onAppAction("navigate", (p) => events.push(`navigate:${p.view}:${p.studioTab ?? ""}`)),
      onAppAction("studio-filters", (p) => events.push(`studio-filters:${p.tab ?? ""}:${p.regionFilter ?? ""}`)),
      onAppAction("cheatsheet-topic", (p) => events.push(`cheatsheet:${p.topicId ?? ""}:${p.tab ?? ""}`)),
      onAppAction("ambient-toggle", (p) => events.push(`ambient:${p.open}`)),
      onAppAction("settings-open", (p) => events.push(`settings:${p.section ?? ""}`)),
      onAppAction("exam-launch", (p) => events.push(`exam:${p.examId ?? ""}:${p.mode ?? ""}`)),
      onAppAction("daily-quest-start", (p) => events.push(`daily:${Boolean(p.refresh)}`)),
      onAppAction("mistakes-action", (p) => events.push(`mistakes:${p.action}`)),
    ];

    const executedTools = new Set<string>();
    const run = async (name: string, args: Record<string, unknown>, confirmed?: boolean) => {
      executedTools.add(name);
      const call: AgentToolCall = { id: `t_${name}_${Date.now()}`, name, args };
      return executeAgentTool(call, ctx, confirmed ? { confirmed: true } : undefined);
    };

    try {
      // 1. navigate_view
      assert.equal((await run("navigate_view", { view: "studio", studioTab: "hoeren" })).ok, true);
      // 2. set_studio_filters
      assert.equal((await run("set_studio_filters", { tab: "hoeren", subFilter: "hoeren_t1", regionFilter: "AT" })).ok, true);
      // 3. open_cheatsheet_topic
      assert.equal((await run("open_cheatsheet_topic", { topicId: "praepositionen", tab: "practice", practiceKind: "mc" })).ok, true);
      // 4. open_ambient_screendeck
      assert.equal((await run("open_ambient_screendeck", { action: "open" })).ok, true);
      // 5. open_settings
      assert.equal((await run("open_settings", { section: "appearance" })).ok, true);
      // 6. set_appearance
      const appRes = await run("set_appearance", { theme: "moria", design: "lotr", lang: "en", studyVisuals: false });
      assert.equal(appRes.ok, true);
      assert.equal(stateLog.theme, "moria");
      assert.equal(stateLog.themeStyle, "lotr");
      assert.equal(stateLog.lang, "en");
      // 7. set_ui_language
      assert.equal((await run("set_ui_language", { lang: "tr" })).ok, true);
      assert.equal(stateLog.lang, "tr");
      // 8. get_study_status
      const statusRes = await run("get_study_status", {});
      assert.equal(statusRes.ok, true);
      assert.ok((statusRes.data as { snapshot: AppStateSnapshot }).snapshot.activeMistakeCount >= 1);
      // 9. search_study_content
      const searchRes = await run("search_study_content", { query: "Brief", kind: "all" });
      assert.equal(searchRes.ok, true);
      assert.ok(searchRes.data && typeof searchRes.data === "object");
      // 10. start_daily_quest
      assert.equal((await run("start_daily_quest", { refresh: true })).ok, true);
      // 11. start_mock_exam
      assert.equal((await run("start_mock_exam", { order: 1, mode: "full_written" })).ok, true);
      // 12. launch_drill
      assert.equal((await run("launch_drill", { subtest: "lesen_t1" })).ok, true);
      assert.equal(stateLog.launchedDrills.length, 1);
      // 13. start_spaced_review
      assert.equal((await run("start_spaced_review", { maxItems: 5, status: "active" })).ok, true);
      // 14. forge_ai_practice_set
      assert.equal((await run("forge_ai_practice_set", { topic: "Arzttermin", subtest: "sprachbausteine_t1" })).ok, true);
      // 15. forge_followup_set
      assert.equal((await run("forge_followup_set", { subtest: "sprachbausteine_t1", count: 6 })).ok, true);
      assert.equal(stateLog.startedSets.length, 2);
      // 16. speak_german (hits /api/audio/speak on Desktop localhost, or Natural voice fallback)
      assert.equal((await run("speak_german", { text: "Guten Morgen!", rate: 0.92 })).ok, true);
      await new Promise((r) => setTimeout(r, 15));
      const ttsCalls = (browser as unknown as { ttsCalls?: Array<{ text: string }> }).ttsCalls ?? [];
      assert.ok(
        ttsCalls.some((c) => c.text === "Guten Morgen!") || browser.spoken.some((s) => s.text === "Guten Morgen!"),
        "speak_german did not invoke neural TTS endpoint or speechSynthesis",
      );
      // 17. bookmark_cheatsheet_rule
      const bmRes = await run("bookmark_cheatsheet_rule", { ruleId: "rule-obwohl", bookmarked: true });
      assert.equal(bmRes.ok, true);
      assert.equal((bmRes.data as { totalBookmarks: number }).totalBookmarks, 1);
      // 18. mark_flashcard
      const fcRes = await run("mark_flashcard", { cardId: "fc-obwohl", mastered: true });
      assert.equal(fcRes.ok, true);
      assert.equal((fcRes.data as { totalMastered: number }).totalMastered, 1);
      // 19. list_mistakes
      const listRes = await run("list_mistakes", { status: "active", limit: 10 });
      assert.equal(listRes.ok, true);
      assert.ok((listRes.data as { total: number }).total >= 1);
      // 20. delete_mistake (confirm gate MUST block without confirmation!)
      const delBlocked = await run("delete_mistake", { questionId: sampleQ.id }, false);
      assert.equal(delBlocked.ok, false);
      assert.equal(delBlocked.error, "CONFIRM_REQUIRED");
      const stillThere = (await run("list_mistakes", { status: "active" })).data as { items: Array<{ questionId: string }> };
      assert.ok(stillThere.items.some((m) => m.questionId === sampleQ.id));
      // Now confirmed!
      const delOk = await run("delete_mistake", { questionId: sampleQ.id }, true);
      assert.equal(delOk.ok, true);
      const gone = (await run("list_mistakes", { status: "active" })).data as { items: Array<{ questionId: string }> };
      assert.ok(!gone.items.some((m) => m.questionId === sampleQ.id));
      // 21. update_profile_settings
      const profRes = await run("update_profile_settings", {
        displayName: "Toprak",
        examDate: "2027-03-15",
        dailyGoalMinutes: 15,
        ttsProvider: "edge",
      });
      assert.equal(profRes.ok, true);
      const dashAfter = (await (await fetch("/api/dashboard")).json()) as DashboardResponse;
      assert.equal(dashAfter.profile.displayName, "Toprak");
      assert.equal(dashAfter.profile.dailyGoalMinutes, 15);
      // 22. reset_progress (confirm gate MUST block without confirmation!)
      const resetBlocked = await run("reset_progress", { reason: "test" }, false);
      assert.equal(resetBlocked.ok, false);
      assert.equal(resetBlocked.error, "CONFIRM_REQUIRED");
      const resetOk = await run("reset_progress", { reason: "fresh start" }, true);
      assert.equal(resetOk.ok, true);
      const dashReset = (await (await fetch("/api/dashboard")).json()) as DashboardResponse;
      assert.equal(dashReset.activeMistakeCount, 0);

      // Confirm 100% of registered tools were exercised
      assert.equal(executedTools.size, AGENT_TOOLS.length);
      assert.ok(events.includes("navigate:studio:hoeren"));
      assert.ok(events.includes("studio-filters:hoeren:AT"));
      assert.ok(events.includes("cheatsheet:praepositionen:practice"));
      assert.ok(events.includes("ambient:true"));
      assert.ok(events.includes("settings:appearance"));
      assert.ok(events.includes("daily:true"));
      assert.ok(events.some((e) => e.startsWith("exam:")));
      assert.ok(events.includes("mistakes:review"));
    } finally {
      for (const off of offs) off();
    }

    // Confirm queued pending action delivery for lazy-mounted views
    await run("open_cheatsheet_topic", { topicId: "passiv", tab: "labs" });
    const pending = consumePendingAppAction("cheatsheet-topic");
    assert.equal(pending?.topicId, "passiv");
    assert.equal(pending?.tab, "labs");
    assert.equal(consumePendingAppAction("cheatsheet-topic"), null);
  });
});

// ---------------------------------------------------------------------------
// 3. Static / Android Adapter E2E — All 22 Tools + Dual-Transport Mock
// ---------------------------------------------------------------------------

describe("Static/Android Adapter E2E (all 22 tools + Gemini dual-transport)", () => {
  let browser: ReturnType<typeof installBrowserMocks>;
  let origFetch: typeof globalThis.fetch;

  before(() => {
    browser = installBrowserMocks();
    origFetch = globalThis.fetch;
  });

  after(() => {
    globalThis.fetch = origFetch;
  });

  it("supports HTTP 400 retry, verbatim thoughtSignature echo, and app-action fallback in askMentor", async () => {
    browser.store.clear();
    const { staticApi } = await import("../src/lib/staticAdapter.ts");
    await staticApi.patchProfile({ geminiApiKey: "AIzaSyMOCKTESTKEY12345678901234567890" });

    let callCount = 0;
    const capturedBodies: Array<Record<string, unknown>> = [];
    globalThis.fetch = (async (_url: Parameters<typeof fetch>[0], init?: RequestInit) => {
      callCount += 1;
      const parsed = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
      capturedBodies.push(parsed);
      // 1st call returns HTTP 400 (simulating unsupported combined grounding + functionDeclarations)
      if (callCount === 1) {
        return new Response(JSON.stringify({ error: { message: "Tool combination unsupported" } }), { status: 400 });
      }
      // 2nd call returns native functionCall WITH thought + thoughtSignature parts!
      if (callCount === 2) {
        return new Response(
          JSON.stringify({
            candidates: [
              {
                content: {
                  role: "model",
                  parts: [
                    { thought: true, text: "Need to open studio.", thoughtSignature: "SIG_THOUGHT_1" },
                    {
                      functionCall: { id: "fc_1", name: "navigate_view", args: { view: "studio", studioTab: "lesen" } },
                      thoughtSignature: "SIG_CALL_2",
                    },
                  ],
                },
              },
            ],
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        );
      }
      // 3rd call simulates fenced ```app-action fallback
      return new Response(
        JSON.stringify({
          candidates: [
            {
              content: {
                role: "model",
                parts: [
                  {
                    text: 'Hemen açıyorum.\n```app-action\n{"tool":"set_ui_language","args":{"lang":"tr"}}\n```',
                  },
                ],
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      );
    }) as typeof fetch;

    const nativeReply = await staticApi.askMentor({
      question: "Lesen stüdyosunu aç",
      lang: "tr",
      webEnabled: true,
      model: "gemini-api:gemini-4-helium-medium",
      history: [{ role: "user", content: "Merhaba" }, { role: "assistant", content: "Merhaba! Nasıl yardımcı olabilirim?" }],
    });

    assert.equal(callCount, 2);
    const firstTools = (capturedBodies[0].tools as Array<Record<string, unknown>>) ?? [];
    const retryTools = (capturedBodies[1].tools as Array<Record<string, unknown>>) ?? [];
    assert.ok(firstTools.length >= 2);
    assert.equal(retryTools.length, 1);
    assert.ok("functionDeclarations" in retryTools[0]);
    assert.equal(nativeReply.transport, "gemini_native");
    assert.equal(nativeReply.toolCalls?.[0]?.name, "navigate_view");
    // Verbatim thought + thoughtSignature MUST be preserved!
    const parts = (nativeReply.pendingModelContent?.parts as Array<Record<string, unknown>>) ?? [];
    assert.equal(parts.length, 2);
    assert.equal(parts[0].thoughtSignature, "SIG_THOUGHT_1");
    assert.equal(parts[0].thought, true);
    assert.equal(parts[1].thoughtSignature, "SIG_CALL_2");

    // Test ```app-action fallback
    const fenceReply = await staticApi.askMentor({
      question: "Türkçeye geç",
      lang: "tr",
      webEnabled: false,
      model: "gemini-api:gemini-3.8-flash",
    });
    assert.equal(fenceReply.transport, "app_action_fence");
    assert.equal(fenceReply.toolCalls?.[0]?.name, "set_ui_language");
    assert.ok(!fenceReply.markdown?.includes("app-action"));
  });

  it("executes all 22 agent tools against mocked Static/Android localStorage adapter", async () => {
    browser.store.clear();
    browser.spoken.length = 0;
    const { staticApi } = await import("../src/lib/staticAdapter.ts");
    await staticApi.resetProgress();

    // Bridge relative /api/* fetch calls into staticApi so executeAgentTool exercises real staticAdapter logic
    globalThis.fetch = (async (input: Parameters<typeof fetch>[0], init?: RequestInit) => {
      const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      const method = (init?.method ?? "GET").toUpperCase();
      const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};
      const json = (data: unknown) =>
        new Response(JSON.stringify(data), { status: 200, headers: { "Content-Type": "application/json" } });

      if (url === "/api/dashboard") return json(await staticApi.getDashboard());
      if (url === "/api/content/summary") return json(await staticApi.getContentSummary());
      if (url === "/api/profile" && method === "PATCH") return json(await staticApi.patchProfile(body));
      if (url === "/api/progress/reset" && method === "POST") return json(await staticApi.resetProgress());
      if (url.startsWith("/api/mistakes") && method === "GET") {
        const u = new URL(`http://local${url}`);
        return json(
          await staticApi.listMistakes({
            status: (u.searchParams.get("status") ?? "") as "" | "active" | "improving" | "mastered",
            subtest: (u.searchParams.get("subtest") ?? "") as "",
            tag: (u.searchParams.get("tag") ?? "") as "",
          }),
        );
      }
      if (url.startsWith("/api/mistakes/") && method === "DELETE") {
        const qid = decodeURIComponent(url.slice("/api/mistakes/".length));
        return json(await staticApi.deleteMistake(qid));
      }
      if (url === "/api/ai/generate-practice" || url === "/api/ai/generate-followup") {
        return json(makeFakeGeneratedSet((body.subtest as GeneratedSet["subtest"]) ?? "sprachbausteine_t1", String(body.topic ?? "Mobil")));
      }
      return origFetch(input, init);
    }) as typeof fetch;

    const dq = await staticApi.getDailyQuest();
    const q0 = dq.items[0].question;
    await staticApi.submitAttempt({
      questionId: q0.id,
      userAnswer: q0.answer.toLowerCase() === "a" ? "b" : "a",
      mode: "drill",
    });

    const content = await staticApi.getContentSummary();
    const dashboard = await staticApi.getDashboard();
    const stateLog = {
      lang: "en" as "tr" | "en",
      theme: "parchment" as ThemeId,
      themeStyle: "standard" as ThemeStyle,
      design: "modern" as "modern" | "classic" | "lotr",
      launchedDrills: [] as string[],
      startedSets: [] as string[],
      refreshed: 0,
    };
    const ctx = createAgentCtx(content, dashboard, stateLog);

    const ran = new Set<string>();
    const run = async (name: string, args: Record<string, unknown>, confirmed?: boolean) => {
      ran.add(name);
      return executeAgentTool({ id: `m_${name}`, name, args }, ctx, confirmed ? { confirmed: true } : undefined);
    };

    assert.equal((await run("navigate_view", { view: "cheatsheet" })).ok, true);
    assert.equal((await run("set_studio_filters", { tab: "sprachbausteine", grammarTag: "passiv" })).ok, true);
    assert.equal((await run("open_cheatsheet_topic", { topicId: "passiv", tab: "guide" })).ok, true);
    assert.equal((await run("open_ambient_screendeck", { action: "close" })).ok, true);
    assert.equal((await run("open_settings", { section: "voice" })).ok, true);
    assert.equal((await run("set_appearance", { theme: "moria", style: "standard", lang: "tr", studyVisuals: true })).ok, true);
    assert.equal((await run("set_ui_language", { lang: "en" })).ok, true);
    assert.equal((await run("get_study_status", {})).ok, true);
    assert.equal((await run("search_study_content", { query: "Passiv", kind: "cheatsheet" })).ok, true);
    assert.equal((await run("start_daily_quest", {})).ok, true);
    assert.equal((await run("start_mock_exam", { order: 2, mode: "lesen_sb" })).ok, true);
    assert.equal((await run("launch_drill", { query: "Lesen" })).ok, true);
    assert.equal((await run("start_spaced_review", { maxItems: 6 })).ok, true);
    assert.equal((await run("forge_ai_practice_set", { topic: "Reisen", subtest: "lesen_t2" })).ok, true);
    assert.equal((await run("forge_followup_set", { focusTags: ["passiv"], count: 4 })).ok, true);
    assert.equal((await run("speak_german", { text: "Entschuldigung!" })).ok, true);
    assert.equal((await run("bookmark_cheatsheet_rule", { ruleId: "rule-passiv", bookmarked: true })).ok, true);
    assert.equal((await run("mark_flashcard", { cardId: "fc-passiv", mastered: true })).ok, true);
    const listed = await run("list_mistakes", { status: "active" });
    assert.equal(listed.ok, true);
    assert.ok((listed.data as { total: number }).total >= 1);
    assert.equal((await run("delete_mistake", { questionId: q0.id }, false)).error, "CONFIRM_REQUIRED");
    assert.equal((await run("delete_mistake", { questionId: q0.id }, true)).ok, true);
    assert.equal((await run("update_profile_settings", { displayName: "MobilToprak", dailyGoalMinutes: 10 })).ok, true);
    assert.equal((await run("reset_progress", {}, false)).error, "CONFIRM_REQUIRED");
    assert.equal((await run("reset_progress", {}, true)).ok, true);

    assert.equal(ran.size, AGENT_TOOLS.length);
  });
});

// ---------------------------------------------------------------------------
// 4. TR / EN Key Parity, Forbidden Phrases & Toggle Placement Audit
// ---------------------------------------------------------------------------

describe("TR/EN Localization Parity & Turkish Quality Audit", () => {
  const root = path.resolve(process.cwd());

  function walkSourceFiles(dir: string): string[] {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walkSourceFiles(full));
      else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
    }
    return out;
  }

  it("verifies LanguageTogglePill exists in App header, DeckGuide, and SettingsDialog", () => {
    for (const rel of ["src/App.tsx", "src/components/DeckGuide.tsx", "src/components/SettingsDialog.tsx"]) {
      const src = fs.readFileSync(path.join(root, rel), "utf8");
      assert.match(src, /<LanguageTogglePill/, `${rel} is missing <LanguageTogglePill>`);
    }
  });

  it("verifies zero missing TR/EN pairs in NEUTRAL_MODULES and AGENT_TOOLS, and zero forbidden TR phrases", () => {
    for (const mod of Object.values(NEUTRAL_MODULES)) {
      assert.ok(mod.titleTr.trim().length > 0);
      assert.ok(mod.titleEn.trim().length > 0);
      assert.ok(mod.descriptionTr.trim().length > 0);
      assert.ok(mod.description.trim().length > 0);
    }

    const files = walkSourceFiles(path.join(root, "src"));
    let txCount = 0;
    const missingPairs: string[] = [];
    const badPhrases: string[] = [];

    for (const f of files) {
      const text = fs.readFileSync(f, "utf8");
      if (/Karanlık Mod/.test(text) || /\bAI'a\b/.test(text)) {
        badPhrases.push(path.relative(root, f));
      }
      // Count static string-literal tx("tr", "en") calls and ensure neither side is blank
      const re = /\btx\(\s*(["'`])((?:\\.|(?!\1)[\s\S])*)\1\s*,\s*(["'`])((?:\\.|(?!\3)[\s\S])*)\3\s*\)/g;
      let m: RegExpExecArray | null;
      while ((m = re.exec(text)) !== null) {
        txCount += 1;
        if (!m[2].trim() || !m[4].trim()) {
          missingPairs.push(`${path.relative(root, f)}: ${m[0].slice(0, 60)}`);
        }
      }
    }

    assert.ok(txCount >= 120, `Expected >=120 bilingual tx() pairs, found ${txCount}`);
    assert.deepEqual(missingPairs, [], `Found empty TR/EN tx() pairs: ${missingPairs.join("; ")}`);
    assert.deepEqual(badPhrases, [], `Found forbidden Turkish phrases in: ${badPhrases.join(", ")}`);
  });
});
