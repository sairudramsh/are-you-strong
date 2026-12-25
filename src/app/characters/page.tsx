import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getPublicEnvStatus } from "@/lib/env";
import { getCharacterBySlug, type CharacterSlug } from "@/lib/characters";
import { CharacterSelectionPage } from "@/components/character-selection/CharacterSelectionPage";

export const metadata: Metadata = {
  title: "Character Selection",
  description:
    "Choose the path you want to walk. Select from six anime-inspired training archetypes on holographic display platforms.",
};

export default async function CharactersPage() {
  let isAuthenticated = false;
  let initialServerSlug: CharacterSlug | null = null;

  if (getPublicEnvStatus().supabaseConfigured) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user) {
      isAuthenticated = true;
      const { data: activeRow } = await supabase
        .from("user_characters")
        .select("characters(slug)")
        .eq("user_id", user.id)
        .eq("is_active", true)
        .maybeSingle();

      const joined = Array.isArray(activeRow?.characters)
        ? activeRow.characters[0]
        : activeRow?.characters;
      const found = joined?.slug ? getCharacterBySlug(joined.slug) : undefined;
      initialServerSlug = found?.slug ?? null;
    }
  }

  return (
    <CharacterSelectionPage
      isAuthenticated={isAuthenticated}
      initialServerSlug={initialServerSlug}
    />
  );
}
