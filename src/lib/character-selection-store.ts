import type { CharacterSlug } from "./characters";

export interface SavedCharacterSelection {
  slug: CharacterSlug;
  selectedAtIso: string;
  /** Clearly identifies whether selection came from browser preview or Supabase DB. */
  persistenceMode: "local-preview" | "supabase";
}

const STORAGE_KEY = "ays_selected_character";

/**
 * Reads the persisted character selection.
 * Currently uses localStorage preview storage; Phase 2 will sync from Supabase `user_characters`.
 */
export function getLocalCharacterSelection(): SavedCharacterSelection | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedCharacterSelection>;
    if (!parsed.slug || !parsed.selectedAtIso) return null;
    return {
      slug: parsed.slug,
      selectedAtIso: parsed.selectedAtIso,
      persistenceMode: parsed.persistenceMode ?? "local-preview",
    };
  } catch {
    return null;
  }
}

/**
 * Persists character selection cleanly via an async interface ready for Supabase integration in Phase 2.
 * Never fakes database persistence — returns `persistenceMode: "local-preview"` until auth is wired.
 */
export async function persistCharacterSelection(
  slug: CharacterSlug,
): Promise<SavedCharacterSelection> {
  const record: SavedCharacterSelection = {
    slug,
    selectedAtIso: new Date().toISOString(),
    persistenceMode: "local-preview",
  };
  if (typeof window !== "undefined") {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  }
  return record;
}
