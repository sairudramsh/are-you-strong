import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentQuestClock } from "@/lib/quests/rules";
import {
  adaptWorkoutForHealthCheckIn,
  estimateOptionalCycleDay,
  type AdjustmentPreference,
  type CycleRegularity,
  type CycleTrackingStatus,
  type HealthSymptom,
  type SymptomSeverity,
} from "@/lib/health/recovery";
import {
  HealthRecoveryView,
  type SavedCheckInRow,
  type SavedCyclePrefs,
  type SavedRecoveryDayRow,
} from "@/components/health/HealthRecoveryView";

export const metadata: Metadata = {
  title: "Health & Recovery",
  description:
    "Private, optional menstrual-health preferences, daily symptom check-in, and zero-penalty recovery scheduling.",
};

export default async function HealthRecoveryPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/health");
  }

  const [{ data: prefsRow }, { data: cycleRow }, { data: checkInRows }, { data: recoveryRows }] =
    await Promise.all([
      supabase
        .from("user_preferences")
        .select("timezone")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("cycle_preferences")
        .select("*")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("health_check_ins")
        .select("*")
        .eq("user_id", user.id)
        .order("check_in_date", { ascending: false })
        .limit(14),
      supabase
        .from("recovery_days")
        .select("*")
        .eq("user_id", user.id)
        .order("recovery_date", { ascending: false })
        .limit(14),
    ]);

  const { todayDateStr } = getCurrentQuestClock(
    prefsRow?.timezone ?? "Asia/Kolkata",
  );

  const initialCyclePrefs: SavedCyclePrefs = {
    tracking_status:
      (cycleRow?.tracking_status as CycleTrackingStatus) ??
      "prefer_not_to_share",
    tracking_enabled: Boolean(cycleRow?.tracking_enabled),
    cycle_regularity:
      (cycleRow?.cycle_regularity as CycleRegularity | null) ?? null,
    average_cycle_length: cycleRow?.average_cycle_length ?? null,
    average_period_duration: cycleRow?.average_period_duration ?? null,
    last_period_start: cycleRow?.last_period_start ?? null,
    common_symptoms: Array.isArray(cycleRow?.common_symptoms)
      ? cycleRow.common_symptoms
      : [],
    reminders_enabled: Boolean(cycleRow?.reminders_enabled),
    auto_suggest_enabled:
      cycleRow?.auto_suggest_enabled !== undefined
        ? Boolean(cycleRow.auto_suggest_enabled)
        : true,
  };

  const optionalCycleEstimate = estimateOptionalCycleDay({
    trackingEnabled: initialCyclePrefs.tracking_enabled,
    trackingStatus: initialCyclePrefs.tracking_status,
    lastPeriodStart: initialCyclePrefs.last_period_start,
    averageCycleLength: initialCyclePrefs.average_cycle_length,
    referenceDateStr: todayDateStr,
  });

  const recentCheckIns = (checkInRows ?? []) as SavedCheckInRow[];
  const initialTodayCheckIn =
    recentCheckIns.find((r) => r.check_in_date === todayDateStr) ?? null;

  const initialTodayAdaptation = initialTodayCheckIn
    ? adaptWorkoutForHealthCheckIn({
        symptoms: initialTodayCheckIn.symptoms as HealthSymptom[],
        severity: initialTodayCheckIn.severity as SymptomSeverity,
        energyLevel: initialTodayCheckIn.energy_level,
        preferredAdjustment:
          initialTodayCheckIn.preferred_adjustment as AdjustmentPreference,
      })
    : null;

  const recoveryDays = (recoveryRows ?? []) as SavedRecoveryDayRow[];

  return (
    <HealthRecoveryView
      todayDateStr={todayDateStr}
      initialCyclePrefs={initialCyclePrefs}
      optionalCycleEstimate={optionalCycleEstimate}
      initialTodayCheckIn={initialTodayCheckIn}
      initialTodayAdaptation={initialTodayAdaptation}
      recentCheckIns={recentCheckIns}
      recoveryDays={recoveryDays}
    />
  );
}
