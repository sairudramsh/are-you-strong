import { describe, expect, it } from "vitest";
import { INDIAN_FOODS } from "./foods";
import {
  calculateEnergyTargets,
  generateNutritionPlan,
  isFoodAllowed,
} from "./engine";

describe("nutrition engine & safety guardrails", () => {
  it("uses gender midpoint and flags approximate when gender is omitted", () => {
    const res = calculateEnergyTargets({
      weightKg: 70,
      heightCm: 175,
      age: 24,
      gender: null,
      trainingDaysPerWeek: 4,
      goals: ["lean_muscle"],
      dietType: "vegetarian",
    });

    expect(res.isGenderMidpointApproximate).toBe(true);
    expect(res.blockedForSafety).toBe(false);
    expect(res.bmr).toBeGreaterThan(1500);
  });

  it("blocks calorie deficits when BMI is under 18.5", () => {
    const res = calculateEnergyTargets({
      weightKg: 50,
      heightCm: 178, // BMI ~15.8
      age: 22,
      gender: "male",
      trainingDaysPerWeek: 3,
      goals: ["fat_loss"],
      bodyTendency: "easy_gainer",
      dietType: "vegetarian",
    });

    expect(res.deficitBlockedLowBmi).toBe(true);
    expect(res.adjustmentPercent).toBe(0);
    expect(res.targetKcal).toBe(res.tdee);
  });

  it("stops and refers to a professional during pregnancy", () => {
    const res = calculateEnergyTargets({
      weightKg: 65,
      heightCm: 165,
      age: 28,
      gender: "female",
      trainingDaysPerWeek: 3,
      goals: ["fat_loss"],
      dietType: "vegetarian",
      isPregnant: true,
    });

    expect(res.blockedForSafety).toBe(true);
    expect(res.safetyMessage).toContain("doctor or registered dietitian");
    expect(res.targetKcal).toBe(0);
  });

  it("enforces hard allergy and diet filters across all generated meals", () => {
    const plan = generateNutritionPlan({
      weightKg: 70,
      heightCm: 175,
      age: 25,
      gender: "male",
      trainingDaysPerWeek: 5,
      goals: ["muscle"],
      dietType: "vegan",
      allergies: ["soy", "peanuts", "gluten"],
      preferBudget: true,
    });

    for (const meal of plan.meals) {
      for (const item of meal.items) {
        expect(item.food.dietType).toBe("vegan");
        expect(item.food.allergens).not.toContain("soy");
        expect(item.food.allergens).not.toContain("peanuts");
        expect(item.food.allergens).not.toContain("gluten");
      }
    }

    const milk = INDIAN_FOODS.find((f) => f.slug === "toned-milk")!;
    expect(isFoodAllowed(milk, "vegan", [])).toBe(false);
    expect(isFoodAllowed(milk, "vegetarian", ["lactose"])).toBe(false);
  });

  it("caps surplus at +10% for hard gainers and deficit at -15% for easy gainers", () => {
    const hard = calculateEnergyTargets({
      weightKg: 60,
      heightCm: 175,
      age: 22,
      gender: "male",
      trainingDaysPerWeek: 4,
      goals: ["muscle"],
      bodyTendency: "hard_gainer",
      dietType: "eggetarian",
    });
    expect(hard.adjustmentPercent).toBeLessThanOrEqual(10);
    expect(hard.adjustmentPercent).toBe(10);

    const easy = calculateEnergyTargets({
      weightKg: 90,
      heightCm: 175,
      age: 26,
      gender: "male",
      trainingDaysPerWeek: 4,
      goals: ["fat_loss"],
      bodyTendency: "easy_gainer",
      dietType: "non_vegetarian",
    });
    expect(easy.adjustmentPercent).toBeGreaterThanOrEqual(-15);
    expect(easy.adjustmentPercent).toBe(-15);
  });

  it("applies affordable substitutions and warns honestly if budget is too low", () => {
    const plan = generateNutritionPlan({
      weightKg: 75,
      heightCm: 176,
      age: 24,
      gender: "male",
      trainingDaysPerWeek: 5,
      goals: ["lean_muscle"],
      dietType: "vegetarian",
      preferBudget: true,
      dailyBudgetInr: 40,
    });

    expect(plan.meals).toHaveLength(5);
    expect(plan.budgetWarning).toContain("Honest estimate");
    expect(plan.substitutionsApplied.length).toBeGreaterThan(0);
  });

  it("adapts meal plans and local swap guidance to cuisine style, country, and state", () => {
    const american = generateNutritionPlan({
      weightKg: 78,
      heightCm: 180,
      age: 26,
      gender: "male",
      trainingDaysPerWeek: 4,
      goals: ["lean_muscle"],
      dietType: "non_vegetarian",
      cuisineStyle: "american",
      country: "United States",
      stateRegion: "Texas",
    });

    const southIndian = generateNutritionPlan({
      weightKg: 70,
      heightCm: 174,
      age: 24,
      gender: "male",
      trainingDaysPerWeek: 4,
      goals: ["lean_muscle"],
      dietType: "vegetarian",
      cuisineStyle: "indian",
      country: "India",
      stateRegion: "Telangana",
    });

    const americanFoods = american.meals.flatMap((m) => m.items.map((i) => i.food.slug));
    expect(americanFoods).toContain("turkey-breast");
    expect(americanFoods).toContain("sweet-potato");
    expect(american.regionalGuidance.title).toContain("American");
    expect(southIndian.regionalGuidance.title).toContain("South Indian");
    expect(southIndian.regionalGuidance.localSwaps.toLowerCase()).toContain("idli");
  });
});
