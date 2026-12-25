"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { DietType, MealSlotKey } from "@/lib/nutrition/foods";
import { CUISINE_STYLES, type CuisineStyle } from "@/lib/nutrition/regional";

const mealLogSchema = z.object({
  logDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  mealSlot: z.enum([
    "breakfast",
    "morning_snack",
    "lunch",
    "evening_snack",
    "dinner",
  ]),
  completed: z.boolean(),
});

export async function toggleMealLogAction(
  logDate: string,
  mealSlot: MealSlotKey,
  completed: boolean,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = mealLogSchema.safeParse({ logDate, mealSlot, completed });
  if (!parsed.success) {
    return { ok: false, error: "Invalid meal log request." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Authentication required." };

  const { error } = await supabase.from("meal_logs").upsert(
    {
      user_id: user.id,
      log_date: parsed.data.logDate,
      meal_slot: parsed.data.mealSlot,
      completed: parsed.data.completed,
    },
    { onConflict: "user_id,log_date,meal_slot" },
  );

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/nutrition");
  return { ok: true };
}

const affordSchema = z.object({
  affordabilityStatus: z.enum(["yes", "partially", "no"]),
  dailyBudgetInr: z.coerce.number().min(0).max(50000),
  dietType: z.enum(["vegan", "vegetarian", "eggetarian", "non_vegetarian"]),
  cuisineStyle: z.enum(CUISINE_STYLES).optional().default("indian"),
  country: z.string().trim().max(64).optional().default(""),
  stateRegion: z.string().trim().max(64).optional().default(""),
  livingSituation: z.enum(["hostel", "mess", "home", "other"]),
  cookingFacilities: z.string().trim().max(120).optional().default(""),
  allergies: z.string().trim().max(300).optional().default(""),
});

export async function saveAffordabilityPreferencesAction(raw: {
  affordabilityStatus: "yes" | "partially" | "no";
  dailyBudgetInr: number;
  dietType: DietType;
  cuisineStyle?: CuisineStyle;
  country?: string;
  stateRegion?: string;
  livingSituation: "hostel" | "mess" | "home" | "other";
  cookingFacilities?: string;
  allergies?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const parsed = affordSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Authentication required." };

  const allergyList = parsed.data.allergies
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);

  const { error } = await supabase
    .from("fitness_assessments")
    .update({
      daily_budget_inr: parsed.data.dailyBudgetInr,
      diet_type: parsed.data.dietType,
      cuisine_style: parsed.data.cuisineStyle,
      country: parsed.data.country || null,
      state_region: parsed.data.stateRegion || null,
      living_situation: parsed.data.livingSituation,
      cooking_facilities: parsed.data.cookingFacilities || "basic stove",
      allergies: allergyList,
    })
    .eq("user_id", user.id)
    .eq("is_current", true);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/nutrition");
  return { ok: true };
}
