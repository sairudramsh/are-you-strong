"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import {
  ADJUSTMENT_PREFERENCES,
  CYCLE_REGULARITY_OPTIONS,
  CYCLE_TRACKING_STATUSES,
  HEALTH_SYMPTOMS,
  SEVERITY_LEVELS,
  adaptWorkoutForHealthCheckIn,
  type HealthWorkoutAdaptation,
} from "@/lib/health/recovery";

const cyclePrefsSchema = z.object({
  tracking_status: z.enum(CYCLE_TRACKING_STATUSES),
  tracking_enabled: z.boolean(),
  cycle_regularity: z.enum(CYCLE_REGULARITY_OPTIONS).nullable().optional(),
  average_cycle_length: z.coerce
    .number()
    .int()
    .min(18)
    .max(60)
    .nullable()
    .optional(),
  average_period_duration: z.coerce
    .number()
    .int()
    .min(1)
    .max(14)
    .nullable()
    .optional(),
  last_period_start: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .nullable()
    .optional()
    .or(z.literal("")),
  common_symptoms: z.array(z.string().trim().max(40)).max(15).default([]),
  reminders_enabled: z.boolean().default(false),
  auto_suggest_enabled: z.boolean().default(true),
});

export async function saveCyclePreferencesAction(
  raw: unknown,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = cyclePrefsSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid cycle preferences.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const d = parsed.data;
  const enabled =
    d.tracking_enabled &&
    (d.tracking_status === "experiences_periods" ||
      d.tracking_status === "irregular");

  const { error } = await supabase.from("cycle_preferences").upsert(
    {
      user_id: user.id,
      tracking_status: d.tracking_status,
      tracking_enabled: enabled,
      cycle_regularity: enabled ? d.cycle_regularity ?? null : null,
      average_cycle_length: enabled ? d.average_cycle_length ?? null : null,
      average_period_duration: enabled
        ? d.average_period_duration ?? null
        : null,
      last_period_start:
        enabled && d.last_period_start ? d.last_period_start : null,
      common_symptoms: enabled ? d.common_symptoms : [],
      reminders_enabled: enabled ? d.reminders_enabled : false,
      auto_suggest_enabled: enabled ? d.auto_suggest_enabled : false,
    },
    { onConflict: "user_id" },
  );

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/health");
  revalidatePath("/dashboard/workouts");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteCyclePreferencesAction(): Promise<{
  ok: boolean;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const { error } = await supabase
    .from("cycle_preferences")
    .delete()
    .eq("user_id", user.id);

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/health");
  revalidatePath("/dashboard");
  return { ok: true };
}

const checkInSchema = z.object({
  checkInDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  symptoms: z.array(z.enum(HEALTH_SYMPTOMS)).min(1),
  severity: z.enum(SEVERITY_LEVELS),
  energyLevel: z.coerce.number().int().min(1).max(5),
  preferredAdjustment: z.enum(ADJUSTMENT_PREFERENCES),
  additionalNotes: z.string().trim().max(500).optional().default(""),
  rescheduleToDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .or(z.literal("")),
});

export async function submitHealthCheckInAction(raw: unknown): Promise<{
  ok: boolean;
  error?: string;
  adaptation?: HealthWorkoutAdaptation;
}> {
  const parsed = checkInSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid check-in.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const d = parsed.data;
  const adaptation = adaptWorkoutForHealthCheckIn({
    symptoms: d.symptoms,
    severity: d.severity,
    energyLevel: d.energyLevel,
    preferredAdjustment: d.preferredAdjustment,
    additionalNotes: d.additionalNotes,
  });

  const { error } = await supabase.from("health_check_ins").upsert(
    {
      user_id: user.id,
      check_in_date: d.checkInDate,
      symptoms: d.symptoms,
      severity: d.severity,
      energy_level: d.energyLevel,
      preferred_adjustment: d.preferredAdjustment,
      adaptation_action: adaptation.action,
      additional_notes: d.additionalNotes || null,
    },
    { onConflict: "user_id,check_in_date" },
  );

  if (error) return { ok: false, error: error.message };

  // Log zero-penalty health recovery day automatically when resting or stopped for safety
  if (
    adaptation.action === "recovery_day" ||
    adaptation.action === "stop_and_seek_care"
  ) {
    await supabase.from("recovery_days").upsert(
      {
        user_id: user.id,
        recovery_date: d.checkInDate,
        reason_category:
          adaptation.action === "stop_and_seek_care"
            ? "symptom_rest"
            : "health_recovery",
        rescheduled_to_date: d.rescheduleToDate || null,
        notes: d.additionalNotes || adaptation.headline,
      },
      { onConflict: "user_id,recovery_date" },
    );
  }

  revalidatePath("/dashboard/health");
  revalidatePath("/dashboard/workouts");
  revalidatePath("/dashboard");
  return { ok: true, adaptation };
}

export async function deleteHealthCheckInAction(
  id: string,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Authentication required." };

  const { error } = await supabase
    .from("health_check_ins")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) return { ok: false, error: error.message };
  revalidatePath("/dashboard/health");
  return { ok: true };
}
