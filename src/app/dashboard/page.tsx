import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ALL_CHARACTERS, CHARACTERS, getCharacterBySlug } from "@/lib/characters";
import { calculateLevelProgress } from "@/lib/game-rules";
import { getCurrentQuestClock } from "@/lib/quests/rules";
import { generateWorkoutPlan } from "@/lib/workouts/engine";
import { generateNutritionPlan } from "@/lib/nutrition/engine";
import type { DietType } from "@/lib/nutrition/foods";
import { CUISINE_STYLES, type CuisineStyle } from "@/lib/nutrition/regional";
import { resolveCharacterLibrary } from "@/lib/health/recovery";
import {
  getTrainingArcsForCharacter,
  HUNTER_RANK_STAGES,
  type DifficultyTier,
  type HunterRank,
} from "@/lib/workouts/shadow-progression";
import {
  canSwitchCharacterAtRank,
  normalizeLegacyArcRank,
} from "@/lib/evolution/engine";
import { getCharacterEvolutionConfig } from "@/lib/evolution/config";
import {
  ALL_DASHBOARD_THEMES,
  getCharacterDashboardTheme,
} from "@/lib/themes/character-themes";
import {
  ThemedDashboardView,
  type DashboardAchievementItem,
  type DashboardWeeklyPoint,
  type DashboardWeeklyScheduleDay,
} from "@/components/dashboard/ThemedDashboardView";

export const metadata: Metadata = {
  title: "Player Dashboard",
  description:
    "Your character-themed ARE YOU STRONG? (AYS) fitness command center backed by real Supabase data.",
};

const SHORT_DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PLAN_DAY_NAMES: Record<number, { label: string; short: string }> = {
  1: { label: "Monday", short: "Mon" },
  2: { label: "Tuesday", short: "Tue" },
  3: { label: "Wednesday", short: "Wed" },
  4: { label: "Thursday", short: "Thu" },
  5: { label: "Friday", short: "Fri" },
  6: { label: "Saturday", short: "Sat" },
  7: { label: "Sunday", short: "Sun" },
};

