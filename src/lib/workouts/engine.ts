import type { CharacterSlug } from "../characters";
import {
  EXERCISE_LIBRARY,
  getExerciseBySlug,
  type EquipmentTag,
  type ExerciseDifficulty,
  type ExerciseItem,
} from "./exercises";
import { getTemplateForCharacter } from "./templates";

export type PlanPhaseNumber = 1 | 2 | 3 | 4;

export interface WorkoutGenerationInput {
  characterSlug: CharacterSlug;
  experienceLevel: ExerciseDifficulty;
  /** Optional progressive phase (1=Foundation starter -> 2=Build -> 3=Peak -> 4=Mastery). */
  phaseNumber?: PlanPhaseNumber;
  /** When true (previewing future phases), allows viewing phase target complexity beyond current level. */
  isPhasePreview?: boolean;
  equipmentPrimary: string[]; // 'gym', 'home_equipment', 'none'
  homeEquipmentDetails?: string[]; // 'dumbbells', 'resistance_bands', 'pull_up_bar', etc.
  minutesPerDay: number;
  trainingDays: number[]; // 1..7
  injuriesAndLimitationsText?: string;
  excludedExercises?: string[];
  medicalClearanceRequired?: boolean;
  medicalClearanceConfirmed?: boolean;
  bodyTendency?: "hard_gainer" | "easy_gainer" | "fluctuating" | null;
}

export interface GeneratedExerciseSlot {
  slotOrder: number;
  exercise: ExerciseItem;
  sets: number;
  repsOrDuration: string;
  restSeconds: number;
  progressionTarget: string;
  substitutedFrom: string | null;
  substitutionReason: string | null;
}

export interface GeneratedPlanDay {
  dayOfWeek: number;
  title: string;
  category: string;
  isRestDay: boolean;
  estimatedMinutes: number;
  exercises: GeneratedExerciseSlot[];
}

export interface DroppedSlotNotice {
  dayOfWeek: number;
  dayTitle: string;
  originalExercise: string;
  reason: string;
}

export interface GeneratedWorkoutPlan {
  characterSlug: CharacterSlug;
  templateSlug: string;
  planName: string;
  phaseNumber: PlanPhaseNumber;
  phaseLabel: string;
  complexityScore: number; // average exercise difficulty 1.0 - 3.0
  experienceApplied: ExerciseDifficulty;
  gentleActivityOnly: boolean;
  estimatedWeeklyMinutes: number;
  days: GeneratedPlanDay[];
  droppedSlots: DroppedSlotNotice[];
  tendencyGuidance: string | null;
}

const DIFFICULTY_RANK: Record<ExerciseDifficulty, number> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
};

const KNOWN_TAGS = [
  "shoulder",
  "knee",
  "lower_back",
  "back",
  "wrist",
  "ankle",
  "neck",
  "high_impact",
] as const;

/**
 * Extracts contraindication tags from free-text injury/mobility notes.
 */
export function extractContraindications(notes: string): Set<string> {
  const lowered = notes.toLowerCase();
  const tags = new Set<string>();
  for (const tag of KNOWN_TAGS) {
    const keyword = tag.replace("_", " ");
    if (lowered.includes(keyword) || lowered.includes(tag)) {
      tags.add(tag === "back" ? "lower_back" : tag);
    }
  }
  if (lowered.includes("jump") || lowered.includes("shin")) {
    tags.add("high_impact");
  }
  return tags;
}

/**
 * Resolves the user's usable equipment set cleanly.
 */
export function resolveUsableEquipment(
  equipmentPrimary: string[],
  homeEquipmentDetails: string[] = [],
): Set<EquipmentTag> {
  const usable = new Set<EquipmentTag>(["none"]);
  if (equipmentPrimary.includes("gym") || equipmentPrimary.includes("full_gym")) {
    usable.add("gym");
    usable.add("dumbbells");
    usable.add("bench");
    usable.add("pull_up_bar");
    usable.add("kettlebell");
    usable.add("barbell_plates");
    usable.add("resistance_bands");
    usable.add("jump_rope");
    usable.add("yoga_mat");
  }
  if (
    equipmentPrimary.includes("home_equipment") ||
    equipmentPrimary.includes("home_gym")
  ) {
    for (const item of homeEquipmentDetails) {
      const normalized = item.trim().toLowerCase().replace(/\s+/g, "_") as EquipmentTag;
      usable.add(normalized);
    }
  }
  // Support direct legacy equipment tags too
  for (const legacy of ["dumbbells", "resistance_bands", "bands"] as const) {
    if (equipmentPrimary.includes(legacy)) {
      usable.add(legacy === "bands" ? "resistance_bands" : legacy);
    }
  }
  return usable;
}

