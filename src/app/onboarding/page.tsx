import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCharacterBySlug } from "@/lib/characters";
import {
  EMPTY_ONBOARDING_RECORD,
  type HealthScreeningAnswers,
  type OnboardingRecord,
} from "@/lib/validation/onboarding";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export const metadata: Metadata = {
  title: "Fitness Onboarding",
  description:
    "Safety-screened multi-step onboarding wizard tailored to your chosen character path.",
};

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/onboarding");
  }

  const params = await searchParams;
  const isEditing = params.edit === "1";

  const [
    { data: profile },
    { data: prefs },
    { data: assessment },
    { data: activeCharRow },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("onboarding_completed, awakening_completed")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_preferences")
      .select("health_data_consent")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("fitness_assessments")
      .select("*")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
    supabase
      .from("user_characters")
      .select("characters(slug)")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle(),
  ]);

  // Per acceptance criteria: finished users are NOT sent through onboarding again.
  if (profile?.onboarding_completed && !isEditing) {
    redirect(profile.awakening_completed ? "/dashboard" : "/awakening");
  }

  const joined = Array.isArray(activeCharRow?.characters)
    ? activeCharRow.characters[0]
    : activeCharRow?.characters;
  const character = joined?.slug ? getCharacterBySlug(joined.slug) ?? null : null;

  const screeningRaw = (assessment?.health_screening ?? {}) as Partial<HealthScreeningAnswers>;
  const injuriesRaw = (assessment?.injuries_and_limitations ?? {}) as {
    injuries?: string;
    disabilities?: string;
    mobility_limits?: string;
  };

  const initialRecord: OnboardingRecord = {
    age: assessment?.age ?? EMPTY_ONBOARDING_RECORD.age,
    height_cm: assessment?.height_cm
      ? Number(assessment.height_cm)
      : EMPTY_ONBOARDING_RECORD.height_cm,
    weight_kg: assessment?.weight_kg
      ? Number(assessment.weight_kg)
      : EMPTY_ONBOARDING_RECORD.weight_kg,
    gender: assessment?.gender ?? EMPTY_ONBOARDING_RECORD.gender,
    experience_level:
      (assessment?.experience_level as OnboardingRecord["experience_level"]) ??
      EMPTY_ONBOARDING_RECORD.experience_level,
    health_data_consent: Boolean(prefs?.health_data_consent),
    health_screening: {
      chestPain: Boolean(screeningRaw.chestPain),
      fainting: Boolean(screeningRaw.fainting),
      heartOrBloodPressure: Boolean(screeningRaw.heartOrBloodPressure),
      pregnancy: Boolean(screeningRaw.pregnancy),
      doctorAdvisedAgainstExercise: Boolean(
        screeningRaw.doctorAdvisedAgainstExercise,
      ),
    },
    medical_clearance_required: Boolean(assessment?.medical_clearance_required),
    medical_clearance_confirmed: Boolean(assessment?.medical_clearance_confirmed),
    injuries_notes: injuriesRaw.injuries ?? "",
    disabilities_notes: injuriesRaw.disabilities ?? "",
    mobility_limits: injuriesRaw.mobility_limits ?? "",
    excluded_exercises: Array.isArray(assessment?.excluded_exercises)
      ? assessment.excluded_exercises
      : [],
    occupation:
      (assessment?.occupation as OnboardingRecord["occupation"]) ?? null,
    equipment:
      Array.isArray(assessment?.equipment) && assessment.equipment.length > 0
        ? (assessment.equipment as OnboardingRecord["equipment"])
        : EMPTY_ONBOARDING_RECORD.equipment,
    minutes_per_day:
      assessment?.minutes_per_day ?? EMPTY_ONBOARDING_RECORD.minutes_per_day,
    training_days:
      Array.isArray(assessment?.training_days) &&
      assessment.training_days.length > 0
        ? assessment.training_days
        : EMPTY_ONBOARDING_RECORD.training_days,
    rest_days:
      Array.isArray(assessment?.rest_days) && assessment.rest_days.length > 0
        ? assessment.rest_days
        : EMPTY_ONBOARDING_RECORD.rest_days,
    training_location:
      assessment?.training_location ?? EMPTY_ONBOARDING_RECORD.training_location,
    primary_goal:
      (assessment?.primary_goal as OnboardingRecord["primary_goal"]) ?? null,
    diet_type: (assessment?.diet_type as OnboardingRecord["diet_type"]) ?? null,
    allergies: Array.isArray(assessment?.allergies) ? assessment.allergies : [],
    diet_restrictions: Array.isArray(assessment?.diet_restrictions)
      ? assessment.diet_restrictions
      : [],
    daily_budget_inr:
      assessment?.daily_budget_inr !== null &&
      assessment?.daily_budget_inr !== undefined
        ? Number(assessment.daily_budget_inr)
        : EMPTY_ONBOARDING_RECORD.daily_budget_inr,
    available_foods: Array.isArray(assessment?.available_foods)
      ? assessment.available_foods
      : [],
    cooking_facilities:
      assessment?.cooking_facilities ??
      EMPTY_ONBOARDING_RECORD.cooking_facilities,
    living_situation:
      (assessment?.living_situation as OnboardingRecord["living_situation"]) ??
      EMPTY_ONBOARDING_RECORD.living_situation,
  };

  return (
    <OnboardingWizard
      initialRecord={initialRecord}
      character={character}
      isEditing={isEditing}
    />
  );
}