function getRecentDateStrings(todayDateStr: string, count: number): string[] {
  const base = new Date(`${todayDateStr}T12:00:00Z`);
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() - i);
    result.push(d.toISOString().slice(0, 10));
  }
  return result;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ theme?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard");
  }

  await supabase.rpc("ensure_user_profile", {
    p_username:
      typeof user.user_metadata?.username === "string"
        ? user.user_metadata.username
        : null,
  });

  const params = await searchParams;

  const [
    { data: profile },
    { data: roleRow },
    { data: prefs },
    { data: streakRow },
    { data: xpRows },
    { data: activeCharRow },
    { data: assessment },
    { data: completedQuestsRows },
    { data: allAchievements },
    { data: earnedAchievements },
    { data: cyclePrefsRow },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select(
        "username, display_name, onboarding_completed, awakening_completed, character_library_preference",
      )
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle(),
    supabase
      .from("user_preferences")
      .select("timezone")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("user_streaks")
      .select("current_streak, longest_streak")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase.from("xp_transactions").select("amount").eq("user_id", user.id),
    supabase
      .from("user_characters")
      .select("selected_at, characters(slug)")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle(),
    supabase
      .from("fitness_assessments")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
    supabase
      .from("daily_quests")
      .select("id")
      .eq("user_id", user.id)
      .eq("status", "completed"),
    supabase
      .from("achievements")
      .select("id, title, description, xp_bonus")
      .order("xp_bonus", { ascending: true }),
    supabase
      .from("user_achievements")
      .select("achievement_id, earned_at")
      .eq("user_id", user.id),
    supabase
      .from("cycle_preferences")
      .select("tracking_enabled")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  const timeZone = prefs?.timezone ?? "Asia/Kolkata";
  const { todayDateStr, todayDayOfWeek } = getCurrentQuestClock(timeZone);
  const recentDates = getRecentDateStrings(todayDateStr, 7);
  const sevenDaysAgo = recentDates[0] ?? todayDateStr;

  const joinedCharacter = Array.isArray(activeCharRow?.characters)
    ? activeCharRow.characters[0]
    : activeCharRow?.characters;
  const activeCharacter = joinedCharacter?.slug
    ? getCharacterBySlug(joinedCharacter.slug) ?? null
    : null;

  const [
    { data: todayQuestRow },
    { data: recentWorkoutLogs },
    { data: todayMealLogs },
    { data: todayCheckInRow },
    { data: recentRecoveryDays },
    { data: evolutionArcRows },
    { data: baselineRow },
    { data: latestEvalRow },
  ] = await Promise.all([
    supabase
      .from("daily_quests")
      .select("id, title, status, is_rest_day, quest_items(completed)")
      .eq("user_id", user.id)
      .eq("quest_date", todayDateStr)
      .maybeSingle(),
    supabase
      .from("workout_logs")
      .select("logged_date, sets_completed, duration_seconds")
      .eq("user_id", user.id)
      .gte("logged_date", sevenDaysAgo),
    supabase
      .from("meal_logs")
      .select("meal_slot, completed")
      .eq("user_id", user.id)
      .eq("log_date", todayDateStr),
    supabase
      .from("health_check_ins")
      .select("severity, symptoms, preferred_adjustment")
      .eq("user_id", user.id)
      .eq("check_in_date", todayDateStr)
      .maybeSingle(),
    supabase
      .from("recovery_days")
      .select("recovery_date")
      .eq("user_id", user.id)
      .gte("recovery_date", sevenDaysAgo),
    supabase
      .from("training_arcs")
      .select("arc_name, hunter_rank, difficulty_tier, status")
      .eq("user_id", user.id)
      .eq("character_slug", activeCharacter?.slug ?? "sung-jin-woo")
      .order("created_at", { ascending: false }),
    supabase
      .from("fitness_baselines")
      .select("computed_hunter_rank, computed_tier")
      .eq("user_id", user.id)
      .order("assessed_on", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("weekly_evaluations")
      .select("summary_message")
      .eq("user_id", user.id)
      .order("week_start_date", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const totalXp = (xpRows ?? []).reduce(
    (sum, row) => sum + (typeof row.amount === "number" ? row.amount : 0),
    0,
  );
  const levelInfo = calculateLevelProgress(totalXp);

  const isAdmin = Boolean(roleRow?.role === "admin");
  const allowedLibrary = isAdmin
    ? "all"
    : resolveCharacterLibrary(
        assessment?.gender,
        profile?.character_library_preference,
      );

  const availableThemes = ALL_DASHBOARD_THEMES.filter((t) =>
    allowedLibrary === "all" ? true : t.gender === allowedLibrary,
  );

  // Read-only theme preview switcher (respects gender library; admins may inspect all 14)
  const requestedPreview =
    params.theme &&
    availableThemes.some((t) => t.slug === params.theme)
      ? params.theme
      : null;

  const effectiveTheme = getCharacterDashboardTheme(
    requestedPreview ?? activeCharacter?.slug ?? "sung-jin-woo",
  );
  const isPreviewingOtherTheme =
    Boolean(requestedPreview) && requestedPreview !== activeCharacter?.slug;

  // Real workout plan built strictly from the user's real active character & assessment
  const planCharacter =
    activeCharacter ??
    getCharacterBySlug(effectiveTheme.slug) ??
    ALL_CHARACTERS[0] ??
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

  const experienceLevel =
    assessment?.experience_level === "intermediate" ||
    assessment?.experience_level === "advanced"
      ? assessment.experience_level
      : "beginner";

  const equipmentPrimary =
    Array.isArray(assessment?.equipment) && assessment.equipment.length > 0
      ? assessment.equipment
      : ["none"];

  const workoutPlan = generateWorkoutPlan({
    characterSlug: planCharacter.slug,
    experienceLevel,
    equipmentPrimary,
    homeEquipmentDetails: Array.isArray(assessment?.home_equipment_details)
      ? assessment.home_equipment_details
      : [],
    minutesPerDay: assessment?.minutes_per_day ?? 45,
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
    workoutPlan.days.find((d) => d.dayOfWeek === todayDayOfWeek) ??
    workoutPlan.days[0]!;

  const questItems = Array.isArray(todayQuestRow?.quest_items)
    ? todayQuestRow.quest_items
    : [];
  const exerciseCount =
    questItems.length > 0 ? questItems.length : todayPlan.exercises.length;
  const completedCount = questItems.filter((i) => Boolean(i.completed)).length;
  const completionPercent =
    todayQuestRow?.status === "completed"
      ? 100
      : exerciseCount > 0
        ? Math.round((completedCount / exerciseCount) * 100)
        : 0;

  // Real 7-day activity & recovery map
  const setsByDate = new Map<string, number>();
  let totalSets7d = 0;
  let totalSeconds7d = 0;
  for (const log of recentWorkoutLogs ?? []) {
    const sets = Number(log.sets_completed ?? 0);
    const secs = Number(log.duration_seconds ?? 0);
    totalSets7d += sets;
    totalSeconds7d += secs;
    setsByDate.set(log.logged_date, (setsByDate.get(log.logged_date) ?? 0) + sets);
  }

  const recoveryDateSet = new Set(
    (recentRecoveryDays ?? []).map((r) => r.recovery_date),
  );

  const weeklyActivity: DashboardWeeklyPoint[] = recentDates.map((dateStr) => {
    const dayIdx = new Date(`${dateStr}T12:00:00Z`).getUTCDay();
    return {
      day: SHORT_DAY_LABELS[dayIdx] ?? "Day",
      date: dateStr,
      workouts: setsByDate.get(dateStr) ?? 0,
      isToday: dateStr === todayDateStr,
      isRecovery: recoveryDateSet.has(dateStr),
    };
  });

  const activeDaysCount = weeklyActivity.filter(
    (d) => d.workouts > 0 || d.isRecovery,
  ).length;
  const weeklyConsistencyPercent = Math.round((activeDaysCount / 7) * 100);

  const weeklySchedule: DashboardWeeklyScheduleDay[] = workoutPlan.days.map(
    (day) => {
      const names = PLAN_DAY_NAMES[day.dayOfWeek] ?? {
        label: `Day ${day.dayOfWeek}`,
        short: `D${day.dayOfWeek}`,
      };
      return {
        dayOfWeek: day.dayOfWeek,
        label: names.label,
        shortLabel: names.short,
        title: day.title,
        isRestDay: day.isRestDay,
        isToday: day.dayOfWeek === todayDayOfWeek,
        exerciseCount: day.exercises.length,
      };
    },
  );

  // Real nutrition plan (only when user has assessment data)
  let nutritionSummary = null;
  if (assessment?.weight_kg && assessment?.height_cm && assessment?.age) {
    const screeningRaw = (assessment.health_screening ?? {}) as {
      pregnancy?: boolean;
    };
    const dietType: DietType =
      assessment.diet_type === "vegan" ||
      assessment.diet_type === "vegetarian" ||
      assessment.diet_type === "eggetarian" ||
      assessment.diet_type === "non_vegetarian"
        ? assessment.diet_type
        : "vegetarian";
    const cuisineStyle: CuisineStyle =
      assessment.cuisine_style &&
      (CUISINE_STYLES as readonly string[]).includes(assessment.cuisine_style)
        ? (assessment.cuisine_style as CuisineStyle)
        : "indian";
    const goals: string[] =
      Array.isArray(assessment.goals) && assessment.goals.length > 0
        ? assessment.goals
        : assessment.primary_goal
          ? [assessment.primary_goal]
          : ["lean_muscle"];

    const plan = generateNutritionPlan({
      weightKg: Number(assessment.weight_kg),
      heightCm: Number(assessment.height_cm),
      age: Number(assessment.age),
      gender: assessment.gender ?? null,
      trainingDaysPerWeek: Array.isArray(assessment.training_days)
        ? assessment.training_days.length
        : 4,
      goals,
      bodyTendency:
        (assessment.body_tendency as
          | "hard_gainer"
          | "easy_gainer"
          | "fluctuating"
          | null) ?? null,
      dietType,
      allergies: Array.isArray(assessment.allergies) ? assessment.allergies : [],
      dailyBudgetInr: assessment.daily_budget_inr
        ? Number(assessment.daily_budget_inr)
        : 200,
      preferBudget: false,
      isPregnant: Boolean(screeningRaw.pregnancy),
      cuisineStyle,
      country: assessment.country ?? "",
      stateRegion: assessment.state_region ?? "",
    });

    const completedMeals = (todayMealLogs ?? []).filter((m) =>
      Boolean(m.completed),
    ).length;

    nutritionSummary = {
      targetCalories: plan.energy.targetKcal,
      proteinG: plan.energy.proteinTargetG,
      carbsG: plan.energy.carbsTargetG,
      fatG: plan.energy.fatTargetG,
      completedMeals,
      totalMeals: plan.meals.length || 5,
      cuisineLabel: cuisineStyle.replace(/_/g, " "),
    };
  }

  // Health check-in summary (strictly non-sensitive status label — zero menstrual dates exposed here)
  const recoveryToday = recoveryDateSet.has(todayDateStr);
  const severity = todayCheckInRow?.severity ?? null;
  const healthSummary = todayCheckInRow
    ? severity === "severe"
      ? "Severe symptoms logged — pause strenuous exercise."
      : severity === "moderate"
        ? "Moderate discomfort logged — lighter session or rest suggested."
        : severity === "mild"
          ? "Mild discomfort logged — continue comfortably or reduce volume."
          : "Feeling good and ready to train."
    : recoveryToday
      ? "Health recovery day active — no penalty."
      : "No check-in logged yet today.";

  const earnedMap = new Map(
    (earnedAchievements ?? []).map((a) => [a.achievement_id, a.earned_at]),
  );
  const achievements: DashboardAchievementItem[] = (allAchievements ?? []).map(
    (ach) => ({
      id: ach.id,
      title: ach.title,
      description: ach.description,
      xpBonus: Number(ach.xp_bonus ?? 0),
      earnedAt: earnedMap.get(ach.id) ?? null,
    }),
  );

  const displayName =
    profile?.display_name ??
    profile?.username ??
    user.email?.split("@")[0] ??
    "Player";

  return (
    <ThemedDashboardView
      theme={effectiveTheme}
      activeCharacter={activeCharacter}
      availablePreviewThemes={availableThemes.map((t) => ({
        slug: t.slug,
        name: t.name,
        dashboardTitle: t.dashboardTitle,
        primaryHex: t.primaryHex,
      }))}
      isPreviewingOtherTheme={isPreviewingOtherTheme}
      displayName={displayName}
      username={profile?.username ?? null}
      level={levelInfo.level}
      rankCode={levelInfo.rank.code}
      rankTitle={levelInfo.rank.title}
      totalXp={totalXp}
      xpIntoLevel={levelInfo.xpIntoLevel}
      xpForNextLevel={levelInfo.xpForNextLevel}
      progressPercent={levelInfo.progressPercent}
      currentStreak={streakRow?.current_streak ?? 0}
      longestStreak={streakRow?.longest_streak ?? 0}
      missionsCompleted={(completedQuestsRows ?? []).length}
      workoutsLogged7d={totalSets7d}
      workoutMinutes7d={Math.round(totalSeconds7d / 60)}
      recoveryDays7d={recoveryDateSet.size}
      onboardingDone={Boolean(profile?.onboarding_completed)}
      awakeningDone={Boolean(profile?.awakening_completed)}
      hasCharacter={Boolean(activeCharacter)}
      needsMedicalClearance={
        Boolean(assessment?.medical_clearance_required) &&
        !Boolean(assessment?.medical_clearance_confirmed)
      }
      dailyQuest={{
        title: todayPlan.title,
        status: todayQuestRow?.status ?? "pending",
        isRestDay: Boolean(todayQuestRow?.is_rest_day ?? todayPlan.isRestDay),
        exerciseCount,
        completedCount,
        completionPercent,
        estimatedMinutes: todayPlan.estimatedMinutes,
      }}
      weeklyActivity={weeklyActivity}
      weeklyConsistencyPercent={weeklyConsistencyPercent}
      weeklySchedule={weeklySchedule}
      nutrition={nutritionSummary}
      healthCheckIn={{
        checkedInToday: Boolean(todayCheckInRow),
        severity,
        summary: healthSummary,
        recoveryRecommended:
          recoveryToday || severity === "moderate" || severity === "severe",
        cycleTrackingOptedIn: Boolean(cyclePrefsRow?.tracking_enabled),
      }}
      achievements={achievements}
      isAdmin={isAdmin}
      evolution={(() => {
        const evoCfg = getCharacterEvolutionConfig(planCharacter.slug);
        const arcs = getTrainingArcsForCharacter(planCharacter.slug);
        const accepted = (evolutionArcRows ?? []).find((a) => a.status === "accepted");
        const pending = (evolutionArcRows ?? []).find((a) => a.status === "pending_unlock");
        const rawRank = (accepted?.hunter_rank ??
          baselineRow?.computed_hunter_rank ??
          "E") as HunterRank;
        const norm = normalizeLegacyArcRank(rawRank);
        const difficultyStatus = (accepted?.difficulty_tier ??
          baselineRow?.computed_tier ??
          "foundation") as DifficultyTier;
        const arcIdx = ["E", "D", "C", "B", "A"].indexOf(norm.arcRank);
        const arcName = norm.isMastered
          ? `${evoCfg.arcs[4]} (Mastery)`
          : evoCfg.arcs[arcIdx >= 0 ? arcIdx : 0] ?? arcs[0]!.arcName;
        return {
          hunterRank: norm.effectiveRank,
          arcName,
          difficultyStatus,
          targetRpe: HUNTER_RANK_STAGES[norm.effectiveRank].targetRpe,
          hasPendingUnlock: Boolean(pending),
          pendingArcName: pending?.arc_name ?? null,
          nextTargetSummary:
            latestEvalRow?.summary_message ??
            "Complete baseline, benchmarks, and weekly check-ins to qualify for your next arc.",
          canSwitchCharacter: canSwitchCharacterAtRank(norm.effectiveRank),
        };
      })()}
    />
  );
}
