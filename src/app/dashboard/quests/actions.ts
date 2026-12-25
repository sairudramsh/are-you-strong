"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { detectProgressionMilestones } from "@/lib/quests/rules";

export interface QuestSubmitResult {
  ok: boolean;
  error?: string;
  status?: string;
  xpAwarded?: number;
  totalXp?: number;
  currentStreak?: number;
  duplicateIgnored?: boolean;
  leveledUp?: boolean;
  rankedUp?: boolean;
  newLevel?: number;
  newRankCode?: string;
}

export async function submitDailyQuestAction(
  questId: string,
  completedItemIds: string[],
): Promise<QuestSubmitResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { ok: false, error: "Authentication required." };
  }

  const { data, error } = await supabase.rpc("complete_quest_and_award_xp", {
    p_quest_id: questId,
    p_completed_item_ids: completedItemIds,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const result = (data ?? {}) as {
    status?: string;
    xp_awarded?: number;
    old_total_xp?: number;
    total_xp?: number;
    current_streak?: number;
    duplicate_ignored?: boolean;
  };

  const milestones = detectProgressionMilestones(
    Number(result.old_total_xp ?? 0),
    Number(result.total_xp ?? 0),
  );

  revalidatePath("/dashboard/quests");
  revalidatePath("/dashboard");

  return {
    ok: true,
    status: result.status,
    xpAwarded: Number(result.xp_awarded ?? 0),
    totalXp: Number(result.total_xp ?? 0),
    currentStreak: Number(result.current_streak ?? 0),
    duplicateIgnored: Boolean(result.duplicate_ignored),
    leveledUp: milestones.leveledUp,
    rankedUp: milestones.rankedUp,
    newLevel: milestones.newLevel,
    newRankCode: milestones.newRankCode,
  };
}

export async function excuseQuestAction(
  questId: string,
  reason: "illness" | "injury",
): Promise<{ ok: boolean; error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Authentication required." };

  const { error } = await supabase.rpc("mark_quest_excused", {
    p_quest_id: questId,
    p_reason: reason,
  });

  if (error) return { ok: false, error: error.message };

  revalidatePath("/dashboard/quests");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function reportMissedQuestAction(questId: string): Promise<{
  ok: boolean;
  appliedPenalty?: number;
  error?: string;
}> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { ok: false, error: "Authentication required." };

  const { data, error } = await supabase.rpc("mark_quest_missed_with_penalty", {
    p_quest_id: questId,
  });

  if (error) return { ok: false, error: error.message };

  const result = (data ?? {}) as { applied_penalty?: number };
  revalidatePath("/dashboard/quests");
  revalidatePath("/dashboard");
  return { ok: true, appliedPenalty: Number(result.applied_penalty ?? 0) };
}
