import fs from "node:fs";
import path from "node:path";
import {
  ALL_DRILLS,
  ALL_SPEAKING_SCENARIOS,
  ALL_WRITING_PROMPTS,
  MOCK_EXAMS,
} from "../data/bank/index.ts";
import { CHEAT_TOPICS } from "../src/data/cheatSheet/index.ts";

export interface VisualSpecItem {
  key: string; // unique catalog lookup key
  category:
    | "exam"
    | "speaking"
    | "writing"
    | "grammar"
    | "drill_lt3"
    | "passage_lt2"
    | "passage_lt1"
    | "passage_sb"
    | "ad_lt3"
    | "audio";
  slice: 1 | 2 | 3 | 4;
  outputPath: string; // relative to public/
  width: number;
  height: number;
  aspectRatio: "16:9" | "3:2";
  model: "gemini-nano-banana-2.1" | "gemini-3.1-flash-lite-image";
  title: string;
  context: string;
  extra?: Record<string, string | number>;
}

function snippet(text: string | undefined, max = 380): string {
  if (!text) return "";
  return text.replace(/\s+/g, " ").trim().slice(0, max);
}

const specs: VisualSpecItem[] = [];

// ── Slice 1: Exams (6) + Speaking P2 & P3 (36) + Writing (18) + Grammar (16) = 76 ──
for (const exam of MOCK_EXAMS) {
  specs.push({
    key: exam.id,
    category: "exam",
    slice: 1,
    outputPath: `visuals/exams/${exam.id}.webp`,
    width: 800,
    height: 450,
    aspectRatio: "16:9",
    model: "gemini-nano-banana-2.1",
    title: exam.titleDe,
    context: snippet(
      `${exam.subtitleEn}. Reading article: ${exam.lesenT2.article.title ?? ""}. Writing: ${exam.schreiben.title}. Speaking: ${exam.sprechen.part2.topicDe}; ${exam.sprechen.part3.taskDe}.`,
    ),
  });
}

for (const sc of ALL_SPEAKING_SCENARIOS) {
  specs.push({
    key: `${sc.id}-p2`,
    category: "speaking",
    slice: 1,
    outputPath: `visuals/speaking/${sc.id}-p2.webp`,
    width: 800,
    height: 450,
    aspectRatio: "16:9",
    model: "gemini-nano-banana-2.1",
    title: `Sprechen T2: ${sc.part2.topicDe}`,
    context: snippet(
      `Card A (${sc.part2.candidateACard.authorRole}): ${sc.part2.candidateACard.statementDe} | Card B (${sc.part2.candidateBCard.authorRole}): ${sc.part2.candidateBCard.statementDe}`,
    ),
    extra: { scenarioId: sc.id, part: 2 },
  });
  specs.push({
    key: `${sc.id}-p3`,
    category: "speaking",
    slice: 1,
    outputPath: `visuals/speaking/${sc.id}-p3.webp`,
    width: 800,
    height: 450,
    aspectRatio: "16:9",
    model: "gemini-nano-banana-2.1",
    title: `Sprechen T3: ${sc.part3.taskDe}`,
    context: snippet(`${sc.part3.situationDe} Points: ${sc.part3.checklistDe.join("; ")}`),
    extra: { scenarioId: sc.id, part: 3 },
  });
}

for (const wp of ALL_WRITING_PROMPTS) {
  specs.push({
    key: wp.id,
    category: "writing",
    slice: 1,
    outputPath: `visuals/writing/${wp.id}.webp`,
    width: 800,
    height: 450,
    aspectRatio: "16:9",
    model: "gemini-nano-banana-2.1",
    title: wp.title,
    context: snippet(`[${wp.register}] ${wp.contextDe} ${wp.stimulusTextDe}`),
  });
}

for (const topic of CHEAT_TOPICS) {
  specs.push({
    key: topic.id,
    category: "grammar",
    slice: 1,
    outputPath: `visuals/grammar/${topic.id}.webp`,
    width: 800,
    height: 450,
    aspectRatio: "16:9",
    model: "gemini-nano-banana-2.1",
    title: `${topic.titleDe} (${topic.titleEn})`,
    context: snippet(`${topic.overview.en} Rules: ${topic.rules.map((r) => r.title).join(", ")}`),
  });
}

