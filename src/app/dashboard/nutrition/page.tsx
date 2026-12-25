import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentQuestClock } from "@/lib/quests/rules";
import { generateNutritionPlan } from "@/lib/nutrition/engine";
import type { DietType, MealSlotKey } from "@/lib/nutrition/foods";
import { CUISINE_STYLES, type CuisineStyle } from "@/lib/nutrition/regional";
import { NutritionView } from "@/components/nutrition/NutritionView";

export const metadata: Metadata = {
  title: "Nutrition Plan",
  description:
    "Deterministic Indian-food meal plans with allergy filters, safe calorie limits, affordability substitutions, and meal logging.",
};

export default async function NutritionPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/nutrition");
  }

  const [{ data: prefs }, { data: assessment }] = await Promise.all([
    supabase
      .from("user_preferences")
      .select("timezone")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("fitness_assessments")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
  ]);

  const timeZone = prefs?.timezone ?? "Asia/Kolkata";
  const { todayDateStr } = getCurrentQuestClock(timeZone);

  const { data: mealLogs } = await supabase
    .from("meal_logs")
    .select("meal_slot, completed")
    .eq("user_id", user.id)
    .eq("log_date", todayDateStr);

  const screeningRaw = (assessment?.health_screening ?? {}) as {
    pregnancy?: boolean;
  };
  const dietType: DietType =
    assessment?.diet_type === "vegan" ||
    assessment?.diet_type === "vegetarian" ||
    assessment?.diet_type === "eggetarian" ||
    assessment?.diet_type === "non_vegetarian"
      ? assessment.diet_type
      : "vegetarian";

  const goals: string[] =
    Array.isArray(assessment?.goals) && assessment.goals.length > 0
      ? assessment.goals
      : assessment?.primary_goal
        ? [assessment.primary_goal]
        : ["lean_muscle"];

  const cuisineStyle: CuisineStyle =
    assessment?.cuisine_style &&
    (CUISINE_STYLES as readonly string[]).includes(assessment.cuisine_style)
      ? (assessment.cuisine_style as CuisineStyle)
      : "indian";
  const country = assessment?.country ?? "";
  const stateRegion = assessment?.state_region ?? "";

  const baseInput = {
    weightKg: assessment?.weight_kg ? Number(assessment.weight_kg) : 70,
    heightCm: assessment?.height_cm ? Number(assessment.height_cm) : 175,
    age: assessment?.age ?? 24,
    gender: assessment?.gender ?? null,
    trainingDaysPerWeek: Array.isArray(assessment?.training_days)
      ? assessment.training_days.length
      : 4,
    goals,
    bodyTendency:
      (assessment?.body_tendency as
        | "hard_gainer"
        | "easy_gainer"
        | "fluctuating"
        | null) ?? null,
    dietType,
    cuisineStyle,
    country,
    stateRegion,
    allergies: Array.isArray(assessment?.allergies) ? assessment.allergies : [],
    restrictions: Array.isArray(assessment?.diet_restrictions)
      ? assessment.diet_restrictions
      : [],
    dailyBudgetInr:
      assessment?.daily_budget_inr !== null &&
      assessment?.daily_budget_inr !== undefined
        ? Number(assessment.daily_budget_inr)
        : 200,
    livingSituation: assessment?.living_situation ?? "home",
    isPregnant: Boolean(screeningRaw.pregnancy),
  };

  const standardPlan = generateNutritionPlan({
    ...baseInput,
    preferBudget: false,
  });
  const budgetPlan = generateNutritionPlan({
    ...baseInput,
    preferBudget: true,
  });

  const initialCompletedSlots: MealSlotKey[] = (mealLogs ?? [])
    .filter((m) => m.completed)
    .map((m) => m.meal_slot as MealSlotKey);

  return (
    <NutritionView
      plan={standardPlan}
      budgetPlan={budgetPlan}
      todayDateStr={todayDateStr}
      initialCompletedSlots={initialCompletedSlots}
      initialDietType={dietType}
      initialCuisineStyle={cuisineStyle}
      initialCountry={country}
      initialStateRegion={stateRegion}
      initialBudgetInr={baseInput.dailyBudgetInr}
      initialLivingSituation={
        (assessment?.living_situation as "hostel" | "mess" | "home" | "other") ??
        "home"
      }
      initialCookingFacilities={assessment?.cooking_facilities ?? "basic stove"}
      initialAllergiesText={baseInput.allergies.join(", ")}
    />
  );
}
