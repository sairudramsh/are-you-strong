import { getCharacterBySlug } from "../characters";
import { getExerciseBySlug, type ExerciseDifficulty } from "../workouts/exercises";
import { generateCharacterRoadmap } from "../workouts/roadmap";
import { CHARACTER_WORKOUT_TEMPLATES } from "../workouts/templates";

export interface CharacterSeverityReport {
  characterSlug: string;
  characterName: string;
  franchise: string;
  accentHex: string;
  programmeDifficulty: string;
  templateName: string;
  trainingDaysCount: number;
  restDaysCount: number;
  totalExerciseSlots: number;
  totalSetsPerWeek: number;
  difficultyCounts: Record<ExerciseDifficulty, number>;
  /** Average exercise severity score on a 1.0 (beginner) to 3.0 (advanced) scale */
  averageSeverityScore: number;
  severityLabel: "Light" | "Moderate" | "High" | "Very High";
  peakDay: { dayNumber: number; title: string; sets: number };
  /** The final active training day before the end of the 7-day cycle */
  lastTrainingDay: {
    dayNumber: number;
    title: string;
    category: string;
    exercises: {
      name: string;
      difficulty: ExerciseDifficulty;
      sets: number;
      repsOrDuration: string;
      restSeconds: number;
      contraindications: string[];
    }[];
  };
  /** The final calendar day of the weekly plan (Day 7) */
  lastPlanDay: {
    dayNumber: number;
    title: string;
    isRestDay: boolean;
    exerciseCount: number;
  };
  /** Multi-month roadmap summary across experience levels */
  roadmap: {
    arcTitle: string;
    monthsByLevel: {
      beginner: number;
      intermediate: number;
      advanced: number;
    };
    finalGoalSummary: string;
    phases: {
      phaseNumber: number;
      title: string;
      startMonth: number;
      endMonth: number;
      checkpoint: string;
    }[];
  };
}

const SCORE_MAP: Record<ExerciseDifficulty, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

/**
 * Computes objective exercise severity metrics & end-of-plan summary for every
 * character template so site admins can audit balance and adjust difficulty safely.
 */
export function buildCharacterSeverityReports(): CharacterSeverityReport[] {
  return CHARACTER_WORKOUT_TEMPLATES.map((template) => {
    const character = getCharacterBySlug(template.characterSlug);
    const difficultyCounts: Record<ExerciseDifficulty, number> = {
      beginner: 0,
      intermediate: 0,
      advanced: 0,
    };

    let totalExerciseSlots = 0;
    let totalSetsPerWeek = 0;
    let scoreSum = 0;
    let trainingDaysCount = 0;
    let restDaysCount = 0;
    let peakDay = { dayNumber: 1, title: "", sets: 0 };

    const activeDays = template.days.filter((d) => !d.isRestDay);
    for (const day of template.days) {
      if (day.isRestDay) {
        restDaysCount += 1;
      } else {
        trainingDaysCount += 1;
      }
      let daySets = 0;
      for (const slot of day.slots) {
        const ex = getExerciseBySlug(slot.preferredExerciseSlug);
        const diff: ExerciseDifficulty = ex?.difficulty ?? "beginner";
        if (!day.isRestDay) {
          difficultyCounts[diff] += 1;
          totalExerciseSlots += 1;
          scoreSum += SCORE_MAP[diff];
          totalSetsPerWeek += slot.sets;
          daySets += slot.sets;
        }
      }
      if (daySets > peakDay.sets) {
        peakDay = { dayNumber: day.dayNumber, title: day.title, sets: daySets };
      }
    }

    const averageSeverityScore =
      totalExerciseSlots > 0
        ? Number((scoreSum / totalExerciseSlots).toFixed(2))
        : 0;

    const severityLabel: CharacterSeverityReport["severityLabel"] =
      averageSeverityScore >= 2.2
        ? "Very High"
        : averageSeverityScore >= 1.85
          ? "High"
          : averageSeverityScore >= 1.45
            ? "Moderate"
            : "Light";

    const lastActive = activeDays[activeDays.length - 1] ?? template.days[0]!;
    const lastDay = template.days[template.days.length - 1]!;

    const begRoadmap = generateCharacterRoadmap({
      characterSlug: template.characterSlug,
      experienceLevel: "beginner",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDaysCount: trainingDaysCount,
    });
    const intRoadmap = generateCharacterRoadmap({
      characterSlug: template.characterSlug,
      experienceLevel: "intermediate",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDaysCount: trainingDaysCount,
    });
    const advRoadmap = generateCharacterRoadmap({
      characterSlug: template.characterSlug,
      experienceLevel: "advanced",
      equipmentPrimary: ["gym"],
      minutesPerDay: 60,
      trainingDaysCount: trainingDaysCount,
    });

    return {
      characterSlug: template.characterSlug,
      characterName: character?.name ?? template.characterSlug,
      franchise: character?.franchise ?? "",
      accentHex: character?.accentHex ?? "#a855f7",
      programmeDifficulty: character?.programmeDifficulty ?? "Intermediate",
      templateName: template.name,
      trainingDaysCount,
      restDaysCount,
      totalExerciseSlots,
      totalSetsPerWeek,
      difficultyCounts,
      averageSeverityScore,
      severityLabel,
      peakDay,
      lastTrainingDay: {
        dayNumber: lastActive.dayNumber,
        title: lastActive.title,
        category: lastActive.category,
        exercises: lastActive.slots.map((slot) => {
          const ex = getExerciseBySlug(slot.preferredExerciseSlug);
          return {
            name: ex?.name ?? slot.preferredExerciseSlug,
            difficulty: ex?.difficulty ?? "beginner",
            sets: slot.sets,
            repsOrDuration: slot.repsOrDuration,
            restSeconds: slot.restSeconds,
            contraindications: ex?.contraindicationTags ?? [],
          };
        }),
      },
      lastPlanDay: {
        dayNumber: lastDay.dayNumber,
        title: lastDay.title,
        isRestDay: lastDay.isRestDay,
        exerciseCount: lastDay.slots.length,
      },
      roadmap: {
        arcTitle: intRoadmap.arcTitle,
        monthsByLevel: {
          beginner: begRoadmap.estimatedMonths,
          intermediate: intRoadmap.estimatedMonths,
          advanced: advRoadmap.estimatedMonths,
        },
        finalGoalSummary: intRoadmap.finalGoalSummary,
        phases: intRoadmap.phases.map((p) => ({
          phaseNumber: p.phaseNumber,
          title: p.title,
          startMonth: p.startMonth,
          endMonth: p.endMonth,
          checkpoint: p.checkpoint,
        })),
      },
    };
  });
}