// ── Slice 2: Practice Drills — Lesen T1 (30) + Lesen T2 (6) + Lesen T3 covers (4) + Lesen T3 ads (48) + SB T1/T2 (16) = 104 ──
for (const drill of ALL_DRILLS) {
  const b = drill.block;
  if (b.subtest === "lesen_t1") {
    for (const t of b.texts) {
      specs.push({
        key: t.id,
        category: "passage_lt1",
        slice: 2,
        outputPath: `visuals/passages/${t.id}.webp`,
        width: 768,
        height: 432,
        aspectRatio: "16:9",
        model: "gemini-3.1-flash-lite-image",
        title: `${drill.title} — ${t.label ?? t.id}`,
        context: snippet(t.body),
        extra: { drillId: drill.id },
      });
    }
  } else if (b.subtest === "lesen_t2") {
    specs.push({
      key: b.article.id,
      category: "passage_lt2",
      slice: 2,
      outputPath: `visuals/passages/${b.article.id}.webp`,
      width: 800,
      height: 450,
      aspectRatio: "16:9",
      model: "gemini-nano-banana-2.1",
      title: b.article.title ?? drill.title,
      context: snippet(b.article.body),
      extra: { drillId: drill.id },
    });
  } else if (b.subtest === "lesen_t3") {
    specs.push({
      key: drill.id,
      category: "drill_lt3",
      slice: 2,
      outputPath: `visuals/drills/${drill.id}.webp`,
      width: 768,
      height: 432,
      aspectRatio: "16:9",
      model: "gemini-nano-banana-2.1",
      title: drill.title,
      context: snippet(`Classified ads bulletin board: ${b.ads.map((a) => a.title || a.body.slice(0, 35)).join(" | ")}`),
    });
    for (const ad of b.ads) {
      specs.push({
        key: ad.id,
        category: "ad_lt3",
        slice: 2,
        outputPath: `visuals/passages/${ad.id}.webp`,
        width: 512,
        height: 342,
        aspectRatio: "3:2",
        model: "gemini-3.1-flash-lite-image",
        title: ad.title ?? `Anzeige ${ad.label ?? ad.id}`,
        context: snippet(ad.body, 280),
        extra: { drillId: drill.id, label: ad.label ?? "" },
      });
    }
  } else if (b.subtest === "sprachbausteine_t1" || b.subtest === "sprachbausteine_t2") {
    specs.push({
      key: b.letter.id,
      category: "passage_sb",
      slice: 2,
      outputPath: `visuals/passages/${b.letter.id}.webp`,
      width: 768,
      height: 432,
      aspectRatio: "16:9",
      model: "gemini-3.1-flash-lite-image",
      title: drill.title,
      context: snippet(b.letter.body.replace(/___\d+___/g, "...")),
      extra: { drillId: drill.id },
    });
  }
}

// ── Slice 3: All Audio Clips — Practice (64) + Exam (66) = 130 ──
for (const drill of ALL_DRILLS) {
  const b = drill.block;
  if (b.subtest === "hoeren_t1" || b.subtest === "hoeren_t3") {
    for (const clip of b.clips) {
      specs.push({
        key: clip.id,
        category: "audio",
        slice: 3,
        outputPath: `visuals/audio/${clip.id}.webp`,
        width: 768,
        height: 432,
        aspectRatio: "16:9",
        model: "gemini-3.1-flash-lite-image",
        title: clip.title,
        context: snippet(`[${clip.region}] ${clip.contextLabel}: ${clip.segments.map((s) => s.text).join(" ")}`),
        extra: { drillId: drill.id, region: clip.region },
      });
    }
  } else if (b.subtest === "hoeren_t2") {
    const clip = b.clip;
    specs.push({
      key: clip.id,
      category: "audio",
      slice: 3,
      outputPath: `visuals/audio/${clip.id}.webp`,
      width: 768,
      height: 432,
      aspectRatio: "16:9",
      model: "gemini-3.1-flash-lite-image",
      title: clip.title,
      context: snippet(`[${clip.region}] ${clip.contextLabel}: ${clip.segments.map((s) => s.text).join(" ")}`),
      extra: { drillId: drill.id, region: clip.region },
    });
  }
}

for (const exam of MOCK_EXAMS) {
  const clips = [...exam.hoerenT1.clips, exam.hoerenT2.clip, ...exam.hoerenT3.clips];
  for (const clip of clips) {
    specs.push({
      key: clip.id,
      category: "audio",
      slice: 3,
      outputPath: `visuals/audio/${clip.id}.webp`,
      width: 768,
      height: 432,
      aspectRatio: "16:9",
      model: "gemini-3.1-flash-lite-image",
      title: clip.title,
      context: snippet(`[${clip.region}] ${clip.contextLabel}: ${clip.segments.map((s) => s.text).join(" ")}`),
      extra: { examId: exam.id, region: clip.region },
    });
  }
}

