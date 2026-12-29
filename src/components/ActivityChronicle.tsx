import React, { useMemo } from "react";
import { Calendar } from "lucide-react";
import type { DailyActivity } from "../../shared/types.ts";
import { BeaconFlame } from "./Icons.tsx";
import { useI18n } from "../lib/i18n.tsx";

interface ActivityChronicleProps {
  recentActivity: DailyActivity[];
  streakDays: number;
  daysUntilExam: number | null;
  examDate: string | null;
}

function getLevel(questionsAnswered: number): 0 | 1 | 2 | 3 | 4 {
  if (questionsAnswered <= 0) return 0;
  if (questionsAnswered <= 5) return 1;
  if (questionsAnswered <= 12) return 2;
  if (questionsAnswered <= 24) return 3;
  return 4;
}

export const ActivityChronicle: React.FC<ActivityChronicleProps> = ({
  recentActivity,
  streakDays,
  daysUntilExam,
  examDate,
}) => {
  const { tx } = useI18n();
  // Build 12 weeks (84 days) ending today
  const weeks = useMemo(() => {
    const byDate = new Map<string, DailyActivity>();
    for (const a of recentActivity) {
      byDate.set(a.date, a);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const days: Array<{ date: string; activity: DailyActivity | null; level: 0 | 1 | 2 | 3 | 4 }> = [];
    for (let i = 83; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, "0");
      const dd = String(d.getDate()).padStart(2, "0");
      const iso = `${yyyy}-${mm}-${dd}`;
      const act = byDate.get(iso) ?? null;
      days.push({
        date: iso,
        activity: act,
        level: getLevel(act?.questionsAnswered ?? 0),
      });
    }

    const grouped: typeof days[] = [];
    for (let w = 0; w < 12; w++) {
      grouped.push(days.slice(w * 7, w * 7 + 7));
    }
    return grouped;
  }, [recentActivity]);

  const totalSolved = useMemo(
    () => recentActivity.reduce((sum, a) => sum + (a.questionsAnswered ?? 0), 0),
    [recentActivity],
  );

  return (
    <section className="card" aria-labelledby="chronicle-heading">
      <div className="row-between" style={{ marginBottom: "var(--space-4)" }}>
        <div>
          <p className="card-kicker">{tx("Çalışma Günlüğü", "Chronicle of Study")}</p>
          <h2 id="chronicle-heading" className="card-title">
            {tx("12 Haftalık Aktivite Çizelgesi", "12-Week Activity Ledger")}
          </h2>
          <p className="card-subtitle">
            {tx(`Son 12 haftada ${totalSolved} görev tamamlandı`, `${totalSolved} tasks completed in the last 12 weeks`)}
          </p>
        </div>

        <div className="row" style={{ gap: "0.6rem" }}>
          <span className="streak-pill" title={tx("Güncel Seri", "Current Beacon Streak")}>
            <BeaconFlame size={15} active={streakDays > 0} />
            <span>
              {tx(`${streakDays} gün`, `${streakDays} ${streakDays === 1 ? "day" : "days"}`)}
            </span>
          </span>

          {daysUntilExam !== null && (
            <span className="badge badge-gold mono" title={examDate ? tx(`Sınav tarihi: ${examDate}`, `Exam date: ${examDate}`) : undefined}>
              <Calendar size={13} aria-hidden="true" />
              {daysUntilExam >= 0 ? tx(`Sınava ${daysUntilExam} g`, `${daysUntilExam}d until exam`) : tx("Sınav geçti", "Exam passed")}
            </span>
          )}
        </div>
      </div>

      <div className="heatmap-grid" role="img" aria-label={tx("12 haftalık günlük çalışma ısı haritası", "12-week daily study activity heatmap")}>
        {weeks.map((week, wIdx) => (
          <div key={wIdx} className="heatmap-week">
            {week.map((day) => {
              const count = day.activity?.questionsAnswered ?? 0;
              const mins = day.activity?.minutesPracticed ?? 0;
              return (
                <div
                  key={day.date}
                  className="heatmap-cell"
                  data-level={day.level}
                  title={tx(`${day.date}: ${count} soru · ${mins} dk`, `${day.date}: ${count} questions · ${mins} min`)}
                />
              );
            })}
          </div>
        ))}
      </div>

      <div className="row-between" style={{ marginTop: "var(--space-3)", fontSize: "var(--text-xs)", color: "var(--ink-subtle)" }}>
        <span>{tx("12 hafta önce", "12 weeks ago")}</span>
        <div className="row" style={{ gap: "4px" }}>
          <span>{tx("Az", "Less")}</span>
          {[0, 1, 2, 3, 4].map((lvl) => (
            <span
              key={lvl}
              className="heatmap-cell"
              data-level={lvl}
              style={{ width: 12, height: 12, display: "inline-block" }}
              aria-hidden="true"
            />
          ))}
          <span>{tx("Çok", "More")}</span>
        </div>
        <span>{tx("Bugün", "Today")}</span>
      </div>
    </section>
  );
};
