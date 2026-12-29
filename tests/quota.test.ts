import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Server } from "node:http";
import { createApp } from "../server/app.ts";
import {
  CANONICAL_APPS,
  estimateCostUsd,
  extractUsageTokens,
  getQuotaSnapshot,
  normalizeApp,
  recordGeminiUsage,
} from "../server/services/quota.ts";
import {
  extractUsageTokens as extractBrowserUsageTokens,
  estimateCallCostUsd as estimateBrowserCostUsd,
  normalizeDeckApp,
} from "../src/lib/quotaTracker.ts";

describe("Quota pricing, canonical apps & dual token parser", () => {
  it("normalizes all 8 canonical apps and aliases", () => {
    assert.deepEqual([...CANONICAL_APPS], [
      "careerdeck",
      "schnappdeck",
      "voyagedeck",
      "deutschdeck",
      "findeck",
      "vitaldeck",
      "signaldeck",
      "navdeck",
    ]);
    assert.equal(normalizeApp("mellon-b1"), "deutschdeck");
    assert.equal(normalizeApp("firsat-radar-de"), "schnappdeck");
    assert.equal(normalizeApp("signaldeck"), "signaldeck");
    assert.equal(normalizeDeckApp("deutschdeck"), "deutschdeck");
    assert.equal(normalizeDeckApp("firsat"), "schnappdeck");
  });

  it("parses both generateContent usageMetadata and interactions usage", () => {
    const gc = extractUsageTokens({
      promptTokenCount: 1000,
      toolUsePromptTokenCount: 250,
      candidatesTokenCount: 400,
      thoughtsTokenCount: 150,
      totalTokenCount: 1800,
    });
    assert.deepEqual(gc, {
      promptTokens: 1250,
      outputTokens: 400,
      thoughtsTokens: 150,
      totalTokens: 1800,
    });

    const ix = extractUsageTokens({
      total_input_tokens: 500,
      total_output_tokens: 1200,
      total_thought_tokens: 100,
      total_tokens: 1800,
    });
    assert.deepEqual(ix, {
      promptTokens: 500,
      outputTokens: 1200,
      thoughtsTokens: 100,
      totalTokens: 1800,
    });

    const ixFallback = extractBrowserUsageTokens({
      input_tokens: 200,
      output_tokens: 300,
    });
    assert.deepEqual(ixFallback, {
      promptTokens: 200,
      outputTokens: 300,
      thoughtsTokens: 0,
      totalTokens: 500,
    });
  });

  it("prices gemini-3.8-flash-tts ($0.75/$18.00) separately from gemini-3.8-flash ($0.75/$3.75) and gates grounding on 2xx/3xx", () => {
    const ttsCost = estimateCostUsd({
      model: "gemini-3.8-flash-tts",
      promptTokens: 1_000_000,
      outputTokens: 1_000_000,
      thoughtsTokens: 0,
      status: 200,
    });
    assert.equal(ttsCost, 18.75);

    const flashCost = estimateCostUsd({
      model: "gemini-3.8-flash",
      promptTokens: 1_000_000,
      outputTokens: 1_000_000,
      thoughtsTokens: 0,
      status: 200,
    });
    assert.equal(flashCost, 4.5);

    const groundedOk = estimateCostUsd({
      model: "gemini-4-helium",
      promptTokens: 0,
      outputTokens: 0,
      thoughtsTokens: 0,
      searchGrounded: true,
      status: 200,
    });
    assert.equal(groundedOk, 0.014);

    const grounded429 = estimateCostUsd({
      model: "gemini-4-helium",
      promptTokens: 0,
      outputTokens: 0,
      thoughtsTokens: 0,
      searchGrounded: true,
      status: 429,
      rateLimited: true,
    });
    assert.equal(grounded429, 0);

    assert.equal(
      estimateBrowserCostUsd({
        model: "gemini-3.8-flash-tts",
        promptTokens: 1_000_000,
        outputTokens: 1_000_000,
        thoughtsTokens: 0,
        status: 200,
      }),
      18.75,
    );
  });
});

