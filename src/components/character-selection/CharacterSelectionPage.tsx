"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import {
  ALL_CHARACTERS,
  CHARACTERS,
  FEMALE_CHARACTERS,
  getCharactersByLibrary,
  type CharacterProfile,
  type CharacterSlug,
} from "@/lib/characters";
import { saveCharacterChoiceAction } from "@/app/auth/actions";
import {
  getLocalCharacterSelection,
  persistCharacterSelection,
  type SavedCharacterSelection,
} from "@/lib/character-selection-store";
import { playSystemSound } from "@/lib/sound";
import { ParticleField } from "../ParticleField";
import { CharacterCarousel } from "./CharacterCarousel";
import { CharacterConfirmation } from "./CharacterConfirmation";
import { CharacterDetailPanel } from "./CharacterDetailPanel";
import { CharacterDisplayCard } from "./CharacterDisplayCard";

const listeners = new Set<() => void>();
let cachedSnapshotRaw: string | null = null;
let cachedSnapshotValue: SavedCharacterSelection | null = null;

function subscribeSelection(callback: () => void) {
  listeners.add(callback);
  const onStorage = (event: StorageEvent) => {
    if (event.key === "ays_selected_character") callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

function getSelectionSnapshot(): SavedCharacterSelection | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("ays_selected_character");
  if (raw === cachedSnapshotRaw) return cachedSnapshotValue;
  cachedSnapshotRaw = raw;
  cachedSnapshotValue = getLocalCharacterSelection();
  return cachedSnapshotValue;
}

function getServerSelectionSnapshot(): SavedCharacterSelection | null {
  return null;
}

/**
 * Main interactive Character Selection stage for /characters.
 * - Initial screen is intentionally minimal (6 characters, name, anime title, platform, SELECT button).
 * - Clicking any character triggers the dimming/focus animation + futuristic holographic detail panel.
 * - Confirming saves selection (localStorage preview adapter until Phase 2 Supabase Auth).
 */
export function CharacterSelectionPage({
  initialServerSlug = null,
  isAuthenticated = false,
  initialLibrary = "male",
  isFilteredByProfile = false,
  switchLockedRank = null,
}: {
  initialServerSlug?: CharacterSlug | null;
  isAuthenticated?: boolean;
  initialLibrary?: "male" | "female" | "all";
  isFilteredByProfile?: boolean;
  switchLockedRank?: string | null;
}) {
  const [guestLibrary, setGuestLibrary] = useState<"male" | "female" | "all">(
    initialLibrary === "all" && !isAuthenticated ? "male" : initialLibrary,
  );
  const [switchError, setSwitchError] = useState<string | null>(null);
  const activeLibrary = isFilteredByProfile ? initialLibrary : guestLibrary;
  const visibleCharacters = getCharactersByLibrary(activeLibrary);
  const [selected, setSelected] = useState<CharacterProfile | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<CharacterSlug | null>(null);
  const [serverRecord, setServerRecord] =
    useState<SavedCharacterSelection | null>(
      initialServerSlug
        ? {
            slug: initialServerSlug,
            selectedAtIso: "",
            persistenceMode: "supabase",
          }
        : null,
    );
  const localRecord = useSyncExternalStore(
    subscribeSelection,
    getSelectionSnapshot,
    getServerSelectionSnapshot,
  );
  const [confirmedModalChar, setConfirmedModalChar] =
    useState<CharacterProfile | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const savedRecord = isAuthenticated ? serverRecord : localRecord;
  const confirmedSlug: CharacterSlug | null = savedRecord?.slug ?? null;

  function handleSelectCharacter(character: CharacterProfile) {
    setHoveredSlug(null);
    setSelected(character);
    playSystemSound("click");
  }

  function handleBackToCharacters() {
    setSelected(null);
    playSystemSound("click");
  }

  async function handleConfirmCharacter(character: CharacterProfile) {
    if (submittingRef.current) return;
    if (switchLockedRank && confirmedSlug && character.slug !== confirmedSlug) {
      setSwitchError(
        `Character switching is locked at Rank ${switchLockedRank}. Reach Training Rank B with your current character to unlock switching.`,
      );
      setSelected(null);
      return;
    }
    setSwitchError(null);
    submittingRef.current = true;
    setIsSubmitting(true);
    try {
      const serverResult = await saveCharacterChoiceAction(character.slug);
      if (!serverResult.ok) {
        setSwitchError(serverResult.message ?? "Could not switch character.");
        setSelected(null);
        return;
      }
      if (serverResult.persistenceMode === "supabase") {
        setServerRecord({
          slug: character.slug,
          selectedAtIso: new Date().toISOString(),
          persistenceMode: "supabase",
        });
      } else {
        await persistCharacterSelection(character.slug);
        listeners.forEach((listener) => listener());
      }
      setSelected(null);
      setConfirmedModalChar(character);
      playSystemSound("questComplete");
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <section className="relative min-h-[calc(100vh-76px)] overflow-hidden bg-[#03050c] pb-16 pt-8 sm:pt-10 lg:pb-20">
      {/* Ambient dark futuristic arena backdrop */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_45%_at_50%_0%,rgba(124,58,237,0.22),transparent_68%),radial-gradient(ellipse_55%_45%_at_12%_28%,rgba(168,85,247,0.14),transparent_65%),radial-gradient(ellipse_55%_45%_at_88%_28%,rgba(6,182,212,0.14),transparent_65%)]"
        aria-hidden="true"
      />
      {/* Faint vertical atmospheric bay beams behind the stage */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[520px] opacity-35"
        style={{
          backgroundImage:
            "repeating-linear-gradient(90deg, rgba(168,85,247,0.08) 0px, rgba(168,85,247,0.08) 1px, transparent 1px, transparent 16.666%)",
        }}
        aria-hidden="true"
      />
      <ParticleField />

      <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Heading matching reference composition */}
        <header className="mb-10 flex flex-col items-center text-center sm:mb-12">
          <div className="inline-flex items-center gap-3 sm:gap-5">
            <span
              className="hidden h-7 w-7 border-b-2 border-l-2 border-t-2 border-purple-400/75 heading-bracket-left sm:block"
              aria-hidden="true"
            />
            <h1 className="font-display text-2xl font-extrabold uppercase tracking-[0.18em] text-white drop-shadow-[0_0_24px_rgba(168,85,247,0.55)] sm:text-4xl lg:text-[42px]">
              Character Selection
            </h1>
            <span
              className="hidden h-7 w-7 border-b-2 border-r-2 border-t-2 border-sky-400/75 heading-bracket-right sm:block"
              aria-hidden="true"
            />
          </div>
          <p className="mt-2.5 font-hud text-xs font-semibold uppercase tracking-[0.34em] text-slate-300/90 sm:text-sm">
            Choose the path you want to walk.
          </p>
          {/* Gender-based filtering badge OR inclusive library toggle */}
          {switchLockedRank && (
            <p className="mt-3 rounded-full border border-amber-400/50 bg-amber-500/15 px-4 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-amber-200">
              Switching locked at Rank {switchLockedRank} — reach Rank B to unlock
            </p>
          )}
          {switchError && (
            <p role="alert" className="mt-3 rounded-lg border border-rose-400/45 bg-rose-500/15 px-4 py-2 text-xs text-rose-100">
              {switchError}
            </p>
          )}
          {isFilteredByProfile ? (
            <p className="mt-3 rounded-full border border-purple-400/40 bg-purple-500/15 px-4 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-purple-200">
              {initialLibrary === "female"
                ? `Female Character Library (${FEMALE_CHARACTERS.length})`
                : `Male Character Library (${CHARACTERS.length})`}
            </p>
          ) : (
            <div className="mt-4 inline-flex rounded-full border border-white/15 bg-[#050915] p-1">
              {(
                [
                  { id: "male", label: `Male (${CHARACTERS.length})` },
                  { id: "female", label: `Female (${FEMALE_CHARACTERS.length})` },
                  { id: "all", label: `All (${ALL_CHARACTERS.length})` },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setGuestLibrary(opt.id);
                    setSelected(null);
                  }}
                  className={
                    activeLibrary === opt.id
                      ? "rounded-full bg-purple-600/60 px-4 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-white"
                      : "rounded-full px-4 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-slate-400 hover:text-white"
                  }
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </header>

        {/* DESKTOP (xl+): Male 6-across OR Female 4x2 balanced rows */}
        <div
          className={
            activeLibrary === "female"
              ? "hidden grid-cols-4 gap-4 xl:grid"
              : activeLibrary === "all"
                ? "hidden grid-cols-5 gap-4 xl:grid"
                : "hidden grid-cols-6 gap-4 xl:grid"
          }
        >
          {visibleCharacters.map((character) => (
            <CharacterDisplayCard
              key={character.slug}
              character={character}
              isSelected={selected?.slug === character.slug}
              isHovered={hoveredSlug === character.slug}
              isDimmed={
                (selected !== null && selected.slug !== character.slug) ||
                (selected === null &&
                  hoveredSlug !== null &&
                  hoveredSlug !== character.slug)
              }
              isConfirmed={confirmedSlug === character.slug}
              onHoverStart={(char) => setHoveredSlug(char.slug)}
              onHoverEnd={() => setHoveredSlug(null)}
              onSelect={handleSelectCharacter}
            />
          ))}
        </div>

        {/* TABLET (md to xl): Smooth horizontal snap showcase */}
        <div className="hidden gap-4 overflow-x-auto pb-4 snap-x snap-mandatory md:flex xl:hidden">
          {visibleCharacters.map((character) => (
            <div
              key={character.slug}
              className="w-[235px] shrink-0 snap-center"
            >
              <CharacterDisplayCard
                character={character}
                isSelected={selected?.slug === character.slug}
                isHovered={hoveredSlug === character.slug}
                isDimmed={
                  (selected !== null && selected.slug !== character.slug) ||
                  (selected === null &&
                    hoveredSlug !== null &&
                    hoveredSlug !== character.slug)
                }
                isConfirmed={confirmedSlug === character.slug}
                onHoverStart={(char) => setHoveredSlug(char.slug)}
                onHoverEnd={() => setHoveredSlug(null)}
                onSelect={handleSelectCharacter}
              />
            </div>
          ))}
        </div>

        {/* MOBILE (<md): Swipeable carousel */}
        <div className="md:hidden">
          <CharacterCarousel
            characters={visibleCharacters}
            selectedSlug={selected?.slug ?? null}
            confirmedSlug={confirmedSlug}
            onSelect={handleSelectCharacter}
          />
        </div>

        {/* Reflective central floor holographic ring (mirrors reference base) */}
        <div
          className="pointer-events-none relative mx-auto mt-10 flex h-24 w-full max-w-2xl items-center justify-center sm:mt-12"
          aria-hidden="true"
        >
          <div className="char-floor-reflection absolute inset-0 rounded-full blur-xl" />
          <div className="h-14 w-[72%] rounded-[50%] border border-purple-400/50 shadow-[0_0_32px_rgba(168,85,247,0.45),inset_0_0_24px_rgba(56,189,248,0.3)]" />
          <div className="absolute h-8 w-[42%] rounded-[50%] border border-sky-300/60 shadow-[0_0_18px_rgba(56,189,248,0.65)]" />
        </div>

        {/* Minimal guidance footer beneath the stage */}
        <p className="mt-4 text-center font-hud text-[11px] uppercase tracking-[0.2em] text-slate-500">
          Click any character to reveal profile &amp; training philosophy
        </p>
      </div>

      {/* Selected Character Detail Panel */}
      <CharacterDetailPanel
        character={selected}
        allCharacters={visibleCharacters}
        isConfirmed={selected !== null && confirmedSlug === selected.slug}
        isSubmitting={isSubmitting}
        onChoose={handleConfirmCharacter}
        onBack={handleBackToCharacters}
        onSwitchCharacter={handleSelectCharacter}
      />

      {/* Confirmation Dialog */}
      <CharacterConfirmation
        character={confirmedModalChar}
        savedRecord={savedRecord}
        onClose={() => setConfirmedModalChar(null)}
      />
    </section>
  );
}
