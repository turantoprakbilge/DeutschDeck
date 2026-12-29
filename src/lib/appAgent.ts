import {
  AGENT_TOOLS,
  isConfirmTool,
  validateAgentToolCall,
  type AgentCheatTopicId,
  type AgentStudioTab,
  type AgentToolCall,
  type AgentToolResult,
  type AgentViewId,
  type AppStateSnapshot,
} from "../../shared/agent-tools.ts";
import { CHEAT_TOPICS } from "../data/cheatSheet/index.ts";
import {
  loadCheatSheetProgress,
  markFlashcard as markFlashcardProgress,
  saveCheatSheetProgress,
  speakGerman,
  toggleBookmark as toggleBookmarkProgress,
} from "./cheatSheetProgress.ts";
import { IS_STATIC_MODE, api, type ContentSummary, type DashboardResponse } from "./api.ts";
import { emitAppAction } from "./actionBus.ts";
import type { AppLang } from "./i18n.tsx";
import type { ThemeStyle } from "./themeStyle.tsx";
import type {
  GeneratedSet,
  GrammarTag,
  MistakeStatus,
  ObjectiveSubtestId,
  SubtestId,
  ThemeId,
  TtsProvider,
} from "../../shared/types.ts";
import { setStudyVisualsEnabled } from "./visualPrefs.ts";

export interface AppAgentContext {
  lang: AppLang;
  view: AgentViewId;
  studioTab: AgentStudioTab;
  theme: ThemeId;
  themeStyle: ThemeStyle;
  dashboard: DashboardResponse | null;
  content: ContentSummary | null;
  setLang: (lang: AppLang) => void;
  applyTheme: (theme: ThemeId) => void;
  setThemeStyle: (style: ThemeStyle) => void;
  applyDesignPreset: (preset: "modern" | "classic" | "lotr") => void;
  refreshDashboard: () => void;
  onStartGeneratedSet?: (set: GeneratedSet) => void | Promise<void>;
  onLaunchDrill?: (drillId: string) => void | Promise<void>;
}

const VIEW_LABELS: Record<AgentViewId, { tr: string; en: string }> = {
  map: { tr: "Genel Bakış", en: "Overview" },
  daily: { tr: "Günlük Pratik", en: "Daily Practice" },
  exams: { tr: "Deneme Sınavları", en: "Mock Exams" },
  studio: { tr: "Pratik Stüdyosu", en: "Practice Studio" },
  cheatsheet: { tr: "Gramer Özeti", en: "Cheat Sheet" },
  mistakes: { tr: "Hata Defteri", en: "Mistake Ledger" },
};

const STUDIO_TAB_LABELS: Record<AgentStudioTab, { tr: string; en: string }> = {
  lesen: { tr: "Leseverstehen", en: "Leseverstehen" },
  sprachbausteine: { tr: "Sprachbausteine", en: "Sprachbausteine" },
  hoeren: { tr: "Hörverstehen", en: "Hörverstehen" },
  schreiben: { tr: "Schreiben", en: "Schreiben" },
  sprechen: { tr: "Sprechen", en: "Sprechen" },
};

