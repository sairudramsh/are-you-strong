"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

const progressSchema = z.object({
  recorded_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weight_kg: z.coerce.number().min(25).max(350).optional().nullable(),
  height_cm: z.coerce.number().min(100).max(260).optional().nullable(),
  chest_cm: z.coerce.number().min(40).max(220).optional().nullable(),
  waist_cm: z.coerce.number().min(30).max(220).optional().nullable(),
  arms_cm: z.coerce.number().min(15).max(80).optional().nullable(),
  thighs_cm: z.coerce.number().min(25).max(120).optional().nullable(),
  photo_storage_path: z.string().trim().max(260).optional().nullable(),
  notes: z.string().trim().max(400).optional().default(""),
});

export async function addProgressRecordAction(
  raw: unknown,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = progressSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid measurement values.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Authentication required." };

  const { error } = await supabase.from("progress_records").insert({
    user_id: user.id,
    recorded_on: parsed.data.recorded_on,
    weight_kg: parsed.data.weight_kg ?? null,
    height_cm: parsed.data.height_cm ?? null,
    chest_cm: parsed.data.chest_cm ?? null,
    waist_cm: parsed.data.waist_cm ?? null,
    arms_cm: parsed.data.arms_cm ?? null,
    thighs_cm: parsed.data.thighs_cm ?? null,
    photo_storage_path: parsed.data.photo_storage_path ?? null,
    notes: parsed.data.notes || null,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/progress");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function deleteProgressPhotoAction(
  recordId: string,
  storagePath: string,
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Authentication required." };
  if (!storagePath.startsWith(`${user.id}/`)) {
    return { ok: false, error: "Forbidden path." };
  }

  await supabase.storage.from("progress-photos").remove([storagePath]);
  await supabase
    .from("progress_records")
    .update({ photo_storage_path: null })
    .eq("id", recordId)
    .eq("user_id", user.id);

  revalidatePath("/dashboard/progress");
  return { ok: true };
}

const settingsSchema = z.object({
  display_name: z.string().trim().min(1).max(64),
  timezone: z.string().trim().min(3).max(64),
  quest_deadline_time: z.string().regex(/^\d{2}:\d{2}$/),
  sound_enabled: z.boolean(),
});

export async function updateSettingsAction(
  raw: unknown,
): Promise<{ ok: boolean; error?: string }> {
  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid settings.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Authentication required." };

  const [{ error: pErr }, { error: prefErr }] = await Promise.all([
    supabase
      .from("profiles")
      .update({ display_name: parsed.data.display_name })
      .eq("id", user.id),
    supabase.from("user_preferences").upsert(
      {
        user_id: user.id,
        timezone: parsed.data.timezone,
        quest_deadline_time: `${parsed.data.quest_deadline_time}:00`,
        sound_enabled: parsed.data.sound_enabled,
      },
      { onConflict: "user_id" },
    ),
  ]);

  if (pErr) return { ok: false, error: pErr.message };
  if (prefErr) return { ok: false, error: prefErr.message };

  revalidatePath("/dashboard/settings");
  revalidatePath("/dashboard/profile");
  revalidatePath("/dashboard/quests");
  revalidatePath("/dashboard");
  return { ok: true };
}
