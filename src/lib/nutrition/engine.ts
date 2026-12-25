import {
  INDIAN_FOODS,
  type DietType,
  type FoodItem,
  type MealSlotKey,
} from "./foods";

export interface NutritionEngineInput {
  weightKg: number;
  heightCm: number;
  age: number;
  gender?: string | null; // 'male' | 'female' | null/other -> midpoint (approximate)
  trainingDaysPerWeek: number;
  goals: string[];
  bodyTendency?: "hard_gainer" | "easy_gainer" | "fluctuating" | null;
  dietType: DietType;
  allergies?: string[];
  restrictions?: string[];
  dailyBudgetInr?: number | null;
  livingSituation?: string | null;
  preferBudget?: boolean;
  /** Safety triggers that halt automated calorie plans */
  isPregnant?: boolean;
  hasEatingDisorderOrMedicalStop?: boolean;
}

export interface EnergyTargetResult {
  blockedForSafety: boolean;
  safetyMessage: string | null;
  bmi: number;
  bmr: number;
  tdee: number;
  targetKcal: number;
  proteinTargetG: number;
  carbsTargetG: number;
  fatTargetG: number;
  adjustmentPercent: number;
  isGenderMidpointApproximate: boolean;
  deficitBlockedLowBmi: boolean;
  explanation: string;
}

export interface PlannedMealItem {
  food: FoodItem;
  quantityMultiplier: number;
  displayQuantity: string;
  kcal: number;
  proteinG: number;
  carbsG: number;
  fatG: number;
  estimatedCostInr: number;
  substitutedFrom: string | null;
}

export interface PlannedMealSlot {
  slot: MealSlotKey;
  label: string;
  items: PlannedMealItem[];
  totalKcal: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  totalCostInr: number;
}

export interface GeneratedNutritionPlan {
  energy: EnergyTargetResult;
  meals: PlannedMealSlot[];
  totalKcal: number;
  totalProteinG: number;
  totalCarbsG: number;
  totalFatG: number;
  estimatedDailyCostInr: number;
  budgetWarning: string | null;
  sourceNotice: string;
  substitutionsApplied: { from: string; to: string; reason: string }[];
}

const DIET_ALLOW_MAP: Record<DietType, DietType[]> = {
  vegan: ["vegan"],
  vegetarian: ["vegan", "vegetarian"],
  eggetarian: ["vegan", "vegetarian", "eggetarian"],
  non_vegetarian: ["vegan", "vegetarian", "eggetarian", "non_vegetarian"],
};

export function calculateBmi(weightKg: number, heightCm: number): number {
  const heightM = Math.max(1, heightCm) / 100;
  return Number((weightKg / (heightM * heightM)).toFixed(1));
}

function getActivityFactor(trainingDaysPerWeek: number): number {
  if (trainingDaysPerWeek >= 6) return 1.725;
  if (trainingDaysPerWeek >= 4) return 1.55;
  if (trainingDaysPerWeek >= 2) return 1.375;
  return 1.2;
}

/**
 * Mifflin-St Jeor energy target calculator with strict safety guardrails per docs/SPEC.md:
 * - If gender is omitted, uses male/female midpoint and flags approximate.
 * - Deficit capped at -15%; surplus capped at +10%.
 * - NO deficit if BMI < 18.5.
 * - Stops and refers to a professional for pregnancy or eating disorder / relevant condition.
 */
