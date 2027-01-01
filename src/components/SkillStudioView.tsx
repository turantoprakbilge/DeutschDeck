import React, { Suspense, lazy, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Headphones,
  Languages,
  Mic,
  PenTool,
  Play,
} from "lucide-react";
import { GRAMMAR_TAG_LABELS, SUBTEST_META } from "../../shared/constants.ts";
import type {
  AvatarEngine,
  AvatarPersonaId,
  EdgeVoiceTier,
  GrammarTag,
  ObjectiveSubtestId,
  TtsProvider,
} from "../../shared/types.ts";
import type { ContentSummary } from "../lib/api.ts";
import { assetUrl } from "../lib/assets.ts";
import { AudioPlayer } from "./AudioPlayer.tsx";
import { FellowshipCompanion } from "./FellowshipCompanion.tsx";
import { useThemeStyle } from "../lib/themeStyle.tsx";
import { StudyVisualCard } from "./StudyVisualCard.tsx";
import { getVisualForDrill } from "../data/visualCatalog.ts";
import { consumePendingAppAction, onAppAction } from "../lib/actionBus.ts";
import { useI18n } from "../lib/i18n.tsx";

const WritingStudio = lazy(() =>
  import("./WritingStudio.tsx").then((m) => ({ default: m.WritingStudio })),
);
const SpeakingStudio = lazy(() =>
  import("./SpeakingStudio.tsx").then((m) => ({ default: m.SpeakingStudio })),
);

export type StudioTab = "lesen" | "sprachbausteine" | "hoeren" | "schreiben" | "sprechen";

interface SkillStudioViewProps {
  content: ContentSummary | null;
  initialTab?: StudioTab;
  activeModel?: string;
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
  onSaveAvatarPrefs?: (patch: { avatarEngine?: AvatarEngine; avatarPersona?: AvatarPersonaId }) => void;
  onLaunchDrill: (drillId: string) => void;
  onOpenCheatSheet?: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  onRefreshDashboard: () => void;
}

const CORE_GRAMMAR_TAGS: GrammarTag[] = [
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
];

