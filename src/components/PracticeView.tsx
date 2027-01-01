import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Headphones,
  Languages,
  Layers,
  Loader2,
  Mic,
  PenTool,
  Play,
  Sparkles,
} from "lucide-react";
import { GRAMMAR_TAG_LABELS, SUBTEST_META } from "../../shared/constants.ts";
import { TELC_B1_TOPICS, type CoverageStatus, type TelcB1TopicId } from "../../shared/topicPlanner.ts";
import type {
  AvatarEngine,
  AvatarPersonaId,
  EdgeVoiceTier,
  GeneratedSet,
  GrammarTag,
  ObjectiveSubtestId,
  TtsProvider,
} from "../../shared/types.ts";
import { aiStreamApi, type ContentSummary, type DashboardResponse } from "../lib/api.ts";
import { useI18n } from "../lib/i18n.tsx";

const WritingStudio = lazy(() =>
  import("./WritingStudio.tsx").then((m) => ({ default: m.WritingStudio })),
);
const SpeakingStudio = lazy(() =>
  import("./SpeakingStudio.tsx").then((m) => ({ default: m.SpeakingStudio })),
);

export type PracticeTab =
  | "lesen"
  | "sprachbausteine"
  | "hoeren"
  | "schreiben"
  | "sprechen"
  | "topics";

interface PracticeViewProps {
  dashboard: DashboardResponse;
  content: ContentSummary | null;
  initialTab?: PracticeTab;
  activeModel?: string;
  aiOnline: boolean | null;
  ttsProvider?: TtsProvider;
  edgeVoiceTier?: EdgeVoiceTier;
  avatarEngine?: AvatarEngine;
  avatarPersona?: AvatarPersonaId;
  hasSimliKey?: boolean;
  simliFaceId?: string;
  hasAnamKey?: boolean;
  anamAvatarId?: string;
  hasLiveavatarKey?: boolean;
  liveavatarAvatarId?: string;
  liveavatarSandbox?: boolean;
  hasGeminiKey?: boolean;
  onOpenSettings?: () => void;
  onSaveAvatarPrefs?: (patch: {
    avatarEngine?: AvatarEngine;
    avatarPersona?: AvatarPersonaId;
  }) => void;
  onLaunchDrill: (drillId: string) => void;
  onLaunchWeakSpotBank: (opts?: {
    tags?: GrammarTag[];
    topicId?: TelcB1TopicId;
    subtest?: ObjectiveSubtestId;
    label?: string;
  }) => void;
  onStartGeneratedSet: (set: GeneratedSet) => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  onRefreshDashboard: () => void;
}

const GROUP_SUBTESTS: Record<"lesen" | "sprachbausteine" | "hoeren", ObjectiveSubtestId[]> = {
  lesen: ["lesen_t1", "lesen_t2", "lesen_t3"],
  sprachbausteine: ["sprachbausteine_t1", "sprachbausteine_t2"],
  hoeren: ["hoeren_t1", "hoeren_t2", "hoeren_t3"],
};

