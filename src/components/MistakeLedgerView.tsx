import React, { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  Loader2,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  AlertCircle,
} from "lucide-react";
import { GRAMMAR_TAG_LABELS, SUBTEST_META } from "../../shared/constants.ts";
import type {
  GeneratedSet,
  GrammarTag,
  MistakeEntry,
  MistakeStatus,
  ObjectiveSubtestId,
  SubtestId,
} from "../../shared/types.ts";
import { aiStreamApi, api, formatModelShortLabel, type DashboardResponse, type QuestionLookup } from "../lib/api.ts";
import { assetUrl } from "../lib/assets.ts";
import { EvidenceText } from "./EvidenceText.tsx";
import { FellowshipCompanion } from "./FellowshipCompanion.tsx";
import { StreamingMarkdown } from "./StreamingMarkdown.tsx";
import { StudyVisualCard } from "./StudyVisualCard.tsx";
import { getVisualForGrammarTag, getVisualForQuestion } from "../data/visualCatalog.ts";
import { useThemeStyle } from "../lib/themeStyle.tsx";
import { consumePendingAppAction, onAppAction } from "../lib/actionBus.ts";
import { useI18n } from "../lib/i18n.tsx";
import type { RunnerQuestionItem } from "./PracticeRunnerModal.tsx";

interface MistakeLedgerViewProps {
  dashboard: DashboardResponse;
  activeModel?: string;
  onStartGeneratedSet: (set: GeneratedSet) => void;
  onStartReviewItems: (title: string, items: RunnerQuestionItem[]) => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  onRefreshDashboard: () => void;
}

const STATUS_BADGE: Record<MistakeStatus, { cls: string; labelEn: string; labelTr: string }> = {
  active: { cls: "badge-danger", labelEn: "Active", labelTr: "Aktif" },
  improving: { cls: "badge-gold", labelEn: "Improving", labelTr: "Gelişiyor" },
  mastered: { cls: "badge-success", labelEn: "Mastered", labelTr: "Öğrenildi" },
};