describe("Quota ledger dedup & API routes (offline isolated)", () => {
  let tempDir: string;
  let prevLedgerEnv: string | undefined;
  let prevDisableEnv: string | undefined;
  let server: Server;
  let baseUrl: string;
  let dbHandle: ReturnType<typeof createApp>["db"];

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "dd-quota-test-"));
    prevLedgerEnv = process.env.DECK_QUOTA_LEDGER_PATH;
    prevDisableEnv = process.env.DECK_QUOTA_DISABLE_CLOUD;
    process.env.DECK_QUOTA_LEDGER_PATH = path.join(tempDir, "ledger.json");
    process.env.DECK_QUOTA_DISABLE_CLOUD = "1";

    const created = createApp({ dbPath: path.join(tempDir, "test.sqlite") });
    dbHandle = created.db;
    await new Promise<void>((resolve) => {
      server = created.app.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = server.address();
    assert.ok(addr && typeof addr === "object");
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
    try {
      dbHandle.close();
    } catch {
      // ignore
    }
    if (prevLedgerEnv === undefined) delete process.env.DECK_QUOTA_LEDGER_PATH;
    else process.env.DECK_QUOTA_LEDGER_PATH = prevLedgerEnv;
    if (prevDisableEnv === undefined) delete process.env.DECK_QUOTA_DISABLE_CLOUD;
    else process.env.DECK_QUOTA_DISABLE_CLOUD = prevDisableEnv;
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("deduplicates calls by callId and exposes /api/quota, /api/quota/config, /api/quota/reset", async () => {
    const rec1 = recordGeminiUsage({
      app: "deutschdeck",
      model: "gemini-3.8-flash-tts",
      endpoint: "tts_interactions",
      callId: "test-dedup-001",
      usageMetadata: { total_input_tokens: 1000, total_output_tokens: 2000 },
      serviceTier: "standard",
      status: 200,
      durationMs: 420,
    });
    assert.ok(rec1);
    const recDup = recordGeminiUsage({
      app: "deutschdeck",
      model: "gemini-3.8-flash-tts",
      endpoint: "tts_interactions",
      callId: "test-dedup-001",
      usageMetadata: { total_input_tokens: 1000, total_output_tokens: 2000 },
      status: 200,
    });
    assert.equal(recDup, null);

    const localSnap = getQuotaSnapshot() as {
      used: { callsTotal: number };
      byApp: Record<string, { callsTotal: number }>;
    };
    assert.equal(localSnap.used.callsTotal, 1);
    assert.equal(localSnap.byApp.deutschdeck.callsTotal, 1);
    assert.equal(Object.keys(localSnap.byApp).length, 8);

    const getRes = await fetch(`${baseUrl}/api/quota?refresh=1`);
    assert.equal(getRes.status, 200);
    const getBody = (await getRes.json()) as {
      cloudSynced: boolean;
      byApp: Record<string, { spendTotalUsd: number }>;
      remaining: { creditUsd: number };
    };
    assert.equal(getBody.cloudSynced, false);
    assert.equal(Object.keys(getBody.byApp).length, 8);
    assert.ok(getBody.byApp.deutschdeck.spendTotalUsd > 0);

    const cfgRes = await fetch(`${baseUrl}/api/quota/config`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creditPlan: "ai_ultra_5x",
        creditBudgetUsd: 40,
        observedRemainingUsd: 37.82,
      }),
    });
    assert.equal(cfgRes.status, 200);
    const cfgBody = (await cfgRes.json()) as { remaining: { creditUsd: number } };
    assert.equal(cfgBody.remaining.creditUsd, 37.82);

    const resetRes = await fetch(`${baseUrl}/api/quota/reset`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ includeManualOffset: true }),
    });
    assert.equal(resetRes.status, 200);
    const resetBody = (await resetRes.json()) as { used: { callsTotal: number }; remaining: { creditUsd: number } };
    assert.equal(resetBody.used.callsTotal, 0);
    assert.equal(resetBody.remaining.creditUsd, 40);
  });
});
