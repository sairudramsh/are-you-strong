"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, ChevronRight } from "lucide-react";
import type { CharacterProfile } from "@/lib/characters";
import { CharacterArtwork } from "./CharacterArtwork";
import { CharacterPlatform } from "./CharacterPlatform";
import { cn } from "@/lib/utils";

interface CharacterDisplayCardProps {
  character: CharacterProfile;
  isSelected: boolean;
  isDimmed: boolean;
  isConfirmed: boolean;
  onSelect: (character: CharacterProfile) => void;
  className?: string;
}

/**
 * Intentionally MINIMAL initial character bay.
 * Per requirements, displays ONLY:
 * - Full-body character artwork
 * - Character name
 * - Anime title
 * - Illuminated circular platform
 * - Subtle SELECT button / confirmed indicator
 *
 * ZERO stats, ZERO difficulty ratings, ZERO biographies on initial display.
 */
export function CharacterDisplayCard({
  character,
  isSelected,
  isDimmed,
  isConfirmed,
  onSelect,
  className,
}: CharacterDisplayCardProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: isDimmed ? 0.32 : 1,
        scale: isSelected ? 1.04 : isDimmed ? 0.96 : 1,
        y: isSelected ? -10 : 0,
      }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        "group relative flex h-[470px] w-full flex-col justify-between overflow-hidden rounded-[2px] transition-shadow duration-500 sm:h-[500px]",
        isSelected && "z-20",
        className,
      )}
    >
      {/* Glowing vertical ambient energy column behind the bay */}
      <div
        className="pointer-events-none absolute -top-24 inset-x-0 h-52 blur-2xl transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse at top, rgba(${character.accentRgb}, ${isSelected ? 0.72 : hovered ? 0.5 : 0.25}) 0%, transparent 72%)`,
        }}
        aria-hidden="true"
      />

      {/* Chamfered outer glowing frame */}
      <div
        className="char-bay-frame relative flex h-full w-full flex-col p-[1.5px] transition-all duration-400"
        style={{
          background: `linear-gradient(180deg, rgba(${character.accentRgb}, ${isSelected ? 1 : hovered ? 0.85 : 0.42}) 0%, rgba(${character.accentRgb}, ${isSelected ? 0.9 : 0.5}) 58%, rgba(${character.accentRgb}, ${isSelected ? 1 : 0.75}) 100%)`,
          boxShadow: isSelected
            ? `0 0 42px -4px rgba(${character.accentRgb}, 0.9)`
            : hovered
              ? `0 0 28px -6px rgba(${character.accentRgb}, 0.7)`
              : `0 0 18px -10px rgba(${character.accentRgb}, 0.45)`,
        }}
      >
        {/* Inner dark frosted bay */}
        <button
          type="button"
          onClick={() => onSelect(character)}
          aria-label={`Select ${character.name} from ${character.franchise}`}
          className="char-bay-frame relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#070b18]/96 via-[#050814]/98 to-[#03050c] text-center focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: character.accentHex }}
        >
          {/* Previously confirmed badge (if returning user) */}
          {isConfirmed && (
            <span
              className="absolute right-3 top-3 z-20 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.18em]"
              style={{
                borderColor: `rgba(${character.accentRgb}, 0.75)`,
                backgroundColor: `rgba(${character.accentRgb}, 0.2)`,
                color: "#f8fafc",
              }}
            >
              <Check className="h-2.5 w-2.5" aria-hidden="true" />
              Active
            </span>
          )}

          {/* Full-body artwork standing on illuminated holographic pedestal */}
          <div className="relative flex flex-1 flex-col justify-end overflow-hidden pt-4">
            <div className="relative z-10 h-[310px] w-full px-2 sm:h-[330px]">
              <CharacterArtwork
                character={character}
                showBackdropPortrait
                brightened={hovered || isSelected}
              />
            </div>

            {/* Platform right beneath the character's feet */}
            <div className="-mt-10 px-4">
              <CharacterPlatform
                accentHex={character.accentHex}
                accentRgb={character.accentRgb}
                active={isSelected}
                hovered={hovered}
              />
            </div>
          </div>

          {/* Minimal footer: ONLY name, anime title, and subtle SELECT indicator */}
          <div className="relative z-20 flex flex-col items-center gap-1 px-3 pb-5 pt-2">
            <h2 className="font-display text-[14px] font-extrabold uppercase leading-tight tracking-[0.06em] text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]">
              {character.name}
            </h2>
            <p
              className="font-hud text-[11px] font-semibold uppercase tracking-[0.16em]"
              style={{ color: `rgba(${character.accentRgb}, 0.92)` }}
            >
              {character.franchise}
            </p>

            <span
              className="mt-3 inline-flex w-full max-w-[136px] items-center justify-center gap-1 rounded-full border px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-all duration-300"
              style={{
                borderColor: `rgba(${character.accentRgb}, ${isSelected || hovered ? 0.95 : 0.6})`,
                backgroundColor:
                  isSelected || hovered
                    ? `rgba(${character.accentRgb}, 0.34)`
                    : `rgba(${character.accentRgb}, 0.14)`,
                boxShadow:
                  isSelected || hovered
                    ? `0 0 18px -2px rgba(${character.accentRgb}, 0.85)`
                    : "none",
              }}
            >
              {isSelected ? "Selected" : "Select"}
              <ChevronRight
                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </button>
      </div>
    </motion.div>
  );
}
