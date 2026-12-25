import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentQuestClock } from "@/lib/quests/rules";
import {
  ProgressView,
  type ProgressRecordView,
} from "@/components/progress/ProgressView";

export const metadata: Metadata = {
  title: "Progress & Charts",
  description: "Real-data charts, measurements, status scores, and private photos.",
};

export default async function ProgressPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/progress");
  }

  const [{ data: prefs }, { data: recordsRaw }, { data: workoutLogs }, { data: quests }] =
    await Promise.all([
      supabase
        .from("user_preferences")
        .select("timezone")
        .eq("user_id", user.id)
        .maybeSingle(),
      supabase
        .from("progress_records")
        .select("*")
        .eq("user_id", user.id)
        .order("recorded_on", { ascending: false })
        .limit(30),
      supabase
        .from("workout_logs")
        .select("logged_date")
        .eq("user_id", user.id)
        .order("logged_date", { ascending: true }),
      supabase
        .from("daily_quests")
        .select("status")
        .eq("user_id", user.id),
    ]);

  const { todayDateStr } = getCurrentQuestClock(
    prefs?.timezone ?? "Asia/Kolkata",
  );

  // Generate short-lived signed URLs (10 min) for private progress photos
  const records: ProgressRecordView[] = await Promise.all(
    (recordsRaw ?? []).map(async (r) => {
      let signedPhotoUrl: string | null = null;
      if (r.photo_storage_path) {
        const { data } = await supabase.storage
          .from("progress-photos")
          .createSignedUrl(r.photo_storage_path, 600);
        signedPhotoUrl = data?.signedUrl ?? null;
      }
      return {
        id: r.id,
        recorded_on: r.recorded_on,
        weight_kg: r.weight_kg !== null ? Number(r.weight_kg) : null,
        height_cm: r.height_cm !== null ? Number(r.height_cm) : null,
        chest_cm: r.chest_cm !== null ? Number(r.chest_cm) : null,
        waist_cm: r.waist_cm !== null ? Number(r.waist_cm) : null,
        arms_cm: r.arms_cm !== null ? Number(r.arms_cm) : null,
        thighs_cm: r.thighs_cm !== null ? Number(r.thighs_cm) : null,
        photo_storage_path: r.photo_storage_path,
        signedPhotoUrl,
        notes: r.notes,
      };
    }),
  );

  // Group workout logs by YYYY-MM-DD (compact bar chart)
  const countsMap = new Map<string, number>();
  for (const w of workoutLogs ?? []) {
    const label = String(w.logged_date).slice(5);
    countsMap.set(label, (countsMap.get(label) ?? 0) + 1);
  }
  const weeklyWorkoutCounts = Array.from(countsMap.entries())
    .slice(-10)
    .map(([week, count]) => ({ week, count }));

  const qMap = new Map<string, number>();
  let completedQuestsCount = 0;
  let nonRestQuests = 0;
  for (const q of quests ?? []) {
    qMap.set(q.status, (qMap.get(q.status) ?? 0) + 1);
    if (q.status !== "rest_day") {
      nonRestQuests += 1;
      if (q.status === "completed" || q.status === "partial") {
        completedQuestsCount += 1;
      }
    }
  }
  const questCompletionStats = Array.from(qMap.entries()).map(
    ([status, count]) => ({ status, count }),
  );

  return (
    <ProgressView
      userId={user.id}
      todayDateStr={todayDateStr}
      records={records}
      weeklyWorkoutCounts={weeklyWorkoutCounts}
      questCompletionStats={questCompletionStats}
      totalWorkoutsLogged={(workoutLogs ?? []).length}
      completedQuestsCount={completedQuestsCount}
      totalQuestsCount={nonRestQuests}
    />
  );
}
