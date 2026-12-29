import React, { useMemo, useState } from "react";
import { ArrowRight, Target } from "lucide-react";
import { TELC_PASS_THRESHOLDS } from "../../shared/constants.ts";
import type { PacingStatus, ReadinessReport, SubtestId, SubtestMasteryStat } from "../../shared/types.ts";
import { useI18n } from "../lib/i18n.tsx";

interface ReadinessOrbitalProps {
  writtenMastery: number;
  oralMastery: number;
  masteryBySubtest: Record<string, SubtestMasteryStat | undefined>;
  readiness?: ReadinessReport;
  daysUntilExam: number | null;
  completedMockExams: number;
  totalMockExams: number;
  latestPraedikat?: string | null;
  isStandard: boolean;
  onNavigate: (
    view: "daily" | "exams" | "studio" | "cheatsheet" | "mistakes",
    opts?: { studioTab?: string },
  ) => void;
}

interface SkillRow {
  id: string;
  label: string;
  shortLabel: string;
  studioTab: string;
  maxPts: number;
  testedMaxPts: number;
  estPts: number;
  estPct: number;
  confidence: number;
  rawCorrect: number;
  rawAttempted: number;
  uniqueAttempted: number;
  isUntested: boolean;
  isCalibrating: boolean;
  pacingStatus: PacingStatus;
  pillValue: string;
}

const CONFIDENCE_LABEL_EN: Record<ReadinessReport["calibrationState"], string> = {
  diagnostic_needed: "Diagnostic",
  calibrating: "Low conf.",
  moderate: "Moderate conf.",
  high: "High conf.",
};
const CONFIDENCE_LABEL_TR: Record<ReadinessReport["calibrationState"], string> = {
  diagnostic_needed: "Ön Ölçüm",
  calibrating: "Düşük güven",
  moderate: "Orta güven",
  high: "Yüksek güven",
};

function round1(v: number): number {
  return Math.round(v * 10) / 10;
}

