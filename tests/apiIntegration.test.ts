import { describe, it, before, after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import type { Server } from "node:http";
import { createApp } from "../server/app.ts";
import { getAppSettings, openDatabase, setAppSetting } from "../server/db.ts";
import { AGY_MODELS, API_MODEL_ID, DEFAULT_AGY_MODEL, normalizeModel } from "../server/services/agy.ts";
import {
  buildGeminiClipStyle,
  getMp3DurationSeconds,
  getQuietPauseBuffer,
  makeSilentMp3Frames,
  mapGeminiVoice,
  resolveEffectiveProvider,
  stripId3v2,
} from "../server/services/tts.ts";

describe("Pure-Node MP3 helpers", () => {
  it("strips ID3v2 header when present and leaves raw MPEG frames untouched", () => {
    const rawFrame = Buffer.alloc(288);
    rawFrame[0] = 0xff;
    rawFrame[1] = 0xf3;
    rawFrame[2] = 0xa4;
    rawFrame[3] = 0xc4;
    assert.deepEqual(stripId3v2(rawFrame), rawFrame);

    // Build a fake ID3v2 header with synchsafe payload size = 16
    const id3 = Buffer.alloc(10 + 16);
    id3[0] = 0x49; // 'I'
    id3[1] = 0x44; // 'D'
    id3[2] = 0x33; // '3'
    id3[9] = 16;
    const combined = Buffer.concat([id3, rawFrame]);
    assert.deepEqual(stripId3v2(combined), rawFrame);
  });

  it("generates valid 288-byte CBR 96kbps MPEG-2 Layer III silence frames", () => {
    assert.equal(makeSilentMp3Frames(0).length, 0);
    const silence = makeSilentMp3Frames(240); // 10 frames of 24ms
    assert.equal(silence.length, 2880);
    for (let offset = 0; offset < silence.length; offset += 288) {
      assert.equal(silence[offset], 0xff);
      assert.equal(silence[offset + 1], 0xf3);
      assert.equal(silence[offset + 2], 0xa4);
      assert.equal(silence[offset + 3], 0xc4);
    }

    const cachedA = getQuietPauseBuffer(480);
    const cachedB = getQuietPauseBuffer(480);
    assert.equal(cachedA, cachedB);
    assert.equal(cachedA.length, 20 * 288);
  });
});

describe("Local agy defaults & DB migration", () => {
  it("defaults to gemini-helium-low and migrates legacy gemini-4-hydrogen-low rows", () => {
    assert.equal(DEFAULT_AGY_MODEL, "gemini-helium-low");
    assert.equal(AGY_MODELS[0].id, "gemini-helium-low");
    assert.equal(normalizeModel(undefined), "gemini-helium-low");
    assert.equal(normalizeModel("gemini-helium-medium"), "gemini-helium-medium");
    assert.equal(normalizeModel("gemini-helium-xhigh"), "gemini-helium-xhigh");
    assert.equal(normalizeModel(API_MODEL_ID), API_MODEL_ID);
    assert.equal(normalizeModel("unknown-model"), "gemini-helium-low");

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "deutschdeck-mig-"));
    const dbPath = path.join(dir, "migrate.sqlite");
    const db1 = openDatabase(dbPath);
    setAppSetting(db1, "agy_model", "gemini-4-hydrogen-low");
    db1.close();

    const db2 = openDatabase(dbPath);
    const settings = getAppSettings(db2);
    assert.equal(settings.agyModel, "gemini-helium-low");
    assert.equal(settings.edgeVoiceTier, "natural_distinct");
    assert.equal(settings.geminiTtsModel, "gemini-3.8-flash-tts");
    assert.equal(settings.fishTtsModel, "s3-pro-free");
    assert.equal(settings.elevenlabsTtsModel, "eleven_v4");
    assert.equal(settings.customTtsModel, "kokoro");
    assert.equal(settings.customTtsVoice, "dm_bernd");
    assert.equal(settings.customTtsVoiceFemale, "df_eva");
    db2.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("resolves natural TTS fallback chain and parses MP3 frame duration accurately", () => {
    assert.equal(resolveEffectiveProvider({ provider: "gemini" }), "edge");
    assert.equal(resolveEffectiveProvider({ provider: "gemini", geminiApiKey: "k" }), "gemini");
    assert.equal(resolveEffectiveProvider({ provider: "gemini", fishApiKey: "f" }), "fish");
    assert.equal(
      resolveEffectiveProvider({ provider: "gemini", customTtsUrl: "http://127.0.0.1:8880/v1/audio/speech" }),
      "custom",
    );
    assert.equal(mapGeminiVoice("de-DE-FlorianMultilingualNeural"), "Charon");
    assert.equal(mapGeminiVoice("de-DE-SeraphinaMultilingualNeural"), "Sulafat");
    const silence = makeSilentMp3Frames(960); // 40 * 24ms = 0.96s
    assert.equal(getMp3DurationSeconds(silence), 0.96);
    const radioStyle = buildGeminiClipStyle({
      id: "t",
      title: "Radiointerview",
      contextLabel: "Kulturmagazin",
      playLimitExam: 2,
      prepSeconds: 30,
      region: "AT",
      segments: [],
    });
    assert.match(radioStyle, /österreichischem/i);
    assert.match(radioStyle, /Radiogespräch/i);
  });
});

describe("API integration tests", () => {
  let server: Server;
  let baseUrl: string;
  let tempDir: string;
  let prevCacheEnv: string | undefined;
  let dbHandle: ReturnType<typeof createApp>["db"];

  before(async () => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), "deutschdeck-test-"));
    prevCacheEnv = process.env.DEUTSCHDECK_AUDIO_CACHE_DIR;
    process.env.DEUTSCHDECK_AUDIO_CACHE_DIR = path.join(tempDir, "audio-cache");
    const dbPath = path.join(tempDir, "test.sqlite");
    const created = createApp({ dbPath });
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
    if (prevCacheEnv === undefined) {
      delete process.env.DEUTSCHDECK_AUDIO_CACHE_DIR;
    } else {
      process.env.DEUTSCHDECK_AUDIO_CACHE_DIR = prevCacheEnv;
    }
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  it("GET /api/health returns bankStats", async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      ok: boolean;
      bankStats: { exams: number; questions: number; drills: number };
    };
    assert.equal(body.ok, true);
    assert.ok(body.bankStats.exams >= 1);
    assert.ok(body.bankStats.questions >= 10);
  });

  it("GET /api/content/summary returns exams, drills, writing, speaking, and audioClips", async () => {
    const res = await fetch(`${baseUrl}/api/content/summary`);
    assert.equal(res.status, 200);
    const body = (await res.json()) as {
      exams: Array<{ id: string }>;
      drills: Array<{ id: string }>;
      writingPrompts: Array<{ id: string }>;
      speakingScenarios: Array<{ id: string }>;
      audioClips: Array<{ id: string }>;
    };
    assert.ok(body.exams.length >= 1);
    assert.ok(Array.isArray(body.drills));
    assert.ok(body.writingPrompts.length >= 1);
    assert.ok(body.speakingScenarios.length >= 1);
    assert.ok(body.audioClips.length >= 1);
  });

  it("GET /api/daily-quest and wrong answer flows into /api/mistakes", async () => {
    const qRes = await fetch(`${baseUrl}/api/daily-quest`);
    assert.equal(qRes.status, 200);
    const quest = (await qRes.json()) as {
      date: string;
      items: Array<{ question: { id: string; answer: string } }>;
      totalCount: number;
    };
    assert.ok(quest.items.length > 0);

    const first = quest.items[0].question;
    const wrongAns = first.answer.toLowerCase() === "a" ? "b" : "a";

    const aRes = await fetch(`${baseUrl}/api/daily-quest/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        questionId: first.id,
        userAnswer: wrongAns,
        timeSpentMs: 12000,
      }),
    });
    assert.equal(aRes.status, 200);
    const answerBody = (await aRes.json()) as {
      isCorrect: boolean;
      completedCount: number;
      mistakeStatus?: string;
    };
    assert.equal(answerBody.isCorrect, false);
    assert.equal(answerBody.completedCount, 1);
    assert.equal(answerBody.mistakeStatus, "active");

    const mRes = await fetch(`${baseUrl}/api/mistakes?status=active`);
    assert.equal(mRes.status, 200);
    const mistakes = (await mRes.json()) as {
      entries: Array<{ questionId: string }>;
      stats: { active: number };
    };
    assert.ok(mistakes.stats.active >= 1);
    assert.ok(mistakes.entries.some((e) => e.questionId === first.id));
  });

  it("creates, updates, and submits a mock exam session", async () => {
    const sumRes = await fetch(`${baseUrl}/api/content/summary`);
    const sum = (await sumRes.json()) as { exams: Array<{ id: string }> };
    const examId = sum.exams[0].id;

    const createRes = await fetch(`${baseUrl}/api/exams/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examId, mode: "written_mock" }),
    });
    assert.equal(createRes.status, 201);
    const session = (await createRes.json()) as { id: string; status: string };
    assert.equal(session.status, "in_progress");

    const patchRes = await fetch(`${baseUrl}/api/exams/sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ elapsedSeconds: 180, flaggedQuestionIds: ["q_flag"] }),
    });
    assert.equal(patchRes.status, 200);

    const submitRes = await fetch(`${baseUrl}/api/exams/sessions/${session.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: {}, elapsedSeconds: 200 }),
    });
    assert.equal(submitRes.status, 200);
    const submitted = (await submitRes.json()) as {
      session: { status: string };
      telcResult: { writtenMax: number; grandMax: number };
    };
    assert.equal(submitted.session.status, "completed");
    assert.equal(submitted.telcResult.writtenMax, 225);
    assert.equal(submitted.telcResult.grandMax, 300);
  });

  it("GET /api/ai/status reports gemini-helium-low and multi-engine TTS flags", async () => {
    const prevGeminiKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const res = await fetch(`${baseUrl}/api/ai/status`);
      assert.equal(res.status, 200);
      const body = (await res.json()) as {
        selectedModel: string;
        edgeTtsAvailable: boolean;
        geminiTtsAvailable: boolean;
        fishTtsAvailable: boolean;
        elevenlabsTtsAvailable: boolean;
        openaiTtsAvailable: boolean;
        customTtsAvailable: boolean;
        activeTtsProvider: string;
      };
      assert.equal(body.selectedModel, "gemini-helium-low");
      assert.equal(body.edgeTtsAvailable, true);
      assert.equal(body.geminiTtsAvailable, false);
      assert.equal(body.fishTtsAvailable, false);
      assert.equal(body.elevenlabsTtsAvailable, false);
      assert.equal(body.openaiTtsAvailable, false);
      assert.equal(body.customTtsAvailable, false);
      assert.equal(body.activeTtsProvider, "edge");
    } finally {
      if (prevGeminiKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevGeminiKey;
    }
  });

  it("PATCH /api/profile persists Voice Studio settings and POST /api/audio/clear-cache succeeds", async () => {
    const patchRes = await fetch(`${baseUrl}/api/profile`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ttsProvider: "fish",
        edgeVoiceTier: "dach_regional",
        geminiTtsModel: "gemini-3.8-flash-lite-tts",
        fishApiKey: "test-fish-key",
        fishTtsModel: "s3-pro-free",
        fishMaleVoiceId: "male-ref-1",
        fishFemaleVoiceId: "female-ref-1",
        elevenlabsApiKey: "test-el-key",
        elevenlabsTtsModel: "eleven_v4",
        openaiApiKey: "test-oa-key",
        customTtsUrl: "http://127.0.0.1:8880/v1/audio/speech",
        customTtsModel: "kokoro",
        customTtsVoice: "dm_bernd",
        customTtsVoiceFemale: "df_eva",
      }),
    });
    assert.equal(patchRes.status, 200);
    const patched = (await patchRes.json()) as {
      profile: { ttsProvider: string };
      settings: {
        edgeVoiceTier: string;
        geminiTtsModel: string;
        fishTtsModel: string;
        fishMaleVoiceId: string;
        fishFemaleVoiceId: string;
        hasFishKey: boolean;
        elevenlabsTtsModel: string;
        hasElevenlabsKey: boolean;
        hasOpenaiKey: boolean;
        customTtsUrl: string;
        customTtsModel: string;
        customTtsVoice: string;
        customTtsVoiceFemale: string;
      };
    };
    assert.equal(patched.profile.ttsProvider, "fish");
    assert.equal(patched.settings.edgeVoiceTier, "dach_regional");
    assert.equal(patched.settings.geminiTtsModel, "gemini-3.8-flash-lite-tts");
    assert.equal(patched.settings.fishTtsModel, "s3-pro-free");
    assert.equal(patched.settings.fishMaleVoiceId, "male-ref-1");
    assert.equal(patched.settings.fishFemaleVoiceId, "female-ref-1");
    assert.equal(patched.settings.hasFishKey, true);
    assert.equal(patched.settings.elevenlabsTtsModel, "eleven_v4");
    assert.equal(patched.settings.hasElevenlabsKey, true);
    assert.equal(patched.settings.hasOpenaiKey, true);
    assert.equal(patched.settings.customTtsUrl, "http://127.0.0.1:8880/v1/audio/speech");
    assert.equal(patched.settings.customTtsModel, "kokoro");
    assert.equal(patched.settings.customTtsVoice, "dm_bernd");
    assert.equal(patched.settings.customTtsVoiceFemale, "df_eva");

    const clearRes = await fetch(`${baseUrl}/api/audio/clear-cache`, { method: "POST" });
    assert.equal(clearRes.status, 200);
    const cleared = (await clearRes.json()) as { ok: boolean; deletedFiles: number };
    assert.equal(cleared.ok, true);
    assert.equal(typeof cleared.deletedFiles, "number");

    const badMentorRes = await fetch(`${baseUrl}/api/ai/ask-mentor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question: "" }),
    });
    assert.equal(badMentorRes.status, 400);
  });

  it("streams large static JS/CSS assets with gzip without deadlocking on backpressure", async () => {
    const assetsDir = path.resolve(process.cwd(), "dist", "assets");
    if (!fs.existsSync(assetsDir)) return;
    const files = fs
      .readdirSync(assetsDir)
      .filter((name) => name.endsWith(".js") || name.endsWith(".css"))
      .map((name) => ({ name, size: fs.statSync(path.join(assetsDir, name)).size }))
      .filter((f) => f.size > 65536)
      .sort((a, b) => b.size - a.size)
      .slice(0, 3);
    assert.ok(files.length > 0, "Expected at least one large built asset > 64KB in dist/assets");

    const zlib = await import("node:zlib");
    for (const file of files) {
      const diskBytes = fs.readFileSync(path.join(assetsDir, file.name));
      const res = await fetch(`${baseUrl}/assets/${file.name}`, {
        headers: { "Accept-Encoding": "gzip, deflate, br" },
        signal: AbortSignal.timeout(5000),
      });
      assert.equal(res.status, 200, `${file.name} status`);
      assert.equal(res.headers.get("content-encoding"), "gzip", `${file.name} gzip header`);
      // Node fetch auto-decompresses gzip responses; verify bytes match disk content exactly
      const bodyBytes = Buffer.from(await res.arrayBuffer());
      assert.equal(bodyBytes.length, diskBytes.length, `${file.name} byte length`);
      assert.ok(bodyBytes.equals(diskBytes), `${file.name} payload equality`);
    }

    // Also verify raw deflate streaming via node:http (without auto-decompression)
    const http = await import("node:http");
    const target = files[0];
    const diskBytes = fs.readFileSync(path.join(assetsDir, target.name));
    const rawCompressed = await new Promise<Buffer>((resolve, reject) => {
      const req = http.get(
        `${baseUrl}/assets/${target.name}`,
        { headers: { "Accept-Encoding": "deflate" }, timeout: 5000 },
        (res) => {
          assert.equal(res.statusCode, 200);
          assert.equal(res.headers["content-encoding"], "deflate");
          const chunks: Buffer[] = [];
          res.on("data", (c: Buffer) => chunks.push(c));
          res.on("end", () => resolve(Buffer.concat(chunks)));
          res.on("error", reject);
        },
      );
      req.on("timeout", () => req.destroy(new Error("deflate static stream timed out")));
      req.on("error", reject);
    });
    assert.ok(zlib.inflateSync(rawCompressed).equals(diskBytes), `${target.name} deflate equality`);
  });

  it("enforces backup secret redaction, key preservation, and column allowlist (400)", async () => {
    setAppSetting(dbHandle, "gemini_api_key", "secret-test-key-123");
    const exportRes = await fetch(`${baseUrl}/api/backup`);
    assert.equal(exportRes.status, 200);
    const backup = (await exportRes.json()) as {
      app_settings: Array<{ key: string; value: string }>;
    };
    assert.ok(
      !backup.app_settings.some((row) => /api_key/i.test(row.key) && row.value),
      "Backup must redact API keys",
    );

    const injectRes = await fetch(`${baseUrl}/api/backup/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ generated_sets: [{ "id) VALUES (1); --": 1 }] }),
    });
    assert.equal(injectRes.status, 400);

    const importRes = await fetch(`${baseUrl}/api/backup/import`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(backup),
    });
    assert.equal(importRes.status, 200);
    assert.equal(getAppSettings(dbHandle).geminiApiKey, "secret-test-key-123");
  });

  it("blocks cross-origin API requests while allowing same-origin", async () => {
    const evilOrigin = "https://evil.example";
    const preflight = await fetch(`${baseUrl}/api/ai/ask-mentor-stream`, {
      method: "OPTIONS",
      headers: {
        Origin: evilOrigin,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type",
      },
    });
    assert.equal(preflight.status, 403);
    assert.equal(preflight.headers.get("access-control-allow-origin"), null);

    const postRes = await fetch(`${baseUrl}/api/audio/clear-cache`, {
      method: "POST",
      headers: { Origin: evilOrigin },
    });
    assert.equal(postRes.status, 403);

    const backupRes = await fetch(`${baseUrl}/api/backup`, {
      headers: { Origin: evilOrigin },
    });
    assert.equal(backupRes.status, 403);

    const sameRes = await fetch(`${baseUrl}/api/ai/cancel`, {
      method: "POST",
      headers: { Origin: baseUrl },
    });
    assert.equal(sameRes.status, 200);
  });

  it("returns 4xx for invalid upload/JSON/media and 200 for SPA fallback", async () => {
    const emptyUpload = await fetch(`${baseUrl}/api/ai/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    assert.equal(emptyUpload.status, 400);

    const exeUpload = await fetch(`${baseUrl}/api/ai/upload`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "x.exe", dataBase64: "QUJD" }),
    });
    assert.equal(exeUpload.status, 400);

    const badJson = await fetch(`${baseUrl}/api/attempts`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad",
    });
    assert.equal(badJson.status, 400);

    const badMedia = await fetch(`${baseUrl}/api/ai/media/%E0%A4%A`);
    assert.ok(badMedia.status === 400 || badMedia.status === 404, `got ${badMedia.status}`);

    const spa = await fetch(`${baseUrl}/journey`);
    assert.equal(spa.status, 200);
    const html = await spa.text();
    assert.match(html, /<html/i);
  });

  it("prevents double-submit / post-submit mutation on exams and double XP on daily quest", async () => {
    const sumRes = await fetch(`${baseUrl}/api/content/summary`);
    const sum = (await sumRes.json()) as { exams: Array<{ id: string }> };
    const createRes = await fetch(`${baseUrl}/api/exams/sessions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ examId: sum.exams[0].id, mode: "written_mock" }),
    });
    const session = (await createRes.json()) as { id: string };
    const sub1 = await fetch(`${baseUrl}/api/exams/sessions/${session.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: {}, elapsedSeconds: 10 }),
    });
    assert.equal(sub1.status, 200);

    const sub2 = await fetch(`${baseUrl}/api/exams/sessions/${session.id}/submit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ answers: {}, elapsedSeconds: 10 }),
    });
    assert.equal(sub2.status, 409);

    const patchAfter = await fetch(`${baseUrl}/api/exams/sessions/${session.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ elapsedSeconds: 99 }),
    });
    assert.equal(patchAfter.status, 409);

    // Daily quest item answered earlier in suite should be idempotent on re-answer
    const quest = (await (await fetch(`${baseUrl}/api/daily-quest`)).json()) as {
      items: Array<{ answered?: boolean; question: { id: string; answer: string } }>;
    };
    const already = quest.items.find((i) => i.answered);
    assert.ok(already);
    const dashBefore = (await (await fetch(`${baseUrl}/api/dashboard`)).json()) as {
      totalXp: number;
      today: { questionsAnswered: number };
    };
    const replay = await fetch(`${baseUrl}/api/daily-quest/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId: already.question.id, userAnswer: already.question.answer }),
    });
    assert.equal(replay.status, 200);
    const replayData = (await replay.json()) as { alreadyAnswered?: boolean };
    assert.equal(replayData.alreadyAnswered, true);
    const dashAfter = (await (await fetch(`${baseUrl}/api/dashboard`)).json()) as {
      totalXp: number;
      today: { questionsAnswered: number };
    };
    assert.equal(dashAfter.totalXp, dashBefore.totalXp);
    assert.equal(dashAfter.today.questionsAnswered, dashBefore.today.questionsAnswered);
  });

  it("serves pre-bundled Gemini 3.8 audio clips immediately with zero network wait", async () => {
    const sampleClipId = "dh-t1-01-clip1";
    const bundledMetaPath = path.resolve(process.cwd(), "public", "audio", `${sampleClipId}.json`);
    if (!fs.existsSync(bundledMetaPath)) return;
    const bundledMeta = JSON.parse(fs.readFileSync(bundledMetaPath, "utf8")) as { provider?: string };
    if (bundledMeta.provider !== "gemini") return;

    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      // Earlier test in this suite sets ttsProvider="fish" with a fake key; reset to default "gemini"
      const resetRes = await fetch(`${baseUrl}/api/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ttsProvider: "gemini", fishApiKey: "", speechRate: "+0%" }),
      });
      assert.equal(resetRes.status, 200);

      const t0 = Date.now();
      const metaRes = await fetch(`${baseUrl}/api/audio/${sampleClipId}/meta`);
      assert.equal(metaRes.status, 200);
      const meta = (await metaRes.json()) as { provider: string; format: string };
      assert.equal(meta.provider, "gemini");
      assert.equal(meta.format, "mp3");

      const audioRes = await fetch(`${baseUrl}/api/audio/${sampleClipId}`);
      assert.equal(audioRes.status, 200);
      const ct = audioRes.headers.get("content-type") ?? "";
      assert.match(ct, /audio\/mpeg/i);
      const buf = Buffer.from(await audioRes.arrayBuffer());
      assert.ok(buf.length > 5000);
      assert.ok(Date.now() - t0 < 500, `Expected instant bundled response, took ${Date.now() - t0}ms`);
    } finally {
      if (prevKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = prevKey;
    }
  });
});
