"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  requiresMedicalClearance,
  step1BodySchema,
  step2ExperienceSchema,
  step3HealthSchema,
  step4OccupationSchema,
  step5EquipmentSchema,
  step6ScheduleSchema,
  step7GoalsSchema,
  step8BodyTendencySchema,
  step9NutritionSchema,
} from "@/lib/validation/onboarding";

export interface StepSaveResult {
  ok: boolean;
  error?: string;
  medicalClearanceRequired?: boolean;
}

async function getOrCreateCurrentAssessmentId(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
): Promise<{ id: string } | { error: string }> {
  const { data: existing, error: fetchError } = await supabase
    .from("fitness_assessments")
    .select("id")
    .eq("user_id", userId)
    .eq("is_current", true)
    .maybeSingle();

  if (fetchError) {
    return { error: fetchError.message };
  }
  if (existing?.id) {
    return { id: existing.id };
  }

  const { data: created, error: insertError } = await supabase
    .from("fitness_assessments")
    .insert({ user_id: userId, is_current: true })
    .select("id")
    .single();

  if (insertError || !created) {
    return { error: insertError?.message ?? "Could not create assessment." };
  }

  return { id: created.id };
}

export async function saveOnboardingStepAction(
  step: number,
  rawPayload: unknown,
): Promise<StepSaveResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Please sign in to save your assessment." };
  }

  await supabase.rpc("ensure_user_profile", { p_username: null });
  const assessmentRef = await getOrCreateCurrentAssessmentId(supabase, user.id);
  if ("error" in assessmentRef) {
    return { ok: false, error: assessmentRef.error };
  }

  let updateFields: Record<string, unknown> = {};
  let medicalClearanceRequired: boolean | undefined;

  switch (step) {
    case 1: {
      const parsed = step1BodySchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      updateFields = {
        age: parsed.data.age,
        height_cm: parsed.data.height_cm,
        weight_kg: parsed.data.weight_kg,
        gender: parsed.data.gender || null,
      };
      // Store explicit character library preference safely on profiles
      const derivedPref: "male" | "female" | "all" =
        parsed.data.gender === "male"
          ? "male"
          : parsed.data.gender === "female"
            ? "female"
            : parsed.data.character_library_preference ?? "all";
      await supabase
        .from("profiles")
        .update({ character_library_preference: derivedPref })
        .eq("id", user.id);
      break;
    }
    case 2: {
      const parsed = step2ExperienceSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      updateFields = { experience_level: parsed.data.experience_level };
      break;
    }
    case 3: {
      const parsed = step3HealthSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      medicalClearanceRequired = requiresMedicalClearance(
        parsed.data.health_screening,
      );

      const { error: prefError } = await supabase
        .from("user_preferences")
        .upsert(
          {
            user_id: user.id,
            health_data_consent: true,
            health_data_consent_at: new Date().toISOString(),
          },
          { onConflict: "user_id" },
        );
      if (prefError) {
        return { ok: false, error: prefError.message };
      }

      updateFields = {
        health_screening: parsed.data.health_screening,
        medical_clearance_required: medicalClearanceRequired,
        medical_clearance_confirmed: medicalClearanceRequired
          ? parsed.data.medical_clearance_confirmed
          : false,
        injuries_and_limitations: {
          injuries: parsed.data.injuries_notes,
          disabilities: parsed.data.disabilities_notes,
          mobility_limits: parsed.data.mobility_limits,
        },
        excluded_exercises: parsed.data.excluded_exercises,
      };
      break;
    }
    case 4: {
      const parsed = step4OccupationSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      updateFields = { occupation: parsed.data.occupation };
      break;
    }
    case 5: {
      const parsed = step5EquipmentSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      const hasHome = parsed.data.equipment.includes("home_equipment");
      updateFields = {
        equipment: parsed.data.equipment,
        home_equipment_details: hasHome
          ? parsed.data.home_equipment_details
          : [],
      };
      break;
    }
    case 6: {
      const parsed = step6ScheduleSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      const restDays = parsed.data.rest_days.filter(
        (day) => !parsed.data.training_days.includes(day),
      );
      updateFields = {
        minutes_per_day: parsed.data.minutes_per_day,
        training_days: parsed.data.training_days,
        rest_days: restDays,
        training_location: parsed.data.training_location,
      };
      break;
    }
    case 7: {
      const parsed = step7GoalsSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      updateFields = {
        goals: parsed.data.goals,
        primary_goal: parsed.data.goals[0] ?? null,
      };
      break;
    }
    case 8: {
      const parsed = step8BodyTendencySchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      updateFields = { body_tendency: parsed.data.body_tendency };
      break;
    }
    case 9: {
      const parsed = step9NutritionSchema.safeParse(rawPayload);
      if (!parsed.success) {
        return { ok: false, error: parsed.error.issues[0]?.message };
      }
      updateFields = {
        cuisine_style: parsed.data.cuisine_style,
        country: parsed.data.country || null,
        state_region: parsed.data.state_region || null,
        diet_type: parsed.data.diet_type,
        allergies: parsed.data.allergies,
        diet_restrictions: parsed.data.diet_restrictions,
        daily_budget_inr: parsed.data.daily_budget_inr,
        available_foods: parsed.data.available_foods,
        cooking_facilities: parsed.data.cooking_facilities,
        living_situation: parsed.data.living_situation,
      };
      break;
    }
    default:
      return { ok: false, error: "Invalid onboarding step." };
  }

  const { error: updateError } = await supabase
    .from("fitness_assessments")
    .update(updateFields)
    .eq("id", assessmentRef.id)
    .eq("user_id", user.id);

  if (updateError) {
    return { ok: false, error: updateError.message };
  }

  if (step === 9) {
    const nowIso = new Date().toISOString();
    await supabase
      .from("fitness_assessments")
      .update({ completed_at: nowIso })
      .eq("id", assessmentRef.id)
      .eq("user_id", user.id);

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ onboarding_completed: true })
      .eq("id", user.id);

    if (profileError) {
      return { ok: false, error: profileError.message };
    }
  }

  revalidatePath("/onboarding");
  revalidatePath("/dashboard");
  revalidatePath("/awakening");

  return { ok: true, medicalClearanceRequired };
}

export async function acceptAwakeningAction(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Authentication required." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({ awakening_completed: true })
    .eq("id", user.id);

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/dashboard");
  revalidatePath("/awakening");
  revalidatePath("/onboarding");
  return { ok: true };
}
