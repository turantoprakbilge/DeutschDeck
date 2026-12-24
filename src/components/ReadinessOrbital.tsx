import React, { useMemo, useState } from "react";
import { ArrowRight, Target } from "lucide-react";
import { TELC_PASS_THRESHOLDS } from "../../shared/constants.ts";

interface SubtestMasteryLike {
  percentage?: number;
  answered?: number;
}

interface ReadinessOrbitalProps {
  writtenMastery: number;
  oralMastery: number;
  masteryBySubtest: Record<string, SubtestMasteryLike | undefined>;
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
  studioTab: string;
  pct: number;
  maxPts: number;
}

export const ReadinessOrbital: React.FC<ReadinessOrbitalProps> = ({
  writtenMastery,
  oralMastery,
  masteryBySubtest,
  daysUntilExam,
  completedMockExams,
  totalMockExams,
  latestPraedikat,
  isStandard,
  onNavigate,
}) => {
  const skills: SkillRow[] = useMemo(() => {
    const avg = (keys: string[]) => {
      const vals = keys.map((k) => masteryBySubtest[k]?.percentage ?? 0);
      return Math.round(vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length));
    };
    return [
      { id: "lesen", label: "Lesen", studioTab: "lesen", pct: avg(["lesen_t1", "lesen_t2", "lesen_t3"]), maxPts: 75 },
      { id: "sb", label: "Sprachbausteine", studioTab: "sprachbausteine", pct: avg(["sprachbausteine_t1", "sprachbausteine_t2"]), maxPts: 30 },
      { id: "hoeren", label: "Hören", studioTab: "hoeren", pct: avg(["hoeren_t1", "hoeren_t2", "hoeren_t3"]), maxPts: 75 },
      { id: "schreiben", label: "Schreiben", studioTab: "schreiben", pct: avg(["schreiben"]), maxPts: 45 },
      { id: "sprechen", label: "Sprechen", studioTab: "sprechen", pct: avg(["sprechen"]), maxPts: 75 },
    ];
  }, [masteryBySubtest]);

  const [selectedId, setSelectedId] = useState<string>("lesen");
  const activeSkill = skills.find((s) => s.id === selectedId) ?? skills[0];

  const writtenPct = Math.min(100, Math.round((writtenMastery / 225) * 100));
  const oralPct = Math.min(100, Math.round((oralMastery / 75) * 100));
  const totalEstimate = writtenMastery + oralMastery;
  const passing =
    writtenMastery >= TELC_PASS_THRESHOLDS.written &&
    oralMastery >= TELC_PASS_THRESHOLDS.oral;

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

  return (
    <section className="card card-elevated stack dd-orbital-card" aria-labelledby="readiness-heading">
      <div className="row-between">
        <div>
          <p className="card-kicker" style={{ marginBottom: 0 }}>
            {latestPraedikat ? "Latest Mock Result" : "Dual-Gate Readiness Observatory"}
          </p>
          <h2 id="readiness-heading" className="card-title">
            telc B1 Gauge
          </h2>
        </div>
        <Target size={22} style={{ color: "var(--accent-gold)" }} aria-hidden="true" />
      </div>

      <div className="dd-orbital-top">
        <div className="dd-orbital-svg-wrap" role="img" aria-label={`Written ${writtenMastery}/225, Oral ${oralMastery}/75, Total ${totalEstimate}/300`}>
          <svg width="164" height="164" viewBox="0 0 164 164" className="dd-orbital-svg">
            {/* Outer Track: Written /225 */}
            <circle cx="82" cy="82" r={rOuter} fill="none" stroke="var(--border-hairline)" strokeWidth="10" />
            <circle
              cx="82"
              cy="82"
              r={rOuter}
              fill="none"
              stroke={writtenPct >= 60 ? "var(--success)" : "var(--primary)"}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={cOuter}
              strokeDashoffset={cOuter * (1 - writtenPct / 100)}
              transform="rotate(-90 82 82)"
              className="dd-orbital-arc"
            />
            {/* 60% Written Pass Notch */}
            <circle cx={ox} cy={oy} r="3.5" fill="var(--accent-gold)" stroke="var(--bg-surface)" strokeWidth="1.5">
              <title>Written Pass Gate: 135/225 (60%)</title>
            </circle>

            {/* Inner Track: Oral /75 */}
            <circle cx="82" cy="82" r={rInner} fill="none" stroke="var(--border-hairline)" strokeWidth="8" />
            <circle
              cx="82"
              cy="82"
              r={rInner}
              fill="none"
              stroke={oralPct >= 60 ? "var(--success)" : "var(--accent-gold)"}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={cInner}
              strokeDashoffset={cInner * (1 - oralPct / 100)}
              transform="rotate(-90 82 82)"
              className="dd-orbital-arc"
            />
            {/* 60% Oral Pass Notch */}
            <circle cx={ix} cy={iy} r="3" fill="var(--accent-gold)" stroke="var(--bg-surface)" strokeWidth="1.5">
              <title>Oral Pass Gate: 45/75 (60%)</title>
            </circle>
          </svg>
          <div className="dd-orbital-center">
            <span className="dd-orbital-score mono">{totalEstimate}</span>
            <span className="dd-orbital-max mono">/ 300</span>
            <span className={`badge ${passing ? "badge-success" : "badge-gold"}`} style={{ fontSize: "0.62rem", padding: "1px 6px", marginTop: 3 }}>
              {latestPraedikat ?? (passing ? "PASS TRACK" : "BUILDING")}
            </span>
          </div>
        </div>

        <div className="dd-orbital-meta">
          <div className="dd-gate-row">
            <span>Written (≥135)</span>
            <strong className="mono">{writtenMastery}/225</strong>
          </div>
          <div className="dd-gate-row">
            <span>Oral (≥45)</span>
            <strong className="mono">{oralMastery}/75</strong>
          </div>
          <div className="row" style={{ gap: "0.4rem", flexWrap: "wrap", marginTop: 4 }}>
            <span className="badge mono">
              {completedMockExams}/{totalMockExams} mocks
            </span>
            {daysUntilExam !== null && (
              <span className="badge badge-sky mono">
                {daysUntilExam >= 0 ? `${daysUntilExam}d left` : "Exam done"}
              </span>
            )}
          </div>
          <div className="dd-skill-detail">
            <div>
              <div className="dd-skill-detail-k">{activeSkill.label} · {activeSkill.maxPts} pts</div>
              <div className="dd-skill-detail-v mono">{activeSkill.pct}% mastery</div>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate("studio", { studioTab: activeSkill.studioTab })}
            >
              Train <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive 5-Skill Selector Pills */}
      <div className="dd-skill-pills" role="tablist" aria-label="Skill readiness breakdown">
        {skills.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={s.id === activeSkill.id}
            className={`dd-skill-pill${s.id === activeSkill.id ? " is-active" : ""}`}
            onClick={() => setSelectedId(s.id)}
          >
            <span>{s.label === "Sprachbausteine" ? "Grammatik" : s.label}</span>
            <strong className="mono">{s.pct}%</strong>
          </button>
        ))}
      </div>

      <div className="row" style={{ gap: "0.45rem", marginTop: "auto", paddingTop: "var(--space-2)", borderTop: "1.5px solid var(--border-hairline)" }}>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("studio", { studioTab: "hoeren" })}>
          HD Hören
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("studio", { studioTab: "schreiben" })}>
          Schreiben
        </button>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate("studio", { studioTab: "sprechen" })}>
          Sprechen
        </button>
        <button type="button" className="btn btn-gold btn-sm" onClick={() => onNavigate("cheatsheet")}>
          {isStandard ? "B1 Cheat Sheet" : "Runen-Spickzettel"}
        </button>
      </div>
    </section>
  );
};