export function buildLiveAppSnapshot(ctx: AppAgentContext): AppStateSnapshot {
  const dash = ctx.dashboard;
  const cs = loadCheatSheetProgress();
  const designRaw =
    typeof window !== "undefined"
      ? window.localStorage.getItem("deutschdeck-design")
      : "modern";
  const design: "modern" | "classic" | "lotr" =
    ctx.themeStyle === "lotr"
      ? "lotr"
      : designRaw === "classic"
        ? "classic"
        : "modern";

  const lesenAvg = dash
    ? ((dash.masteryBySubtest.lesen_t1?.percentage ?? 0) +
        (dash.masteryBySubtest.lesen_t2?.percentage ?? 0) +
        (dash.masteryBySubtest.lesen_t3?.percentage ?? 0)) /
      3
    : 0;
  const sbAvg = dash
    ? ((dash.masteryBySubtest.sprachbausteine_t1?.percentage ?? 0) +
        (dash.masteryBySubtest.sprachbausteine_t2?.percentage ?? 0)) /
      2
    : 0;
  const hoerenAvg = dash
    ? ((dash.masteryBySubtest.hoeren_t1?.percentage ?? 0) +
        (dash.masteryBySubtest.hoeren_t2?.percentage ?? 0) +
        (dash.masteryBySubtest.hoeren_t3?.percentage ?? 0)) /
      3
    : 0;
  const schreibenAvg = dash?.masteryBySubtest.schreiben?.percentage ?? 0;
  const sprechenAvg = dash?.masteryBySubtest.sprechen?.percentage ?? 0;

  const readinessWritten = dash?.latestResult
    ? dash.latestResult.writtenTotal
    : Math.round((lesenAvg / 100) * 75 + (sbAvg / 100) * 30 + (hoerenAvg / 100) * 75 + (schreibenAvg / 100) * 45);
  const readinessOral = dash?.latestResult?.oralTotal ?? Math.round((sprechenAvg / 100) * 75);

  return {
    view: ctx.view,
    studioTab: ctx.studioTab,
    lang: ctx.lang,
    theme: ctx.theme,
    themeStyle: ctx.themeStyle,
    design,
    platform: IS_STATIC_MODE ? "mobile" : "desktop",
    displayName: dash?.profile.displayName,
    streakDays: dash?.streakDays ?? 0,
    totalXp: dash?.totalXp ?? 0,
    examDate: dash?.profile.examDate ?? null,
    daysUntilExam: dash?.daysUntilExam ?? null,
    dailyGoalMinutes: dash?.profile.dailyGoalMinutes ?? 10,
    activeMistakeCount: dash?.activeMistakeCount ?? 0,
    dueReviewCount: dash?.dueReviewCount ?? 0,
    completedMockExams: dash?.completedMockExams ?? 0,
    totalMockExams: ctx.content?.exams?.length ?? 6,
    readinessWritten,
    readinessOral,
    weakGrammarTags: dash?.weakestGrammarTags.slice(0, 6).map((w) => w.tag) ?? [],
    bookmarkedRuleCount: cs.bookmarkedRuleIds.length,
    masteredFlashcardCount: cs.masteredFlashcardIds.length,
  };
}

export function getAgentToolLabel(toolName: string, lang: AppLang): string {
  const def = AGENT_TOOLS.find((t) => t.name === toolName);
  if (!def) return toolName;
  return lang === "tr" ? def.labelTr : def.labelEn;
}

export function describeConfirmAction(call: AgentToolCall, lang: AppLang): {
  title: string;
  body: string;
} {
  if (call.name === "delete_mistake") {
    const qId = String(call.args.questionId ?? "");
    return lang === "tr"
      ? {
          title: "Hata Kaydını Silmeyi Onayla",
          body: `"${qId}" kaydı Hata Defteri'nden kalıcı olarak silinecek. Devam etmek istiyor musun?`,
        }
      : {
          title: "Confirm Mistake Deletion",
          body: `Entry "${qId}" will be permanently deleted from your Mistake Ledger. Do you want to continue?`,
        };
  }
  if (call.name === "reset_progress") {
    const reason = typeof call.args.reason === "string" && call.args.reason.trim() ? ` (${call.args.reason.trim()})` : "";
    return lang === "tr"
      ? {
          title: "Tüm İlerlemeyi Sıfırlamayı Onayla",
          body: `Tüm deneme sınavları, denemeler, seri, XP ve hata kayıtları kalıcı olarak silinecek${reason}. Bu işlem geri alınamaz.`,
        }
      : {
          title: "Confirm Full Progress Reset",
          body: `All mock exams, attempts, streak, XP, and mistake records will be permanently erased${reason}. This cannot be undone.`,
        };
  }
  return lang === "tr"
    ? { title: "İşlemi Onayla", body: `${call.name} çalıştırılsın mı?` }
    : { title: "Confirm Action", body: `Execute ${call.name}?` };
}

