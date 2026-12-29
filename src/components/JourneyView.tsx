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
} from "lucide-react";
import { REALMS, SUBTEST_META } from "../../shared/constants.ts";
import type { RealmId, RealmInfo, ThemeId } from "../../shared/types.ts";
import {
  api,
  formatModelShortLabel,
  type ContentSummary,
  type DashboardResponse,
  type RealmDetail,
} from "../lib/api.ts";
import { NEUTRAL_MODULES, useThemeStyle } from "../lib/themeStyle.tsx";
import { useI18n } from "../lib/i18n.tsx";
import { MiddleEarthMap } from "./MiddleEarthMap.tsx";
import { ActivityChronicle } from "./ActivityChronicle.tsx";
import { ReadinessOrbital } from "./ReadinessOrbital.tsx";
import { QuickSparkCard } from "./QuickSparkCard.tsx";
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
  const { tx, fmtPct, fmtMin } = useI18n();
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

  // Consume science-based readiness report (never overwrite with partial mock latestResult!)
  const readiness = dashboard.readiness;
  const writtenMastery = readiness ? readiness.writtenProjected : 0;
  const oralMastery = readiness?.oralProjected ?? 0;
  const studyEffort = readiness?.studyEffort;
  const retention = readiness?.retention;
  const topRecommendation = readiness?.recommendations[0] ?? null;

  const questsCompleted = dashboard.dailyQuests.filter((q) => q.completed).length;
  const questsTotal = Math.max(dashboard.dailyQuests.length, 1);
  const allQuestsDone = questsTotal > 0 && questsCompleted >= questsTotal;
  const modelShort = formatModelShortLabel(dashboard.settings?.agyModel);
  const totalMockExams = content?.exams?.length || 6;

  const todayMinLabel = studyEffort
    ? `${studyEffort.todayMinutes} / ${studyEffort.dailyGoalMinutes} ${tx("dk", "min")}`
    : `${Math.round(dashboard.today.minutesPracticed)} / ${dashboard.profile.dailyGoalMinutes} ${tx("dk", "min")}`;
  const effortSubLabel = studyEffort
    ? `${fmtMin(studyEffort.last7DaysMinutes)} (7${tx(" g", "d")}) · ${studyEffort.activeDaysLast7}/7${tx(" aktif", "d active")}${
        studyEffort.recommendedDailyMinutes !== null
          ? ` · ${tx("Hedef", "Goal")} ${fmtMin(studyEffort.recommendedDailyMinutes)}/${tx("g", "d")}`
          : ""
      }`
    : tx(
        `${dashboard.today.questionsAnswered} soru · ${questsCompleted}/${questsTotal} görev`,
        `${dashboard.today.questionsAnswered} items · ${questsCompleted}/${questsTotal} quests`,
      );

  const forecastMainLabel =
    readiness && readiness.overallPassProb !== null
      ? fmtPct(readiness.overallPassProb)
      : readiness && readiness.writtenPassProb !== null
        ? `${fmtPct(readiness.writtenPassProb)} ${tx("Y", "W")}`
        : tx("Hesaplanıyor", "Calibrating");
  const forecastSubLabel = readiness
    ? readiness.overallPassProb !== null
      ? tx(
          `Yazılı ${fmtPct(readiness.writtenPassProb ?? 0)} · Sözlü ${fmtPct(readiness.oralPassProb ?? 0)}`,
          `Written ${readiness.writtenPassProb ?? 0}% · Oral ${readiness.oralPassProb ?? 0}%`,
        )
      : tx(
          `${readiness.testedSubtestCount}/${readiness.totalSubtestCount} bölüm · ${readiness.oralPassProb === null ? "Sözlü bekleniyor" : `Sözlü ${fmtPct(readiness.oralPassProb)}`}`,
          `${readiness.testedSubtestCount}/${readiness.totalSubtestCount} parts · ${readiness.oralPassProb === null ? "Oral pending" : `Oral ${readiness.oralPassProb}%`}`,
        )
    : tx("Ön ölçüm gerekli", "Baseline needed");

  const coverageMainLabel = readiness ? fmtPct(readiness.blueprintCoveragePct) : fmtPct(0);
  const coverageSubLabel = readiness
    ? tx(
        `${readiness.objectiveMasteredTotal}/${readiness.objectivePracticalTarget} soru · ${readiness.completedMockExams} deneme`,
        `${readiness.objectiveMasteredTotal}/${readiness.objectivePracticalTarget} items · ${readiness.completedMockExams} mocks`,
      )
    : tx(`${dashboard.completedMockExams}/${totalMockExams} deneme`, `${dashboard.completedMockExams}/${totalMockExams} mocks`);

  const retentionMainLabel =
    retention && retention.retentionPct !== null ? fmtPct(retention.retentionPct) : "—";
  const retentionSubLabel = retention
    ? retention.retentionPct !== null
      ? tx(
          `${retention.dueReviewCount} bekleyen · ${retention.healingRatePct !== null ? `${fmtPct(retention.healingRatePct)} pekişti` : "Hata yok"}`,
          `${retention.dueReviewCount} due · ${retention.healingRatePct !== null ? `${retention.healingRatePct}% healed` : "No mistakes"}`,
        )
      : tx(
          `5+ soru gerekli (${retention.trackedItemCount})`,
          `Needs 5+ items (${retention.trackedItemCount} now)`,
        )
    : tx(`${dashboard.dueReviewCount} bekleyen tekrar`, `${dashboard.dueReviewCount} due reviews`);

  // Theme-reactive hero speech
  const heroTitle = isStandard
    ? tx("Genel Bakış · telc Deutsch B1", "Overview · telc Deutsch B1")
    : isMordor
      ? "Tagesmarsch · Schatten & Feuer von Mordor"
      : "Tagesmarsch · Die Hallen von Bruchtal";

  const heroSpeech = allQuestsDone
    ? tx(
        `Harika iş, ${dashboard.profile.displayName || "Dostum"}! Bugünkü hedefini tamamladın.`,
        `Stark gemacht, ${dashboard.profile.displayName || "Freund"}! Dein Tagesziel für heute ist geschafft.`,
      )
    : isStandard
      ? tx(
          "Hedefli günlük pratikler, 300 puanlık tam deneme sınavları ve aralıklı tekrar.",
          "Targeted daily drills, full 300-point mock exams, and spaced-repetition review.",
        )
      : isMordor
        ? "Durch Schatten und Feuer zum B1-Zertifikat! Das Feuer von Mordor schmiedet Meister!"
        : "Mae govannen! Die Hallen von Bruchtal leuchten für deinen heutigen Tagesmarsch!";

  const heroSub = allQuestsDone
    ? tx(
        "Bugünkü günlük pratik tamamlandı. Sırada bir beceri modülü veya süreli deneme sınavı deneyebilirsin.",
        "Today's daily practice is complete. Try a skill module or timed mock exam next.",
      )
    : dashboard.dueReviewCount > 0
      ? tx(
          `Bugün için ${dashboard.dueReviewCount} aralıklı tekrar sorusu sırada.`,
          `${dashboard.dueReviewCount} due spaced-repetition reviews are queued for today.`,
        )
      : isStandard
        ? tx(
            `Nöral Almanca ses, resmi telc B1 puanlaması ve ${modelShort} desteğiyle çalış.`,
            `Powered by ${modelShort} with German neural audio and official telc B1 scoring.`,
          )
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
              <span>{tx(`${dashboard.streakDays} günlük seri`, `${dashboard.streakDays}-day streak`)}</span>
            </span>
          </div>

          {isStandard ? (
            <div className="stack-sm" style={{ gap: "0.45rem" }}>
              <span className="badge badge-primary" style={{ alignSelf: "flex-start" }}>
                {allQuestsDone
                  ? tx("Günlük Hedef Tamamlandı", "Daily Goal Complete")
                  : `${theme === "moria" ? tx("Koyu Tema", "Carbon") : tx("Açık Tema", "Paper")} · ${modelShort}`}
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
              <div className="dd-hero-pip" style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <FellowshipCompanion
                  character="hobbit"
                  mood={allQuestsDone ? "happy" : "idle"}
                  size="sm"
                  nameTag="Pip"
                />
              </div>
            </div>
          )}

          <div className="dd-kpi-strip" aria-label={tx("Bilimsel telc B1 çalışma istatistikleri", "Science-based telc B1 study telemetry")}>
            <div className="dd-kpi-cell">
              <span className="dd-kpi-label">{tx("Çalışma Eforu", "Study Effort")}</span>
              <div className="mono dd-kpi-value">{todayMinLabel}</div>
              <span className="dd-kpi-sub">{effortSubLabel}</span>
            </div>

            <div className="dd-kpi-cell">
              <span className="dd-kpi-label">{tx("Geçme Tahmini", "Pass Forecast")}</span>
              <div
                className="mono dd-kpi-value"
                style={{
                  color:
                    readiness?.overallPassProb != null
                      ? readiness.overallPassProb >= 70
                        ? "var(--success)"
                        : readiness.overallPassProb >= 40
                          ? "var(--accent-gold-ink)"
                          : "var(--danger)"
                      : undefined,
                }}
              >
                {forecastMainLabel}
              </div>
              <span className="dd-kpi-sub">{forecastSubLabel}</span>
            </div>

            <div className="dd-kpi-cell">
              <span className="dd-kpi-label">{tx("Kapsama Oranı", "Blueprint Coverage")}</span>
              <div className="mono dd-kpi-value">{coverageMainLabel}</div>
              <span className="dd-kpi-sub">{coverageSubLabel}</span>
            </div>

            <div className="dd-kpi-cell">
              <span className="dd-kpi-label">{tx("Kalıcılık", "Memory Retention")}</span>
              <div className="mono dd-kpi-value">{retentionMainLabel}</div>
              <span className="dd-kpi-sub">{retentionSubLabel}</span>
            </div>
          </div>

          {topRecommendation && (
            <div className="dd-roi-banner" role="region" aria-label={tx("En yüksek getirili sonraki adım", "Highest-ROI next step")}>
              <div className="dd-roi-copy">
                <div className="row" style={{ gap: "0.4rem", alignItems: "center", flexWrap: "wrap" }}>
                  <span className="badge badge-primary" style={{ fontSize: "0.625rem" }}>
                    {tx("En Verimli Adım", "Highest-ROI Next Step")}
                  </span>
                  <span className="badge badge-gold" style={{ fontSize: "0.625rem" }}>
                    {topRecommendation.impactLabel}
                  </span>
                </div>
                <strong className="dd-roi-title">{topRecommendation.title}</strong>
                <span className="dd-roi-reason">{topRecommendation.reason}</span>
              </div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  onNavigate(
                    topRecommendation.view,
                    topRecommendation.studioTab
                      ? { studioTab: topRecommendation.studioTab }
                      : undefined,
                  )
                }
              >
                {tx("Başla", "Go")} <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="row hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => onNavigate("daily")}
            >
              <Compass size={19} aria-hidden="true" />
              {isStandard
                ? dashboard.today.questionsAnswered > 0
                  ? tx("Günlük Pratiğe Devam Et", "Continue Daily Practice")
                  : tx("Günlük Pratiği Başlat", "Start Daily Practice")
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
              {isStandard ? tx("Deneme Sınavlarını Aç", "Open Mock Exams") : "Open Prüfungshalle"}
            </button>
          </div>
        </section>

        {/* Dual-Gate telc B1 Readiness Observatory */}
        <ReadinessOrbital
          writtenMastery={writtenMastery}
          oralMastery={oralMastery}
          masteryBySubtest={dashboard.masteryBySubtest}
          readiness={readiness}
          daysUntilExam={dashboard.daysUntilExam}
          completedMockExams={dashboard.completedMockExams}
          totalMockExams={totalMockExams}
          latestPraedikat={readiness?.predictedPraedikat ?? dashboard.latestResult?.praedikat}
          isStandard={isStandard}
          onNavigate={onNavigate}
        />
      </div>

      {/* 3D Tactile B1 Redemittel & Grammar Flashcard */}
      <QuickSparkCard
        weakestGrammarTags={dashboard.weakestGrammarTags.map((w) => w.tag)}
        onOpenGrammar={() => onNavigate("studio", { studioTab: "sprachbausteine" })}
      />

      {/* Interactive Shortcut Strip */}
      <section aria-label={isStandard ? "Practice Shortcuts" : "Fellowship Studio Shortcuts"} className="stack-sm">
        <div className="row-between">
          <h2 className="card-title" style={{ fontSize: "var(--text-base)" }}>
            {isStandard ? tx("Hızlı Erişim", "Quick Access") : "Die Gefährten"}
          </h2>
          <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
            {isStandard ? tx("Tüm sınav bölümleri ve araçlar", "All exam sections & tools") : tx("İlgili bölüme geçmek için bir karaktere tıkla", "Click any companion to jump straight into their chamber")}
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
                ? tx(`${dashboard.activeMistakeCount} Aktif Hata`, `${dashboard.activeMistakeCount} Active Mistakes`)
                : `${dashboard.activeMistakeCount} Fehler in der Schmiede`
            }
            speech={
              isStandard
                ? tx("Hedefli tekrar, tekrarlanan hataları kalıcı sınav puanına dönüştürür.", "Targeted review turns repeated mistakes into steady exam points.")
                : "Zeit zum Schmieden! Lass uns deine Fehler mit gezielten Übungen meistern."
            }
            speechSub={
              isStandard
                ? tx(`Bekleyen tekrar sorularını gözden geçir veya ${modelShort} ile odaklı set oluştur.`, `Review due spaced-repetition items or generate a focused practice set with ${modelShort}.`)
                : `Review due spaced-repetition items or forge a fresh AI follow-up set with local ${modelShort}.`
            }
            action={
              <button
                type="button"
                className="btn btn-gold btn-sm"
                onClick={() => onNavigate("mistakes")}
              >
                <Sparkles size={15} aria-hidden="true" />
                {isStandard ? tx("Hata Defterini Aç", "Open Mistake Log") : "Open Die Fehlerschmiede"}
              </button>
            }
          />
        </section>
      )}

      {/* Panoramic Map (LOTR) or 8-Module Curriculum Matrix (Standard) */}
      <section className="card stack">
        <div className="row-between">
          <div>
            <h2 className="card-title">
              {isStandard ? tx("telc Deutsch B1 Modülleri", "telc Deutsch B1 Modules") : "Eight Realms of telc Deutsch B1"}
            </h2>
            <p className="card-subtitle">
              {isStandard
                ? tx("Alıştırmalarını, yazma konularını ve konuşma görevlerini görmek için bir modül seç.", "Select any module below to inspect its drills, writing prompts, and speaking exercises.")
                : "Follow Pip across Middle-earth! Click any realm medallion to inspect its drills, writing prompts, and oral quests."}
            </p>
          </div>
          <span className="badge badge-gold">
            {isStandard
              ? tx(`Güncel: Modul ${dashboard.profile.currentRealmId}`, `Current: Modul ${dashboard.profile.currentRealmId}`)
              : `Current: ${REALMS.find((r) => r.id === dashboard.profile.currentRealmId)?.nameDe ?? "Das Auenland"}`}
          </span>
        </div>

        {isStandard ? (
          <div className="module-matrix" role="list" aria-label="telc Deutsch B1 curriculum modules">
            {REALMS.map((realm) => {
              const nm = NEUTRAL_MODULES[realm.id];
              const isSelected = selectedRealm?.id === realm.id;
              let weightedSum = 0;
              let weightTotal = 0;
              let anyTested = false;
              let minConf = 1;
              for (const s of realm.subtests) {
                const stat = dashboard.masteryBySubtest[s];
                const weight = stat?.maxPoints ?? SUBTEST_META[s].maxPoints;
                const pct = stat?.verifiedMasteryPct ?? stat?.percentage ?? 0;
                if ((stat?.uniqueAttempted ?? stat?.attempted ?? 0) > 0) {
                  anyTested = true;
                  minConf = Math.min(minConf, stat?.confidence ?? 0.5);
                }
                weightedSum += pct * weight;
                weightTotal += weight;
              }
              const avgPct = weightTotal > 0 ? Math.round(weightedSum / weightTotal) : 0;
              const pctLabel = !anyTested ? "—" : minConf < 0.35 ? `~${avgPct}%` : `${avgPct}%`;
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
                    <span
                      className="mono"
                      style={{
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        color: !anyTested
                          ? "var(--ink-subtle)"
                          : avgPct >= 60
                            ? "var(--success)"
                            : "var(--accent-gold-ink)",
                      }}
                    >
                      {pctLabel}
                    </span>
                  </div>
                  <span className="module-card-title">{tx(nm?.titleTr ?? realm.nameEn, nm?.titleEn ?? realm.nameEn)}</span>
                  <span className="module-card-sub">{tx(nm?.descriptionTr ?? realm.subtitle, nm?.description ?? realm.subtitle)}</span>
                  <div className="progress-track" style={{ height: 5, width: "100%", marginTop: "auto" }}>
                    <div
                      className={`progress-fill ${avgPct >= 60 ? "progress-fill-success" : "progress-fill-gold"}`}
                      style={{ width: `${anyTested ? avgPct : 0}%` }}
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
                  <h2 className="display-title" style={{ fontSize: "var(--text-xl)" }}>
                    {isStandard
                      ? `0${selectedRealm.id} · ${tx(NEUTRAL_MODULES[selectedRealm.id]?.titleTr ?? selectedRealm.nameEn, NEUTRAL_MODULES[selectedRealm.id]?.titleEn ?? selectedRealm.nameEn)}`
                      : selectedRealm.nameDe}
                  </h2>
                  <p style={{ fontSize: "var(--text-sm)", color: "var(--ink-muted)", marginTop: "0.25rem" }}>
                    {isStandard
                      ? tx(NEUTRAL_MODULES[selectedRealm.id]?.descriptionTr ?? selectedRealm.description, NEUTRAL_MODULES[selectedRealm.id]?.description ?? selectedRealm.description)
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
                    {isStandard ? "Open Practice" : "Open Übungskammern"}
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