export function calculateEnergyTargets(
  input: NutritionEngineInput,
): EnergyTargetResult {
  const bmi = calculateBmi(input.weightKg, input.heightCm);

  if (input.isPregnant || input.hasEatingDisorderOrMedicalStop) {
    return {
      blockedForSafety: true,
      safetyMessage:
        "Automated calorie targets are paused for safety due to pregnancy or a reported medical/eating-disorder concern. Please work with a doctor or registered dietitian for individualized nutrition care.",
      bmi,
      bmr: 0,
      tdee: 0,
      targetKcal: 0,
      proteinTargetG: 0,
      carbsTargetG: 0,
      fatTargetG: 0,
      adjustmentPercent: 0,
      isGenderMidpointApproximate: false,
      deficitBlockedLowBmi: false,
      explanation: "Stopped and referred to a qualified healthcare professional.",
    };
  }

  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  const g = (input.gender ?? "").toLowerCase();
  let bmr: number;
  let isMidpoint = false;

  if (g === "male") {
    bmr = Math.round(base + 5);
  } else if (g === "female") {
    bmr = Math.round(base - 161);
  } else {
    // Exact midpoint between +5 and -161 is -78
    bmr = Math.round(base - 78);
    isMidpoint = true;
  }

  const tdee = Math.round(bmr * getActivityFactor(input.trainingDaysPerWeek));
  const wantsLoss = input.goals.includes("fat_loss");
  const wantsGain =
    input.goals.includes("muscle") || input.goals.includes("lean_muscle");

  let adjustmentPercent = 0;
  let deficitBlockedLowBmi = false;
  let explanation = "Maintenance estimate centered on your training schedule.";

  if (input.bodyTendency === "hard_gainer") {
    adjustmentPercent = 10;
    explanation = "Hard-gainer safe surplus (+10% cap) using whole foods.";
  } else if (input.bodyTendency === "easy_gainer" && wantsLoss) {
    if (bmi < 18.5) {
      adjustmentPercent = 0;
      deficitBlockedLowBmi = true;
      explanation =
        "Calorie deficit blocked because BMI is below 18.5. Using safe maintenance estimate instead.";
    } else {
      adjustmentPercent = -15;
      explanation = "Easy-gainer gentle deficit (-15% max cap) with high satiety protein.";
    }
  } else if (wantsLoss && !wantsGain) {
    if (bmi < 18.5) {
      adjustmentPercent = 0;
      deficitBlockedLowBmi = true;
      explanation =
        "Calorie deficit blocked because BMI is below 18.5. Using safe maintenance estimate instead.";
    } else {
      adjustmentPercent = -12;
      explanation = "Gentle sustainable fat-loss deficit (-12%, capped safely at -15%).";
    }
  } else if (wantsGain && !wantsLoss) {
    adjustmentPercent = 8;
    explanation = "Controlled lean-gain surplus (+8%, capped safely at +10%).";
  } else if (input.bodyTendency === "fluctuating") {
    adjustmentPercent = 0;
    explanation = "Steady maintenance baseline to keep weight trends consistent.";
  }

  // Absolute hard clamps matching SPEC.md (-15% to +10%)
  adjustmentPercent = Math.max(-15, Math.min(10, adjustmentPercent));

  const targetKcal = Math.max(
    1200,
    Math.round(tdee * (1 + adjustmentPercent / 100)),
  );
  const proteinTargetG = Math.round(Math.max(55, input.weightKg * 1.6));
  const fatTargetG = Math.round((targetKcal * 0.27) / 9);
  const remainingKcal = Math.max(0, targetKcal - proteinTargetG * 4 - fatTargetG * 9);
  const carbsTargetG = Math.round(remainingKcal / 4);

  return {
    blockedForSafety: false,
    safetyMessage: null,
    bmi,
    bmr,
    tdee,
    targetKcal,
    proteinTargetG,
    carbsTargetG,
    fatTargetG,
    adjustmentPercent,
    isGenderMidpointApproximate: isMidpoint,
    deficitBlockedLowBmi,
    explanation,
  };
}

/**
 * Hard filter ensuring zero diet-type or allergen violations.
 */
export function isFoodAllowed(
  food: FoodItem,
  dietType: DietType,
  allergies: string[] = [],
  restrictions: string[] = [],
): boolean {
  const allowedDiets = DIET_ALLOW_MAP[dietType];
  if (!allowedDiets.includes(food.dietType)) return false;

  const blocked = [...allergies, ...restrictions]
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);

  for (const term of blocked) {
    if (food.name.toLowerCase().includes(term)) return false;
    if (food.slug.toLowerCase().includes(term)) return false;
    if (food.allergens.some((a) => a.toLowerCase().includes(term) || term.includes(a.toLowerCase()))) {
      return false;
    }
    if (
      (term === "milk" || term === "curd" || term === "paneer") &&
      food.allergens.includes("dairy")
    ) {
      return false;
    }
  }
  return true;
}