// ── Slice 4: Exam Passages — Lesen T1 (30) + Lesen T2 (6) + Lesen T3 covers (6) + SB T1/T2 (12) = 54 ──
for (const exam of MOCK_EXAMS) {
  for (const t of exam.lesenT1.texts) {
    specs.push({
      key: t.id,
      category: "passage_lt1",
      slice: 4,
      outputPath: `visuals/passages/${t.id}.webp`,
      width: 768,
      height: 432,
      aspectRatio: "16:9",
      model: "gemini-3.1-flash-lite-image",
      title: `${exam.titleDe} — ${t.label ?? t.id}`,
      context: snippet(t.body),
      extra: { examId: exam.id },
    });
  }
  specs.push({
    key: exam.lesenT2.article.id,
    category: "passage_lt2",
    slice: 4,
    outputPath: `visuals/passages/${exam.lesenT2.article.id}.webp`,
    width: 800,
    height: 450,
    aspectRatio: "16:9",
    model: "gemini-nano-banana-2.1",
    title: exam.lesenT2.article.title ?? `${exam.titleDe} Lesen T2`,
    context: snippet(exam.lesenT2.article.body),
    extra: { examId: exam.id },
  });
  specs.push({
    key: exam.lesenT3.id,
    category: "drill_lt3",
    slice: 4,
    outputPath: `visuals/drills/${exam.lesenT3.id}.webp`,
    width: 768,
    height: 432,
    aspectRatio: "16:9",
    model: "gemini-nano-banana-2.1",
    title: `${exam.titleDe} — Lesen T3 Anzeigen`,
    context: snippet(`Classified ads bulletin board: ${exam.lesenT3.ads.map((a) => a.title || a.body.slice(0, 35)).join(" | ")}`),
    extra: { examId: exam.id },
  });
  specs.push({
    key: exam.sprachbausteineT1.letter.id,
    category: "passage_sb",
    slice: 4,
    outputPath: `visuals/passages/${exam.sprachbausteineT1.letter.id}.webp`,
    width: 768,
    height: 432,
    aspectRatio: "16:9",
    model: "gemini-3.1-flash-lite-image",
    title: `${exam.titleDe} — Sprachbausteine T1`,
    context: snippet(exam.sprachbausteineT1.letter.body.replace(/___\d+___/g, "...")),
    extra: { examId: exam.id },
  });
  specs.push({
    key: exam.sprachbausteineT2.letter.id,
    category: "passage_sb",
    slice: 4,
    outputPath: `visuals/passages/${exam.sprachbausteineT2.letter.id}.webp`,
    width: 768,
    height: 432,
    aspectRatio: "16:9",
    model: "gemini-3.1-flash-lite-image",
    title: `${exam.titleDe} — Sprachbausteine T2`,
    context: snippet(exam.sprachbausteineT2.letter.body.replace(/___\d+___/g, "...")),
    extra: { examId: exam.id },
  });
}

// Verify uniqueness
const seen = new Set<string>();
const dupes: string[] = [];
for (const s of specs) {
  if (seen.has(s.key)) dupes.push(s.key);
  seen.add(s.key);
}
if (dupes.length > 0) {
  console.error("Duplicate visual keys found:", dupes);
  process.exit(1);
}

const outDir = path.resolve("scripts/visual-prompts");
fs.mkdirSync(outDir, { recursive: true });

fs.writeFileSync(
  path.resolve("scripts/.tmp-visual-source.json"),
  JSON.stringify(specs, null, 2),
  "utf8",
);

const bySlice: Record<number, VisualSpecItem[]> = { 1: [], 2: [], 3: [], 4: [] };
for (const s of specs) bySlice[s.slice].push(s);

for (const n of [1, 2, 3, 4] as const) {
  fs.writeFileSync(
    path.resolve(`scripts/.tmp-visual-source-slice-${n}.json`),
    JSON.stringify(bySlice[n], null, 2),
    "utf8",
  );
}

const byCat: Record<string, number> = {};
for (const s of specs) byCat[s.category] = (byCat[s.category] ?? 0) + 1;

console.log(`Exported ${specs.length} visual specs.`);
console.table(byCat);
console.log("Slices:", {
  1: bySlice[1].length,
  2: bySlice[2].length,
  3: bySlice[3].length,
  4: bySlice[4].length,
});
