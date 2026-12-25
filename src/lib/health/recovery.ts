import type { GeneratedPlanDay } from "@/lib/workouts/engine";

export const CYCLE_TRACKING_STATUSES = [
  "experiences_periods",
  "no_periods",
  "irregular",
  "prefer_not_to_share",
] as const;
export type CycleTrackingStatus = (typeof CYCLE_TRACKING_STATUSES)[number];

export const CYCLE_REGULARITY_OPTIONS = [
  "regular",
  "irregular",
  "unpredictable",
] as const;
export type CycleRegularity = (typeof CYCLE_REGULARITY_OPTIONS)[number];

export const HEALTH_SYMPTOMS = [
  "feeling_normal",
  "mild_cramps",
  "moderate_cramps",
  "severe_cramps",
  "fatigue",
  "headache_migraine",
  "bloating",
  "dizziness_weakness",
  "other",
] as const;
export type HealthSymptom = (typeof HEALTH_SYMPTOMS)[number];

export const HEALTH_SYMPTOM_LABELS: Record<HealthSymptom, string> = {
  feeling_normal: "Feeling normal",
  mild_cramps: "Mild cramps",
  moderate_cramps: "Moderate cramps",
  severe_cramps: "Severe cramps",
  fatigue: "Fatigue",
  headache_migraine: "Headache or migraine",
  bloating: "Bloating",
  dizziness_weakness: "Dizziness or weakness",
  other: "Other health concerns",
};

export const SEVERITY_LEVELS = ["none", "mild", "moderate", "severe"] as const;
export type SymptomSeverity = (typeof SEVERITY_LEVELS)[number];

export const ADJUSTMENT_PREFERENCES = [
  "continue",
  "reduce_intensity",
  "lighter_workout",
  "mobility_stretching",
  "recovery_day",
] as const;
export type AdjustmentPreference = (typeof ADJUSTMENT_PREFERENCES)[number];

export const ADJUSTMENT_LABELS: Record<AdjustmentPreference, string> = {
  continue: "Continue my scheduled workout",
  reduce_intensity: "Reduce workout intensity",
  lighter_workout: "Give me a lighter workout",
  mobility_stretching: "Give me a mobility and stretching session",
  recovery_day: "Schedule a recovery day",
};

export interface HealthCheckInInput {
  symptoms: HealthSymptom[];
  severity: SymptomSeverity;
  energyLevel: number; // 1..5
  preferredAdjustment: AdjustmentPreference;
  additionalNotes?: string;
}

export type AdaptationAction =
  | "continue"
  | "reduced"
  | "lighter"
  | "mobility_only"
  | "recovery_day"
  | "stop_and_seek_care";

export interface HealthWorkoutAdaptation {
  action: AdaptationAction;
  headline: string;
  guidance: string;
  medicalNotice: string | null;
  penaltyFreeRest: boolean;
  prescribeExercises: boolean;
  setReduction: number;
  extraRestSeconds: number;
  suggestedExercises: {
    name: string;
    durationOrSets: string;
    note: string;
  }[];
}

const GENTLE_MOBILITY_SESSION = [
  {
    name: "Easy Breathing & Gentle Walk",
    durationOrSets: "10–15 min",
    note: "Calm low effort — stop anytime if uncomfortable.",
  },
  {
    name: "Thoracic Open Book Stretch",
    durationOrSets: "2 sets × 6/side",
    note: "Slow, unforced upper-back rotation.",
  },
  {
    name: "Hip 90/90 Gentle Flow",
    durationOrSets: "2 sets × 5/side",
    note: "Support with hands on the floor if tight.",
  },
] as const;

/**
 * Pure, deterministic health-aware workout adaptation engine.
 * - Never forces rest just because of a cycle phase.
 * - Never forces exercise during dizziness, weakness, or severe pain.
 * - Health recovery days NEVER carry XP deductions or streak penalties.
 * - Does not diagnose medical conditions or prescribe treatments.
 */
