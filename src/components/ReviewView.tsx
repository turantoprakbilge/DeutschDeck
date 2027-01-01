import React, { Suspense, lazy, useEffect, useState } from "react";
import { BookMarked, ShieldAlert } from "lucide-react";
import type { GeneratedSet } from "../../shared/types.ts";
import type { DashboardResponse } from "../lib/api.ts";
import { useI18n } from "../lib/i18n.tsx";
import type { RunnerQuestionItem } from "./PracticeRunnerModal.tsx";

const MistakeLedgerView = lazy(() =>
  import("./MistakeLedgerView.tsx").then((m) => ({ default: m.MistakeLedgerView })),
);
const CheatSheetView = lazy(() =>
  import("./cheatSheet/CheatSheetView.tsx").then((m) => ({ default: m.CheatSheetView })),
);

export type ReviewTab = "mistakes" | "guide";

interface ReviewViewProps {
  dashboard: DashboardResponse;
  activeModel?: string;
  initialTab?: ReviewTab;
  onStartGeneratedSet: (set: GeneratedSet) => void;
  onStartReviewItems: (title: string, items: RunnerQuestionItem[]) => void;
  onOpenGrammarPractice: () => void;
  onToast: (msg: string, tone?: "info" | "success" | "error") => void;
  onRefreshDashboard: () => void;
}

export const ReviewView: React.FC<ReviewViewProps> = ({
  dashboard,
  activeModel,
  initialTab = "mistakes",
  onStartGeneratedSet,
  onStartReviewItems,
  onOpenGrammarPractice,
  onToast,
  onRefreshDashboard,
}) => {
  const { tx } = useI18n();
  const [tab, setTab] = useState<ReviewTab>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  return (
    <div className="dd-stack">
      <section className="dd-stack-sm" style={{ gap: 12 }}>
        <div>
          <h1 className="dd-today-title">{tx("Tekrar ve Gramer", "Review & Grammar")}</h1>
          <p className="dd-today-sub">
            {tx(
              "Hatalarını aralıklı tekrarla pekiştir veya B1 gramer kurallarına hızlıca göz at.",
              "Fix mistakes with spaced repetition or quickly check B1 grammar rules.",
            )}
          </p>
        </div>

        <div className="dd-seg-tabs" role="tablist" aria-label={tx("Tekrar sekmeleri", "Review tabs")}>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "mistakes"}
            className="dd-seg-btn"
            onClick={() => setTab("mistakes")}
          >
            <ShieldAlert size={15} aria-hidden="true" />
            <span>
              {tx("Hatalar", "Mistakes")}
              {dashboard.activeMistakeCount > 0 ? ` (${dashboard.activeMistakeCount})` : ""}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "guide"}
            className="dd-seg-btn"
            onClick={() => setTab("guide")}
          >
            <BookMarked size={15} aria-hidden="true" />
            <span>{tx("Gramer Rehberi", "Grammar Guide")}</span>
          </button>
        </div>
      </section>

      {tab === "mistakes" ? (
        <Suspense fallback={<div className="dd-card skeleton" style={{ height: 260 }} />}>
          <MistakeLedgerView
            dashboard={dashboard}
            activeModel={activeModel}
            onStartGeneratedSet={onStartGeneratedSet}
            onStartReviewItems={onStartReviewItems}
            onToast={onToast}
            onRefreshDashboard={onRefreshDashboard}
          />
        </Suspense>
      ) : (
        <Suspense fallback={<div className="dd-card skeleton" style={{ height: 260 }} />}>
          <CheatSheetView
            examDate={dashboard.profile.examDate}
            weakGrammarTags={dashboard.weakestGrammarTags.map((w) => w.tag)}
            onOpenStudioGrammar={onOpenGrammarPractice}
            onToast={onToast}
          />
        </Suspense>
      )}
    </div>
  );
};
