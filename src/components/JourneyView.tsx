import React, { useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Compass,
  Flame,
  Headphones,
  Languages,
  Loader2,
  Mic,
  PenTool,
  ScrollText,
  Sparkles,
  Target,
} from "lucide-react";
import { REALMS, SUBTEST_META, TELC_PASS_THRESHOLDS } from "../../shared/constants.ts";
import type { RealmId, RealmInfo, ThemeId } from "../../shared/types.ts";
import {
  api,
  formatModelShortLabel,
  type ContentSummary,
  type DashboardResponse,
  type RealmDetail,
} from "../lib/api.ts";
import { NEUTRAL_MODULES, useThemeStyle } from "../lib/themeStyle.tsx";
import { MiddleEarthMap } from "./MiddleEarthMap.tsx";
import { ActivityChronicle } from "./ActivityChronicle.tsx";
import { BeaconFlame } from "./Icons.tsx";
import { CHARACTER_META, FellowshipCompanion, type CompanionCharacter } from "./FellowshipCompanion.tsx";

interface JourneyViewProps {
  dashboard: DashboardResponse;
  content: ContentSummary | null;
  theme?: ThemeId;
  onNavigate: (view: "daily" | "exams" | "studio" | "cheatsheet" | "mistakes", opts?: { studioTab?: string }) => void;
  onLaunchDrill: (drillId: string) => void;
}

interface CompanionShortcut {
  character: CompanionCharacter;
  title: string;
  sub: string;
  neutralSub: string;
  icon: React.ReactNode;
  view: "daily" | "exams" | "studio" | "mistakes";
  studioTab?: string;
}

const COMPANION_STRIP: readonly CompanionShortcut[] = [
  { character: "elven-archer", title: "Lesen", sub: "Legolas · Texte", neutralSub: "Reading", icon: <BookOpen size={15} />, view: "studio", studioTab: "lesen" },
  { character: "tree-guardian", title: "Sprachbausteine", sub: "Baumbart · Lücken", neutralSub: "Grammar", icon: <Languages size={15} />, view: "studio", studioTab: "sprachbausteine" },
  { character: "elf", title: "Hören", sub: "Lirael · D-A-CH", neutralSub: "Listening", icon: <Headphones size={15} />, view: "studio", studioTab: "hoeren" },
  { character: "eagle", title: "Schreiben", sub: "Gwahir · Briefe", neutralSub: "Writing", icon: <PenTool size={15} />, view: "studio", studioTab: "schreiben" },
  { character: "campfire", title: "Sprechen", sub: "Teerunde · Dialog", neutralSub: "Speaking", icon: <Mic size={15} />, view: "studio", studioTab: "sprechen" },
  { character: "dwarf", title: "Mistakes", sub: "Borin · Schmiede", neutralSub: "Review Log", icon: <AlertTriangle size={15} />, view: "mistakes" },
  { character: "ranger", title: "Mock Exams", sub: "Aran · Modelltests", neutralSub: "Timed /300", icon: <ScrollText size={15} />, view: "exams" },
  { character: "gollum", title: "Daily", sub: "Rätsel · Daily", neutralSub: "Practice", icon: <Compass size={15} />, view: "daily" },
];