export function adaptWorkoutForHealthCheckIn(
  input: HealthCheckInInput,
  scheduledDay?: GeneratedPlanDay,
): HealthWorkoutAdaptation {
  const symptoms = new Set(input.symptoms);
  const hasDizziness = symptoms.has("dizziness_weakness");
  const hasSeverePain =
    symptoms.has("severe_cramps") || input.severity === "severe";
  const hasHeadache = symptoms.has("headache_migraine");
  const hasModerateDiscomfort =
    symptoms.has("moderate_cramps") || input.severity === "moderate";
  const hasFatigue = symptoms.has("fatigue") || input.energyLevel <= 2;
  const hasMildDiscomfort =
    symptoms.has("mild_cramps") ||
    symptoms.has("bloating") ||
    symptoms.has("other") ||
    input.severity === "mild";
  const isNormal =
    !hasDizziness &&
    !hasSeverePain &&
    !hasHeadache &&
    !hasModerateDiscomfort &&
    !hasFatigue &&
    (symptoms.size === 0 || symptoms.has("feeling_normal"));

  // 1. Dizziness or weakness — stop exercise immediately
  if (hasDizziness) {
    return {
      action: "stop_and_seek_care",
      headline: "Stop Exercise — Dizziness or Weakness Reported",
      guidance:
        "Do not train while feeling dizzy or weak. Rest, hydrate, and sit or lie down safely. Resume only when fully recovered.",
      medicalNotice:
        "Because dizziness or weakness can have multiple underlying causes, consider consulting a healthcare professional if symptoms persist, worsen, or feel unusual.",
      penaltyFreeRest: true,
      prescribeExercises: false,
      setReduction: 99,
      extraRestSeconds: 0,
      suggestedExercises: [],
    };
  }

  // 2. Severe pain / severe symptoms — never prescribe strenuous exercise
  if (hasSeverePain) {
    return {
      action: "stop_and_seek_care",
      headline: "Strenuous Training Paused — Severe Symptoms",
      guidance:
        "Today is logged as a protected health recovery day with zero penalties. Do not push through severe pain.",
      medicalNotice:
        "If severe, sudden, unusual, or worsening pain persists, please consult a qualified medical professional. AYS does not diagnose or treat medical conditions.",
      penaltyFreeRest: true,
      prescribeExercises: false,
      setReduction: 99,
      extraRestSeconds: 0,
      suggestedExercises: [],
    };
  }

  // 3. Explicit user request for recovery day
  if (input.preferredAdjustment === "recovery_day") {
    return {
      action: "recovery_day",
      headline: "Health Recovery Day Scheduled (Zero Penalty)",
      guidance:
        "Rest respects your body and protects long-term consistency. No XP deduction, no streak penalty, and no punishment workouts apply.",
      medicalNotice: null,
      penaltyFreeRest: true,
      prescribeExercises: false,
      setReduction: 99,
      extraRestSeconds: 0,
      suggestedExercises: [],
    };
  }

  // 4. Headache or migraine — low-stimulation mobility or postpone
  if (hasHeadache) {
    return {
      action: "mobility_only",
      headline: "Low-Stimulation Option (Headache / Migraine)",
      guidance:
        "Loud, high-impact, or straining sessions often aggravate headaches. Consider postponing to another day, resting in a quiet room, or doing only gentle breathing & light mobility if comfortable.",
      medicalNotice:
        "Seek medical guidance for severe, sudden, or recurring migraines.",
      penaltyFreeRest: true,
      prescribeExercises: false,
      setReduction: 2,
      extraRestSeconds: 45,
      suggestedExercises: GENTLE_MOBILITY_SESSION.slice(0, 2),
    };
  }

  // 5. Explicit mobility/stretching preference
  if (input.preferredAdjustment === "mobility_stretching") {
    return {
      action: "mobility_only",
      headline: "Gentle Mobility & Stretching Session",
      guidance:
        "Swapped today's training for light mobility and calm breathing so you keep moving comfortably without strain.",
      medicalNotice: null,
      penaltyFreeRest: true,
      prescribeExercises: false,
      setReduction: 2,
      extraRestSeconds: 30,
      suggestedExercises: [...GENTLE_MOBILITY_SESSION],
    };
  }

  // 6. Moderate discomfort or significant fatigue
  if (hasModerateDiscomfort || hasFatigue) {
    const useLighter = input.preferredAdjustment === "lighter_workout";
    return {
      action: useLighter ? "lighter" : "reduced",
      headline: useLighter
        ? "Lighter Recovery-Friendly Session"
        : "Reduced-Intensity Adaptation Active",
      guidance:
        "Volume is lowered (reduced sets, longer rest, moderate RPE ≤ 6/10) to match your current comfort and energy. Stop or switch to a penalty-free rest day anytime.",
      medicalNotice: null,
      penaltyFreeRest: true,
      prescribeExercises: true,
      setReduction: useLighter ? 2 : 1,
      extraRestSeconds: 30,
      suggestedExercises: (scheduledDay?.exercises ?? []).slice(0, useLighter ? 3 : 4).map((slot) => ({
        name: slot.exercise.name,
        durationOrSets: `${Math.max(1, slot.sets - (useLighter ? 2 : 1))} sets × ${slot.repsOrDuration}`,
        note: `Take +30s extra rest (${slot.restSeconds + 30}s). Keep effort gentle.`,
      })),
    };
  }

  // 7. Mild discomfort — user's preference leads
  if (hasMildDiscomfort) {
    if (
      input.preferredAdjustment === "reduce_intensity" ||
      input.preferredAdjustment === "lighter_workout"
    ) {
      return {
        action: "reduced",
        headline: "Slightly Reduced Session (Your Choice)",
        guidance:
          "Trimmed one set from heavier movements with extra rest. Listen to your body and resume full volume whenever you feel ready.",
        medicalNotice: null,
        penaltyFreeRest: true,
        prescribeExercises: true,
        setReduction: 1,
        extraRestSeconds: 15,
        suggestedExercises: (scheduledDay?.exercises ?? []).map((slot) => ({
          name: slot.exercise.name,
          durationOrSets: `${Math.max(1, slot.sets - 1)} sets × ${slot.repsOrDuration}`,
          note: "Keep form smooth and comfortable.",
        })),
      };
    }

    return {
      action: "continue",
      headline: "Normal Workout Cleared (Mild Discomfort Noted)",
      guidance:
        "Since symptoms feel mild and you prefer to continue, your scheduled workout stays ready. You can switch to a lighter session or rest day anytime without penalty.",
      medicalNotice: null,
      penaltyFreeRest: false,
      prescribeExercises: true,
      setReduction: 0,
      extraRestSeconds: 0,
      suggestedExercises: [],
    };
  }

  // 8. Normal condition
  if (isNormal) {
    return {
      action: "continue",
      headline: "All Systems Ready — Scheduled Workout Active",
      guidance:
        "Feeling normal today. Proceed with your planned workout and log how each movement feels.",
      medicalNotice: null,
      penaltyFreeRest: false,
      prescribeExercises: true,
      setReduction: 0,
      extraRestSeconds: 0,
      suggestedExercises: [],
    };
  }

  return {
    action: "continue",
    headline: "Scheduled Workout Ready",
    guidance: "Listen to your body and adjust intensity anytime you need.",
    medicalNotice: null,
    penaltyFreeRest: false,
    prescribeExercises: true,
    setReduction: 0,
    extraRestSeconds: 0,
    suggestedExercises: [],
  };
}

