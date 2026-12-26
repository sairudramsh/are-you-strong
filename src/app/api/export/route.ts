import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { buildExportCsvSection } from "@/lib/export/csv";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const format = request.nextUrl.searchParams.get("format") === "csv" ? "csv" : "json";

  const [
    { data: profile },
    { data: preferences },
    { data: assessments },
    { data: characters },
    { data: workoutLogs },
    { data: dailyQuests },
    { data: mealLogs },
    { data: progressRecords },
    { data: xpTransactions },
    { data: streaks },
    { data: penalties },
    { data: achievements },
    { data: cyclePreferences },
    { data: healthCheckIns },
    { data: recoveryDays },
  ] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", user.id),
    supabase.from("user_preferences").select("*").eq("user_id", user.id),
    supabase.from("fitness_assessments").select("*").eq("user_id", user.id),
    supabase.from("user_characters").select("*").eq("user_id", user.id),
    supabase.from("workout_logs").select("*").eq("user_id", user.id),
    supabase.from("daily_quests").select("*").eq("user_id", user.id),
    supabase.from("meal_logs").select("*").eq("user_id", user.id),
    supabase.from("progress_records").select("*").eq("user_id", user.id),
    supabase.from("xp_transactions").select("*").eq("user_id", user.id),
    supabase.from("user_streaks").select("*").eq("user_id", user.id),
    supabase.from("penalties").select("*").eq("user_id", user.id),
    supabase.from("user_achievements").select("*").eq("user_id", user.id),
    supabase.from("cycle_preferences").select("*").eq("user_id", user.id),
    supabase.from("health_check_ins").select("*").eq("user_id", user.id),
    supabase.from("recovery_days").select("*").eq("user_id", user.id),
  ]);

  const exportedAt = new Date().toISOString();

  if (format === "csv") {
    const csv = [
      `# ARE YOU STRONG? (AYS) Personal Data Export — ${exportedAt}`,
      buildExportCsvSection("profiles", (profile ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("user_preferences", (preferences ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("fitness_assessments", (assessments ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("user_characters", (characters ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("workout_logs", (workoutLogs ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("daily_quests", (dailyQuests ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("meal_logs", (mealLogs ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("progress_records", (progressRecords ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("xp_transactions", (xpTransactions ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("user_streaks", (streaks ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("penalties", (penalties ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("user_achievements", (achievements ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("cycle_preferences", (cyclePreferences ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("health_check_ins", (healthCheckIns ?? []) as Record<string, unknown>[]),
      buildExportCsvSection("recovery_days", (recoveryDays ?? []) as Record<string, unknown>[]),
    ].join("\n");

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ays-data-export.csv"',
        "Cache-Control": "no-store",
      },
    });
  }

  return new NextResponse(
    JSON.stringify(
      {
        exported_at: exportedAt,
        user_id: user.id,
        email: user.email,
        data: {
          profiles: profile ?? [],
          user_preferences: preferences ?? [],
          fitness_assessments: assessments ?? [],
          user_characters: characters ?? [],
          workout_logs: workoutLogs ?? [],
          daily_quests: dailyQuests ?? [],
          meal_logs: mealLogs ?? [],
          progress_records: progressRecords ?? [],
          xp_transactions: xpTransactions ?? [],
          user_streaks: streaks ?? [],
          penalties: penalties ?? [],
          user_achievements: achievements ?? [],
          cycle_preferences: cyclePreferences ?? [],
          health_check_ins: healthCheckIns ?? [],
          recovery_days: recoveryDays ?? [],
        },
      },
      null,
      2,
    ),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": 'attachment; filename="ays-data-export.json"',
        "Cache-Control": "no-store",
      },
    },
  );
}