function canPerformWithEquipment(
  exercise: ExerciseItem,
  usable: Set<EquipmentTag>,
): boolean {
  return exercise.equipmentRequired.every((req) => usable.has(req));
}

function hasContraindication(
  exercise: ExerciseItem,
  blockedTags: Set<string>,
): boolean {
  return exercise.contraindicationTags.some((tag) => blockedTags.has(tag));
}

function isExcludedByName(
  exercise: ExerciseItem,
  excludedSet: Set<string>,
): boolean {
  return (
    excludedSet.has(exercise.slug.toLowerCase()) ||
    excludedSet.has(exercise.name.toLowerCase())
  );
}

function estimateSlotMinutes(sets: number, restSeconds: number): number {
  if (restSeconds === 0 && sets === 1) return 22; // steady cardio / recovery block
  const workMinutesPerSet = 0.75;
  const restMinutesPerSet = restSeconds / 60;
  return Math.max(4, Math.ceil(sets * (workMinutesPerSet + restMinutesPerSet)));
}

const PHASE_LEVEL_CAP: Record<PlanPhaseNumber, ExerciseDifficulty> = {
  1: "beginner",
  2: "intermediate",
  3: "advanced",
  4: "advanced",
};

const PHASE_LABELS: Record<PlanPhaseNumber, string> = {
  1: "Phase 1 · Starter Foundation",
  2: "Phase 2 · Intermediate Build",
  3: "Phase 3 · Peak Complexity",
  4: "Phase 4 · Mastery & Deload Rhythm",
};

function scaleSetsForPhase(
  baseSets: number,
  level: ExerciseDifficulty,
  gentleOnly: boolean,
  phaseNumber?: PlanPhaseNumber,
): number {
  if (gentleOnly) return Math.min(2, baseSets);
  if (phaseNumber === 1) return Math.max(2, baseSets - 1);
  if (phaseNumber === 2) return baseSets;
  if (phaseNumber === 3) return Math.min(5, baseSets + 1);
  if (phaseNumber === 4) return baseSets;
  if (level === "beginner") return Math.max(2, baseSets - 1);
  if (level === "advanced") return Math.min(5, baseSets + 1);
  return baseSets;
}

function scaleRestForPhase(
  baseRest: number,
  phaseNumber?: PlanPhaseNumber,
): number {
  if (baseRest === 0) return 0;
  if (phaseNumber === 1) return baseRest + 15; // extra recovery buffer at start
  if (phaseNumber === 3) return Math.max(30, baseRest - 10); // sharper density at peak
  return baseRest;
}

/**
 * Rule-based, deterministic workout plan generator (zero paid AI APIs).
 * Respects experience level, progressive phase complexity, equipment,
 * injuries/exclusions, medical clearance, time budget, and rest days —
 * and transparently reports dropped slots.
 */
