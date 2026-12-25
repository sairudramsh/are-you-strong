import { z } from "zod";

export const EXPERIENCE_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export const OCCUPATIONS = [
  "student",
  "professional",
  "self_employed",
  "athlete",
  "other",
] as const;
export const EQUIPMENT_OPTIONS = [
  "none",
  "dumbbells",
  "bands",
  "home_gym",
  "full_gym",
] as const;
export const GOAL_OPTIONS = [
  "lean_muscle",
  "muscle",
  "fat_loss",
  "strength",
  "endurance",
  "athletic",
  "combat",
] as const;
export const DIET_TYPES = [
  "vegetarian",
  "eggetarian",
  "non_vegetarian",
  "vegan",
] as const;
export const LIVING_SITUATIONS = ["hostel", "mess", "home", "other"] as const;

export const HEALTH_SCREENING_KEYS = [
  "chestPain",
  "fainting",
  "heartOrBloodPressure",
  "pregnancy",
  "doctorAdvisedAgainstExercise",
] as const;

export interface HealthScreeningAnswers {
  chestPain: boolean;
  fainting: boolean;
  heartOrBloodPressure: boolean;
  pregnancy: boolean;
  doctorAdvisedAgainstExercise: boolean;
}

/**
 * Per docs/SPEC.md section 6:
 * Any positive screening answer triggers medical clearance guidance and limits
 * the programme to gentle activity until the user confirms clearance.
 */
export function requiresMedicalClearance(
  screening: Partial<HealthScreeningAnswers>,
): boolean {
  return HEALTH_SCREENING_KEYS.some((key) => Boolean(screening[key]));
}

export function normalizeCommaList(raw: string): string[] {
  return raw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .slice(0, 30);
}

export const step1BodySchema = z.object({
  age: z.coerce
    .number()
    .int("Age must be a whole number.")
    .min(18, "You must be 18 or older to use AYS.")
    .max(100, "Enter a valid age."),
  height_cm: z.coerce
    .number()
    .min(100, "Height must be between 100 and 260 cm.")
    .max(260, "Height must be between 100 and 260 cm."),
  weight_kg: z.coerce
    .number()
    .min(25, "Weight must be between 25 and 350 kg.")
    .max(350, "Weight must be between 25 and 350 kg."),
  gender: z.string().trim().max(32).optional().nullable(),
});

export const step2ExperienceSchema = z.object({
  experience_level: z.enum(EXPERIENCE_LEVELS),
});

export const step3HealthSchema = z.object({
  health_data_consent: z.literal(true, {
    message: "Please confirm consent before saving health screening details.",
  }),
  health_screening: z.object({
    chestPain: z.boolean(),
    fainting: z.boolean(),
    heartOrBloodPressure: z.boolean(),
    pregnancy: z.boolean(),
    doctorAdvisedAgainstExercise: z.boolean(),
  }),
  medical_clearance_confirmed: z.boolean().default(false),
  injuries_notes: z.string().trim().max(600).optional().default(""),
  disabilities_notes: z.string().trim().max(400).optional().default(""),
  mobility_limits: z.string().trim().max(400).optional().default(""),
  excluded_exercises: z.array(z.string().trim().min(1).max(60)).max(30).default([]),
});

export const step4OccupationSchema = z.object({
  occupation: z.enum(OCCUPATIONS),
});

export const step5EquipmentSchema = z.object({
  equipment: z
    .array(z.enum(EQUIPMENT_OPTIONS))
    .min(1, "Select at least one equipment option (choose 'No equipment' if training bodyweight)."),
});

export const step6ScheduleSchema = z.object({
  minutes_per_day: z.coerce
    .number()
    .int()
    .min(15, "Minimum session length is 15 minutes.")
    .max(180, "Maximum session length is 180 minutes."),
  training_days: z
    .array(z.number().int().min(1).max(7))
    .min(1, "Select at least 1 training day."),
  rest_days: z.array(z.number().int().min(1).max(7)).default([]),
  training_location: z.string().trim().min(1, "Select your training location.").max(64),
});

export const step7GoalSchema = z.object({
  primary_goal: z.enum(GOAL_OPTIONS),
});

export const step8NutritionSchema = z.object({
  diet_type: z.enum(DIET_TYPES),
  allergies: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
  diet_restrictions: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
  daily_budget_inr: z.coerce
    .number()
    .min(0, "Budget cannot be negative.")
    .max(50000, "Enter a realistic daily budget in INR."),
  available_foods: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
  cooking_facilities: z.string().trim().min(1, "Describe your cooking setup.").max(120),
  living_situation: z.enum(LIVING_SITUATIONS),
});

export interface OnboardingRecord {
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  gender: string | null;
  experience_level: (typeof EXPERIENCE_LEVELS)[number] | null;
  health_data_consent: boolean;
  health_screening: HealthScreeningAnswers;
  medical_clearance_required: boolean;
  medical_clearance_confirmed: boolean;
  injuries_notes: string;
  disabilities_notes: string;
  mobility_limits: string;
  excluded_exercises: string[];
  occupation: (typeof OCCUPATIONS)[number] | null;
  equipment: (typeof EQUIPMENT_OPTIONS)[number][];
  minutes_per_day: number | null;
  training_days: number[];
  rest_days: number[];
  training_location: string;
  primary_goal: (typeof GOAL_OPTIONS)[number] | null;
  diet_type: (typeof DIET_TYPES)[number] | null;
  allergies: string[];
  diet_restrictions: string[];
  daily_budget_inr: number | null;
  available_foods: string[];
  cooking_facilities: string;
  living_situation: (typeof LIVING_SITUATIONS)[number] | null;
}

export const EMPTY_ONBOARDING_RECORD: OnboardingRecord = {
  age: null,
  height_cm: null,
  weight_kg: null,
  gender: null,
  experience_level: null,
  health_data_consent: false,
  health_screening: {
    chestPain: false,
    fainting: false,
    heartOrBloodPressure: false,
    pregnancy: false,
    doctorAdvisedAgainstExercise: false,
  },
  medical_clearance_required: false,
  medical_clearance_confirmed: false,
  injuries_notes: "",
  disabilities_notes: "",
  mobility_limits: "",
  excluded_exercises: [],
  occupation: null,
  equipment: ["none"],
  minutes_per_day: 45,
  training_days: [1, 2, 3, 5, 6],
  rest_days: [4, 7],
  training_location: "home",
  primary_goal: null,
  diet_type: null,
  allergies: [],
  diet_restrictions: [],
  daily_budget_inr: 200,
  available_foods: [],
  cooking_facilities: "basic stove",
  living_situation: "home",
};
