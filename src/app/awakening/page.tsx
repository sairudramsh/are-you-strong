import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { CHARACTERS, getCharacterBySlug } from "@/lib/characters";
import { AwakeningSequence } from "@/components/awakening/AwakeningSequence";

export const metadata: Metadata = {
  title: "Awakening Quest",
  description: "Accept your character-specific Awakening Quest to begin your arc.",
};

export default async function AwakeningPage({
  searchParams,
}: {
  searchParams: Promise<{ replay?: string; character?: string }>;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/awakening");
  }

  const params = await searchParams;
  const replay = params.replay === "1";

  const [{ data: profile }, { data: activeCharRow }] = await Promise.all([
    supabase
      .from("profiles")
      .select("onboarding_completed, awakening_completed")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_characters")
      .select("characters(slug)")
      .eq("user_id", user.id)
      .eq("is_active", true)
      .maybeSingle(),
  ]);

  if (profile?.awakening_completed && !replay) {
    redirect("/dashboard");
  }

  const joined = Array.isArray(activeCharRow?.characters)
    ? activeCharRow.characters[0]
    : activeCharRow?.characters;
  const previewCharacter =
    replay && params.character
      ? getCharacterBySlug(params.character)
      : undefined;
  const character =
    previewCharacter ??
    (joined?.slug ? getCharacterBySlug(joined.slug) : undefined) ??
    CHARACTERS[0]!;

  return (
    <AwakeningSequence
      character={character}
      onboardingCompleted={Boolean(profile?.onboarding_completed)}
    />
  );
}
