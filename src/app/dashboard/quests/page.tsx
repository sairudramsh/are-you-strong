import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CHARACTERS, getCharacterBySlug } from "@/lib/characters";
import { generateWorkoutPlan } from "@/lib/workouts/engine";
import {
  computeQuestDeadlineWindow,
  getCurrentQuestClock,
} from "@/lib/quests/rules";
import {
  QuestsView,
  type EarnedAchievement,
  type PenaltyHistoryRow,
  type QuestItemView,
  type XpLedgerRow,
} from "@/components/quests/QuestsView";

export const metadata: Metadata = {
  title: "Daily Quests",
  description:
    "Accept today's daily mission, track deadlines in your timezone, and earn server-verified XP.",
};

export default async function QuestsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/quests");
  }

  // Idempotent sweep of any overdue unreported quests past grace window
  await supabase.rpc("close_overdue_quests_for_user");

  const [{ data: prefs }, { data: activeCharRow }, { data: assessment }] =
    await Promise.all([
      supabase
        .from("user_preferences")
        .select("timezone, quest_deadline_time, grace_hours")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("user_characters")
        .select("characters(slug)")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .maybeSingle(),
      supabase
        .from("fitness_assessments")
        .select("*")
        .eq("user_id", user.id)
        .eq("is_current", true)
        .maybeSingle(),
    ]);

  const timeZone = prefs?.timezone ?? "Asia/Kolkata";
  const deadlineHHMM = (prefs?.quest_deadline_time ?? "23:59").slice(0, 5);
  const graceHours = prefs?.grace_hours ?? 2;
  const { todayDateStr, todayDayOfWeek } = getCurrentQuestClock(timeZone);
  const window = computeQuestDeadlineWindow(
    todayDateStr,
    deadlineHHMM,
    timeZone,
    graceHours,
  );

  const joined = Array.isArray(activeCharRow?.characters)
    ? activeCharRow.characters[0]
    : activeCharRow?.characters;
  const character =
    (joined?.slug ? getCharacterBySlug(joined.slug) : undefined) ??
    CHARACTERS[0]!;

  const injuriesRaw = (assessment?.injuries_and_limitations ?? {}) as {
    injuries?: string;
    disabilities?: string;
    mobility_limits?: string;
  };
  const limitationsText = [
    injuriesRaw.injuries,
    injuriesRaw.disabilities,
    injuriesRaw.mobility_limits,
  ]
    .filter(Boolean)
    .join(" ");

  const experienceRaw = assessment?.experience_level;
  const experienceLevel =
    experienceRaw === "beginner" ||
    experienceRaw === "intermediate" ||
    experienceRaw === "advanced"
      ? experienceRaw
      : "beginner";

  const plan = generateWorkoutPlan({
    characterSlug: character.slug,
    experienceLevel,
    equipmentPrimary:
      Array.isArray(assessment?.equipment) && assessment.equipment.length > 0
        ? assessment.equipment
        : ["none"],
    homeEquipmentDetails: Array.isArray(assessment?.home_equipment_details)
      ? assessment.home_equipment_details
      : [],
    minutesPerDay: assessment?.minutes_per_day ?? 60,
    trainingDays:
      Array.isArray(assessment?.training_days) &&
      assessment.training_days.length > 0
        ? assessment.training_days
        : [1, 2, 3, 5, 6],
    injuriesAndLimitationsText: limitationsText,
    excludedExercises: Array.isArray(assessment?.excluded_exercises)
      ? assessment.excluded_exercises
      : [],
    medicalClearanceRequired: Boolean(assessment?.medical_clearance_required),
    medicalClearanceConfirmed: Boolean(assessment?.medical_clearance_confirmed),
    bodyTendency:
      (assessment?.body_tendency as
        | "hard_gainer"
        | "easy_gainer"
        | "fluctuating"
        | null) ?? null,
  });

  const todayPlan =
    plan.days.find((d) => d.dayOfWeek === todayDayOfWeek) ?? plan.days[0]!;

  // Ensure today's quest exists idempotently
  const questTitle = `DAILY QUEST: ${character.codeName.replace(/_/g, " ")}, ${todayPlan.title}`;
  const questItemsPayload = todayPlan.exercises.map((slot) => ({
    title: slot.exercise.name,
    target_text: `${slot.sets} sets × ${slot.repsOrDuration}`,
    instructions: slot.exercise.instructions,
  }));

  const { data: questId } = await supabase.rpc("ensure_daily_quest", {
    p_quest_date: todayDateStr,
    p_title: questTitle,
    p_deadline_at: window.deadlineIso,
    p_grace_until: window.graceUntilIso,
    p_timezone: timeZone,
    p_is_rest_day: todayPlan.isRestDay,
    p_items: questItemsPayload,
  });

  const [
    { data: questRow },
    { data: itemRows },
    { data: xpRows },
    { data: streakRow },
    { data: achRows },
    { data: penaltyRows },
  ] = await Promise.all([
    supabase
      .from("daily_quests")
      .select(
        "id, quest_date, title, status, deadline_at, grace_until, timezone_snapshot, excuse_reason",
      )
      .eq("id", questId)
      .single(),
    supabase
      .from("quest_items")
      .select("id, title, target_text, instructions, completed")
      .eq("quest_id", questId)
      .order("item_order", { ascending: true }),
    supabase
      .from("xp_transactions")
      .select("id, amount, source_type, description, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("user_streaks")
      .select("current_streak, longest_streak")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("user_achievements")
      .select("earned_at, achievements(title, description, xp_bonus)")
      .eq("user_id", user.id)
      .order("earned_at", { ascending: false }),
    supabase
      .from("penalties")
      .select("id, penalty_date, penalty_type, xp_amount, reason")
      .eq("user_id", user.id)
      .order("penalty_date", { ascending: false })
      .limit(10),
  ]);

  const totalXp = (xpRows ?? []).reduce((s, r) => s + Number(r.amount ?? 0), 0);

  const earnedAchievements: EarnedAchievement[] = (achRows ?? []).map((row) => {
    const a = Array.isArray(row.achievements)
      ? row.achievements[0]
      : row.achievements;
    return {
      title: a?.title ?? "Achievement",
      description: a?.description ?? "",
      xp_bonus: Number(a?.xp_bonus ?? 0),
      earned_at: row.earned_at,
    };
  });

  return (
    <QuestsView
      quest={
        questRow ?? {
          id: String(questId ?? ""),
          quest_date: todayDateStr,
          title: questTitle,
          status: todayPlan.isRestDay ? "rest_day" : "not_started",
          deadline_at: window.deadlineIso,
          grace_until: window.graceUntilIso,
          timezone_snapshot: timeZone,
          excuse_reason: todayPlan.isRestDay ? "rest_day" : null,
        }
      }
      items={(itemRows ?? []) as QuestItemView[]}
      character={character}
      totalXp={totalXp}
      currentStreak={streakRow?.current_streak ?? 0}
      longestStreak={streakRow?.longest_streak ?? 0}
      xpLedger={(xpRows ?? []) as XpLedgerRow[]}
      achievements={earnedAchievements}
      penalties={(penaltyRows ?? []) as PenaltyHistoryRow[]}
    />
  );
}
