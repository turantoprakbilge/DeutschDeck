import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  ALL_AUDIO_CLIPS,
  ALL_DRILLS,
  ALL_SPEAKING_SCENARIOS,
  ALL_WRITING_PROMPTS,
  MOCK_EXAMS,
} from "../data/bank/index.ts";
import { CHEAT_TOPICS } from "../src/data/cheatSheet/index.ts";
import {
  AUDIO_VISUALS,
  DRILL_VISUALS,
  EXAM_VISUALS,
  GRAMMAR_VISUALS,
  PASSAGE_VISUALS,
  SPEAKING_VISUALS,
  WRITING_VISUALS,
  type VisualEntry,
} from "../src/data/visualCatalog.ts";

function assertValidWebp(entry: VisualEntry, label: string) {
  const abs = path.resolve("public", entry.path);
  assert.ok(fs.existsSync(abs), `Missing WebP file for ${label}: ${abs}`);
  const st = fs.statSync(abs);
  assert.ok(st.size > 2048, `WebP file too small (${st.size} bytes) for ${label}: ${entry.path}`);
  const buf = Buffer.alloc(12);
  const fd = fs.openSync(abs, "r");
  fs.readSync(fd, buf, 0, 12, 0);
  fs.closeSync(fd);
  assert.equal(buf.toString("ascii", 0, 4), "RIFF", `Invalid RIFF header for ${label}: ${entry.path}`);
  assert.equal(buf.toString("ascii", 8, 12), "WEBP", `Invalid WEBP header for ${label}: ${entry.path}`);
  assert.ok(entry.captionDe.trim().length > 0, `Missing captionDe for ${label}`);
  assert.ok(entry.captionEn.trim().length > 0, `Missing captionEn for ${label}`);
  assert.ok(entry.alt.trim().length > 0, `Missing alt for ${label}`);
}

describe("DeutschDeck visual catalog integrity & 100% coverage", () => {
  it("covers all 6 mock exam covers with valid WebP files", () => {
    for (const exam of MOCK_EXAMS) {
      const e = EXAM_VISUALS[exam.id];
      assert.ok(e, `Missing exam visual for ${exam.id}`);
      assertValidWebp(e, `exam:${exam.id}`);
    }
  });

  it("covers all 18 speaking scenarios (both Part 2 and Part 3 = 36 visuals)", () => {
    for (const sc of ALL_SPEAKING_SCENARIOS) {
      for (const part of [2, 3] as const) {
        const key = `${sc.id}-p${part}`;
        const e = SPEAKING_VISUALS[key];
        assert.ok(e, `Missing speaking visual for ${key}`);
        assertValidWebp(e, `speaking:${key}`);
      }
    }
  });

  it("covers all 18 writing prompts", () => {
    for (const wp of ALL_WRITING_PROMPTS) {
      const e = WRITING_VISUALS[wp.id];
      assert.ok(e, `Missing writing visual for ${wp.id}`);
      assertValidWebp(e, `writing:${wp.id}`);
    }
  });

  it("covers all 16 grammar cheat sheet topics", () => {
    for (const t of CHEAT_TOPICS) {
      const e = GRAMMAR_VISUALS[t.id];
      assert.ok(e, `Missing grammar visual for ${t.id}`);
      assertValidWebp(e, `grammar:${t.id}`);
    }
  });

  it("covers all 48 drills and all 6 exam Lesen T3 bulletin covers", () => {
    for (const d of ALL_DRILLS) {
      const e = DRILL_VISUALS[d.id];
      assert.ok(e, `Missing drill cover visual for ${d.id}`);
      assertValidWebp(e, `drill:${d.id}`);
      assert.ok(DRILL_VISUALS[d.block.id], `Missing block alias for ${d.block.id}`);
    }
    for (const exam of MOCK_EXAMS) {
      const e = DRILL_VISUALS[exam.lesenT3.id];
      assert.ok(e, `Missing exam Lesen T3 cover for ${exam.lesenT3.id}`);
      assertValidWebp(e, `exam-lt3:${exam.lesenT3.id}`);
    }
  });

  it("covers all 100 passages and all 48 practice Lesen T3 ads", () => {
    let checkedPassages = 0;
    let checkedAds = 0;
    for (const d of ALL_DRILLS) {
      const b = d.block;
      if (b.subtest === "lesen_t1") {
        for (const t of b.texts) {
          assert.ok(PASSAGE_VISUALS[t.id], `Missing passage visual for ${t.id}`);
          assertValidWebp(PASSAGE_VISUALS[t.id], `passage:${t.id}`);
          checkedPassages += 1;
        }
      } else if (b.subtest === "lesen_t2") {
        assert.ok(PASSAGE_VISUALS[b.article.id], `Missing article visual for ${b.article.id}`);
        assertValidWebp(PASSAGE_VISUALS[b.article.id], `article:${b.article.id}`);
        checkedPassages += 1;
      } else if (b.subtest === "lesen_t3") {
        for (const ad of b.ads) {
          assert.ok(PASSAGE_VISUALS[ad.id], `Missing ad visual for ${ad.id}`);
          assertValidWebp(PASSAGE_VISUALS[ad.id], `ad:${ad.id}`);
          checkedAds += 1;
        }
      } else if (b.subtest === "sprachbausteine_t1" || b.subtest === "sprachbausteine_t2") {
        assert.ok(PASSAGE_VISUALS[b.letter.id], `Missing letter visual for ${b.letter.id}`);
        assertValidWebp(PASSAGE_VISUALS[b.letter.id], `letter:${b.letter.id}`);
        checkedPassages += 1;
      }
    }
    for (const exam of MOCK_EXAMS) {
      for (const t of exam.lesenT1.texts) {
        assert.ok(PASSAGE_VISUALS[t.id], `Missing exam passage visual for ${t.id}`);
        assertValidWebp(PASSAGE_VISUALS[t.id], `exam-passage:${t.id}`);
        checkedPassages += 1;
      }
      for (const p of [
        exam.lesenT2.article,
        exam.sprachbausteineT1.letter,
        exam.sprachbausteineT2.letter,
      ]) {
        assert.ok(PASSAGE_VISUALS[p.id], `Missing exam passage visual for ${p.id}`);
        assertValidWebp(PASSAGE_VISUALS[p.id], `exam-passage:${p.id}`);
        checkedPassages += 1;
      }
    }
    assert.equal(checkedPassages, 100, `Expected 100 passages, verified ${checkedPassages}`);
    assert.equal(checkedAds, 48, `Expected 48 practice Lesen T3 ads, verified ${checkedAds}`);
  });

  it("covers all 130 audio clips", () => {
    for (const clip of ALL_AUDIO_CLIPS) {
      const e = AUDIO_VISUALS[clip.id];
      assert.ok(e, `Missing audio visual for ${clip.id}`);
      assertValidWebp(e, `audio:${clip.id}`);
    }
  });
});