export const ReadinessOrbital: React.FC<ReadinessOrbitalProps> = ({
  writtenMastery,
  oralMastery,
  masteryBySubtest,
  readiness,
  daysUntilExam,
  completedMockExams,
  totalMockExams,
  latestPraedikat,
  isStandard,
  onNavigate,
}) => {
  const { tx, fmtPct } = useI18n();
  const skills: SkillRow[] = useMemo(() => {
    const defs: Array<{
      id: string;
      label: string;
      shortLabel: string;
      studioTab: string;
      keys: SubtestId[];
      maxPts: number;
    }> = [
      { id: "lesen", label: "Lesen", shortLabel: "Lesen", studioTab: "lesen", keys: ["lesen_t1", "lesen_t2", "lesen_t3"], maxPts: 75 },
      { id: "sb", label: "Sprachbausteine", shortLabel: "Grammatik", studioTab: "sprachbausteine", keys: ["sprachbausteine_t1", "sprachbausteine_t2"], maxPts: 30 },
      { id: "hoeren", label: "Hören", shortLabel: "Hören", studioTab: "hoeren", keys: ["hoeren_t1", "hoeren_t2", "hoeren_t3"], maxPts: 75 },
      { id: "schreiben", label: "Schreiben", shortLabel: "Schreiben", studioTab: "schreiben", keys: ["schreiben"], maxPts: 45 },
      { id: "sprechen", label: "Sprechen", shortLabel: "Sprechen", studioTab: "sprechen", keys: ["sprechen"], maxPts: 75 },
    ];

    return defs.map((def) => {
      let testedMaxPts = 0;
      let estPts = 0;
      let confWeighted = 0;
      let rawCorrect = 0;
      let rawAttempted = 0;
      let uniqueAttempted = 0;
      let pacingStatus: PacingStatus = "no_data";

      for (const k of def.keys) {
        const rs = readiness?.subtests[k];
        const ms = masteryBySubtest[k];
        const maxP = rs?.maxPoints ?? ms?.maxPoints ?? def.maxPts / def.keys.length;
        const uniq = rs?.uniqueAttempted ?? ms?.uniqueAttempted ?? (ms && ms.attempted > 0 ? ms.attempted : 0);
        const att = rs?.attempted ?? ms?.attempted ?? 0;
        const ok = rs?.correct ?? ms?.correct ?? 0;
        rawAttempted += att;
        rawCorrect += ok;
        uniqueAttempted += uniq;

        if (uniq > 0) {
          testedMaxPts += maxP;
          estPts += rs?.estimatedPoints ?? ms?.estimatedPoints ?? ((ms?.percentage ?? 0) / 100) * maxP;
          confWeighted += (rs?.confidence ?? ms?.confidence ?? 0.5) * maxP;
        }
        const ps = rs?.pacingStatus ?? ms?.pacingStatus ?? "no_data";
        if (ps === "slow") pacingStatus = "slow";
        else if (ps === "rushing" && pacingStatus !== "slow") pacingStatus = "rushing";
        else if (ps === "on_pace" && pacingStatus === "no_data") pacingStatus = "on_pace";
      }

      const isUntested = testedMaxPts === 0;
      const confidence = isUntested ? 0 : confWeighted / def.maxPts;
      const estPct = isUntested ? 0 : Math.round((estPts / testedMaxPts) * 100);
      const isCalibrating = !isUntested && confidence < 0.5;
      const pillValue = isUntested ? "—" : isCalibrating ? `~${estPct}%*` : `${estPct}%`;

      return {
        id: def.id,
        label: def.label,
        shortLabel: def.shortLabel,
        studioTab: def.studioTab,
        maxPts: def.maxPts,
        testedMaxPts: round1(testedMaxPts),
        estPts: round1(estPts),
        estPct,
        confidence,
        rawCorrect,
        rawAttempted,
        uniqueAttempted,
        isUntested,
        isCalibrating,
        pacingStatus,
        pillValue,
      };
    });
  }, [masteryBySubtest, readiness]);

  const [selectedId, setSelectedId] = useState<string>("lesen");
  const activeSkill = skills.find((s) => s.id === selectedId) ?? skills[0];

  const isDiagnostic = readiness?.calibrationState === "diagnostic_needed";
  const calibrationPct = readiness?.calibrationPct ?? 0;
  const writtenEst = readiness ? readiness.writtenProjected : writtenMastery;
  const writtenTestedMax = readiness ? readiness.writtenTestedPointsMax : 225;
  const oralEst = readiness ? readiness.oralProjected : oralMastery;
  const overallPassProb = readiness?.overallPassProb ?? null;
  const writtenPassProb = readiness?.writtenPassProb ?? null;
  const oralPassProb = readiness?.oralPassProb ?? null;
  const praedikat = readiness ? readiness.predictedPraedikat : latestPraedikat ?? null;

  const writtenPct = isDiagnostic
    ? Math.min(100, calibrationPct)
    : Math.min(100, Math.round((writtenEst / 225) * 100));
  const oralPct = isDiagnostic
    ? 0
    : Math.min(100, Math.round(((oralEst ?? 0) / 75) * 100));

  const centerScore = isDiagnostic
    ? fmtPct(calibrationPct)
    : readiness?.overallProjected !== null && readiness?.overallProjected !== undefined
      ? `${Math.round(readiness.overallProjected)}`
      : writtenTestedMax > 0
        ? `${Math.round(writtenEst)}`
        : "—";

  const centerSub = isDiagnostic
    ? tx("ÖLÇÜM", "CALIBRATED")
    : readiness?.overallProjected !== null && readiness?.overallProjected !== undefined
      ? readiness.projectedMarginTotal
        ? `/ 300 ±${Math.round(readiness.projectedMarginTotal)}`
        : "/ 300"
      : writtenTestedMax > 0
        ? tx(`/ ${Math.round(writtenTestedMax)} denendi`, `/ ${Math.round(writtenTestedMax)} tested`)
        : "/ 300";

  const centerBadgeText = isDiagnostic
    ? tx("ÖN ÖLÇÜM", "DIAGNOSTIC")
    : overallPassProb !== null
      ? tx(`${fmtPct(overallPassProb)} GEÇER`, `${overallPassProb}% PASS`)
      : writtenPassProb !== null
        ? tx("SÖZLÜ BEKLİYOR", "ORAL PENDING")
        : tx("HESAPLANIYOR", "CALIBRATING");

  const centerBadgeTone =
    isDiagnostic || overallPassProb === null
      ? "badge-gold"
      : overallPassProb >= 70
        ? "badge-success"
        : overallPassProb >= 40
          ? "badge-gold"
          : "badge-danger";

  // Dual concentric SVG circles
  const rOuter = 64;
  const cOuter = 2 * Math.PI * rOuter;
  const rInner = 48;
  const cInner = 2 * Math.PI * rInner;
  const passAngleDeg = -90 + 0.6 * 360;
  const passRad = (passAngleDeg * Math.PI) / 180;
  const ox = 82 + rOuter * Math.cos(passRad);
  const oy = 82 + rOuter * Math.sin(passRad);
  const ix = 82 + rInner * Math.cos(passRad);
  const iy = 82 + rInner * Math.sin(passRad);

  const outerStroke = isDiagnostic
    ? "var(--primary)"
    : writtenEst >= TELC_PASS_THRESHOLDS.written && (writtenPassProb === null || writtenPassProb >= 60)
      ? "var(--success)"
      : "var(--primary)";
  const innerStroke =
    oralEst !== null && oralEst >= TELC_PASS_THRESHOLDS.oral
      ? "var(--success)"
      : "var(--accent-gold)";

  return (
    <section className="card card-elevated stack dd-orbital-card" aria-labelledby="readiness-heading">
      <div className="row-between">
        <div>
          <h2 id="readiness-heading" className="card-title">
            {isDiagnostic
              ? tx("telc B1 Ön Ölçüm", "telc B1 Calibration")
              : praedikat
                ? tx(`telc B1 Tahmini · ${praedikat}`, `telc B1 Forecast · ${praedikat}`)
                : tx("telc B1 Hazırlık", "telc B1 Readiness")}
          </h2>
          <p className="card-subtitle" style={{ marginTop: "0.15rem", fontSize: "var(--text-xs)" }}>
            {isDiagnostic
              ? tx(
                  `Bayesyen çift eşik modeli · ${readiness?.testedSubtestCount ?? 0}/${readiness?.totalSubtestCount ?? 10} bölüm örneklendi`,
                  `Bayesian dual-gate model · ${readiness?.testedSubtestCount ?? 0}/${readiness?.totalSubtestCount ?? 10} subtests sampled`,
                )
              : tx("Çift %60 eşiği · Yazılı ≥135/225, Sözlü ≥45/75", "Dual 60% gate · Written ≥135/225, Oral ≥45/75")}
          </p>
        </div>
        <Target size={20} style={{ color: "var(--accent-gold)" }} aria-hidden="true" />
      </div>

      <div className="dd-orbital-top">
        <div
          className="dd-orbital-svg-wrap"
          role="img"
          aria-label={
            isDiagnostic
              ? `Calibration ${calibrationPct}% across ${readiness?.testedSubtestCount ?? 0} of ${readiness?.totalSubtestCount ?? 10} subtests`
              : `Written projected ${writtenEst}/225, Oral ${oralEst ?? "untested"}/75`
          }
        >
          <svg width="164" height="164" viewBox="0 0 164 164" className="dd-orbital-svg">
            {/* Outer Track */}
            <circle cx="82" cy="82" r={rOuter} fill="none" stroke="var(--border-hairline)" strokeWidth="10" />
            <circle
              cx="82"
              cy="82"
              r={rOuter}
              fill="none"
              stroke={outerStroke}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={cOuter}
              strokeDashoffset={cOuter * (1 - writtenPct / 100)}
              transform="rotate(-90 82 82)"
              className="dd-orbital-arc"
            />
            {!isDiagnostic && (
              <circle cx={ox} cy={oy} r="3.5" fill="var(--accent-gold)" stroke="var(--bg-surface)" strokeWidth="1.5">
                <title>Written Pass Gate: 135/225 (60%)</title>
              </circle>
            )}

            {/* Inner Track: Oral /75 */}
            <circle cx="82" cy="82" r={rInner} fill="none" stroke="var(--border-hairline)" strokeWidth="8" />
            {oralPct > 0 && (
              <circle
                cx="82"
                cy="82"
                r={rInner}
                fill="none"
                stroke={innerStroke}
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={cInner}
                strokeDashoffset={cInner * (1 - oralPct / 100)}
                transform="rotate(-90 82 82)"
                className="dd-orbital-arc"
              />
            )}
            {!isDiagnostic && (
              <circle cx={ix} cy={iy} r="3" fill="var(--accent-gold)" stroke="var(--bg-surface)" strokeWidth="1.5">
                <title>Oral Pass Gate: 45/75 (60%)</title>
              </circle>
            )}
          </svg>
          <div className="dd-orbital-center">
            <span className="dd-orbital-score mono">{centerScore}</span>
            <span className="dd-orbital-max mono">{centerSub}</span>
            <span
              className={`badge ${centerBadgeTone}`}
              style={{ fontSize: "0.625rem", padding: "1px 6px", marginTop: 3 }}
            >
              {centerBadgeText}
            </span>
          </div>
        </div>

        <div className="dd-orbital-meta">
          {isDiagnostic ? (
            <>
              <div className="dd-gate-row">
                <span>{tx("Örneklenen bölüm", "Subtests sampled")}</span>
                <strong className="mono">
                  {readiness?.testedSubtestCount ?? 0}/{readiness?.totalSubtestCount ?? 10}
                </strong>
              </div>
              <div className="dd-gate-row">
                <span>{tx("Yazılı (≥135)", "Written (≥135)")}</span>
                <strong className="mono">
                  {writtenTestedMax > 0 ? `~${round1(writtenEst)}/${Math.round(writtenTestedMax)}p` : tx("Başlanmadı", "Not started")}
                </strong>
              </div>
              <div className="dd-gate-row">
                <span>{tx("Sözlü (≥45)", "Oral (≥45)")}</span>
                <strong className="mono">
                  {oralEst !== null ? `~${round1(oralEst)}/75` : tx("Denenmedi", "Untested")}
                </strong>
              </div>
            </>
          ) : (
            <>
              <div className="dd-gate-row">
                <span>{tx("Yazılı (≥135)", "Written (≥135)")}</span>
                <strong className="mono">
                  {round1(writtenEst)}/225{" "}
                  <span style={{ color: "var(--ink-subtle)", fontWeight: 600 }}>
                    {writtenPassProb !== null
                      ? `(${fmtPct(writtenPassProb)})`
                      : `(${Math.round(readiness?.writtenUntestedMax ?? 0)}p ${tx("kaldı", "left")})`}
                  </span>
                </strong>
              </div>
              <div className="dd-gate-row">
                <span>{tx("Sözlü (≥45)", "Oral (≥45)")}</span>
                <strong className="mono">
                  {oralEst !== null
                    ? `${round1(oralEst)}/75 (${fmtPct(oralPassProb ?? 0)})`
                    : tx("Denenmedi", "Untested")}
                </strong>
              </div>
            </>
          )}

          <div className="row" style={{ gap: "0.35rem", flexWrap: "wrap", marginTop: 2 }}>
            <span className="badge mono">
              {completedMockExams}/{totalMockExams} {tx("deneme", "mocks")}
            </span>
            {readiness && (
              <span className="badge badge-primary" title={tx(`Ağırlıklı Bayesyen ölçüm: ${fmtPct(calibrationPct)}`, `Weighted Bayesian calibration: ${calibrationPct}%`)}>
                {tx(CONFIDENCE_LABEL_TR[readiness.calibrationState], CONFIDENCE_LABEL_EN[readiness.calibrationState])}
              </span>
            )}
            {daysUntilExam !== null && (
              <span className="badge badge-sky mono">
                {daysUntilExam >= 0 ? tx(`${daysUntilExam} g kaldı`, `${daysUntilExam}d left`) : tx("Sınav geçti", "Exam done")}
              </span>
            )}
          </div>

          <div className="dd-skill-detail">
            <div key={activeSkill.id} className="dd-swap-in" style={{ minWidth: 0 }}>
              <div className="dd-skill-detail-k">
                {activeSkill.label} · {activeSkill.maxPts} {tx("puan", "pts")}
                {activeSkill.isCalibrating ? tx(" · Tahm.*", " · Est.*") : ""}
              </div>
              <div className="dd-skill-detail-v mono">
                {activeSkill.isUntested
                  ? tx("Denenmedi · Ön ölçüm gerekli", "Untested · Baseline needed")
                  : tx(
                      `Tahm. ${activeSkill.estPts}/${activeSkill.testedMaxPts === activeSkill.maxPts ? activeSkill.maxPts : `${activeSkill.testedMaxPts} denenen`} p · ${fmtPct(Math.round(activeSkill.confidence * 100))} güven`,
                      `Est. ${activeSkill.estPts}/${activeSkill.testedMaxPts === activeSkill.maxPts ? activeSkill.maxPts : `${activeSkill.testedMaxPts} tested`} pts · ${Math.round(activeSkill.confidence * 100)}% conf`,
                    )}
              </div>
              {!activeSkill.isUntested && (
                <div className="dd-skill-detail-sub">
                  {tx(`Ham ${activeSkill.rawCorrect}/${activeSkill.rawAttempted} (${activeSkill.uniqueAttempted} tekil)`, `Raw ${activeSkill.rawCorrect}/${activeSkill.rawAttempted} (${activeSkill.uniqueAttempted} uniq)`)}
                  {activeSkill.pacingStatus === "slow" && (
                    <span className="badge badge-danger" style={{ fontSize: "0.625rem", padding: "0 5px", marginLeft: 5 }}>
                      {tx("Yavaş", "Slow pace")}
                    </span>
                  )}
                  {activeSkill.pacingStatus === "rushing" && (
                    <span className="badge badge-gold" style={{ fontSize: "0.625rem", padding: "0 5px", marginLeft: 5 }}>
                      {tx("Hızlı", "Rushing")}
                    </span>
                  )}
                  {activeSkill.pacingStatus === "on_pace" && (
                    <span className="badge badge-success" style={{ fontSize: "0.625rem", padding: "0 5px", marginLeft: 5 }}>
                      {tx("Dengeli", "On pace")}
                    </span>
                  )}
                </div>
              )}
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate("studio", { studioTab: activeSkill.studioTab })}
            >
              {tx("Çalış", "Train")} <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive 5-Skill Selector Pills */}
      <div className="dd-skill-pills" role="tablist" aria-label={tx("Beceri hazırlık dağılımı", "Skill readiness breakdown")}>
        {skills.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === activeSkill.id}
            className={`dd-skill-pill${s.id === activeSkill.id ? " is-active" : ""}${s.isUntested ? " is-untested" : ""}`}
            onClick={() => setSelectedId(s.id)}
          >
            <span>{s.shortLabel}</span>
            <strong className="mono">{s.pillValue}</strong>
          </button>
        ))}
      </div>

      <div className="row-between" style={{ gap: "0.45rem", marginTop: "auto", paddingTop: "var(--space-2)", borderTop: "1px solid var(--border-hairline)" }}>
        <span style={{ fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
          {isDiagnostic
            ? tx("*Güvenilir geçme tahmini için 5 becerinin tamamından örnek çöz", "*Sample all 5 skills for a reliable pass forecast")
            : tx("*Bayesyen tahmin küçük örneklemleri öncül dağılıma yaklaştırır", "*Bayesian estimate shrinks small samples toward prior")}
        </span>
        <button type="button" className="btn btn-gold btn-sm" onClick={() => onNavigate("cheatsheet")}>
          {isStandard ? tx("B1 Gramer Özetini Aç", "Open B1 Cheat Sheet") : "Runen-Spickzettel"}
        </button>
      </div>
    </section>
  );
};