const SLOT_LABELS: Record<MealSlotKey, string> = {
  breakfast: "Breakfast",
  morning_snack: "Morning Snack",
  lunch: "Lunch",
  evening_snack: "Evening Snack",
  dinner: "Dinner",
};

function makePlannedItem(
  food: FoodItem,
  multiplier: number,
  substitutedFrom: string | null = null,
): PlannedMealItem {
  const qty = Number(Math.max(0.5, Math.min(2.5, multiplier)).toFixed(1));
  return {
    food,
    quantityMultiplier: qty,
    displayQuantity: qty === 1 ? food.unitLabel : `${qty}× (${food.unitLabel})`,
    kcal: Math.round(food.kcal * qty),
    proteinG: Math.round(food.proteinG * qty),
    carbsG: Math.round(food.carbsG * qty),
    fatG: Math.round(food.fatG * qty),
    estimatedCostInr: Math.round(food.estimatedCostInr * qty),
    substitutedFrom,
  };
}

/**
 * Generates a deterministic 5-meal daily plan with allergy/diet hard filtering
 * and optional affordable Indian substitutions.
 */
export function generateNutritionPlan(
  input: NutritionEngineInput,
): GeneratedNutritionPlan {
  const energy = calculateEnergyTargets(input);
  const sourceNotice =
    "Estimates based on Indian Food Composition Tables (IFCT 2017) & indicative INR retail prices. Actual values vary by brand, portion, and preparation.";

  if (energy.blockedForSafety) {
    return {
      energy,
      meals: [],
      totalKcal: 0,
      totalProteinG: 0,
      totalCarbsG: 0,
      totalFatG: 0,
      estimatedDailyCostInr: 0,
      budgetWarning: null,
      sourceNotice,
      substitutionsApplied: [],
    };
  }

  const allowedFoods = INDIAN_FOODS.filter((f) =>
    isFoodAllowed(f, input.dietType, input.allergies, input.restrictions),
  );

  const substitutionsApplied: { from: string; to: string; reason: string }[] = [];

  const pickFood = (
    preferredSlug: string,
    fallbackSlot: MealSlotKey,
    requireBudget: boolean,
  ): { food: FoodItem; substitutedFrom: string | null } | null => {
    const preferred = allowedFoods.find((f) => f.slug === preferredSlug);
    if (preferred && (!requireBudget || preferred.isBudgetFriendly)) {
      return { food: preferred, substitutedFrom: null };
    }

    // Look for explicit budget substitute first
    if (preferred && requireBudget && !preferred.isBudgetFriendly) {
      const explicitSub = allowedFoods.find(
        (f) => f.replacesSlug === preferred.slug && f.isBudgetFriendly,
      );
      if (explicitSub) {
        substitutionsApplied.push({
          from: preferred.name,
          to: explicitSub.name,
          reason: "Lower-cost Indian substitute",
        });
        return { food: explicitSub, substitutedFrom: preferred.name };
      }
    }

    const fallback = allowedFoods.find(
      (f) =>
        f.slotHints.includes(fallbackSlot) &&
        (!requireBudget || f.isBudgetFriendly),
    );
    if (fallback) {
      if (preferred && preferred.slug !== fallback.slug) {
        substitutionsApplied.push({
          from: preferred.name,
          to: fallback.name,
          reason: requireBudget ? "Affordable option" : "Diet/allergy filter",
        });
      }
      return {
        food: fallback,
        substitutedFrom: preferred ? preferred.name : null,
      };
    }

    return allowedFoods[0]
      ? { food: allowedFoods[0], substitutedFrom: preferred?.name ?? null }
      : null;
  };

  const budgetMode = Boolean(input.preferBudget);

  // Pick core 5-meal structure; let pickFood() transparently swap premium items
  // to affordable Indian substitutes whenever budgetMode is enabled.
  const slotBlueprints: {
    slot: MealSlotKey;
    picks: string[];
  }[] = [
    {
      slot: "breakfast",
      picks: ["rolled-oats", "whole-eggs", "banana"],
    },
    {
      slot: "morning_snack",
      picks: ["almonds", "imported-berries"],
    },
    {
      slot: "lunch",
      picks: [
        "quinoa",
        input.dietType === "non_vegetarian"
          ? "chicken-breast"
          : input.dietType === "vegan"
            ? "soya-chunks"
            : "moong-dal",
        "mixed-sabzi",
      ],
    },
    {
      slot: "evening_snack",
      picks: ["whey-protein", "sprouted-green-moong"],
    },
    {
      slot: "dinner",
      picks: [
        "whole-wheat-roti",
        input.dietType === "non_vegetarian"
          ? "chicken-breast"
          : input.dietType === "vegetarian"
            ? "paneer-low-fat"
            : "soya-chunks",
        "mixed-sabzi",
      ],
    },
  ];

  // Raw base estimate before scaling
  const rawSlots = slotBlueprints.map((bp) => {
    const picked = bp.picks
      .map((slug) => pickFood(slug, bp.slot, budgetMode))
      .filter((x): x is { food: FoodItem; substitutedFrom: string | null } => x !== null);
    return { slot: bp.slot, picked };
  });

  const baseKcal = rawSlots.reduce(
    (sum, s) => sum + s.picked.reduce((a, b) => a + b.food.kcal, 0),
    0,
  );
  const scaleFactor =
    baseKcal > 0
      ? Math.max(0.65, Math.min(1.6, energy.targetKcal / baseKcal))
      : 1;

  const meals: PlannedMealSlot[] = rawSlots.map((s) => {
    const items = s.picked.map((p) =>
      makePlannedItem(p.food, scaleFactor, p.substitutedFrom),
    );
    return {
      slot: s.slot,
      label: SLOT_LABELS[s.slot],
      items,
      totalKcal: items.reduce((sum, i) => sum + i.kcal, 0),
      totalProteinG: items.reduce((sum, i) => sum + i.proteinG, 0),
      totalCarbsG: items.reduce((sum, i) => sum + i.carbsG, 0),
      totalFatG: items.reduce((sum, i) => sum + i.fatG, 0),
      totalCostInr: items.reduce((sum, i) => sum + i.estimatedCostInr, 0),
    };
  });

  const totalKcal = meals.reduce((s, m) => s + m.totalKcal, 0);
  const totalProteinG = meals.reduce((s, m) => s + m.totalProteinG, 0);
  const totalCarbsG = meals.reduce((s, m) => s + m.totalCarbsG, 0);
  const totalFatG = meals.reduce((s, m) => s + m.totalFatG, 0);
  const estimatedDailyCostInr = meals.reduce((s, m) => s + m.totalCostInr, 0);

  let budgetWarning: string | null = null;
  if (
    typeof input.dailyBudgetInr === "number" &&
    input.dailyBudgetInr > 0 &&
    estimatedDailyCostInr > input.dailyBudgetInr
  ) {
    budgetWarning = `Honest estimate: this meal plan costs about ₹${estimatedDailyCostInr}/day, which is ₹${estimatedDailyCostInr - input.dailyBudgetInr} above your ₹${input.dailyBudgetInr}/day budget. Even with lower-cost staples (dal, soya, rice, chana, peanuts), hitting ${energy.proteinTargetG}g protein reliably may require a slightly higher budget or prioritizing eggs/soya/dal in larger portions.`;
  }

  return {
    energy,
    meals,
    totalKcal,
    totalProteinG,
    totalCarbsG,
    totalFatG,
    estimatedDailyCostInr,
    budgetWarning,
    sourceNotice,
    substitutionsApplied,
  };
}