export function generateWorkoutPlan(
  input: WorkoutGenerationInput,
): GeneratedWorkoutPlan {
  const template = getTemplateForCharacter(input.characterSlug);
  const gentleActivityOnly =
    Boolean(input.medicalClearanceRequired) &&
    !Boolean(input.medicalClearanceConfirmed);

  const requestedPhase: PlanPhaseNumber = input.phaseNumber ?? 3;
  let effectiveLevel: ExerciseDifficulty;
  if (gentleActivityOnly) {
    effectiveLevel = "beginner";
  } else if (input.phaseNumber) {
    const phaseCap = PHASE_LEVEL_CAP[input.phaseNumber];
    if (input.isPhasePreview) {
      effectiveLevel = phaseCap;
    } else {
      // Never push beyond user's current level OR the phase's progression cap
      effectiveLevel =
        DIFFICULTY_RANK[phaseCap] < DIFFICULTY_RANK[input.experienceLevel]
          ? phaseCap
          : input.experienceLevel;
    }
  } else {
    effectiveLevel = input.experienceLevel;
  }

  const usableEquipment = resolveUsableEquipment(
    input.equipmentPrimary,
    input.homeEquipmentDetails,
  );
  const blockedTags = extractContraindications(
    input.injuriesAndLimitationsText ?? "",
  );
  const excludedSet = new Set(
    (input.excludedExercises ?? []).map((item) => item.trim().toLowerCase()),
  );
  const maxDifficultyRank = DIFFICULTY_RANK[effectiveLevel];
  const trainingDaySet = new Set(
    input.trainingDays.length > 0 ? input.trainingDays : [1, 2, 3, 5, 6],
  );

  const droppedSlots: DroppedSlotNotice[] = [];
  const days: GeneratedPlanDay[] = [];

  for (const templateDay of template.days) {
    const isRest = templateDay.isRestDay || !trainingDaySet.has(templateDay.dayNumber);

    if (isRest) {
      days.push({
        dayOfWeek: templateDay.dayNumber,
        title: templateDay.isRestDay ? templateDay.title : "Protected Rest Day",
        category: "recovery",
        isRestDay: true,
        estimatedMinutes: 0,
        exercises: [],
      });
      continue;
    }

    const chosenExercises: GeneratedExerciseSlot[] = [];
    let minutesUsed = 5; // 5-minute warm-up buffer

    // Gentle-activity safety override if medical clearance is unconfirmed
    if (gentleActivityOnly) {
      const gentleChoices = EXERCISE_LIBRARY.filter(
        (ex) =>
          ex.isGentleSafe &&
          canPerformWithEquipment(ex, usableEquipment) &&
          !hasContraindication(ex, blockedTags) &&
          !isExcludedByName(ex, excludedSet),
      ).slice(0, 2);

      gentleChoices.forEach((ex, idx) => {
        chosenExercises.push({
          slotOrder: idx + 1,
          exercise: ex,
          sets: 1,
          repsOrDuration: ex.category === "cardio" || ex.category === "recovery" ? "15 min gentle" : "8–10 easy reps",
          restSeconds: 45,
          progressionTarget: "Maintain gentle comfort until medically cleared",
          substitutedFrom: null,
          substitutionReason: "Gentle activity mode (medical clearance pending)",
        });
      });

      days.push({
        dayOfWeek: templateDay.dayNumber,
        title: "Gentle Activity (Clearance Pending)",
        category: "recovery",
        isRestDay: false,
        estimatedMinutes: Math.min(input.minutesPerDay, 25),
        exercises: chosenExercises,
      });
      continue;
    }

    for (const slot of templateDay.slots) {
      const preferred = getExerciseBySlug(slot.preferredExerciseSlug);
      if (!preferred) continue;

      const isSafe = (ex: ExerciseItem) =>
        canPerformWithEquipment(ex, usableEquipment) &&
        !hasContraindication(ex, blockedTags) &&
        !isExcludedByName(ex, excludedSet) &&
        DIFFICULTY_RANK[ex.difficulty] <= maxDifficultyRank;

      let chosen: ExerciseItem | undefined;
      let substitutedFrom: string | null = null;
      let substitutionReason: string | null = null;

      if (isSafe(preferred)) {
        chosen = preferred;
      } else {
        // Find safest movement-pattern substitute within user's level & equipment
        // Prefer the highest safe difficulty allowed in this phase so Phase 2/3 actually step up!
        const candidates = EXERCISE_LIBRARY.filter(
          (ex) => ex.movementPattern === slot.movementPattern && isSafe(ex),
        ).sort(
          (a, b) => DIFFICULTY_RANK[b.difficulty] - DIFFICULTY_RANK[a.difficulty],
        );
        const substitute = candidates[0];
        if (substitute) {
          chosen = substitute;
          substitutedFrom = preferred.name;
          if (!canPerformWithEquipment(preferred, usableEquipment)) {
            substitutionReason = "Adapted for your available equipment";
          } else if (hasContraindication(preferred, blockedTags)) {
            substitutionReason = "Substituted to protect stated limitation";
          } else if (isExcludedByName(preferred, excludedSet)) {
            substitutionReason = "Substituted (excluded exercise)";
          } else if (input.phaseNumber && input.phaseNumber <= 2) {
            substitutionReason = `Phase ${input.phaseNumber} step-up (builds toward ${preferred.name})`;
          } else {
            substitutionReason = `Scaled to ${effectiveLevel} experience level`;
          }
        } else {
          droppedSlots.push({
            dayOfWeek: templateDay.dayNumber,
            dayTitle: templateDay.title,
            originalExercise: preferred.name,
            reason: "No safe substitute matched your equipment, level, and limitations.",
          });
          continue;
        }
      }

      const scaledSets = scaleSetsForPhase(
        slot.sets,
        effectiveLevel,
        gentleActivityOnly,
        input.phaseNumber,
      );
      const scaledRest = scaleRestForPhase(slot.restSeconds, input.phaseNumber);
      const slotMinutes = estimateSlotMinutes(scaledSets, scaledRest);

      if (chosenExercises.length >= 1 && minutesUsed + slotMinutes > input.minutesPerDay) {
        droppedSlots.push({
          dayOfWeek: templateDay.dayNumber,
          dayTitle: templateDay.title,
          originalExercise: chosen.name,
          reason: `Trimmed to fit your ${input.minutesPerDay}-minute session limit.`,
        });
        continue;
      }

      minutesUsed += slotMinutes;
      chosenExercises.push({
        slotOrder: chosenExercises.length + 1,
        exercise: chosen,
        sets: scaledSets,
        repsOrDuration: slot.repsOrDuration,
        restSeconds: scaledRest,
        progressionTarget: slot.progressionHint,
        substitutedFrom,
        substitutionReason,
      });
    }

    days.push({
      dayOfWeek: templateDay.dayNumber,
      title: templateDay.title,
      category: templateDay.category,
      isRestDay: false,
      estimatedMinutes: Math.min(input.minutesPerDay, minutesUsed),
      exercises: chosenExercises,
    });
  }

  const tendencyGuidance =
    input.bodyTendency === "hard_gainer"
      ? "Hard Gainer focus: Keep rest periods full, chase steady strength progression, and avoid excess exhausting cardio."
      : input.bodyTendency === "easy_gainer"
        ? "Easy Gainer focus: Prioritise crisp resistance sessions paired with steady daily steps — never punishment cardio."
        : input.bodyTendency === "fluctuating"
          ? "Fluctuating focus: Keep training volume consistent every week and adjust intensity slowly based on energy."
          : null;

  const activeSlots = days
    .filter((d) => !d.isRestDay)
    .flatMap((d) => d.exercises);
  const complexityScore =
    activeSlots.length > 0
      ? Number(
          (
            activeSlots.reduce(
              (sum, s) => sum + DIFFICULTY_RANK[s.exercise.difficulty],
              0,
            ) / activeSlots.length
          ).toFixed(2),
        )
      : 0;

  return {
    characterSlug: input.characterSlug,
    templateSlug: template.slug,
    planName: template.name,
    phaseNumber: requestedPhase,
    phaseLabel: gentleActivityOnly
      ? "Gentle Activity Mode (Clearance Pending)"
      : PHASE_LABELS[requestedPhase],
    complexityScore,
    experienceApplied: effectiveLevel,
    gentleActivityOnly,
    estimatedWeeklyMinutes: days.reduce((sum, d) => sum + d.estimatedMinutes, 0),
    days,
    droppedSlots,
    tendencyGuidance,
  };
}

