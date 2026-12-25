import { z } from "zod";
import { CUISINE_STYLES, type CuisineStyle } from "@/lib/nutrition/regional";

export const EXPERIENCE_LEVELS = ["beginner", "intermediate", "advanced"] as const;
export const OCCUPATIONS = [
  "student",
  "professional",
  "self_employed",
  "athlete",
  "other",
] as const;

/** Step 5 primary choices */
export const EQUIPMENT_PRIMARY_OPTIONS = [
  "gym",
  "home_equipment",
  "none",
] as const;

/** Step 5 follow-up chips when "Home Equipment" is selected */
export const HOME_EQUIPMENT_CHOICES = [
  "dumbbells",
  "resistance_bands",
  "pull_up_bar",
  "bench",
  "kettlebell",
  "barbell_plates",
  "jump_rope",
  "yoga_mat",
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

/** Step 8 body tendency / weight-change response */
export const BODY_TENDENCY_OPTIONS = [
  "hard_gainer",
  "easy_gainer",
  "fluctuating",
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

export interface BodyTendencyPlanGuide {
  id: (typeof BODY_TENDENCY_OPTIONS)[number];
  title: string;
  description: string;
  planApproach: string;
  safetyNote: string;
}

export const BODY_TENDENCY_GUIDES: readonly BodyTendencyPlanGuide[] = [
  {
    id: "hard_gainer",
    title: "Thin even after eating a lot",
    description:
      "Fast energy burn or high daily activity makes it difficult to gain weight or muscle.",
    planApproach:
      "Small safe calorie surplus (up to ~10%), calorie-dense whole foods (peanuts, oats, milk/curd, rice, dal), progressive strength training, and moderate cardio so recovery stays strong.",
    safetyNote: "No force-feeding or junk-bulk targets.",
  },
  {
    id: "easy_gainer",
    title: "Gains fat even when eating less",
    description:
      "Body holds onto energy easily and fat gain happens faster with small surpluses.",
    planApproach:
      "Protein-first, high-fiber filling meals, gentle sustainable deficit (capped at ~15%), consistent resistance training, and daily walking/NEAT targets.",
    safetyNote: "Never extreme calorie cuts or punishment cardio.",
  },
  {
    id: "fluctuating",
    title: "Gains weight when eating more, loses quickly when eating less",
    description:
      "Body weight shifts noticeably depending on daily meal intake and routine consistency.",
    planApproach:
      "Steady meal timing, consistent protein intake at every meal, balanced maintenance-centered calories with micro-adjustments (±5–10%) based on weekly trends instead of crash swings.",
    safetyNote: "Focuses on predictable weekly habits and recovery.",
  },
] as const;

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
  character_library_preference: z
    .enum(["male", "female", "all"])
    .optional()
    .nullable(),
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

export const step5EquipmentSchema = z
  .object({
    equipment: z
      .array(z.enum(EQUIPMENT_PRIMARY_OPTIONS))
      .min(1, "Select GYM, Home Equipment, or No Equipment."),
    home_equipment_details: z
      .array(z.string().trim().min(1).max(60))
      .max(25)
      .default([]),
  })
  .refine(
    (data) =>
      !data.equipment.includes("home_equipment") ||
      data.home_equipment_details.length > 0,
    {
      message:
        "Tell us which home equipment you have (select at least one item or enter your own).",
      path: ["home_equipment_details"],
    },
  );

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
  training_location: z
    .string()
    .trim()
    .min(1, "Select your training location.")
    .max(64),
});

export const step7GoalsSchema = z.object({
  goals: z
    .array(z.enum(GOAL_OPTIONS))
    .min(1, "Select at least one training goal."),
});

export const step8BodyTendencySchema = z.object({
  body_tendency: z.enum(BODY_TENDENCY_OPTIONS, {
    message: "Select the option that best matches your body.",
  }),
});

export const step9NutritionSchema = z.object({
  cuisine_style: z.enum(CUISINE_STYLES).default("indian"),
  country: z.string().trim().max(64).optional().default(""),
  state_region: z.string().trim().max(64).optional().default(""),
  diet_type: z.enum(DIET_TYPES),
  allergies: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
  diet_restrictions: z.array(z.string().trim().min(1).max(50)).max(30).default([]),
  daily_budget_inr: z.coerce
    .number()
    .min(0, "Budget cannot be negative.")
    .max(50000, "Enter a realistic daily budget in INR."),
  available_foods: z.array(z.string().trim().min(1).max(60)).max(40).default([]),
  cooking_facilities: z
    .string()
    .trim()
    .min(1, "Describe your cooking setup.")
    .max(120),
  living_situation: z.enum(LIVING_SITUATIONS),
});

export interface OnboardingRecord {
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  gender: string | null;
  character_library_preference: "male" | "female" | "all" | null;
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
  equipment: (typeof EQUIPMENT_PRIMARY_OPTIONS)[number][];
  home_equipment_details: string[];
  minutes_per_day: number | null;
  training_days: number[];
  rest_days: number[];
  training_location: string;
  goals: (typeof GOAL_OPTIONS)[number][];
  body_tendency: (typeof BODY_TENDENCY_OPTIONS)[number] | null;
  cuisine_style: CuisineStyle;
  country: string;
  state_region: string;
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
  character_library_preference: null,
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
  home_equipment_details: [],
  minutes_per_day: 45,
  training_days: [1, 2, 3, 5, 6],
  rest_days: [4, 7],
  training_location: "home",
  goals: [],
  body_tendency: null,
  cuisine_style: "indian",
  country: "",
  state_region: "",
  diet_type: null,
  allergies: [],
  diet_restrictions: [],
  daily_budget_inr: 200,
  available_foods: [],
  cooking_facilities: "basic stove",
  living_situation: "home",
};