export const JourneyView: React.FC<JourneyViewProps> = ({
  dashboard,
  content,
  theme = "parchment",
  onNavigate,
  onLaunchDrill,
}) => {
  const { isStandard } = useThemeStyle();
  const isMordor = !isStandard && theme === "moria";
  const [selectedRealm, setSelectedRealm] = useState<RealmInfo | null>(
    () => REALMS.find((r) => r.id === dashboard.profile.currentRealmId) ?? REALMS[0],
  );
  const [realmDetail, setRealmDetail] = useState<RealmDetail | null>(null);
  const [loadingRealm, setLoadingRealm] = useState(false);
  const realmReqSeqRef = useRef(0);

  const handleSelectRealm = async (realm: RealmInfo) => {
    const seq = realmReqSeqRef.current + 1;
    realmReqSeqRef.current = seq;
    setSelectedRealm(realm);
    setLoadingRealm(true);
    setRealmDetail(null);
    try {
      const detail = await api.getRealmDetail(realm.id);
      if (realmReqSeqRef.current !== seq) return;
      setRealmDetail(detail);
    } catch {
      // Show basic realm info gracefully if detail endpoint fails
    } finally {
      if (realmReqSeqRef.current === seq) {
        setLoadingRealm(false);
      }
    }
  };

  // Compute readiness estimate from subtest mastery
  const writtenMastery = (() => {
    const lesen =
      ((dashboard.masteryBySubtest.lesen_t1?.percentage ?? 0) +
        (dashboard.masteryBySubtest.lesen_t2?.percentage ?? 0) +
        (dashboard.masteryBySubtest.lesen_t3?.percentage ?? 0)) /
      3;
    const sb =
      ((dashboard.masteryBySubtest.sprachbausteine_t1?.percentage ?? 0) +
        (dashboard.masteryBySubtest.sprachbausteine_t2?.percentage ?? 0)) /
      2;
    const hoeren =
      ((dashboard.masteryBySubtest.hoeren_t1?.percentage ?? 0) +
        (dashboard.masteryBySubtest.hoeren_t2?.percentage ?? 0) +
        (dashboard.masteryBySubtest.hoeren_t3?.percentage ?? 0)) /
      3;
    const schreiben = dashboard.masteryBySubtest.schreiben?.percentage ?? 0;

    if (dashboard.latestResult) {
      return dashboard.latestResult.writtenTotal;
    }
    return Math.round((lesen / 100) * 75 + (sb / 100) * 30 + (hoeren / 100) * 75 + (schreiben / 100) * 45);
  })();

  const oralMastery =
    dashboard.latestResult?.oralTotal ??
    Math.round(((dashboard.masteryBySubtest.sprechen?.percentage ?? 0) / 100) * 75);
  const totalEstimate = writtenMastery + oralMastery;
  const writtenPct = Math.min(100, Math.round((writtenMastery / 225) * 100));
  const oralPct = Math.min(100, Math.round((oralMastery / 75) * 100));
  const totalPct = Math.min(100, Math.round((totalEstimate / 300) * 100));

  const questsCompleted = dashboard.dailyQuests.filter((q) => q.completed).length;
  const questsTotal = Math.max(dashboard.dailyQuests.length, 1);
  const allQuestsDone = questsTotal > 0 && questsCompleted >= questsTotal;
  const modelShort = formatModelShortLabel(dashboard.settings?.agyModel);
  const totalMockExams = content?.exams?.length || 6;

  // Theme-reactive hero speech
  const heroTitle = isStandard
    ? "Overview · telc Deutsch B1"
    : isMordor
      ? "Tagesmarsch · Schatten & Feuer von Mordor"
      : "Tagesmarsch · Die Hallen von Bruchtal";

  const heroSpeech = allQuestsDone
    ? `Stark gemacht, ${dashboard.profile.displayName || "Freund"}! Dein Tagesziel für heute ist geschafft.`
    : isStandard
      ? "Targeted daily drills, full 300-point mock exams, and spaced-repetition review."
      : isMordor
        ? "Durch Schatten und Feuer zum B1-Zertifikat! Das Feuer von Mordor schmiedet Meister!"
        : "Mae govannen! Die Hallen von Bruchtal leuchten für deinen heutigen Tagesmarsch!";

  const heroSub = allQuestsDone
    ? "Today's daily practice is complete. Try a skill module or timed mock exam next."
    : dashboard.dueReviewCount > 0
      ? `${dashboard.dueReviewCount} due spaced-repetition reviews are queued for today.`
      : isStandard
        ? `Powered by ${modelShort} with German neural audio and official telc B1 scoring.`
        : isMordor
          ? "Forge your telc B1 mastery through timed simulations and sharp grammar drills."
          : "Your serene Elven path targets your weakest telc B1 skills and daily streak.";

  return (
    <div className="stack">
      {/* Full-Width Hero Row */}
      <div className="hero-grid">
        <section
          className="card card-elevated card-illuminated stack"
          aria-labelledby="hero-daily-title"
          style={
            isStandard
              ? undefined
              : {
                  background: isMordor
                    ? "linear-gradient(148deg, var(--bg-elevated) 44%, rgba(242, 100, 25, 0.16) 130%)"
                    : "linear-gradient(148deg, var(--bg-elevated) 46%, rgba(30, 125, 140, 0.12) 105%, rgba(202, 138, 30, 0.14) 140%)",
                }
          }
        >
          <div className="row-between">
            <h1 id="hero-daily-title" className="display-title" style={{ fontSize: "var(--text-xl)" }}>
              {heroTitle}
            </h1>
            <span className="streak-pill">
              <span className={!isStandard && dashboard.streakDays > 0 ? "anim-beacon" : undefined} style={{ display: "inline-flex" }}>
                <BeaconFlame size={15} active={dashboard.streakDays > 0} />
              </span>
              <span>{dashboard.streakDays}-day streak</span>
            </span>
          </div>

          {isStandard ? (
            <div className="stack-sm" style={{ gap: "0.45rem" }}>
              <span className="badge badge-primary" style={{ alignSelf: "flex-start" }}>
                {allQuestsDone
                  ? "Daily Goal Complete"
                  : `${theme === "moria" ? "Carbon" : "Paper"} Edition · ${modelShort}`}
              </span>
              <p style={{ fontSize: "var(--text-base)", fontWeight: 600, color: "var(--ink)", lineHeight: 1.45 }}>
                {heroSpeech}
              </p>
              <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)" }}>{heroSub}</p>
            </div>
          ) : (
            <div className="row" style={{ flexWrap: "nowrap", alignItems: "center", gap: "var(--space-3)" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <FellowshipCompanion
                  character={isMordor ? "mordor-tower" : "elven-queen"}
                  mood={allQuestsDone ? "celebrate" : isMordor ? "forge" : "idle"}
                  size="lg"
                  nameTag={isMordor ? "Barad-dûr" : "Galadriel"}
                  badge={
                    allQuestsDone
                      ? "Tagesziel erreicht!"
                      : isMordor
                        ? `Mordor Mode · ${modelShort}`
                        : `Rivendell · ${modelShort}`
                  }
                  speech={heroSpeech}
                  speechSub={heroSub}
                />
              </div>
              <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <FellowshipCompanion
                  character="hobbit"
                  mood={allQuestsDone ? "happy" : "idle"}
                  size="sm"
                  nameTag="Pip"
                />
              </div>
            </div>
          )}

          <div className="grid-3" style={{ gap: "var(--space-3)" }}>
            <div className="card-recessed" style={{ padding: "var(--space-3)" }}>
              <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--ink-subtle)" }}>Today's Pace</span>
              <div className="mono" style={{ fontWeight: 800, fontSize: "var(--text-lg)" }}>
                {dashboard.today.questionsAnswered} items
              </div>
              <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                Goal: {dashboard.profile.dailyGoalMinutes} min
              </span>
            </div>

            <div className="card-recessed" style={{ padding: "var(--space-3)" }}>
              <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--ink-subtle)" }}>Daily Quests</span>
              <div className="mono" style={{ fontWeight: 800, fontSize: "var(--text-lg)" }}>
                {questsCompleted} / {questsTotal}
              </div>
              <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                {dashboard.totalXp} XP earned
              </span>
            </div>

            <div className="card-recessed" style={{ padding: "var(--space-3)" }}>
              <span style={{ fontSize: "var(--text-xs)", fontWeight: 700, color: "var(--ink-subtle)" }}>Due Reviews</span>
              <div className="mono" style={{ fontWeight: 800, fontSize: "var(--text-lg)" }}>
                {dashboard.dueReviewCount}
              </div>
              <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-muted)" }}>
                {dashboard.activeMistakeCount} active total
              </span>
            </div>
          </div>

          <div className="row">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate("daily")}
            >
              <Compass size={19} aria-hidden="true" />
              {isStandard
                ? dashboard.today.questionsAnswered > 0
                  ? "Continue Daily Practice"
                  : "Start Daily Practice"
                : dashboard.today.questionsAnswered > 0
                  ? "Continue Tagesmarsch"
                  : "Begin Tagesmarsch"}
              <ArrowRight size={17} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => onNavigate("exams")}
            >
              {isStandard ? "Open Mock Exams" : "Open Prüfungshalle"}
            </button>
          </div>
        </section>

        {/* telc B1 Readiness Gauge */}
        <section className="card card-elevated stack" aria-labelledby="readiness-heading">
          <div className="row-between">
            <div>
              <p className="card-kicker" style={{ marginBottom: 0 }}>
                {dashboard.latestResult ? "Latest Mock Result" : "Estimated Readiness"}
              </p>
              <h2 id="readiness-heading" className="card-title">
                telc B1 Gauge
              </h2>
            </div>
            <Target size={24} style={{ color: "var(--accent-gold)" }} aria-hidden="true" />
          </div>

          <div className="row-between" style={{ alignItems: "baseline" }}>
            <div>
              <span className="mono" style={{ fontSize: "2.4rem", fontWeight: 800, color: "var(--ink)" }}>
                {totalEstimate}
              </span>
              <span className="mono" style={{ color: "var(--ink-subtle)", fontSize: "var(--text-lg)", fontWeight: 600 }}>
                {" "}
                / 300
              </span>
            </div>
            <span
              className={`badge ${
                writtenMastery >= TELC_PASS_THRESHOLDS.written &&
                oralMastery >= TELC_PASS_THRESHOLDS.oral
                  ? "badge-success"
                  : "badge-gold"
              }`}
            >
              {dashboard.latestResult?.praedikat ?? (totalPct >= 60 ? "On pass track" : "Building foundation")}
            </span>
          </div>

          <div className="stack-sm">
            <div className="stack-sm" style={{ gap: "0.28rem" }}>
              <div className="row-between" style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
                <span>Written (Pass ≥ 135)</span>
                <span className="mono">
                  {writtenMastery} / 225 ({writtenPct}%)
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${writtenPct >= 60 ? "progress-fill-success" : "progress-fill-gold"}`}
                  style={{ width: `${writtenPct}%` }}
                />
                <span className="progress-marker" style={{ left: "60%" }} title="60% Written Gate (135/225)" />
              </div>
            </div>

            <div className="stack-sm" style={{ gap: "0.28rem" }}>
              <div className="row-between" style={{ fontSize: "var(--text-sm)", fontWeight: 600 }}>
                <span>Oral (Pass ≥ 45)</span>
                <span className="mono">
                  {oralMastery} / 75 ({oralPct}%)
                </span>
              </div>
              <div className="progress-track">
                <div
                  className={`progress-fill ${oralPct >= 60 ? "progress-fill-success" : "progress-fill-gold"}`}
                  style={{ width: `${oralPct}%` }}
                />
                <span className="progress-marker" style={{ left: "60%" }} title="60% Oral Gate (45/75)" />
              </div>
            </div>
          </div>

          <div className="row" style={{ gap: "0.5rem" }}>
            <span className="badge mono">
              {dashboard.completedMockExams} / {totalMockExams} mocks completed
            </span>
            {dashboard.daysUntilExam !== null && (
              <span className="badge badge-sky mono">
                {dashboard.daysUntilExam >= 0 ? `${dashboard.daysUntilExam}d left` : "Exam completed"}
              </span>
            )}
          </div>

          {/* Quick Jump Shortcuts */}
          <div className="row" style={{ gap: "0.45rem", marginTop: "auto", paddingTop: "var(--space-2)", borderTop: "1.5px solid var(--border-hairline)" }}>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("studio", { studioTab: "hoeren" })}
            >
              HD Hören
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("studio", { studioTab: "schreiben" })}
            >
              Schreiben
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onNavigate("studio", { studioTab: "sprechen" })}
            >
              Sprechen
            </button>
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={() => onNavigate("cheatsheet")}
            >
              B1 Cheat Sheet
            </button>
          </div>
        </section>
      </div>

      {/* Interactive Shortcut Strip */}
      <section aria-label={isStandard ? "Practice Shortcuts" : "Fellowship Studio Shortcuts"} className="stack-sm">
        <div className="row-between">
          <p className="card-kicker" style={{ marginBottom: 0 }}>
            {isStandard ? "Quick Access · All Exam Sections" : "Die Gefährten · Quick Studio Companions"}
          </p>
          <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
            {isStandard ? "Jump straight into any subtest or tool" : "Click any companion to jump straight into their chamber"}
          </span>
        </div>
        {isStandard ? (
          <div className="studio-shortcut-strip">
            {COMPANION_STRIP.map((item) => (
              <button
                key={item.title}
                type="button"
                className="studio-shortcut-card"
                onClick={() =>
                  onNavigate(item.view, item.studioTab ? { studioTab: item.studioTab } : undefined)
                }
              >
                <span className="studio-shortcut-icon">{item.icon}</span>
                <span className="studio-shortcut-title">{item.title}</span>
                <span className="studio-shortcut-sub">{item.neutralSub}</span>
              </button>
            ))}
          </div>
        ) : (
          <div className="fellowship-strip stagger-grid">
            {COMPANION_STRIP.map((item) => {
              const meta = CHARACTER_META[item.character];
              return (
                <button
                  key={item.character}
                  type="button"
                  className="fellowship-card"
                  onClick={() =>
                    onNavigate(item.view, item.studioTab ? { studioTab: item.studioTab } : undefined)
                  }
                >
                  <span className="fellowship-card-avatar">
                    <img
                      src={meta.src}
                      alt={meta.name}
                      width={62}
                      height={62}
                      loading="lazy"
                      decoding="async"
                    />
                  </span>
                  <span className="fellowship-card-title">{item.title === "Mistakes" ? "Fehlerbuch" : item.title === "Mock Exams" ? "Prüfungshalle" : item.title === "Daily" ? "Tagesmarsch" : item.title}</span>
                  <span className="fellowship-card-sub">{item.sub}</span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Mistake Review Banner */}
      {dashboard.activeMistakeCount > 0 && (
        <section
          className="card"
          style={
            isStandard
              ? { borderColor: "var(--primary)", background: "var(--bg-elevated)" }
              : {
                  borderColor: "var(--accent-gold)",
                  background: "linear-gradient(100deg, var(--accent-gold-soft), var(--bg-surface) 65%)",
                }
          }
        >
          <FellowshipCompanion
            character="dwarf"
            mood="forge"
            size="md"
            nameTag="Borin"
            badge={
              isStandard
                ? `${dashboard.activeMistakeCount} Active Mistakes`
                : `${dashboard.activeMistakeCount} Fehler in der Schmiede`
            }
            speech={
              isStandard
                ? "Targeted review turns repeated mistakes into steady exam points."
                : "Zeit zum Schmieden! Lass uns deine Fehler mit gezielten Übungen meistern."
            }
            speechSub={
              isStandard
                ? `Review due spaced-repetition items or generate a focused practice set with ${modelShort}.`
                : `Review due spaced-repetition items or forge a fresh AI follow-up set with local ${modelShort}.`
            }
            action={
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => onNavigate("mistakes")}
              >
                <Sparkles size={15} aria-hidden="true" />
                {isStandard ? "Open Mistake Log" : "Open Die Fehlerschmiede"}
              </button>
            }
          />
        </section>
      )}

      {/* Panoramic Map (LOTR) or 8-Module Curriculum Matrix (Standard) */}
      <section className="card stack">
        <div className="row-between">
          <div>
            <p className="card-kicker" style={{ marginBottom: 0 }}>
              {isStandard
                ? "Curriculum Matrix · 8 Study Modules"
                : `Die Karte · ${isMordor ? "Schatten & Feuer Panorama" : "Elfen-Panorama von Bruchtal"}`}
            </p>
            <h2 className="card-title">
              {isStandard ? "telc Deutsch B1 Modules" : "Eight Realms of telc Deutsch B1"}
            </h2>
            <p className="card-subtitle">
              {isStandard
                ? "Select any module below to inspect its drills, writing prompts, and speaking exercises."
                : "Follow Pip across Middle-earth! Click any realm medallion to inspect its drills, writing prompts, and oral quests."}
            </p>
          </div>
          <span className="badge badge-gold">
            {isStandard
              ? `Current: Modul ${dashboard.profile.currentRealmId}`
              : `Current: ${REALMS.find((r) => r.id === dashboard.profile.currentRealmId)?.nameDe ?? "Das Auenland"}`}
          </span>
        </div>

        {isStandard ? (
          <div className="module-matrix" role="list" aria-label="telc Deutsch B1 curriculum modules">
            {REALMS.map((realm) => {
              const nm = NEUTRAL_MODULES[realm.id];
              const isSelected = selectedRealm?.id === realm.id;
              const subtestPcts = realm.subtests.map(
                (s) => dashboard.masteryBySubtest[s]?.percentage ?? 0,
              );
              const avgPct = subtestPcts.length
                ? Math.round(subtestPcts.reduce((a, b) => a + b, 0) / subtestPcts.length)
                : 0;
              return (
                <button
                  key={realm.id}
                  type="button"
                  role="listitem"
                  className="module-card"
                  data-selected={isSelected ? "true" : "false"}
                  onClick={() => handleSelectRealm(realm)}
                >
                  <div className="row-between" style={{ width: "100%", alignItems: "center" }}>
                    <span className="module-card-num">MOD 0{realm.id}</span>
                    <span className="mono" style={{ fontSize: "0.7rem", fontWeight: 700, color: avgPct >= 60 ? "var(--success)" : "var(--ink-subtle)" }}>
                      {avgPct}%
                    </span>
                  </div>
                  <span className="module-card-title">{nm?.titleEn ?? realm.nameEn}</span>
                  <span className="module-card-sub">{nm?.description ?? realm.subtitle}</span>
                  <div className="progress-track" style={{ height: 5, width: "100%", marginTop: "auto" }}>
                    <div
                      className={`progress-fill ${avgPct >= 60 ? "progress-fill-success" : "progress-fill-gold"}`}
                      style={{ width: `${avgPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <MiddleEarthMap
            currentRealmId={dashboard.profile.currentRealmId as RealmId}
            unlockedRealmIds={dashboard.profile.unlockedRealmIds as RealmId[]}
            selectedRealmId={selectedRealm?.id ?? null}
            masteryBySubtest={dashboard.masteryBySubtest}
            theme={theme}
            onSelectRealm={handleSelectRealm}
          />
        )}
      </section>

      {/* Bottom 2-Column Split on Wide Screens: Selected Realm Detail + 12-Week Activity Ledger */}
      <div className="journey-bottom-grid">
        {/* Selected Realm Detail Card */}
        <section className="card stack-sm" aria-live="polite">
          {selectedRealm ? (
            <>
              <div className="row-between">
                <div>
                  <p className="card-kicker" style={{ marginBottom: 0 }}>
                    {isStandard
                      ? `Module 0${selectedRealm.id} · ${NEUTRAL_MODULES[selectedRealm.id]?.titleDe ?? selectedRealm.nameDe}`
                      : `Realm ${selectedRealm.id} · ${selectedRealm.nameEn}`}
                  </p>
                  <h2 className="display-title" style={{ fontSize: "var(--text-xl)" }}>
                    {isStandard
                      ? NEUTRAL_MODULES[selectedRealm.id]?.titleEn ?? selectedRealm.nameEn
                      : selectedRealm.nameDe}
                  </h2>
                  <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)", marginTop: "0.2rem" }}>
                    {isStandard
                      ? NEUTRAL_MODULES[selectedRealm.id]?.description ?? selectedRealm.description
                      : selectedRealm.description}
                  </p>
                </div>
                <div className="row">
                  {selectedRealm.subtests.slice(0, 4).map((s) => (
                    <span key={s} className="badge badge-primary">
                      {SUBTEST_META[s].shortLabelDe}
                    </span>
                  ))}
                </div>
              </div>

              {loadingRealm ? (
                <div className="row" style={{ color: "var(--ink-subtle)", fontSize: "var(--text-sm)" }}>
                  <Loader2 size={15} className="spin" />
                  Consulting the storybook archives for {selectedRealm.nameDe}…
                </div>
              ) : realmDetail ? (
                <div
                  className="stack-sm"
                  style={{ paddingTop: "var(--space-3)", borderTop: "1.5px solid var(--border-hairline)", marginTop: "auto" }}
                >
                  <div className="row">
                    <span className="badge mono">
                      {realmDetail.masteredCount} / {realmDetail.questionCount} mastered
                    </span>
                    {realmDetail.drills.map((d) => (
                      <button
                        key={d.id}
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onLaunchDrill(d.id)}
                      >
                        <BookOpen size={14} aria-hidden="true" />
                        {d.title}
                      </button>
                    ))}
                  </div>

                  <div className="row">
                    {realmDetail.writingPrompts.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onNavigate("studio", { studioTab: "schreiben" })}
                      >
                        <PenTool size={14} aria-hidden="true" />
                        Schreiben ({realmDetail.writingPrompts.length})
                      </button>
                    )}
                    {realmDetail.speakingScenarios.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => onNavigate("studio", { studioTab: "sprechen" })}
                      >
                        <Mic size={14} aria-hidden="true" />
                        Sprechen ({realmDetail.speakingScenarios.length})
                      </button>
                    )}
                    {selectedRealm.id === 8 && (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm"
                        onClick={() => onNavigate("exams")}
                      >
                        <Flame size={14} aria-hidden="true" />
                        Enter Mock Exam
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="row" style={{ marginTop: "auto" }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onNavigate("studio")}
                  >
                    Open Übungskammern
                  </button>
                </div>
              )}
            </>
          ) : (
            <p style={{ color: "var(--ink-muted)" }}>Select any realm on the map above to explore its drills.</p>
          )}
        </section>

        {/* 12-Week Activity Ledger */}
        <ActivityChronicle
          recentActivity={dashboard.recentActivity}
          streakDays={dashboard.streakDays}
          daysUntilExam={dashboard.daysUntilExam}
          examDate={dashboard.profile.examDate}
        />
      </div>
    </div>
  );
};