export const MistakeLedgerView: React.FC<MistakeLedgerViewProps> = ({
  dashboard,
  activeModel,
  onStartGeneratedSet,
  onStartReviewItems,
  onToast,
  onRefreshDashboard,
}) => {
  const { isStandard } = useThemeStyle();
  const { tx, fmtPct } = useI18n();
  const modelLabel = formatModelShortLabel(activeModel);
  const [statusFilter, setStatusFilter] = useState<MistakeStatus | "">("active");
  const [subtestFilter, setSubtestFilter] = useState<SubtestId | "">("");
  const [tagFilter, setTagFilter] = useState<GrammarTag | "">("");

  const [mistakes, setMistakes] = useState<MistakeEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [lookups, setLookups] = useState<Record<string, QuestionLookup>>({});

  const [generatedSets, setGeneratedSets] = useState<GeneratedSet[]>([]);
  const [forgeSubtest, setForgeSubtest] = useState<ObjectiveSubtestId>("sprachbausteine_t1");
  const [forgeCount, setForgeCount] = useState(5);
  const [forging, setForging] = useState(false);
  const [forgeStreamText, setForgeStreamText] = useState("");
  const [forgeStreamPhase, setForgeStreamPhase] = useState("");
  const [forgeError, setForgeError] = useState<string | null>(null);
  const loadSeqRef = useRef(0);
  const expandSeqRef = useRef(0);

  const reloadLists = async (sFilter = statusFilter, subFilter = subtestFilter, tFilter = tagFilter) => {
    const seq = loadSeqRef.current + 1;
    loadSeqRef.current = seq;
    setLoading(true);
    try {
      const [mList, gList] = await Promise.all([
        api.listMistakes({ status: sFilter, subtest: subFilter, tag: tFilter }),
        api.listGeneratedSets(),
      ]);
      if (loadSeqRef.current !== seq) return;
      setMistakes(Array.isArray(mList) ? mList : []);
      setGeneratedSets(Array.isArray(gList) ? gList : []);
    } catch {
      if (loadSeqRef.current !== seq) return;
      setMistakes([]);
    } finally {
      if (loadSeqRef.current === seq) setLoading(false);
    }
  };

  useEffect(() => {
    void reloadLists(statusFilter, subtestFilter, tagFilter);
    return () => {
      loadSeqRef.current += 1;
    };
  }, [statusFilter, subtestFilter, tagFilter]);

  useEffect(() => {
    const applyMistakeAction = (p: {
      action: "filter" | "review" | "forge" | "refresh" | "open-set";
      status?: MistakeStatus | "";
      subtest?: SubtestId | "";
      tag?: GrammarTag | "";
      maxItems?: number;
      generatedSet?: GeneratedSet;
    }) => {
      if (p.action === "filter") {
        if (p.status !== undefined) setStatusFilter(p.status);
        if (p.subtest !== undefined) setSubtestFilter(p.subtest);
        if (p.tag !== undefined) setTagFilter(p.tag);
      } else if (p.action === "refresh") {
        void reloadLists();
      } else if (p.action === "open-set" && p.generatedSet) {
        onStartGeneratedSet(p.generatedSet);
      } else if (p.action === "review") {
        void (async () => {
          const list = await api.listMistakes({ status: p.status ?? "" });
          const candidates = list.filter((m) => m.status !== "mastered").slice(0, p.maxItems ?? 8);
          const items: RunnerQuestionItem[] = [];
          for (const m of candidates) {
            try {
              const res = await api.getQuestion(m.questionId);
              items.push({ question: res.question, passage: res.passage, audioClip: res.audioClip });
            } catch {
              // ignore missing question
            }
          }
          if (items.length > 0) {
            onStartReviewItems(tx("Aralıklı Tekrar Oturumu", "Spaced-Repetition Mistake Review"), items);
          } else {
            onToast(tx("Tekrar edilecek aktif hata bulunamadı.", "No active or improving mistakes to drill!"), "info");
          }
        })();
      }
    };
    const pending = consumePendingAppAction("mistakes-action");
    if (pending) applyMistakeAction(pending);
    return onAppAction("mistakes-action", applyMistakeAction);
  }, [onStartGeneratedSet, onStartReviewItems, onToast, tx]);

  const handleExpand = async (questionId: string) => {
    if (expandedId === questionId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(questionId);
    if (!lookups[questionId]) {
      const seq = expandSeqRef.current + 1;
      expandSeqRef.current = seq;
      try {
        const data = await api.getQuestion(questionId);
        if (expandSeqRef.current === seq) {
          setLookups((prev) => ({ ...prev, [questionId]: data }));
        }
      } catch {
        // Ignore gracefully
      }
    }
  };

  const handleDeleteMistake = async (questionId: string) => {
    try {
      await api.deleteMistake(questionId);
      setMistakes((prev) => prev.filter((m) => m.questionId !== questionId));
      onRefreshDashboard();
      onToast(tx("Kayıt Hata Defteri'nden silindi", "Removed entry from Fehlerbuch"), "info");
    } catch (err) {
      onToast(err instanceof Error ? err.message : tx("Hata kaydı silinemedi", "Could not remove mistake"), "error");
    }
  };

  const handleStartSpacedReview = async () => {
    const candidates = mistakes.filter((m) => m.status !== "mastered").slice(0, 8);
    if (candidates.length === 0) {
      onToast(tx("Tekrar edilecek aktif veya gelişmekte olan hata yok!", "No active or improving mistakes to drill!"), "info");
      return;
    }
    const items: RunnerQuestionItem[] = [];
    for (const m of candidates) {
      try {
        const res = await api.getQuestion(m.questionId);
        items.push({
          question: res.question,
          passage: res.passage,
          audioClip: res.audioClip,
        });
      } catch {
        // Skip unresolvable entries
      }
    }
    if (items.length === 0) {
      onToast(tx("Tekrar soruları yüklenemedi.", "Could not resolve review questions."), "error");
      return;
    }
    onStartReviewItems(tx("Aralıklı Tekrar Oturumu", "Spaced-Repetition Mistake Review"), items);
  };

  const handleForgeSet = async () => {
    setForging(true);
    setForgeStreamText("");
    setForgeStreamPhase(tx("Hedefli telafi seti oluşturuluyor…", "Forging targeted follow-up set…"));
    setForgeError(null);
    try {
      const focusTags =
        tagFilter
          ? [tagFilter]
          : dashboard.weakestGrammarTags.slice(0, 3).map((w) => w.tag);
      const newSet = await aiStreamApi.generateFollowup(
        {
          focusTags,
          count: forgeCount,
          subtest: forgeSubtest,
        },
        {
          onStatus: (p) => setForgeStreamPhase(p),
          onText: (t) => setForgeStreamText(t),
        },
      );
      setGeneratedSets((prev) => [newSet, ...prev]);
      onToast(tx("Yeni hedefli telafi seti oluşturuldu!", "Forged new targeted follow-up set!"), "success");
    } catch (err) {
      setForgeError(
        err instanceof Error
          ? err.message
          : tx("Yerel agy şu anda çevrimdışı. Ayarlar'dan kontrol et.", "Local agy is currently offline. Check Settings > Local agy Status."),
      );
    } finally {
      setForging(false);
      setForgeStreamText("");
      setForgeStreamPhase("");
    }
  };

  const maxWeakWrong = Math.max(
    1,
    ...dashboard.weakestGrammarTags.map((w) => w.wrongCount),
  );

  return (
    <div className="stack">
      <section className="card card-elevated card-illuminated" style={isStandard ? undefined : { background: "linear-gradient(115deg, var(--accent-gold-soft), var(--bg-surface) 70%)" }}>
        <FellowshipCompanion
          character="dwarf"
          mood={forging ? "forge" : "idle"}
          size="lg"
          nameTag="Borin"
          badge={
            isStandard
              ? forging
                ? tx(`Oluşturuluyor · ${modelLabel}`, `Generating · ${modelLabel}`)
                : tx("Hata Defteri · Aralıklı Tekrar", "Mistake Log · Spaced Repetition")
              : forging
                ? `Schmiede glüht · ${modelLabel}`
                : "Die Fehlerschmiede · Fehlerbuch"
          }
          speech={
            forging
              ? isStandard
                ? tx("Yeni hedefli pratik seti hazırlanıyor…", "Generating a fresh targeted practice set…")
                : "Der Amboss glüht! Ich schmiede dir gerade ein frisches B1-Übungsset..."
              : isStandard
                ? tx("Yanlış yanıtları metin içi kanıtlarla incele veya hedefli bir telafi alıştırması oluştur.", "Review wrong answers with verbatim text evidence or generate a targeted follow-up drill.")
                : "Aus jedem Fehler schmieden wir echtes Können! Schau dir deine Belegstellen an oder lass mich neue Aufgaben schmieden."
          }
          speechSub={
            isStandard
              ? tx(`${modelLabel} ile destekleniyor.`, `Powered by ${modelLabel}.`)
              : tx(
                  `Hataları kanıt cümleleriyle incele veya yerel agy (${modelLabel}) ile yeni set oluştur.`,
                  `Review mistakes with verbatim evidence quotes or ask local agy (${modelLabel}) to forge a fresh targeted set.`,
                )
          }
          action={
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={handleStartSpacedReview}
              disabled={mistakes.length === 0}
            >
              <RotateCcw size={15} aria-hidden="true" />
              {tx("Aralıklı Tekrarı Başlat", "Launch Spaced-Repetition Drill")}
            </button>
          }
        />
      </section>

      {/* Mastery Bars & Weakest Tags */}
      <div className="grid-2">
        <section className="card stack-sm">
          <div className="row-between">
            <h2 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
              {tx("Alt Bölüm Hakimiyeti", "Subtest Mastery")}
            </h2>
            <span style={{ fontSize: "0.6875rem", color: "var(--ink-subtle)" }}>
              {tx("%60 eşiği = telc geçme puanı", "60% line = telc pass")}
            </span>
          </div>
          {(Object.keys(SUBTEST_META) as SubtestId[]).map((id) => {
            const stat = dashboard.masteryBySubtest[id];
            const uniq = stat?.uniqueAttempted ?? stat?.attempted ?? 0;
            const isUntested = uniq === 0;
            const estPct = stat?.estimatedPct ?? stat?.percentage ?? 0;
            const marginPct = stat?.marginPct ?? 0;
            const confPct = Math.round((stat?.confidence ?? 0) * 100);
            const maxPts = stat?.maxPoints ?? SUBTEST_META[id].maxPoints;
            const estPts = stat?.estimatedPoints ?? stat?.averageScore ?? 0;
            const status = stat?.status ?? (isUntested ? "untested" : "calibrating");
            const pacing = stat?.pacingStatus ?? "no_data";
            const fillClass =
              isUntested
                ? ""
                : status === "exam_ready" || estPct >= 68
                  ? "progress-fill-success"
                  : estPct >= 55
                    ? "progress-fill-gold"
                    : "progress-fill-danger";
            const confBadgeCls =
              confPct >= 75 ? "badge-success" : confPct >= 40 ? "badge-gold" : "";

            return (
              <div key={id} className="stack-sm" style={{ gap: "0.2rem" }}>
                <div className="row-between" style={{ fontSize: "var(--text-xs)", gap: "0.4rem", flexWrap: "wrap" }}>
                  <span className="row" style={{ gap: "0.35rem", alignItems: "center" }}>
                    <span style={{ fontWeight: 600 }}>{SUBTEST_META[id].shortLabelDe}</span>
                    {!isUntested && (
                      <span className={`badge ${confBadgeCls}`} style={{ fontSize: "0.6rem", padding: "0 5px" }}>
                        {tx(`${fmtPct(confPct)} güven`, `${confPct}% conf`)}
                      </span>
                    )}
                    {pacing === "slow" && (
                      <span className="badge badge-danger" style={{ fontSize: "0.6rem", padding: "0 5px" }}>
                        {tx("Yavaş", "Slow")}
                      </span>
                    )}
                    {pacing === "rushing" && (
                      <span className="badge badge-gold" style={{ fontSize: "0.6rem", padding: "0 5px" }}>
                        {tx("Hızlı", "Rushing")}
                      </span>
                    )}
                    {pacing === "on_pace" && (
                      <span className="badge badge-success" style={{ fontSize: "0.6rem", padding: "0 5px" }}>
                        {tx("Dengeli", "On pace")}
                      </span>
                    )}
                  </span>
                  <span className="mono" style={{ color: "var(--ink-muted)" }}>
                    {isUntested
                      ? tx("Henüz denenmedi", "Untested")
                      : tx(
                          `Tahm. ${fmtPct(estPct)} ±${marginPct} · ${stat?.correct ?? 0}/${stat?.attempted ?? 0} (${uniq} tekil) · ${estPts}/${maxPts} p`,
                          `Est. ${estPct}% ±${marginPct}% · Raw ${stat?.correct ?? 0}/${stat?.attempted ?? 0} (${uniq} uniq) · ${estPts}/${maxPts} pts`,
                        )}
                  </span>
                </div>
                <div className="progress-track" style={{ height: 7 }}>
                  <div
                    className={`progress-fill ${fillClass}`}
                    style={{ width: `${isUntested ? 0 : estPct}%`, opacity: status === "calibrating" ? 0.65 : 1 }}
                  />
                  <span className="progress-marker" style={{ left: "60%" }} title="60% telc pass threshold" />
                </div>
              </div>
            );
          })}
        </section>

        <section className="card stack-sm">
          <h2 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
            {tx("En Zayıf Gramer Etiketleri", "Weakest Grammar Tags")}
          </h2>
          {dashboard.weakestGrammarTags.length === 0 ? (
            <div className="card-recessed row" style={{ color: "var(--success)" }}>
              <CheckCircle2 size={18} />
              <span>{tx("Tekrarlayan zayıf gramer etiketi yok — böyle devam et!", "No recurring weak grammar tags yet — keep going!")}</span>
            </div>
          ) : (
            dashboard.weakestGrammarTags.slice(0, 8).map((w) => (
              <div key={w.tag} className="stack-sm" style={{ gap: "0.2rem" }}>
                <div className="row-between" style={{ fontSize: "var(--text-xs)" }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ minHeight: 22, padding: 0, fontWeight: 600 }}
                    onClick={() => setTagFilter(w.tag)}
                  >
                    {GRAMMAR_TAG_LABELS[w.tag]?.de ?? w.tag}
                  </button>
                  <span className="mono" style={{ color: "var(--danger)" }}>
                    {tx(`${w.wrongCount} yanlış · ${w.activeMistakes} aktif`, `${w.wrongCount} wrong · ${w.activeMistakes} active`)}
                  </span>
                </div>
                <div className="progress-track" style={{ height: 7 }}>
                  <div
                    className="progress-fill progress-fill-danger"
                    style={{ width: `${Math.round((w.wrongCount / maxWeakWrong) * 100)}%` }}
                  />
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      {/* AI Follow-up Generator */}
      <section
        className="card card-elevated stack"
        style={isStandard ? { borderColor: "var(--border-strong)" } : { borderColor: "var(--accent-gold)" }}
      >
        <div>
          <p className="card-kicker" style={{ marginBottom: 0 }}>
            {isStandard ? tx(`AI Telafi Seti Oluşturucu · ${modelLabel}`, `AI Follow-up Set Generator · ${modelLabel}`) : "AI Follow-up Set Forge · local agy"}
          </p>
          <h2 className="card-title">{tx("Hedefli Pratik Seti Oluştur", "Generate a Targeted Practice Set")}</h2>
          <p className="card-subtitle">
            {tx(
              "En zayıf gramer alanlarına (veya seçili etikete) otomatik olarak odaklanır.",
              "Automatically focuses on your weakest grammar domains (or your currently filtered tag).",
            )}
          </p>
        </div>

        <div className="row" style={{ alignItems: "flex-end" }}>
          <div className="field" style={{ minWidth: 220 }}>
            <label className="field-label" htmlFor="forge-subtest">
              {tx("Alt Bölüm Biçimi", "Subtest Format")}
            </label>
            <select
              id="forge-subtest"
              className="select"
              value={forgeSubtest}
              onChange={(e) => setForgeSubtest(e.target.value as ObjectiveSubtestId)}
            >
              <option value="sprachbausteine_t1">Sprachbausteine T1</option>
              <option value="sprachbausteine_t2">Sprachbausteine T2</option>
              <option value="lesen_t1">Lesen T1</option>
              <option value="lesen_t2">Lesen T2</option>
              <option value="lesen_t3">Lesen T3</option>
            </select>
          </div>

          <div className="field" style={{ width: 120 }}>
            <label className="field-label" htmlFor="forge-count">
              {tx("Soru Sayısı", "Items")}
            </label>
            <select
              id="forge-count"
              className="select"
              value={forgeCount}
              onChange={(e) => setForgeCount(Number(e.target.value))}
            >
              <option value={5}>{tx("5 soru", "5 items")}</option>
              <option value={8}>{tx("8 soru", "8 items")}</option>
              <option value={10}>{tx("10 soru", "10 items")}</option>
            </select>
          </div>

          <button type="button" className="btn btn-gold" disabled={forging} onClick={handleForgeSet}>
            {forging ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
            {forging ? tx(`${modelLabel} ile üretiliyor…`, `Forging via ${modelLabel}…`) : tx(`Telafi Seti Oluştur (${modelLabel})`, `Forge Follow-up Set (${modelLabel})`)}
          </button>
        </div>

        {forging && (
          <div className="card-recessed stack-sm" style={{ borderColor: "var(--accent-gold)", background: "color-mix(in srgb, var(--accent-gold-soft) 50%, var(--bg-recessed))" }}>
            <div className="row" style={{ gap: "0.4rem", fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--accent-gold-ink)" }}>
              <Loader2 size={13} className="spin" /> {tx(`Canlı çıktı (${modelLabel})`, `Live output (${modelLabel})`)}
            </div>
            <div style={{ maxHeight: 200, overflowY: "auto" }}>
              {forgeStreamText ? (
                <StreamingMarkdown text={forgeStreamText} isStreaming compact />
              ) : (
                <p style={{ margin: 0, fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                  {forgeStreamPhase || tx("Oluşturuluyor…", "Forging…")}
                </p>
              )}
            </div>
          </div>
        )}

        {forgeError && (
          <div role="alert" style={{ fontSize: "var(--text-xs)", color: "var(--danger)", display: "flex", gap: "0.4rem", alignItems: "center" }}>
            <AlertCircle size={15} />
            <span>{forgeError}</span>
          </div>
        )}
      </section>

      {/* Saved AI Follow-up Sets Shelf */}
      {generatedSets.length > 0 && (
        <section className="card stack-sm">
          <h2 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
            {tx(`Kayıtlı AI Telafi Setleri (${generatedSets.length})`, `Saved AI Follow-up Sets (${generatedSets.length})`)}
          </h2>
          <div className="saved-sets-grid stagger-grid">
            {generatedSets.map((gs) => (
              <article key={gs.id} className="card-recessed stack-sm" style={{ justifyContent: "space-between" }}>
                <div className="stack-sm" style={{ gap: "0.35rem" }}>
                  <StudyVisualCard
                    entry={getVisualForGrammarTag(gs.grammarFocus?.[0])}
                    variant="card"
                    interactive={false}
                    showCaption={false}
                  />
                  <div className="row" style={{ gap: "0.35rem" }}>
                    <span className="badge badge-gold">{gs.source}</span>
                    <span className="badge">{SUBTEST_META[gs.subtest].shortLabelDe}</span>
                  </div>
                  <h3 style={{ fontSize: "var(--text-sm)" }} lang="de">{gs.titleDe}</h3>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>{gs.titleEn}</p>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onStartGeneratedSet(gs)}
                >
                  <Play size={14} /> {tx("Seti Başlat", "Play Set")}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Filterable Mistake Ledger */}
      <section className="card stack-sm">
        <div className="row-between">
          <div className="row" style={{ gap: "0.65rem", alignItems: "center" }}>
            <h2 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
              {tx(`Hata Defteri (${mistakes.length})`, `Mistake Ledger (${mistakes.length})`)}
            </h2>
            {isStandard ? (
              <span className="badge badge-gold">
                <span>{tx("Zor soruları incele ve pekiştir", "Review & master tricky items")}</span>
              </span>
            ) : (
              <span
                className="badge badge-gold"
                style={{ padding: "0.2rem 0.65rem 0.2rem 0.28rem", gap: "0.4rem" }}
              >
                <img
                  src={assetUrl("art/gollum-riddler.webp")}
                  alt="Rätselwächter"
                  width={24}
                  height={24}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: 24,
                    height: 24,
                    borderRadius: "50%",
                    objectFit: "cover",
                    transform: "scale(1.22)",
                  }}
                />
                <span>Fang deine kniffligen Fehler ein!</span>
              </span>
            )}
          </div>
          <div className="row" style={{ gap: "0.5rem" }}>
            <select
              className="select"
              style={{ width: 140 }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as MistakeStatus | "")}
              aria-label={tx("Duruma göre filtrele", "Filter by status")}
            >
              <option value="">{tx("Tüm Durumlar", "All Statuses")}</option>
              <option value="active">{tx("Aktif", "Active")}</option>
              <option value="improving">{tx("Gelişiyor", "Improving")}</option>
              <option value="mastered">{tx("Öğrenildi", "Mastered")}</option>
            </select>

            <select
              className="select"
              style={{ width: 160 }}
              value={subtestFilter}
              onChange={(e) => setSubtestFilter(e.target.value as SubtestId | "")}
              aria-label={tx("Alt bölüme göre filtrele", "Filter by subtest")}
            >
              <option value="">{tx("Tüm Bölümler", "All Subtests")}</option>
              {(Object.keys(SUBTEST_META) as SubtestId[]).map((id) => (
                <option key={id} value={id}>
                  {SUBTEST_META[id].shortLabelDe}
                </option>
              ))}
            </select>

            {tagFilter && (
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setTagFilter("")}>
                {tx(`Etiketi temizle: ${GRAMMAR_TAG_LABELS[tagFilter]?.de} ×`, `Clear tag: ${GRAMMAR_TAG_LABELS[tagFilter]?.de} ×`)}
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="skeleton" style={{ height: 90 }} />
        ) : mistakes.length === 0 ? (
          <div className="card-recessed" style={{ textAlign: "center", padding: "var(--space-6)" }}>
            <p style={{ color: "var(--ink-muted)" }}>
              {isStandard
                ? tx("Bu filtreye uygun hata yok. Hata defterin tertemiz!", "No mistakes match this filter. Your mistake log is clean!")
                : tx("Bu filtreye uygun hata yok. Kayıtların tertemiz!", "No mistakes match this filter. Your scriptorium ledger is clean!")}
            </p>
          </div>
        ) : (
          <div className="stack-sm">
            {mistakes.map((m) => {
              const info = STATUS_BADGE[m.status];
              const isOpen = expandedId === m.questionId;
              const lookup = lookups[m.questionId];

              return (
                <div key={m.questionId} className="card-recessed stack-sm offscreen-card">
                  <div className="row-between">
                    <div className="row" style={{ gap: "0.45rem" }}>
                      <span className={`badge ${info.cls}`}>{tx(info.labelTr, info.labelEn)}</span>
                      <span className="badge">{SUBTEST_META[m.subtest]?.shortLabelDe ?? m.subtest}</span>
                      <span className="mono" style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
                        {tx(`×${m.wrongCount} yanlış · Tekrar ${m.nextReviewDate}`, `×${m.wrongCount} missed · Review ${m.nextReviewDate}`)}
                      </span>
                    </div>
                    <div className="row">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleExpand(m.questionId)}
                      >
                        {isOpen ? tx("Detayı Gizle", "Hide Details") : tx("Kanıtı İncele", "Inspect Evidence")}
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-icon"
                        style={{ minHeight: 32, width: 32 }}
                        onClick={() => handleDeleteMistake(m.questionId)}
                        aria-label={tx("Hata kaydını defterden sil", "Remove mistake from ledger")}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isOpen && (
                    <div className="stack-sm" style={{ paddingTop: "var(--space-2)", borderTop: "1px solid var(--border-hairline)" }}>
                      {lookup ? (
                        <>
                          <StudyVisualCard
                            entry={getVisualForQuestion(
                              lookup.question,
                              lookup.passage?.id,
                              lookup.audioClip?.id,
                            )}
                            variant="compact-wide"
                          />
                          <p lang="de" style={{ fontWeight: 600 }}>
                            {lookup.question.prompt}
                          </p>
                          {lookup.passage && (
                            <EvidenceText
                              text={lookup.passage.body}
                              evidenceQuote={lookup.question.evidenceQuote}
                              highlight
                            />
                          )}
                          <p lang="de" style={{ fontSize: "var(--text-sm)" }}>
                            <strong>Erklärung:</strong> {lookup.question.explanationDe}
                          </p>
                          <p lang="en" style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>
                            {lookup.question.explanationEn}
                          </p>
                        </>
                      ) : (
                        <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-subtle)" }}>
                          Last answer: <strong className="mono">{m.lastUserAnswer}</strong> · Correct:{" "}
                          <strong className="mono">{m.correctAnswer}</strong>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
