import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPublicEnvStatus } from "@/lib/env";
import { getCharacterBySlug, type CharacterSlug } from "@/lib/characters";
import { resolveCharacterLibrary } from "@/lib/health/recovery";
import { canSwitchCharacterAtRank, normalizeLegacyArcRank } from "@/lib/evolution/engine";
import { CharacterSelectionPage } from "@/components/character-selection/CharacterSelectionPage";

export const metadata: Metadata = {
  title: "Character Selection",
  description:
    "Choose the path you want to walk. Select from male or female anime-inspired training archetypes on holographic display platforms.",
};

export default async function CharactersPage() {
  if (!getPublicEnvStatus().supabaseConfigured) {
    redirect("/login?next=/characters");
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/characters");
  }

  const [{ data: profile }, { data: assessment }, { data: activeRow }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("onboarding_completed, character_library_preference")
        .eq("id", user.id)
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
    ]);

  const joined = Array.isArray(activeRow?.characters)
    ? activeRow.characters[0]
    : activeRow?.characters;
  const found = joined?.slug ? getCharacterBySlug(joined.slug) : undefined;
  const initialServerSlug: CharacterSlug | null = found?.slug ?? null;

  // Enforce: new users complete personal fitness assessment BEFORE character selection.
  // Existing users who already have an active character are never locked out.
  if (!profile?.onboarding_completed && !initialServerSlug) {
    redirect("/onboarding?from=characters");
  }

  const resolvedLibrary = resolveCharacterLibrary(
    assessment?.gender,
    profile?.character_library_preference,
  );
  const isFilteredByProfile =
    assessment?.gender === "male" || assessment?.gender === "female";

  let switchLockedRank: string | null = null;
  if (initialServerSlug) {
    const { data: arcRows } = await supabase
      .from("training_arcs")
      .select("hunter_rank, status, is_mastered")
      .eq("user_id", user.id)
      .eq("character_slug", initialServerSlug)
      .in("status", ["accepted", "completed"]);

    const rankOrder = ["E", "D", "C", "B", "A", "S"];
    let highest: "E" | "D" | "C" | "B" | "A" | "S" = "E";
    for (const row of arcRows ?? []) {
      const norm = normalizeLegacyArcRank(row.hunter_rank, Boolean(row.is_mastered));
      if (rankOrder.indexOf(norm.effectiveRank) > rankOrder.indexOf(highest)) {
        highest = norm.effectiveRank;
      }
    }
    if (!canSwitchCharacterAtRank(highest)) {
      switchLockedRank = highest;
    }
  }

  return (
    <CharacterSelectionPage
      isAuthenticated={true}
      initialServerSlug={initialServerSlug}
      initialLibrary={resolvedLibrary}
      isFilteredByProfile={isFilteredByProfile}
      switchLockedRank={switchLockedRank}
    />
  );
}
