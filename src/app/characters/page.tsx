import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getPublicEnvStatus } from "@/lib/env";
import { getCharacterBySlug, type CharacterSlug } from "@/lib/characters";
import { resolveCharacterLibrary } from "@/lib/health/recovery";
import { CharacterSelectionPage } from "@/components/character-selection/CharacterSelectionPage";

export const metadata: Metadata = {
  title: "Character Selection",
  description:
    "Choose the path you want to walk. Select from male or female anime-inspired training archetypes on holographic display platforms.",
};

export default async function CharactersPage() {
  let isAuthenticated = false;
  let initialServerSlug: CharacterSlug | null = null;
  let resolvedLibrary: "male" | "female" | "all" = "all";
  let isFilteredByProfile = false;

  if (getPublicEnvStatus().supabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      isAuthenticated = true;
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
      initialServerSlug = found?.slug ?? null;

      // Enforce: new users complete personal fitness assessment BEFORE character selection.
      // Existing users who already have an active character are never locked out.
      if (!profile?.onboarding_completed && !initialServerSlug) {
        redirect("/onboarding?from=characters");
      }

      resolvedLibrary = resolveCharacterLibrary(
        assessment?.gender,
        profile?.character_library_preference,
      );
      isFilteredByProfile =
        assessment?.gender === "male" || assessment?.gender === "female";
    }
  }

  return (
    <CharacterSelectionPage
      isAuthenticated={isAuthenticated}
      initialServerSlug={initialServerSlug}
      initialLibrary={resolvedLibrary}
      isFilteredByProfile={isFilteredByProfile}
    />
  );
}
