import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { buildCharacterSeverityReports } from "@/lib/admin/severity";
import {
  AdminConsole,
  type AdminAchievementRow,
  type AdminAnalyticsData,
  type AdminCharacterRow,
  type AdminExerciseRow,
  type AdminFoodRow,
  type AdminGameConfigRow,
} from "@/components/admin/AdminConsole";
import { HoloPanel } from "@/components/HoloPanel";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Console",
  description:
    "Server-protected admin console for catalogue management, exercise severity inspection, and anonymous aggregate analytics.",
};

export default async function AdminPage() {
  const auth = await requireAdmin();

  if (!auth.ok && auth.status === 401) {
    redirect("/login?next=/admin");
  }

  if (!auth.ok) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const userId = user?.id ?? "YOUR_USER_UUID";

    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <HoloPanel className="border-rose-400/50 p-8 text-center">
          <Lock className="mx-auto h-10 w-10 text-rose-300" aria-hidden="true" />
          <h1 className="mt-4 font-display text-2xl font-extrabold uppercase text-white">
            Admin Access Required
          </h1>
          <p className="mt-3 text-sm text-slate-300">
            Your signed-in account does not hold the <code>admin</code> role.
            Ordinary users are blocked on the server and at the database layer.
          </p>
          <div className="mt-5 border border-white/10 bg-[#040814] p-4 text-left text-xs text-slate-300">
            <p className="font-hud font-bold uppercase tracking-[0.16em] text-sky-300">
              First Admin Setup (Owner SQL Step)
            </p>
            <p className="mt-1.5">
              Run this in your Supabase SQL Editor with your user ID (
              <code className="text-amber-200">{userId}</code>):
            </p>
            <pre className="mt-2 overflow-x-auto rounded-sm bg-black/60 p-2.5 font-mono text-[11px] text-emerald-200">
{`insert into public.user_roles (user_id, role)
values ('${userId}', 'admin')
on conflict (user_id, role) do nothing;`}
            </pre>
          </div>
          <Link
            href="/dashboard"
            className="mt-6 inline-block rounded-full border border-white/25 px-6 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-slate-200 hover:border-white/50"
          >
            Return to Dashboard
          </Link>
        </HoloPanel>
      </div>
    );
  }

  const supabase = auth.supabase;
  const reports = buildCharacterSeverityReports();

  const [
    { data: analyticsRaw },
    { data: charactersRaw },
    { data: exercisesRaw },
    { data: foodsRaw },
    { data: achievementsRaw },
    { data: gameConfigRaw },
  ] = await Promise.all([
    supabase.rpc("get_admin_aggregate_analytics"),
    supabase
      .from("characters")
      .select(
        "id, slug, name, franchise, accent_hex, programme_difficulty, difficulty_level, emphasis_summary, is_active",
      )
      .order("sort_order", { ascending: true }),
    supabase
      .from("exercises")
      .select(
        "id, slug, name, category, movement_pattern, difficulty, equipment_required, is_active",
      )
      .order("name", { ascending: true }),
    supabase
      .from("foods")
      .select(
        "id, name, source_citation, diet_type, serving_grams, kcal, protein_g, carbs_g, fat_g, estimated_cost_inr",
      )
      .order("name", { ascending: true }),
    supabase
      .from("achievements")
      .select("id, slug, title, description, xp_bonus")
      .order("xp_bonus", { ascending: true }),
    supabase
      .from("game_config")
      .select("key, value, description")
      .order("key", { ascending: true }),
  ]);

  const analytics: AdminAnalyticsData = (analyticsRaw as AdminAnalyticsData) ?? {
    total_users: 0,
    onboarding_completed: 0,
    awakening_completed: 0,
    quests_completed: 0,
    quests_missed: 0,
    workouts_logged: 0,
    meals_logged: 0,
    character_popularity: [],
    exercises_by_difficulty: { beginner: 0, intermediate: 0, advanced: 0 },
    foods_by_diet_type: {
      vegan: 0,
      vegetarian: 0,
      eggetarian: 0,
      non_vegetarian: 0,
    },
  };

  const characters = (charactersRaw ?? []) as AdminCharacterRow[];
  const exercises = (exercisesRaw ?? []) as AdminExerciseRow[];
  const foods = (foodsRaw ?? []) as AdminFoodRow[];
  const achievements = (achievementsRaw ?? []) as AdminAchievementRow[];
  const gameConfig = (gameConfigRaw ?? []) as AdminGameConfigRow[];

  return (
    <div className="mx-auto max-w-7xl space-y-7 px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="border-b border-white/10 pb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400 hover:text-sky-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Dashboard
        </Link>
        <p className="mt-3 flex items-center gap-1.5 font-hud text-xs font-bold uppercase tracking-[0.26em] text-emerald-300">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Admin Verified · RLS Enforced · Zero User Health Data Exposed
        </p>
        <h1 className="holo-glow-text mt-1 font-display text-2xl font-extrabold uppercase text-white sm:text-4xl">
          AYS Admin Management Console
        </h1>
        <p className="mt-1 max-w-3xl text-xs text-slate-400">
          Manage characters, exercises, IFCT foods, achievements, and game config
          directly in Supabase. View anonymous aggregate analytics, character
          severity scores, real Final Program Days, and progressive Phase 1 →
          Phase 4 complexity ramps.
        </p>
      </div>

      <AdminConsole
        analytics={analytics}
        reports={reports}
        characters={characters}
        exercises={exercises}
        foods={foods}
        achievements={achievements}
        gameConfig={gameConfig}
      />
    </div>
  );
}
