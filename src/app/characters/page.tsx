import type { Metadata } from "next";
import { CharacterSelectionPage } from "@/components/character-selection/CharacterSelectionPage";

export const metadata: Metadata = {
  title: "Character Selection",
  description:
    "Choose the path you want to walk. Select from six anime-inspired training archetypes on holographic display platforms.",
};

export default function CharactersPage() {
  return <CharacterSelectionPage />;
}