export async function executeAgentTool(
  call: AgentToolCall,
  ctx: AppAgentContext,
  options?: { confirmed?: boolean },
): Promise<AgentToolResult> {
  const { lang } = ctx;
  const tx = (tr: string, en: string) => (lang === "tr" ? tr : en);
  const validated = validateAgentToolCall(call.name, call.args);
  if (!validated.ok) {
    return {
      id: call.id,
      name: call.name,
      ok: false,
      summary: tx("Geçersiz araç çağrısı", "Invalid tool call"),
      error: validated.error,
    };
  }

  const { tool, args } = validated;

  if (isConfirmTool(tool.name) && !options?.confirmed) {
    return {
      id: call.id,
      name: tool.name,
      ok: false,
      summary: tx("Kullanıcı onayı bekleniyor", "Awaiting user confirmation"),
      error: "CONFIRM_REQUIRED",
    };
  }

  try {
    switch (tool.name) {
      case "navigate_view": {
        const view = args.view as AgentViewId;
        const studioTab = args.studioTab as AgentStudioTab | undefined;
        emitAppAction("navigate", { view, studioTab });
        const vLabel = VIEW_LABELS[view][lang];
        const tLabel = studioTab ? ` · ${STUDIO_TAB_LABELS[studioTab][lang]}` : "";
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(`${vLabel}${tLabel} açıldı`, `Opened ${vLabel}${tLabel}`),
          data: { view, studioTab },
        };
      }

      case "set_studio_filters": {
        const tab = args.tab as AgentStudioTab | undefined;
        const subFilter = args.subFilter as ("all" | ObjectiveSubtestId) | undefined;
        const grammarTag = args.grammarTag as ("all" | GrammarTag) | undefined;
        const regionFilter = args.regionFilter as ("ALL" | "DE" | "AT" | "CH") | undefined;
        emitAppAction("navigate", { view: "studio", studioTab: tab });
        emitAppAction("studio-filters", { tab, subFilter, grammarTag, regionFilter });
        const parts = [
          tab ? STUDIO_TAB_LABELS[tab][lang] : null,
          subFilter && subFilter !== "all" ? subFilter : null,
          grammarTag && grammarTag !== "all" ? grammarTag : null,
          regionFilter && regionFilter !== "ALL" ? regionFilter : null,
        ].filter(Boolean);
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Stüdyo filtreleri ayarlandı${parts.length ? `: ${parts.join(", ")}` : ""}`,
            `Studio filters updated${parts.length ? `: ${parts.join(", ")}` : ""}`,
          ),
          data: { tab, subFilter, grammarTag, regionFilter },
        };
      }

      case "open_cheatsheet_topic": {
        const topicId = args.topicId as AgentCheatTopicId;
        const tab = args.tab as "guide" | "practice" | "labs" | "flashcards" | undefined;
        const practiceKind = args.practiceKind as
          | "mc"
          | "order"
          | "match"
          | "error"
          | "grid"
          | undefined;
        const topicMeta = CHEAT_TOPICS.find((t) => t.id === topicId);
        emitAppAction("navigate", { view: "cheatsheet" });
        emitAppAction("cheatsheet-topic", { topicId, tab, practiceKind });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Gramer özeti açıldı: ${topicMeta?.shortLabel ?? topicId}`,
            `Opened Cheat Sheet topic: ${topicMeta?.shortLabel ?? topicId}`,
          ),
          data: { topicId, tab, practiceKind },
        };
      }

      case "open_ambient_screendeck": {
        const shouldOpen = args.action !== "close";
        emitAppAction("ambient-toggle", { open: shouldOpen });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: shouldOpen
            ? tx("Ambient Screen-Deck açıldı", "Ambient Screen-Deck opened")
            : tx("Ambient Screen-Deck kapatıldı", "Ambient Screen-Deck closed"),
          data: { open: shouldOpen },
        };
      }

      case "open_settings": {
        const section = args.section as
          | "ai"
          | "voice"
          | "appearance"
          | "ambient"
          | "backup"
          | undefined;
        emitAppAction("settings-open", { section });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx("Ayarlar penceresi açıldı", "Settings opened"),
          data: { section },
        };
      }

      case "set_appearance": {
        const changes: string[] = [];
        if (args.design === "modern" || args.design === "classic" || args.design === "lotr") {
          ctx.applyDesignPreset(args.design);
          changes.push(args.design);
        } else if (args.style === "standard" || args.style === "lotr") {
          ctx.setThemeStyle(args.style);
          changes.push(args.style);
        }
        if (args.theme === "parchment" || args.theme === "moria") {
          ctx.applyTheme(args.theme);
          void api.patchProfile({ theme: args.theme }).catch(() => {});
          changes.push(
            args.theme === "moria"
              ? tx("Koyu Tema", "Dark")
              : tx("Açık Tema", "Light"),
          );
        }
        if (args.lang === "tr" || args.lang === "en") {
          ctx.setLang(args.lang);
          changes.push(args.lang.toUpperCase());
        }
        if (typeof args.studyVisuals === "boolean") {
          setStudyVisualsEnabled(args.studyVisuals);
          changes.push(
            args.studyVisuals
              ? tx("Görseller açık", "Visuals on")
              : tx("Görseller kapalı", "Visuals off"),
          );
        }
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Görünüm güncellendi: ${changes.join(" · ") || "tamam"}`,
            `Appearance updated: ${changes.join(" · ") || "done"}`,
          ),
          data: args,
        };
      }

      case "set_ui_language": {
        const next = args.lang as AppLang;
        ctx.setLang(next);
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary:
            next === "tr"
              ? "Arayüz dili Türkçe olarak ayarlandı"
              : "Interface language switched to English",
          data: { lang: next },
        };
      }

      case "get_study_status": {
        const dash = await api.getDashboard();
        ctx.refreshDashboard();
        const snap = buildLiveAppSnapshot({ ...ctx, dashboard: dash });
        const summary = tx(
          `Seri: ${dash.streakDays} gün · XP: ${dash.totalXp} · Aktif hata: ${dash.activeMistakeCount} (tekrar: ${dash.dueReviewCount})`,
          `Streak: ${dash.streakDays}d · XP: ${dash.totalXp} · Active mistakes: ${dash.activeMistakeCount} (due: ${dash.dueReviewCount})`,
        );
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary,
          data: {
            snapshot: snap,
            masteryBySubtest: dash.masteryBySubtest,
            weakestGrammarTags: dash.weakestGrammarTags,
            latestResult: dash.latestResult,
          },
        };
      }

      case "search_study_content": {
        const q = String(args.query ?? "").trim().toLowerCase();
        const kind = String(args.kind ?? "all");
        const content = ctx.content ?? (await api.getContentSummary());
        const matches: Record<string, unknown> = {};

        if (kind === "all" || kind === "exams") {
          matches.exams = content.exams
            .filter((e) =>
              `${e.id} ${e.titleDe} ${e.subtitleEn} ${e.realmName} modelltest ${e.order}`
                .toLowerCase()
                .includes(q),
            )
            .slice(0, 6)
            .map((e) => ({ id: e.id, order: e.order, titleDe: e.titleDe, bestScore: e.bestScore }));
        }
        if (kind === "all" || kind === "drills") {
          matches.drills = content.drills
            .filter((d) =>
              `${d.id} ${d.title} ${d.subtest} ${(d.grammarTags ?? []).join(" ")}`
                .toLowerCase()
                .includes(q),
            )
            .slice(0, 8)
            .map((d) => ({ id: d.id, title: d.title, subtest: d.subtest, grammarTags: d.grammarTags }));
        }
        if (kind === "all" || kind === "writing") {
          matches.writingPrompts = content.writingPrompts
            .filter((w) =>
              `${w.id} ${w.title} ${w.register} ${w.contextDe}`.toLowerCase().includes(q),
            )
            .slice(0, 6)
            .map((w) => ({ id: w.id, title: w.title, register: w.register }));
        }
        if (kind === "all" || kind === "speaking") {
          matches.speakingScenarios = content.speakingScenarios
            .filter((s) =>
              `${s.id} ${s.title} ${s.part2.topicDe} ${s.part3.taskDe}`.toLowerCase().includes(q),
            )
            .slice(0, 6)
            .map((s) => ({ id: s.id, title: s.title }));
        }
        if (kind === "all" || kind === "cheatsheet") {
          matches.cheatTopics = CHEAT_TOPICS.filter((t) =>
            `${t.id} ${t.shortLabel} ${t.titleDe} ${t.titleTr} ${t.titleEn} ${t.relatedGrammarTags.join(" ")}`
              .toLowerCase()
              .includes(q),
          )
            .slice(0, 6)
            .map((t) => ({ id: t.id, shortLabel: t.shortLabel, title: t.titleDe }));
        }

        const totalHits = Object.values(matches).reduce<number>(
          (sum, arr) => sum + (Array.isArray(arr) ? arr.length : 0),
          0,
        );
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `"${args.query}" için ${totalHits} sonuç bulundu`,
            `Found ${totalHits} matches for "${args.query}"`,
          ),
          data: matches,
        };
      }

      case "start_daily_quest": {
        emitAppAction("navigate", { view: "daily" });
        emitAppAction("daily-quest-start", { refresh: Boolean(args.refresh) });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx("Günlük pratik başlatıldı", "Daily Practice opened"),
        };
      }

      case "start_mock_exam": {
        const content = ctx.content ?? (await api.getContentSummary());
        const examId = typeof args.examId === "string" ? args.examId : undefined;
        const order = typeof args.order === "number" ? args.order : undefined;
        const mode = (args.mode as "full_written" | "lesen_sb" | "hoeren" | "schreiben") ?? "full_written";
        const target =
          (examId ? content.exams.find((e) => e.id === examId) : undefined) ??
          (order ? content.exams.find((e) => e.order === order) : undefined) ??
          content.exams[0];
        if (!target) {
          return {
            id: call.id,
            name: tool.name,
            ok: false,
            summary: tx("Deneme sınavı bulunamadı", "Mock exam not found"),
            error: "No matching mock exam found.",
          };
        }
        emitAppAction("navigate", { view: "exams" });
        emitAppAction("exam-launch", { examId: target.id, order: target.order, mode });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Deneme başlatıldı: ${target.titleDe} (${mode})`,
            `Launched mock exam: ${target.titleDe} (${mode})`,
          ),
          data: { examId: target.id, titleDe: target.titleDe, mode },
        };
      }

      case "launch_drill": {
        const content = ctx.content ?? (await api.getContentSummary());
        const drillId = typeof args.drillId === "string" ? args.drillId : undefined;
        const subtest = typeof args.subtest === "string" ? args.subtest : undefined;
        const q = typeof args.query === "string" ? args.query.trim().toLowerCase() : "";
        let match = drillId ? content.drills.find((d) => d.id === drillId) : undefined;
        if (!match) {
          const candidates = subtest
            ? content.drills.filter((d) => d.subtest === subtest)
            : content.drills;
          match = q
            ? candidates.find((d) =>
                `${d.id} ${d.title} ${(d.grammarTags ?? []).join(" ")}`.toLowerCase().includes(q),
              ) ?? candidates[0]
            : candidates[0];
        }
        if (!match) {
          return {
            id: call.id,
            name: tool.name,
            ok: false,
            summary: tx("Uygun alıştırma bulunamadı", "No matching drill found"),
            error: "Could not find a matching drill.",
          };
        }
        if (ctx.onLaunchDrill) {
          await ctx.onLaunchDrill(match.id);
        } else {
          emitAppAction("launch-drill", { drillId: match.id });
        }
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Alıştırma açıldı: ${match.title}`,
            `Launched drill: ${match.title}`,
          ),
          data: { drillId: match.id, title: match.title, subtest: match.subtest },
        };
      }

      case "start_spaced_review": {
        const maxItems = typeof args.maxItems === "number" ? args.maxItems : 8;
        const status = (args.status as MistakeStatus | undefined) ?? "";
        emitAppAction("navigate", { view: "mistakes" });
        emitAppAction("mistakes-action", { action: "review", status, maxItems });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Aralıklı tekrar başlatıldı (en fazla ${maxItems} soru)`,
            `Started spaced review (up to ${maxItems} items)`,
          ),
          data: { maxItems, status },
        };
      }

      case "forge_ai_practice_set": {
        const topic = String(args.topic);
        const subtest = args.subtest as ObjectiveSubtestId;
        const grammarTags = Array.isArray(args.grammarTags)
          ? (args.grammarTags as GrammarTag[])
          : undefined;
        const created = await api.generatePractice({ topic, subtest, grammarTags });
        if (ctx.onStartGeneratedSet) {
          await ctx.onStartGeneratedSet(created);
        } else {
          emitAppAction("navigate", { view: "mistakes" });
          emitAppAction("mistakes-action", { action: "open-set", generatedSet: created });
        }
        emitAppAction("mistakes-action", { action: "refresh" }, { queueIfUnhandled: false });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Pratik seti hazır: ${created.titleDe}`,
            `Created practice set: ${created.titleDe}`,
          ),
          data: { id: created.id, titleDe: created.titleDe, subtest: created.subtest },
        };
      }

      case "forge_followup_set": {
        const focusTags = Array.isArray(args.focusTags)
          ? (args.focusTags as GrammarTag[])
          : undefined;
        const subtest = args.subtest as ObjectiveSubtestId | undefined;
        const count = typeof args.count === "number" ? args.count : 6;
        const created = await api.generateFollowup({ focusTags, subtest, count });
        if (ctx.onStartGeneratedSet) {
          await ctx.onStartGeneratedSet(created);
        } else {
          emitAppAction("navigate", { view: "mistakes" });
          emitAppAction("mistakes-action", { action: "open-set", generatedSet: created });
        }
        emitAppAction("mistakes-action", { action: "refresh" }, { queueIfUnhandled: false });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Telafi seti oluşturuldu: ${created.titleDe}`,
            `Forged follow-up set: ${created.titleDe}`,
          ),
          data: { id: created.id, titleDe: created.titleDe, subtest: created.subtest },
        };
      }

      case "speak_german": {
        const text = String(args.text).trim();
        const rate = typeof args.rate === "number" ? args.rate : 0.96;
        speakGerman(text, rate);
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Seslendiriliyor: "${text.slice(0, 48)}${text.length > 48 ? "…" : ""}"`,
            `Speaking: "${text.slice(0, 48)}${text.length > 48 ? "…" : ""}"`,
          ),
          data: { text, rate },
        };
      }

      case "bookmark_cheatsheet_rule": {
        const ruleId = String(args.ruleId);
        const cur = loadCheatSheetProgress();
        const exists = cur.bookmarkedRuleIds.includes(ruleId);
        const want = typeof args.bookmarked === "boolean" ? args.bookmarked : !exists;
        let next = cur;
        if (want !== exists) {
          next = toggleBookmarkProgress(cur, ruleId);
          saveCheatSheetProgress(next);
        }
        emitAppAction("cheatsheet-topic", { bookmarkRuleId: ruleId, bookmarked: want }, { queueIfUnhandled: false });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: want
            ? tx(`Kural kaydedildi (${ruleId})`, `Bookmarked rule (${ruleId})`)
            : tx(`Yer imi kaldırıldı (${ruleId})`, `Removed bookmark (${ruleId})`),
          data: { ruleId, bookmarked: want, totalBookmarks: next.bookmarkedRuleIds.length },
        };
      }

      case "mark_flashcard": {
        const cardId = String(args.cardId);
        const mastered = Boolean(args.mastered);
        const next = markFlashcardProgress(loadCheatSheetProgress(), cardId, mastered);
        saveCheatSheetProgress(next);
        emitAppAction("cheatsheet-topic", { flashcardId: cardId, flashcardMastered: mastered }, { queueIfUnhandled: false });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: mastered
            ? tx(`Kart öğrenildi olarak işaretlendi (${cardId})`, `Marked flashcard mastered (${cardId})`)
            : tx(`Kart tekrar listesine alındı (${cardId})`, `Marked flashcard for review (${cardId})`),
          data: { cardId, mastered, totalMastered: next.masteredFlashcardIds.length },
        };
      }

      case "list_mistakes": {
        const status = (args.status as MistakeStatus | undefined) ?? "";
        const subtest = (args.subtest as SubtestId | undefined) ?? "";
        const tag = (args.tag as GrammarTag | undefined) ?? "";
        const limit = typeof args.limit === "number" ? args.limit : 10;
        const list = await api.listMistakes({ status, subtest, tag });
        const sliced = list.slice(0, limit).map((m) => ({
          questionId: m.questionId,
          subtest: m.subtest,
          status: m.status,
          wrongCount: m.wrongCount,
          nextReviewDate: m.nextReviewDate,
          grammarTags: m.grammarTags,
          lastUserAnswer: m.lastUserAnswer,
          correctAnswer: m.correctAnswer,
        }));
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `${list.length} hata kaydı bulundu (${sliced.length} gösteriliyor)`,
            `Found ${list.length} mistakes (showing ${sliced.length})`,
          ),
          data: { total: list.length, items: sliced },
        };
      }

      case "delete_mistake": {
        const questionId = String(args.questionId);
        await api.deleteMistake(questionId);
        ctx.refreshDashboard();
        emitAppAction("mistakes-action", { action: "refresh" }, { queueIfUnhandled: false });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx(
            `Hata kaydı silindi (${questionId})`,
            `Deleted mistake (${questionId})`,
          ),
          data: { questionId, deleted: true },
        };
      }

      case "update_profile_settings": {
        const patch: {
          displayName?: string;
          examDate?: string | null;
          dailyGoalMinutes?: number;
          ttsProvider?: TtsProvider;
        } = {};
        if (typeof args.displayName === "string" && args.displayName.trim()) {
          patch.displayName = args.displayName.trim();
        }
        if (typeof args.examDate === "string") {
          patch.examDate = args.examDate.trim() === "" ? null : args.examDate.trim();
        }
        if (typeof args.dailyGoalMinutes === "number") {
          patch.dailyGoalMinutes = Math.round(args.dailyGoalMinutes);
        }
        if (typeof args.ttsProvider === "string") {
          patch.ttsProvider = args.ttsProvider as TtsProvider;
        }
        await api.patchProfile(patch);
        ctx.refreshDashboard();
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx("Profil ayarları güncellendi", "Profile settings updated"),
          data: patch,
        };
      }

      case "reset_progress": {
        await api.resetProgress();
        ctx.refreshDashboard();
        emitAppAction("mistakes-action", { action: "refresh" }, { queueIfUnhandled: false });
        return {
          id: call.id,
          name: tool.name,
          ok: true,
          summary: tx("Tüm çalışma ilerlemesi sıfırlandı", "All progress has been reset"),
          data: { reset: true },
        };
      }

      default:
        return {
          id: call.id,
          name: tool.name,
          ok: false,
          summary: tx("Desteklenmeyen araç", "Unsupported tool"),
          error: `Unhandled tool: ${tool.name}`,
        };
    }
  } catch (err) {
    return {
      id: call.id,
      name: tool.name,
      ok: false,
      summary: tx("İşlem başarısız", "Action failed"),
      error: err instanceof Error ? err.message : String(err),
    };
  }
}
