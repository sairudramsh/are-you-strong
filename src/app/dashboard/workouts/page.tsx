import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CHARACTERS, getCharacterBySlug } from "@/lib/characters";
import {
  generateWorkoutPlan,
  type GeneratedWorkoutPlan,
  type PlanPhaseNumber,
} from "@/lib/workouts/engine";
import {
  generateCharacterRoadmap,
  getCurrentRoadmapMonth,
  type BodyTendency,
} from "@/lib/workouts/roadmap";
import {
  WorkoutsView,
  type RecentWorkoutLog,
} from "@/components/workouts/WorkoutsView";

export const metadata: Metadata = {
  title: "Workouts",
  description:
    "Your personalized multi-month character workout roadmap with daily, weekly, and month-by-month plans plus workout logging.",
};

export default async function WorkoutsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/workouts");
  }

  const [{ data: activeCharRow }, { data: assessment }, { data: logRows }] =
    await Promise.all([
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
        .from("workout_logs")
        .select(
          "id, logged_date, sets_completed, reps_completed, weight_kg, difficulty_rating, pain_flag, exercises(name)",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(15),
    ]);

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

  const equipmentPrimary =
    Array.isArray(assessment?.equipment) && assessment.equipment.length > 0
      ? assessment.equipment
      : ["none"];
  const homeEquipmentDetails = Array.isArray(assessment?.home_equipment_details)
    ? assessment.home_equipment_details
    : [];
  const minutesPerDay = assessment?.minutes_per_day ?? 60;
  const trainingDays =
    Array.isArray(assessment?.training_days) &&
    assessment.training_days.length > 0
      ? assessment.training_days
      : [1, 2, 3, 5, 6];
  const bodyTendency =
    (assessment?.body_tendency as BodyTendency) ?? null;
  const medicalClearanceRequired = Boolean(assessment?.medical_clearance_required);
  const medicalClearanceConfirmed = Boolean(assessment?.medical_clearance_confirmed);

  const baseWorkoutInput = {
    characterSlug: character.slug,
    experienceLevel,
    equipmentPrimary,
    homeEquipmentDetails,
    minutesPerDay,
    trainingDays,
    injuriesAndLimitationsText: limitationsText,
    excludedExercises: Array.isArray(assessment?.excluded_exercises)
      ? assessment.excluded_exercises
      : [],
    medicalClearanceRequired,
    medicalClearanceConfirmed,
    bodyTendency,
  };

  const roadmap = generateCharacterRoadmap({
    characterSlug: character.slug,
    experienceLevel,
    heightCm:
      assessment?.height_cm !== null && assessment?.height_cm !== undefined
        ? Number(assessment.height_cm)
        : null,
    weightKg:
      assessment?.weight_kg !== null && assessment?.weight_kg !== undefined
        ? Number(assessment.weight_kg)
        : null,
    goals: Array.isArray(assessment?.goals) ? assessment.goals : [],
    primaryGoal: assessment?.primary_goal ?? null,
    bodyTendency,
    equipmentPrimary,
    homeEquipmentDetails,
    minutesPerDay,
    trainingDaysCount: trainingDays.length,
    hasLimitations: limitationsText.trim().length > 0,
    medicalClearanceRequired,
    medicalClearanceConfirmed,
  });

  const currentMonthNumber = getCurrentRoadmapMonth(
    activeCharRow?.selected_at ?? null,
    roadmap.estimatedMonths,
  );

  const activePhaseObj =
    roadmap.phases.find(
      (p) =>
        currentMonthNumber >= p.startMonth && currentMonthNumber <= p.endMonth,
    ) ?? roadmap.phases[0]!;
  const activePhaseNumber = activePhaseObj.phaseNumber as PlanPhaseNumber;

  // Build progressive phase plans (Phase 1 starter -> Phase 2 build -> Phase 3 peak -> Phase 4 mastery)
  const phasePlans: Record<PlanPhaseNumber, GeneratedWorkoutPlan> = {
    1: generateWorkoutPlan({
      ...baseWorkoutInput,
      phaseNumber: 1,
      isPhasePreview: true,
    }),
    2: generateWorkoutPlan({
      ...baseWorkoutInput,
      phaseNumber: 2,
      isPhasePreview: true,
    }),
    3: generateWorkoutPlan({
      ...baseWorkoutInput,
      phaseNumber: 3,
      isPhasePreview: true,
    }),
    4: generateWorkoutPlan({
      ...baseWorkoutInput,
      phaseNumber: 4,
      isPhasePreview: true,
    }),
  };

  const jsDay = new Date().getDay(); // 0=Sun..6=Sat
  const todayDayOfWeek = jsDay === 0 ? 7 : jsDay;

  const recentLogs: RecentWorkoutLog[] = (logRows ?? []).map((row) => {
    const ex = Array.isArray(row.exercises) ? row.exercises[0] : row.exercises;
    return {
      id: row.id,
      logged_date: row.logged_date,
      exercise_name: ex?.name ?? "Logged Exercise",
      sets_completed: row.sets_completed,
      reps_completed: row.reps_completed,
      weight_kg: row.weight_kg !== null ? Number(row.weight_kg) : null,
      difficulty_rating: row.difficulty_rating,
      pain_flag: Boolean(row.pain_flag),
    };
  });

  return (
    <WorkoutsView
      phasePlans={phasePlans}
      activePhaseNumber={activePhaseNumber}
      roadmap={roadmap}
      currentMonthNumber={currentMonthNumber}
      character={character}
      todayDayOfWeek={todayDayOfWeek}
      recentLogs={recentLogs}
    />
  );
}