export const PracticeView: React.FC<PracticeViewProps> = ({
  dashboard,
  content,
  initialTab = "lesen",
  activeModel,
  aiOnline,
  avatarEngine,
  avatarPersona,
  hasSimliKey,
  simliFaceId,
  hasAnamKey,
  anamAvatarId,
  hasLiveavatarKey,
  liveavatarAvatarId,
  liveavatarSandbox,
  hasGeminiKey,
  onOpenSettings,
  onSaveAvatarPrefs,
  onLaunchDrill,
  onLaunchWeakSpotBank,
  onStartGeneratedSet,
  onToast,
  onRefreshDashboard,
}) => {
  const { tx, fmtPct } = useI18n();
  const [tab, setTab] = useState<PracticeTab>(initialTab);
  const [subFilter, setSubFilter] = useState<string>("all");
  const [aiTopic, setAiTopic] = useState<TelcB1TopicId>(
    dashboard.topicCoverage?.weakSpotPlan.topicId ?? "arbeit_beruf",
  );
  const [aiSubtest, setAiSubtest] = useState<ObjectiveSubtestId>(
    initialTab === "hoeren"
      ? "hoeren_t1"
      : initialTab === "sprachbausteine"
        ? "sprachbausteine_t1"
        : "lesen_t2",
  );
  const [generatingKey, setGeneratingKey] = useState<string | null>(null);

  useEffect(() => {
    setTab(initialTab);
    setSubFilter("all");
    if (initialTab === "lesen") setAiSubtest("lesen_t2");
    else if (initialTab === "sprachbausteine") setAiSubtest("sprachbausteine_t1");
    else if (initialTab === "hoeren") setAiSubtest("hoeren_t1");
  }, [initialTab]);

  const drills = content?.drills ?? [];
  const coverage = dashboard.topicCoverage;
  const weakTagSet = useMemo(
    () => new Set<GrammarTag>(coverage?.weakGrammarTagsRanked ?? []),
    [coverage],
  );

  const filteredDrills = useMemo(() => {
    if (tab !== "lesen" && tab !== "sprachbausteine" && tab !== "hoeren") return [];
    const allowed = GROUP_SUBTESTS[tab];
    return drills.filter((d) => {
      if (!allowed.includes(d.subtest)) return false;
      if (subFilter !== "all" && d.subtest !== subFilter) return false;
      return true;
    });
  }, [drills, tab, subFilter]);

  const handleTabChange = (next: PracticeTab) => {
    setTab(next);
    setSubFilter("all");
    if (next === "lesen") setAiSubtest("lesen_t2");
    else if (next === "sprachbausteine") setAiSubtest("sprachbausteine_t1");
    else if (next === "hoeren") setAiSubtest("hoeren_t1");
  };

  const handleGenerateCustom = async (opts: {
    key: string;
    subtest: ObjectiveSubtestId;
    topicDe: string;
    focusTags?: GrammarTag[];
  }) => {
    if (generatingKey) return;
    setGeneratingKey(opts.key);
    try {
      const set = await aiStreamApi.generateFollowup({
        subtest: opts.subtest,
        topic: opts.topicDe,
        focusTags: opts.focusTags ?? coverage?.weakSpotPlan.focusTags,
        count: 6,
      });
      onToast(tx("Yeni B1 AI alıştırması hazır!", "Fresh B1 AI exercise ready!"), "success");
      onStartGeneratedSet(set);
    } catch (err) {
      onToast(
        err instanceof Error
          ? err.message
          : tx("AI soruları oluşturulamadı.", "Could not generate AI questions."),
        "error",
      );
    } finally {
      setGeneratingKey(null);
    }
  };

  const statusBadge = (status: CoverageStatus) => {
    if (status === "weak") {
      return <span className="dd-chip dd-chip-warn">{tx("Zayıf", "Weak")}</span>;
    }
    if (status === "strong") {
      return <span className="dd-chip dd-chip-success">{tx("İyi", "Strong")}</span>;
    }
    if (status === "improving") {
      return <span className="dd-chip dd-chip-primary">{tx("Gelişiyor", "Improving")}</span>;
    }
    return <span className="dd-chip">{tx("Yeni", "New")}</span>;
  };

  return (
    <div className="dd-stack">
      <section className="dd-stack-sm" style={{ gap: 12 }}>
        <div>
          <h1 className="dd-today-title">{tx("B1 Pratik", "B1 Practice")}</h1>
          <p className="dd-today-sub">
            {tx(
              "5 resmi telc Deutsch B1 becerisi ve tüm sınav konularında alıştırma.",
              "All 5 official telc Deutsch B1 skills plus full topic coverage.",
            )}
          </p>
        </div>

        <div className="dd-seg-tabs" role="tablist" aria-label={tx("Pratik becerileri", "Practice skills")}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "lesen"}
            className="dd-seg-btn"
            onClick={() => handleTabChange("lesen")}
          >
            <BookOpen size={15} aria-hidden="true" />
            <span>Lesen</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "sprachbausteine"}
            className="dd-seg-btn"
            onClick={() => handleTabChange("sprachbausteine")}
          >
            <Languages size={15} aria-hidden="true" />
            <span>{tx("Gramer", "Grammar")}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "hoeren"}
            className="dd-seg-btn"
            onClick={() => handleTabChange("hoeren")}
          >
            <Headphones size={15} aria-hidden="true" />
            <span>Hören</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "schreiben"}
            className="dd-seg-btn"
            onClick={() => handleTabChange("schreiben")}
          >
            <PenTool size={15} aria-hidden="true" />
            <span>Schreiben</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "sprechen"}
            className="dd-seg-btn"
            onClick={() => handleTabChange("sprechen")}
          >
            <Mic size={15} aria-hidden="true" />
            <span>Sprechen</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "topics"}
            className="dd-seg-btn"
            onClick={() => handleTabChange("topics")}
          >
            <Layers size={15} aria-hidden="true" />
            <span>{tx("Konular", "Topics")}</span>
          </button>
        </div>
      </section>

      {/* LESEN / SPRACHBAUSTEINE / HÖREN */}
      {(tab === "lesen" || tab === "sprachbausteine" || tab === "hoeren") && (
        <div className="dd-stack">
          {/* Compact AI Generator Bar */}
          <section className="dd-card dd-card-accent">
            <div className="dd-ai-bar">
              <div className="dd-ai-field">
                <label htmlFor="dd-ai-topic">{tx("telc B1 Konusu", "telc B1 Topic")}</label>
                <select
                  id="dd-ai-topic"
                  className="select"
                  value={aiTopic}
                  onChange={(e) => setAiTopic(e.target.value as TelcB1TopicId)}
                >
                  {TELC_B1_TOPICS.map((t) => (
                    <option key={t.id} value={t.id}>
                      {tx(t.labelTr, t.labelEn)} ({t.labelDe})
                    </option>
                  ))}
                </select>
              </div>
              <div className="dd-ai-field" style={{ flex: "0 1 180px" }}>
                <label htmlFor="dd-ai-subtest">{tx("Bölüm", "Part")}</label>
                <select
                  id="dd-ai-subtest"
                  className="select"
                  value={aiSubtest}
                  onChange={(e) => setAiSubtest(e.target.value as ObjectiveSubtestId)}
                >
                  {GROUP_SUBTESTS[tab].map((st) => (
                    <option key={st} value={st}>
                      {SUBTEST_META[st].shortLabelDe}
                    </option>
                  ))}
                </select>
              </div>
              {aiOnline === false ? (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ minHeight: 40 }}
                  onClick={() => {
                    const meta = TELC_B1_TOPICS.find((t) => t.id === aiTopic);
                    onLaunchWeakSpotBank({
                      topicId: aiTopic,
                      subtest: aiSubtest,
                      label: meta ? tx(meta.labelTr, meta.labelEn) : undefined,
                    });
                  }}
                >
                  <Play size={15} aria-hidden="true" />
                  {tx("Bankadan Başlat", "Start Bank Drill")}
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ minHeight: 40 }}
                  disabled={generatingKey !== null}
                  onClick={() => {
                    const meta = TELC_B1_TOPICS.find((t) => t.id === aiTopic);
                    void handleGenerateCustom({
                      key: "custom-bar",
                      subtest: aiSubtest,
                      topicDe: meta?.labelDe ?? "Alltag & Beruf",
                      focusTags: meta ? [...meta.relatedGrammar.slice(0, 3)] : undefined,
                    });
                  }}
                >
                  {generatingKey === "custom-bar" ? (
                    <Loader2 size={15} className="spin" aria-hidden="true" />
                  ) : (
                    <Sparkles size={15} aria-hidden="true" />
                  )}
                  {tx("AI ile Üret", "Generate AI Set")}
                </button>
              )}
            </div>
          </section>

          {/* Simple Part Filter Pills */}
          <div className="dd-row" style={{ gap: 8 }}>
            <button
              type="button"
              className={`btn btn-sm ${subFilter === "all" ? "btn-primary" : "btn-secondary"}`}
              onClick={() => setSubFilter("all")}
            >
              {tx("Tümü", "All")}
            </button>
            {GROUP_SUBTESTS[tab].map((st) => (
              <button
                key={st}
                type="button"
                className={`btn btn-sm ${subFilter === st ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setSubFilter(st)}
              >
                {SUBTEST_META[st].shortLabelDe}
              </button>
            ))}
          </div>

          {/* Clean Drill Grid */}
          <div className="dd-grid-2">
            {filteredDrills.map((d) => {
              const hasWeakTag = Boolean(d.grammarTags?.some((t) => weakTagSet.has(t)));
              return (
                <article key={d.id} className="dd-drill-card">
                  <div className="dd-stack-sm" style={{ gap: 6 }}>
                    <div className="dd-row" style={{ gap: 6 }}>
                      <span className="dd-chip dd-chip-primary">
                        {SUBTEST_META[d.subtest].shortLabelDe}
                      </span>
                      {hasWeakTag && (
                        <span className="dd-chip dd-chip-warn">
                          {tx("Zayıf noktan", "Weak spot")}
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: "0.96rem", fontWeight: 700, margin: 0 }} lang="de">
                      {d.title}
                    </h3>
                    <p className="dd-subtle" style={{ fontSize: "0.8rem", margin: 0 }}>
                      {d.itemCount ? `${d.itemCount} ${tx("soru", "items")} · ` : ""}
                      {SUBTEST_META[d.subtest].descriptionEn}
                    </p>
                  </div>
                  <div>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => onLaunchDrill(d.id)}
                    >
                      <Play size={14} aria-hidden="true" />
                      {tx("Başla", "Start")}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* SCHREIBEN */}
      {tab === "schreiben" && (
        <Suspense fallback={<div className="dd-card skeleton" style={{ height: 280 }} />}>
          <WritingStudio
            prompts={content?.writingPrompts ?? []}
            activeModel={activeModel}
            onToast={onToast}
            onRefreshDashboard={onRefreshDashboard}
          />
        </Suspense>
      )}

      {/* SPRECHEN */}
      {tab === "sprechen" && (
        <Suspense fallback={<div className="dd-card skeleton" style={{ height: 280 }} />}>
          <SpeakingStudio
            scenarios={content?.speakingScenarios ?? []}
            activeModel={activeModel}
            avatarEngine={avatarEngine}
            avatarPersona={avatarPersona}
            hasSimliKey={hasSimliKey}
            simliFaceId={simliFaceId}
            hasAnamKey={hasAnamKey}
            anamAvatarId={anamAvatarId}
            hasLiveavatarKey={hasLiveavatarKey}
            liveavatarAvatarId={liveavatarAvatarId}
            liveavatarSandbox={liveavatarSandbox}
            hasGeminiKey={hasGeminiKey}
            onOpenSettings={onOpenSettings}
            onSaveAvatarPrefs={onSaveAvatarPrefs}
            onToast={onToast}
            onRefreshDashboard={onRefreshDashboard}
          />
        </Suspense>
      )}

      {/* ALL TELC B1 TOPICS & GRAMMAR COVERAGE */}
      {tab === "topics" && coverage && (
        <div className="dd-stack">
          <section className="dd-stack-sm" style={{ gap: 10 }}>
            <div className="dd-row-between">
              <h2 style={{ fontSize: "1.02rem", fontWeight: 800, margin: 0 }}>
                {tx(
                  `12 telc B1 Sınav Konusu (${coverage.coveredTopicCount}/${coverage.totalTopicCount})`,
                  `12 telc B1 Exam Topics (${coverage.coveredTopicCount}/${coverage.totalTopicCount})`,
                )}
              </h2>
              <span className="dd-chip dd-chip-primary">{fmtPct(coverage.coveragePct)}</span>
            </div>

            <div className="dd-grid-3">
              {coverage.topics.map((topic) => {
                const pct = topic.accuracyPct ?? 0;
                const tone =
                  topic.status === "weak"
                    ? "warn"
                    : topic.status === "strong"
                      ? "success"
                      : undefined;
                return (
                  <article key={topic.id} className="dd-topic-card" data-status={topic.status}>
                    <div className="dd-row-between" style={{ alignItems: "flex-start" }}>
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontSize: "0.9rem", fontWeight: 700, margin: 0 }}>
                          {tx(topic.labelTr, topic.labelEn)}
                        </h3>
                        <span className="dd-subtle" style={{ fontSize: "0.74rem" }} lang="de">
                          {topic.labelDe}
                        </span>
                      </div>
                      {statusBadge(topic.status)}
                    </div>

                    <div className="dd-progress-track">
                      <div
                        className="dd-progress-fill"
                        data-tone={tone}
                        style={{ width: `${topic.attempted > 0 ? Math.max(8, pct) : 0}%` }}
                      />
                    </div>

                    <div className="dd-subtle" style={{ fontSize: "0.75rem" }}>
                      {topic.attempted > 0
                        ? tx(
                            `${fmtPct(pct)} doğruluk · ${topic.attempted} deneme${topic.activeMistakes > 0 ? ` · ${topic.activeMistakes} hata` : ""}`,
                            `${pct}% accuracy · ${topic.attempted} tried${topic.activeMistakes > 0 ? ` · ${topic.activeMistakes} errors` : ""}`,
                          )
                        : tx(`${topic.bankTotal} soru hazır`, `${topic.bankTotal} questions ready`)}
                    </div>

                    <div className="dd-row" style={{ gap: 6, marginTop: 2 }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() =>
                          onLaunchWeakSpotBank({
                            topicId: topic.id,
                            subtest: topic.preferredSubtests[0],
                            label: tx(topic.labelTr, topic.labelEn),
                          })
                        }
                      >
                        {tx("Çöz", "Drill")}
                      </button>
                      {aiOnline !== false && (
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={generatingKey !== null}
                          onClick={() =>
                            void handleGenerateCustom({
                              key: `topic:${topic.id}`,
                              subtest: topic.preferredSubtests[0],
                              topicDe: topic.labelDe,
                              focusTags: [...topic.relatedGrammar.slice(0, 3)],
                            })
                          }
                        >
                          {generatingKey === `topic:${topic.id}` ? (
                            <Loader2 size={13} className="spin" aria-hidden="true" />
                          ) : (
                            <Sparkles size={13} aria-hidden="true" />
                          )}
                          AI
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>

          <section className="dd-stack-sm" style={{ gap: 10 }}>
            <h2 style={{ fontSize: "1.02rem", fontWeight: 800, margin: 0 }}>
              {tx(
                `20 Resmi B1 Gramer ve Beceri Alanı (${coverage.coveredGrammarCount}/${coverage.totalGrammarCount})`,
                `20 Official B1 Grammar & Skill Areas (${coverage.coveredGrammarCount}/${coverage.totalGrammarCount})`,
              )}
            </h2>

            <div className="dd-grid-2">
              {coverage.grammar.map((g) => {
                const pct = g.accuracyPct ?? 0;
                const tone =
                  g.status === "weak" ? "warn" : g.status === "strong" ? "success" : undefined;
                const suggestedSubtest: ObjectiveSubtestId = g.tag.startsWith("hoerverstehen_")
                  ? "hoeren_t1"
                  : g.tag.startsWith("leseverstehen_")
                    ? "lesen_t2"
                    : "sprachbausteine_t1";
                return (
                  <article key={g.tag} className="dd-topic-card" data-status={g.status}>
                    <div className="dd-row-between" style={{ alignItems: "flex-start" }}>
                      <div style={{ minWidth: 0 }}>
                        <h3 style={{ fontSize: "0.88rem", fontWeight: 700, margin: 0 }} lang="de">
                          {g.labelDe}
                        </h3>
                        <span className="dd-subtle" style={{ fontSize: "0.74rem" }}>
                          {GRAMMAR_TAG_LABELS[g.tag].en}
                        </span>
                      </div>
                      {statusBadge(g.status)}
                    </div>
                    <div className="dd-progress-track">
                      <div
                        className="dd-progress-fill"
                        data-tone={tone}
                        style={{ width: `${g.attempted > 0 ? Math.max(8, pct) : 0}%` }}
                      />
                    </div>
                    <div className="dd-row-between">
                      <span className="dd-subtle" style={{ fontSize: "0.74rem" }}>
                        {g.attempted > 0
                          ? `${pct}% · ${g.attempted} ${tx("deneme", "tried")}`
                          : `${g.bankTotal} ${tx("soru", "items")}`}
                      </span>
                      <div className="dd-row" style={{ gap: 6 }}>
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() =>
                            onLaunchWeakSpotBank({
                              tags: [g.tag],
                              subtest: suggestedSubtest,
                              label: g.labelDe,
                            })
                          }
                        >
                          {tx("Çöz", "Drill")}
                        </button>
                        {aiOnline !== false && (
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            disabled={generatingKey !== null}
                            onClick={() =>
                              void handleGenerateCustom({
                                key: `g:${g.tag}`,
                                subtest: suggestedSubtest,
                                topicDe: `Alltag & Beruf (${g.labelDe})`,
                                focusTags: [g.tag],
                              })
                            }
                          >
                            {generatingKey === `g:${g.tag}` ? (
                              <Loader2 size={13} className="spin" aria-hidden="true" />
                            ) : (
                              <Sparkles size={13} aria-hidden="true" />
                            )}
                            AI
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
