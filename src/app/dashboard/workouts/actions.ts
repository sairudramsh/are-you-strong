"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  evaluateProgression,
  type ProgressionRecommendation,
} from "@/lib/workouts/engine";

const logWorkoutSchema = z.object({
  exerciseSlug: z.string().trim().min(1).max(80),
  setsCompleted: z.coerce.number().int().min(0).max(50),
  repsCompleted: z.string().trim().max(40).optional().default(""),
  weightKg: z.coerce.number().min(0).max(500).optional().nullable(),
  durationSeconds: z.coerce.number().int().min(0).max(10800).optional().nullable(),
  difficultyRating: z.coerce.number().int().min(1).max(10),
  painFlag: z.boolean().default(false),
  targetsMet: z.boolean().default(false),
  notes: z.string().trim().max(400).optional().default(""),
});

export interface LogWorkoutResult {
  ok: boolean;
  error?: string;
  recommendation?: ProgressionRecommendation;
}

export async function logWorkoutSetAction(
  rawInput: unknown,
): Promise<LogWorkoutResult> {
  const parsed = logWorkoutSchema.safeParse(rawInput);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid workout log.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please sign in to log workouts." };
  }

  const { data: exerciseRow } = await supabase
    .from("exercises")
    .select("id")
    .eq("slug", parsed.data.exerciseSlug)
    .maybeSingle();

  const { error: insertError } = await supabase.from("workout_logs").insert({
    user_id: user.id,
    exercise_id: exerciseRow?.id ?? null,
    logged_date: new Date().toISOString().slice(0, 10),
    sets_completed: parsed.data.setsCompleted,
    reps_completed: parsed.data.repsCompleted || null,
    weight_kg: parsed.data.weightKg ?? null,
    duration_seconds: parsed.data.durationSeconds ?? null,
    difficulty_rating: parsed.data.difficultyRating,
    pain_flag: parsed.data.painFlag,
    notes: parsed.data.notes || null,
  });

  if (insertError) {
    return { ok: false, error: insertError.message };
  }

  const recommendation = evaluateProgression({
    targetsMet: parsed.data.targetsMet,
    difficultyRating: parsed.data.difficultyRating,
    painFlag: parsed.data.painFlag,
  });

  revalidatePath("/dashboard/workouts");
  revalidatePath("/dashboard");

  return { ok: true, recommendation };
}
