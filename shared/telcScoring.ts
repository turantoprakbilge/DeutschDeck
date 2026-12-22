import {
  SECTION_MAX_POINTS,
  SUBTEST_META,
  TELC_PASS_THRESHOLDS,
  WRITING_GRADE_POINTS,
} from "./constants.ts";
import type {
  BaseQuestion,
  ObjectiveSubtestId,
  ObjectiveSubtestScoreResult,
  ObjectiveWrongItem,
  Praedikat,
  TelcExamResult,
  WritingGrades,
  WritingScoreResult,
} from "./types.ts";

function roundToTenth(value: number): number {
  return Math.round(value * 10) / 10;
}

export function getPointWeight(subtest: ObjectiveSubtestId): number {
  switch (subtest) {
    case "lesen_t1":
      return 5;
    case "lesen_t2":
      return 5;
    case "lesen_t3":
      return 2.5;
    case "sprachbausteine_t1":
      return 1.5;
    case "sprachbausteine_t2":
      return 1.5;
    case "hoeren_t1":
      return 5;
    case "hoeren_t2":
      return 2.5;
    case "hoeren_t3":
      return 5;
  }
}

export function scoreObjectiveSubtest(
  subtest: ObjectiveSubtestId,
  answers: Record<string, string>,
  items: BaseQuestion[],
): ObjectiveSubtestScoreResult {
  const weight = getPointWeight(subtest);
  const wrongItems: ObjectiveWrongItem[] = [];
  let correctCount = 0;

  for (const item of items) {
    const rawUser = answers[item.id] ?? "";
    const normalizedUser = rawUser.trim().toLowerCase();
    const normalizedCorrect = item.answer.trim().toLowerCase();

    if (normalizedUser !== "" && normalizedUser === normalizedCorrect) {
      correctCount += 1;
    } else {
      wrongItems.push({
        questionId: item.id,
        number: item.number,
        userAnswer: normalizedUser,
        correctAnswer: normalizedCorrect,
      });
    }
  }

  const totalCount = items.length;
  const maxScore = roundToTenth(
    totalCount > 0 ? totalCount * weight : SUBTEST_META[subtest].maxPoints,
  );
  const score = roundToTenth(correctCount * weight);

  return {
    subtest,
    score,
    maxScore,
    correctCount,
    totalCount,
    wrongItems,
  };
}

export function scoreWritingGrades(grades: WritingGrades): WritingScoreResult {
  const a = WRITING_GRADE_POINTS[grades.aufgabenbewaeltigung];
  const b = WRITING_GRADE_POINTS[grades.kommunikativeGestaltung];
  const c = WRITING_GRADE_POINTS[grades.formaleRichtigkeit];
  const rawTotal = a + b + c;
  const zeroByRule = grades.aufgabenbewaeltigung === "D";
  const totalScore = zeroByRule ? 0 : rawTotal * 3;
  const passed = totalScore >= TELC_PASS_THRESHOLDS.writing;

  return {
    rawTotal,
    totalScore,
    maxScore: 45,
    zeroByRule,
    passed,
  };
}

export function computePraedikat(
  grandTotal: number,
  writtenPassed: boolean,
  oralPassed: boolean,
): Praedikat {
  if (!writtenPassed || !oralPassed || grandTotal < TELC_PASS_THRESHOLDS.ausreichend) {
    return "nicht bestanden";
  }
  if (grandTotal >= TELC_PASS_THRESHOLDS.sehrGut) {
    return "sehr gut";
  }
  if (grandTotal >= TELC_PASS_THRESHOLDS.gut) {
    return "gut";
  }
  if (grandTotal >= TELC_PASS_THRESHOLDS.befriedigend) {
    return "befriedigend";
  }
  return "ausreichend";
}

export function computeTelcExamResult(scores: {
  lesen: number;
  sprachbausteine: number;
  hoeren: number;
  schreiben: number;
  sprechen?: number | null;
}): TelcExamResult {
  const lesen = roundToTenth(scores.lesen);
  const sprachbausteine = roundToTenth(scores.sprachbausteine);
  const hoeren = roundToTenth(scores.hoeren);
  const schreiben = roundToTenth(scores.schreiben);

  const writtenTotal = roundToTenth(lesen + sprachbausteine + hoeren + schreiben);
  const writtenMax = SECTION_MAX_POINTS.writtenTotal;
  const writtenPassed = writtenTotal >= TELC_PASS_THRESHOLDS.written;
  const writtenOnlyPassed = writtenPassed;

  const hasOral = scores.sprechen !== null && scores.sprechen !== undefined;
  const oralTotal = hasOral ? roundToTenth(scores.sprechen as number) : null;
  const oralMax = SECTION_MAX_POINTS.oralTotal;
  const oralPassed = oralTotal !== null ? oralTotal >= TELC_PASS_THRESHOLDS.oral : null;

  const grandTotal = oralTotal !== null ? roundToTenth(writtenTotal + oralTotal) : writtenTotal;
  const grandMax = SECTION_MAX_POINTS.grandTotal;

  const passed = writtenPassed && oralPassed === true;
  const praedikat = computePraedikat(grandTotal, writtenPassed, oralPassed === true);
  const percentage = roundToTenth(
    oralTotal !== null ? (grandTotal / grandMax) * 100 : (writtenTotal / writtenMax) * 100,
  );

  return {
    lesen,
    sprachbausteine,
    hoeren,
    schreiben,
    sprechen: oralTotal,
    writtenTotal,
    writtenMax,
    writtenPassed,
    oralTotal,
    oralMax,
    oralPassed,
    grandTotal,
    grandMax,
    passed,
    writtenOnlyPassed,
    praedikat,
    percentage,
  };
}
