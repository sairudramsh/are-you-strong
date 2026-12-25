"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import {
  achievementCreateSchema,
  characterUpdateSchema,
  exerciseCreateSchema,
  exerciseQuickUpdateSchema,
  foodCreateSchema,
  foodUpdateSchema,
  gameConfigUpdateSchema,
  parseCsvTags,
} from "@/lib/validation/admin";

export interface AdminActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

export async function updateCharacterAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = characterUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid character fields.",
    };
  }

  const { id, ...fields } = parsed.data;
  const { error } = await auth.supabase
    .from("characters")
    .update(fields)
    .eq("id", id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  revalidatePath("/characters");
  return { ok: true, message: "Character updated in Supabase." };
}

export async function createExerciseAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = exerciseCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid exercise fields.",
    };
  }

  const data = parsed.data;
  const { error } = await auth.supabase.from("exercises").insert({
    slug: data.slug,
    name: data.name,
    category: data.category,
    movement_pattern: data.movement_pattern,
    difficulty: data.difficulty,
    equipment_required: parseCsvTags(data.equipment_required),
    primary_muscles: parseCsvTags(data.primary_muscles),
    contraindication_tags: parseCsvTags(data.contraindication_tags),
    instructions: data.instructions,
    is_active: true,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  return { ok: true, message: `Added exercise "${data.name}".` };
}

export async function updateExerciseAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = exerciseQuickUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid exercise update." };
  }

  const { error } = await auth.supabase
    .from("exercises")
    .update({
      difficulty: parsed.data.difficulty,
      is_active: parsed.data.is_active,
    })
    .eq("id", parsed.data.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  return { ok: true, message: "Exercise updated." };
}

export async function deleteExerciseAdminAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("exercises").delete().eq("id", id);
  if (error) {
    return {
      ok: false,
      error:
        error.code === "23503"
          ? "Cannot delete: referenced by existing logs or templates. Deactivate it instead."
          : error.message,
    };
  }

  revalidatePath("/admin");
  return { ok: true, message: "Exercise deleted." };
}

export async function createFoodAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = foodCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid food fields.",
    };
  }

  const d = parsed.data;
  const { error } = await auth.supabase.from("foods").insert({
    name: d.name,
    source_citation: d.source_citation,
    diet_type: d.diet_type,
    serving_grams: d.serving_grams,
    kcal: d.kcal,
    protein_g: d.protein_g,
    carbs_g: d.carbs_g,
    fat_g: d.fat_g,
    estimated_cost_inr: d.estimated_cost_inr,
    allergens: parseCsvTags(d.allergens),
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  return { ok: true, message: `Added food "${d.name}".` };
}

export async function updateFoodAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = foodUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid food update values." };
  }

  const { error } = await auth.supabase
    .from("foods")
    .update({
      kcal: parsed.data.kcal,
      estimated_cost_inr: parsed.data.estimated_cost_inr,
    })
    .eq("id", parsed.data.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  return { ok: true, message: "Food updated." };
}

export async function deleteFoodAdminAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase.from("foods").delete().eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  return { ok: true, message: "Food deleted." };
}

export async function createAchievementAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = achievementCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid achievement fields.",
    };
  }

  const { error } = await auth.supabase.from("achievements").insert({
    slug: parsed.data.slug,
    title: parsed.data.title,
    description: parsed.data.description,
    xp_bonus: parsed.data.xp_bonus,
    criteria: {},
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  revalidatePath("/dashboard/achievements");
  return { ok: true, message: `Added achievement "${parsed.data.title}".` };
}

export async function deleteAchievementAdminAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const { error } = await auth.supabase
    .from("achievements")
    .delete()
    .eq("id", id);
  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  revalidatePath("/dashboard/achievements");
  return { ok: true, message: "Achievement deleted." };
}

export async function updateGameConfigAdminAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdmin();
  if (!auth.ok) return { ok: false, error: auth.error };

  const parsed = gameConfigUpdateSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Invalid config input." };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(parsed.data.valueJson);
  } catch {
    return { ok: false, error: "Value must be valid JSON." };
  }

  const { error } = await auth.supabase
    .from("game_config")
    .update({
      value: parsedJson,
      description: parsed.data.description ?? null,
    })
    .eq("key", parsed.data.key);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/admin");
  return { ok: true, message: `Updated config "${parsed.data.key}".` };
}