/**
 * Resolves the character library strictly from explicit user-provided gender or
 * preference — never inferred from name, email, or appearance.
 */
export function resolveCharacterLibrary(
  gender?: string | null,
  explicitPreference?: string | null,
): "male" | "female" | "all" {
  const g = (gender ?? "").trim().toLowerCase();
  if (g === "male") return "male";
  if (g === "female") return "female";
  if (
    explicitPreference === "male" ||
    explicitPreference === "female" ||
    explicitPreference === "all"
  ) {
    return explicitPreference;
  }
  return "all";
}

/**
 * Optional informational cycle day estimate — clearly NOT confirmed or medical.
 * Never used alone to force training intensity or rest.
 */
export function estimateOptionalCycleDay(params: {
  trackingEnabled: boolean;
  trackingStatus: CycleTrackingStatus;
  lastPeriodStart?: string | null;
  averageCycleLength?: number | null;
  referenceDateStr?: string;
}): { dayNumber: number; disclaimer: string } | null {
  if (
    !params.trackingEnabled ||
    params.trackingStatus === "no_periods" ||
    params.trackingStatus === "prefer_not_to_share" ||
    !params.lastPeriodStart
  ) {
    return null;
  }

  const startMs = new Date(`${params.lastPeriodStart}T00:00:00Z`).getTime();
  const refMs = params.referenceDateStr
    ? new Date(`${params.referenceDateStr}T00:00:00Z`).getTime()
    : Date.now();
  if (Number.isNaN(startMs) || Number.isNaN(refMs) || refMs < startMs) {
    return null;
  }

  const cycleLen = Math.max(18, Math.min(60, params.averageCycleLength ?? 28));
  const diffDays = Math.floor((refMs - startMs) / 86_400_000);
  const dayNumber = (diffDays % cycleLen) + 1;

  return {
    dayNumber,
    disclaimer:
      "Estimated cycle day only — NOT a confirmed date or medical prediction. Always follow how you actually feel today.",
  };
}