export const SkillStudioView: React.FC<SkillStudioViewProps> = ({
  content,
  initialTab = "lesen",
  activeModel,
  ttsProvider = "edge",
  edgeVoiceTier = "multilingual_hd",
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
  onOpenCheatSheet,
  onToast,
  onRefreshDashboard,
}) => {
  const { isStandard } = useThemeStyle();
  const { tx, isTr } = useI18n();
  const [tab, setTab] = useState<StudioTab>(initialTab);
  const [subFilter, setSubFilter] = useState<string>("all");
  const [grammarFilter, setGrammarFilter] = useState<GrammarTag | "all">("all");
  const [regionFilter, setRegionFilter] = useState<"ALL" | "DE" | "AT" | "CH">("ALL");

  useEffect(() => {
    setTab(initialTab);
    setSubFilter("all");
    setGrammarFilter("all");
  }, [initialTab]);

  useEffect(() => {
    const applyPayload = (p: {
      tab?: StudioTab;
      subFilter?: string;
      grammarTag?: GrammarTag | "all";
      regionFilter?: "ALL" | "DE" | "AT" | "CH";
    }) => {
      if (p.tab) setTab(p.tab);
      if (p.subFilter) setSubFilter(p.subFilter);
      if (p.grammarTag) setGrammarFilter(p.grammarTag);
      if (p.regionFilter) setRegionFilter(p.regionFilter);
    };
    const pending = consumePendingAppAction("studio-filters");
    if (pending) applyPayload(pending);
    return onAppAction("studio-filters", applyPayload);
  }, []);

  const drills = content?.drills ?? [];
  const audioClips = content?.audioClips ?? [];

  const filteredDrills = useMemo(() => {
    const groupMatch: Record<"lesen" | "sprachbausteine" | "hoeren", ObjectiveSubtestId[]> = {
      lesen: ["lesen_t1", "lesen_t2", "lesen_t3"],
      sprachbausteine: ["sprachbausteine_t1", "sprachbausteine_t2"],
      hoeren: ["hoeren_t1", "hoeren_t2", "hoeren_t3"],
    };
    if (tab !== "lesen" && tab !== "sprachbausteine" && tab !== "hoeren") return [];

    return drills.filter((d) => {
      if (!groupMatch[tab].includes(d.subtest)) return false;
      if (subFilter !== "all" && d.subtest !== subFilter) return false;
      if (grammarFilter !== "all" && d.grammarTags && !d.grammarTags.includes(grammarFilter)) {
        return false;
      }
      return true;
    });
  }, [drills, tab, subFilter, grammarFilter]);

  const filteredAudio = useMemo(() => {
    if (regionFilter === "ALL") return audioClips;
    return audioClips.filter((c) => c.region === regionFilter || c.region === "D-A-CH");
  }, [audioClips, regionFilter]);

  const handleTabChange = (next: StudioTab) => {
    setTab(next);
    setSubFilter("all");
    setGrammarFilter("all");
  };

  return (
    <div className="stack">
      <section className="card card-elevated card-illuminated">
        <h1 className="display-title" style={{ fontSize: "var(--text-2xl)" }}>
          {isStandard
            ? tx("Pratik Stüdyosu", "Practice Studio")
            : tx("Übungskammern · Beceriye Göre Pratik", "Übungskammern · Practice by Skill")}
        </h1>
        <p style={{ color: "var(--ink-muted)", marginTop: "0.3rem", maxWidth: "68ch" }}>
          {tx(
            "Okuma, dilbilgisi, D-A-CH nöral dinleme, resmi telc mektup yazımı ve canlı konuşma diyaloglarıyla odaklı çalış.",
            "Train targeted reading, grammar domains, D-A-CH neural listening, official telc letter writing, and live oral dialogues.",
          )}
        </p>

        <div className="tab-strip" style={{ marginTop: "var(--space-5)", marginBottom: 0, borderBottom: 0, paddingBottom: 0 }} role="tablist" aria-label={tx("Beceri stüdyosu sekmeleri", "Skill studio tabs")}>
          <button type="button" role="tab" aria-selected={tab === "lesen"} className="tab-btn" onClick={() => handleTabChange("lesen")}>
            <BookOpen size={15} /> Leseverstehen
          </button>
          <button type="button" role="tab" aria-selected={tab === "sprachbausteine"} className="tab-btn" onClick={() => handleTabChange("sprachbausteine")}>
            <Languages size={15} /> Sprachbausteine
          </button>
          <button type="button" role="tab" aria-selected={tab === "hoeren"} className="tab-btn" onClick={() => handleTabChange("hoeren")}>
            <Headphones size={15} /> Hörverstehen
          </button>
          <button type="button" role="tab" aria-selected={tab === "schreiben"} className="tab-btn" onClick={() => handleTabChange("schreiben")}>
            <PenTool size={15} /> Schreiben
          </button>
          <button type="button" role="tab" aria-selected={tab === "sprechen"} className="tab-btn" onClick={() => handleTabChange("sprechen")}>
            <Mic size={15} /> Sprechen
          </button>
        </div>
      </section>

      {/* LESEN */}
      {tab === "lesen" && (
        <div key="lesen" className="stack panel-enter">
          <section className="card" style={isStandard ? undefined : { background: "linear-gradient(120deg, var(--primary-soft), var(--bg-surface) 70%)" }}>
            <FellowshipCompanion
              character="elven-archer"
              mood="idle"
              size="md"
              nameTag="Legolas"
              badge={isStandard ? tx("Leseverstehen Stüdyosu", "Leseverstehen Studio") : "Leseverstehen Studio · Sharp Eye"}
              speech={
                isStandard
                  ? tx("Başlık, makale ve ilanlardaki anahtar kelimelere odaklan.", "Focus on keywords across headlines, articles, and classified notices.")
                  : "Scharfer Blick! Finde Schlüsselwörter in Überschriften, Artikeln und Anzeigen — genau wie ein Elben-Späher."
              }
              speechSub={tx(
                "Genel okuma (Teil 1), detaylı anlama (Teil 2) ve seçici ilan eşleştirme (Teil 3) çalış.",
                "Practice global reading (Teil 1), detail comprehension (Teil 2), and selective ad matching (Teil 3).",
              )}
            />
          </section>

          <div className="row">
            {[
              { id: "all", label: tx("Tüm Bölümler", "All Parts") },
              { id: "lesen_t1", label: tx("Teil 1 (Genel)", "Teil 1 (Global)") },
              { id: "lesen_t2", label: tx("Teil 2 (Detay)", "Teil 2 (Detail)") },
              { id: "lesen_t3", label: tx("Teil 3 (Seçici)", "Teil 3 (Selektiv)") },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-sm ${subFilter === f.id ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setSubFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="drill-grid stagger-grid">
            {filteredDrills.map((d) => (
              <article key={d.id} className="card stack-sm offscreen-card" style={{ justifyContent: "space-between" }}>
                <div className="stack-sm" style={{ gap: "0.35rem" }}>
                  <StudyVisualCard
                    entry={getVisualForDrill(d.id)}
                    variant="card"
                    interactive={false}
                    showCaption={false}
                    className="dd-drill-card-cover"
                  />
                  <span className="badge badge-gold">{SUBTEST_META[d.subtest].shortLabelDe}</span>
                  <h3 style={{ fontSize: "var(--text-base)" }} lang="de">{d.title}</h3>
                  <p style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
                    {SUBTEST_META[d.subtest].descriptionEn}
                  </p>
                </div>
                <button type="button" className="btn btn-primary btn-sm" onClick={() => onLaunchDrill(d.id)}>
                  <Play size={14} /> {tx("Alıştırmayı Başlat", "Start Drill")}
                </button>
              </article>
            ))}
            {filteredDrills.length === 0 && (
              <div className="card">{tx("Bu filtreye uygun okuma alıştırması bulunamadı.", "No reading drills match this filter.")}</div>
            )}
          </div>
        </div>
      )}

      {/* SPRACHBAUSTEINE */}
      {tab === "sprachbausteine" && (
        <div key="sprachbausteine" className="stack panel-enter">
          <section className="card" style={isStandard ? undefined : { background: "linear-gradient(120deg, var(--accent-gold-soft), var(--bg-surface) 72%)" }}>
            <div className="row-between" style={{ gap: "var(--space-4)", alignItems: "center", flexWrap: "nowrap" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <FellowshipCompanion
                  character="tree-guardian"
                  mood="idle"
                  size="md"
                  nameTag="Baumbart"
                  badge={isStandard ? tx("Sprachbausteine Stüdyosu", "Sprachbausteine Studio") : "Sprachbausteine Studio · Deep Roots"}
                  speech={
                    isStandard
                      ? tx("Her boşluğu doldurmadan önce hal, zaman ve bağlacı kontrol et.", "Check case, tense, and connector before filling each gap.")
                      : "Langsam und gründlich wachsen die stärksten Wurzeln! Prüfe Fall, Zeit und Konnektor vor jeder Lücke."
                  }
                  speechSub={
                    isStandard
                      ? tx("12 temel telc B1 gramer alanına göre filtrele.", "Filter by all 12 core telc B1 grammar domains.")
                      : tx("12 temel B1 gramer alanına göre filtrele ve tuzaklara dikkat et!", "Filter by all 12 core B1 grammar domains — watch out for the cheeky Rätselwächter on tricky traps!")
                  }
                />
              </div>
              {!isStandard && (
                <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <FellowshipCompanion
                    character="gollum"
                    mood="encourage"
                    size="sm"
                    nameTag="Rätselwächter"
                  />
                </div>
              )}
            </div>
          </section>

          <div className="row">
            {[
              { id: "all", label: tx("Tüm Bölümler", "All Parts") },
              { id: "sprachbausteine_t1", label: tx("Teil 1 (Çoktan Seçmeli)", "Teil 1 (MC Cloze)") },
              { id: "sprachbausteine_t2", label: tx("Teil 2 (Kelime Bankası)", "Teil 2 (Word Bank)") },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`btn btn-sm ${subFilter === f.id ? "btn-primary" : "btn-secondary"}`}
                onClick={() => setSubFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* 12 Core B1 Grammar Filter Chips */}
          <div className="card stack-sm">
            <div className="row-between">
              <span className="field-label">{tx("B1 Gramer Alanına Göre Filtrele", "Filter by B1 Grammar Domain")}</span>
              {onOpenCheatSheet && (
                <button
                  type="button"
                  className="btn btn-gold btn-sm"
                  onClick={onOpenCheatSheet}
                >
                  {tx("Etkileşimli B1 Gramer Özetini Aç →", "Open Interactive B1 Cheat Sheet →")}
                </button>
              )}
            </div>
            <div className="row" style={{ gap: "0.4rem" }}>
              <button
                type="button"
                className={`btn btn-sm ${grammarFilter === "all" ? "btn-gold" : "btn-ghost"}`}
                onClick={() => setGrammarFilter("all")}
              >
                {tx("Tüm Alanlar", "All Domains")}
              </button>
              {CORE_GRAMMAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  className={`btn btn-sm ${grammarFilter === tag ? "btn-gold" : "btn-secondary"}`}
                  onClick={() => setGrammarFilter(tag)}
                  title={GRAMMAR_TAG_LABELS[tag].en}
                >
                  {GRAMMAR_TAG_LABELS[tag].de}
                </button>
              ))}
            </div>
          </div>

          <div className="drill-grid stagger-grid">
            {filteredDrills.map((d) => {
              const isTricky = Boolean(
                d.grammarTags?.some((t) =>
                  ["konjunktiv_ii", "passiv", "n_deklination", "wechselpraepositionen", "relativsaetze"].includes(t),
                ),
              );
              return (
                <article key={d.id} className="card stack-sm offscreen-card" style={{ justifyContent: "space-between" }}>
                  <div className="stack-sm" style={{ gap: "0.35rem" }}>
                    <StudyVisualCard
                      entry={getVisualForDrill(d.id)}
                      variant="card"
                      interactive={false}
                      showCaption={false}
                      className="dd-drill-card-cover"
                    />
                    <div className="row-between" style={{ alignItems: "center" }}>
                      <span className="badge badge-primary">{SUBTEST_META[d.subtest].shortLabelDe}</span>
                      {isTricky && (
                        <span
                          className="badge badge-gold"
                          style={isStandard ? undefined : { padding: "0.14rem 0.48rem 0.14rem 0.22rem", gap: "0.32rem" }}
                          title={tx("Zorlu gramer tuzağı! Dikkatle incele.", "Tricky grammar trap! Watch carefully.")}
                        >
                          {!isStandard && (
                            <img
                              src={assetUrl("art/gollum-riddler.webp")}
                              alt=""
                              aria-hidden="true"
                              width={20}
                              height={20}
                              loading="lazy"
                              decoding="async"
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: "50%",
                                objectFit: "cover",
                                transform: "scale(1.22)",
                              }}
                            />
                          )}
                          Knifflig!
                        </span>
                      )}
                    </div>
                    <h3 style={{ fontSize: "var(--text-base)" }} lang="de">{d.title}</h3>
                    {d.grammarTags && d.grammarTags.length > 0 && (
                      <div className="row" style={{ gap: "0.25rem" }}>
                        {d.grammarTags.slice(0, 3).map((t) => (
                          <span key={t} className="badge" style={{ fontSize: "0.6875rem" }}>
                            {GRAMMAR_TAG_LABELS[t]?.de ?? t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onLaunchDrill(d.id)}>
                    <Play size={14} /> {tx("Alıştırmayı Başlat", "Start Drill")}
                  </button>
                </article>
              );
            })}
            {filteredDrills.length === 0 && (
              <div className="card">
                {tx(
                  "Bu filtreyle etiketlenmiş gramer alıştırması yok. 'Tüm Alanlar'ı dene veya Hata Defteri'nde AI seti oluştur!",
                  "No grammar drills directly tagged with this filter yet. Try \"All Domains\" or forge an AI set in Fehlerbuch!",
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* HÖREN */}
      {tab === "hoeren" && (
        <div key="hoeren" className="stack panel-enter">
          <section className="card" style={isStandard ? undefined : { background: "linear-gradient(120deg, var(--accent-sky-soft), var(--bg-surface) 70%)" }}>
            <FellowshipCompanion
              character="elf"
              mood="idle"
              size="md"
              nameTag="Lirael"
              badge={tx("HD Dinleme Stüdyosu", "HD Listening Studio")}
              speech={
                isStandard
                  ? tx("Hız kontrolü ve dökümlerle Almanya, Avusturya ve İsviçre nöral seslerini çalış.", "Practice German, Austrian, and Swiss neural voices with speed controls and transcripts.")
                  : "Spitz die Ohren! Mit den Stimmen aus Deutschland, Österreich und der Schweiz meisterst du jedes Gespräch."
              }
              speechSub={tx(
                "Çalışma modunda 0.8×–1.15× hız ayarı ve eşzamanlı Almanca dökümle sınırsız dinle.",
                "Listen in Study Mode with unlimited speed controls (0.8×–1.15×) and live karaoke-synced German transcripts.",
              )}
            />
          </section>

          <div className="row-between">
            <div className="row">
              {(["ALL", "DE", "AT", "CH"] as const).map((reg) => (
                <button
                  key={reg}
                  type="button"
                  className={`btn btn-sm ${regionFilter === reg ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => setRegionFilter(reg)}
                >
                  {reg === "ALL" ? tx("Tüm D-A-CH", "All D-A-CH") : reg}
                </button>
              ))}
            </div>
            <span className="badge badge-gold">{isTr ? `${filteredAudio.length} nöral ses kaydı` : `${filteredAudio.length} neural clips`}</span>
          </div>

          {filteredDrills.length > 0 && (
            <div className="drill-grid stagger-grid">
              {filteredDrills.map((d) => (
                <article key={d.id} className="card stack-sm offscreen-card" style={{ justifyContent: "space-between" }}>
                  <div className="stack-sm" style={{ gap: "0.35rem" }}>
                    <StudyVisualCard
                      entry={getVisualForDrill(d.id)}
                      variant="card"
                      interactive={false}
                      showCaption={false}
                      className="dd-drill-card-cover"
                    />
                    <span className="badge badge-gold">{SUBTEST_META[d.subtest].shortLabelDe}</span>
                    <h3 style={{ fontSize: "var(--text-base)", marginTop: "0.1rem" }} lang="de">{d.title}</h3>
                  </div>
                  <button type="button" className="btn btn-primary btn-sm" onClick={() => onLaunchDrill(d.id)}>
                    <Play size={14} /> {tx("Dinleme Pratiği Yap", "Practice Listening")}
                  </button>
                </article>
              ))}
            </div>
          )}

          <div className="stack-sm">
            <h2 className="card-title" style={{ fontSize: "var(--text-lg)" }}>
              {tx("D-A-CH Ses Kütüphanesi (Eşzamanlı Dökümlü)", "D-A-CH Audio Library (Synced Transcripts)")}
            </h2>
            {filteredAudio.slice(0, 12).map((clip) => (
              <AudioPlayer
                key={clip.id}
                clip={clip}
                examMode={false}
                preload="none"
                className="offscreen-card"
                ttsProvider={ttsProvider}
                edgeVoiceTier={edgeVoiceTier}
              />
            ))}
            {filteredAudio.length === 0 && (
              <div className="card">{tx(`${regionFilter} bölgesi için ses kaydı bulunamadı.`, `No audio clips found for region ${regionFilter}.`)}</div>
            )}
          </div>
        </div>
      )}

      {/* SCHREIBEN */}
      {tab === "schreiben" && (
        <div key="schreiben" className="panel-enter">
          <Suspense fallback={<div className="card skeleton" style={{ height: 320 }} />}>
            <WritingStudio
              prompts={content?.writingPrompts ?? []}
              activeModel={activeModel}
              onToast={onToast}
              onRefreshDashboard={onRefreshDashboard}
            />
          </Suspense>
        </div>
      )}

      {/* SPRECHEN */}
      {tab === "sprechen" && (
        <div key="sprechen" className="panel-enter">
          <Suspense fallback={<div className="card skeleton" style={{ height: 320 }} />}>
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
        </div>
      )}
    </div>
  );
};