export interface ProgressionFeedback {
  targetsMet: boolean;
  difficultyRating: number; // 1-10
  painFlag: boolean;
  missedRecentSession?: boolean;
}

export interface ProgressionRecommendation {
  action: "progress" | "hold" | "reduce" | "stop_and_check";
  message: string;
}

/**
 * Pure progression evaluator per docs/SPEC.md section 8:
 * - Pain flag ALWAYS halts progression immediately.
 * - High difficulty (9-10) or missed sessions holds or gently reduces.
 * - Clean manageable target completion (<= 7) allows small progression.
 */
export function evaluateProgression(
  feedback: ProgressionFeedback,
): ProgressionRecommendation {
  if (feedback.painFlag) {
    return {
      action: "stop_and_check",
      message:
        "Pain flag logged — progression is paused. Rest this movement and consult a qualified medical or physiotherapy professional if pain persists.",
    };
  }

  if (feedback.missedRecentSession || feedback.difficultyRating >= 9) {
    return {
      action: "reduce",
      message:
        "Hold or slightly reduce load/volume next session so technique and recovery stay sharp.",
    };
  }

  if (feedback.targetsMet && feedback.difficultyRating <= 7) {
    return {
      action: "progress",
      message:
        "Targets met with manageable effort! Ready for a small step forward next session (e.g., +1–2 reps or +2.5 kg).",
    };
  }

  return {
    action: "hold",
    message:
      "Solid work — repeat this target next session until reps feel smooth and controlled.",
  };
}
