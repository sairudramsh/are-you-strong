import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCharacterBySlug } from "@/lib/characters";
import { resolveCharacterLibrary } from "@/lib/health/recovery";
import {
  ALL_DASHBOARD_THEMES,
  getCharacterDashboardTheme,
} from "@/lib/themes/character-themes";
import {
  getCharacterNotificationProfile,
  getTrainingArcsForCharacter,
  type DifficultyTier,
  type HunterRank,
} from "@/lib/workouts/shadow-progression";
import {
  TrainingEvolutionView,
  type SavedArcRow,
  type SavedEvaluationRow,
} from "@/components/evolution/TrainingEvolutionView";

export const metadata: Metadata = {
  title: "Training Evolution",
  description:
    "Shadow Monarch progressive training baseline, post-session recovery feedback, weekly readiness evaluations, and E–S Hunter Rank Training Arcs.",
};

export default async function TrainingEvolutionPage({
  searchParams,
}: {
  searchParams: Promise<{ character?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/dashboard/evolution");
  }

  const params = await searchParams;

  const [
    { data: profile },
    { data: roleRow },
    { data: assessment },
    { data: activeCharRow },
    { data: baselineRow },
    { data: evalRows },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("character_library_preference")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .eq("role", "admin")
      .maybeSingle(),
    supabase
      .from("fitness_assessments")
      .select("gender")
      .eq("user_id", user.id)
      .eq("is_current", true)
      .maybeSingle(),
    supabase
      .from("user_characters")
      .select("characters(slug)")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle(),
    supabase
      .from("fitness_baselines")
      .select("*")
      .eq("user_id", user.id)
      .order("assessed_on", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("weekly_evaluations")
      .select("*")
      .eq("user_id", user.id)
      .order("week_start_date", { ascending: false })
      .limit(8),
  ]);

  const joined = Array.isArray(activeCharRow?.characters)
    ? activeCharRow.characters[0]
    : activeCharRow?.characters;
  const activeSlug =
    (joined?.slug ? getCharacterBySlug(joined.slug)?.slug : undefined) ??
    "sung-jin-woo";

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

  const previewSlug =
    params.character && availableThemes.some((t) => t.slug === params.character)
      ? getCharacterBySlug(params.character)?.slug
      : undefined;
  const characterSlug = previewSlug ?? activeSlug;
  const isPreviewingOther = characterSlug !== activeSlug;

  const { data: arcRows } = await supabase
    .from("training_arcs")
    .select("*")
    .eq("user_id", user.id)
    .eq("character_slug", characterSlug)
    .order("created_at", { ascending: true });

  const savedArcs: SavedArcRow[] = (arcRows ?? []).map((r) => ({
    id: r.id,
    arc_key: r.arc_key,
    arc_name: r.arc_name,
    hunter_rank: r.hunter_rank as HunterRank,
    difficulty_tier: r.difficulty_tier as DifficultyTier,
    duration_weeks: Number(r.duration_weeks ?? 4),
    status: r.status as SavedArcRow["status"],
    objectives: Array.isArray(r.objectives) ? (r.objectives as string[]) : [],
    recovery_requirements: r.recovery_requirements ?? null,
    started_at: r.started_at ?? null,
  }));

  const acceptedArc = savedArcs
    .filter((a) => a.status === "accepted")
    .slice(-1)[0];

  const currentRank: HunterRank =
    acceptedArc?.hunter_rank ??
    (baselineRow?.computed_hunter_rank as HunterRank | undefined) ??
    "E";
  const currentTier: DifficultyTier =
    acceptedArc?.difficulty_tier ??
    (baselineRow?.computed_tier as DifficultyTier | undefined) ??
    "foundation";

  const evaluations: SavedEvaluationRow[] = (evalRows ?? []).map((e) => ({
    id: e.id,
    week_start_date: e.week_start_date,
    completion_rate: Number(e.completion_rate ?? 0),
    sets_logged: Number(e.sets_logged ?? 0),
    workouts_completed: Number(e.workouts_completed ?? 0),
    recovery_days_taken: Number(e.recovery_days_taken ?? 0),
    avg_rpe: e.avg_rpe !== null ? Number(e.avg_rpe) : null,
    avg_fatigue: e.avg_fatigue !== null ? Number(e.avg_fatigue) : null,
    readiness_verdict: e.readiness_verdict,
    current_hunter_rank: e.current_hunter_rank as HunterRank,
    eligible_hunter_rank: e.eligible_hunter_rank as HunterRank,
    summary_message: e.summary_message,
  }));

  const latestBaselineSummary = baselineRow
    ? `${baselineRow.computed_hunter_rank}-Rank (${baselineRow.computed_tier}) on ${baselineRow.assessed_on}`
    : null;

  return (
    <TrainingEvolutionView
      theme={getCharacterDashboardTheme(characterSlug)}
      notificationProfile={getCharacterNotificationProfile(characterSlug)}
      availableCharacters={availableThemes.map((t) => ({
        slug: t.slug,
        name: t.name,
        primaryHex: t.primaryHex,
      }))}
      activeCharacterSlug={activeSlug}
      isPreviewingOther={isPreviewingOther}
      allArcs={getTrainingArcsForCharacter(characterSlug)}
      savedArcs={savedArcs}
      currentRank={currentRank}
      currentTier={currentTier}
      hasBaseline={Boolean(baselineRow)}
      latestBaselineSummary={latestBaselineSummary}
      evaluations={evaluations}
    />
  );
}
