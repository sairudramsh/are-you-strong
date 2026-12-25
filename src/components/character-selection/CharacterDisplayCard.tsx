"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronRight, Shield, Star } from "lucide-react";
import type { CharacterProfile } from "@/lib/characters";
import { CharacterArtwork } from "./CharacterArtwork";
import { CharacterPlatform } from "./CharacterPlatform";
import { cn } from "@/lib/utils";

interface CharacterDisplayCardProps {
  character: CharacterProfile;
  isSelected: boolean;
  isHovered: boolean;
  isDimmed: boolean;
  isConfirmed: boolean;
  onHoverStart: (character: CharacterProfile) => void;
  onHoverEnd: () => void;
  onSelect: (character: CharacterProfile) => void;
  className?: string;
}

/**
 * Character display bay:
 * - Unhovered initial state stays minimal (artwork, name, anime title, platform, SELECT button).
 * - Hovering the cursor over the card smoothly reveals the character's emphasis summary,
 *   4 glowing attribute bars, and programme difficulty tier right inside the bay.
 * - Clicking opens the full cinematic split CharacterDetailPanel.
 */
export function CharacterDisplayCard({
  character,
  isSelected,
  isHovered,
  isDimmed,
  isConfirmed,
  onHoverStart,
  onHoverEnd,
  onSelect,
  className,
}: CharacterDisplayCardProps) {
  const highlighted = isSelected || isHovered;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{
        opacity: isDimmed ? 0.45 : 1,
        scale: highlighted ? 1.04 : isDimmed ? 0.96 : 1,
        y: highlighted ? -8 : 0,
      }}
      transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => onHoverStart(character)}
      onMouseLeave={onHoverEnd}
      className={cn(
        "group relative flex h-[470px] w-full flex-col justify-between overflow-hidden rounded-[2px] transition-shadow duration-500 sm:h-[500px]",
        highlighted && "z-20",
        className,
      )}
    >
      {/* Glowing vertical ambient energy column behind the bay */}
      <div
        className="pointer-events-none absolute -top-24 inset-x-0 h-52 blur-2xl transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse at top, rgba(${character.accentRgb}, ${highlighted ? 0.72 : 0.25}) 0%, transparent 72%)`,
        }}
        aria-hidden="true"
      />

      {/* Chamfered outer glowing frame */}
      <div
        className="char-bay-frame relative flex h-full w-full flex-col p-[1.5px] transition-all duration-300"
        style={{
          background: `linear-gradient(180deg, rgba(${character.accentRgb}, ${highlighted ? 1 : 0.42}) 0%, rgba(${character.accentRgb}, ${highlighted ? 0.9 : 0.5}) 58%, rgba(${character.accentRgb}, ${highlighted ? 1 : 0.75}) 100%)`,
          boxShadow: highlighted
            ? `0 0 38px -4px rgba(${character.accentRgb}, 0.88)`
            : `0 0 18px -10px rgba(${character.accentRgb}, 0.45)`,
        }}
      >
        {/* Inner dark frosted bay */}
        <button
          type="button"
          onClick={() => onSelect(character)}
          onFocus={() => onHoverStart(character)}
          onBlur={onHoverEnd}
          aria-label={`Select ${character.name} from ${character.franchise}`}
          className="char-bay-frame relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#070b18]/96 via-[#050814]/98 to-[#03050c] text-center focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{ outlineColor: character.accentHex }}
        >
          {/* Previously confirmed badge */}
          {isConfirmed && (
            <span
              className="absolute right-3 top-3 z-30 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.18em]"
              style={{
                borderColor: `rgba(${character.accentRgb}, 0.75)`,
                backgroundColor: `rgba(${character.accentRgb}, 0.24)`,
                color: "#f8fafc",
              }}
            >
              <Check className="h-2.5 w-2.5" aria-hidden="true" />
              Active
            </span>
          )}

          {/* Full-body artwork standing on illuminated holographic pedestal */}
          <div className="relative flex flex-1 flex-col justify-end overflow-hidden pt-4">
            <div
              className={cn(
                "relative z-10 h-[310px] w-full px-2 transition-all duration-300 sm:h-[330px]",
                isHovered && "-translate-y-4 scale-[0.94] opacity-85",
              )}
            >
              <CharacterArtwork
                character={character}
                showBackdropPortrait
                brightened={highlighted}
              />
            </div>

            {/* Platform right beneath the character's feet */}
            <div className="-mt-10 px-4">
              <CharacterPlatform
                accentHex={character.accentHex}
                accentRgb={character.accentRgb}
                active={highlighted}
                hovered={isHovered}
              />
            </div>

            {/* HOVER-ONLY holographic detail overlay */}
            <AnimatePresence>
              {isHovered && !isSelected && (
                <motion.div
                  key="hover-details"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 18 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-20 border-t px-3.5 pb-3 pt-3.5 text-left backdrop-blur-md"
                  style={{
                    borderColor: `rgba(${character.accentRgb}, 0.45)`,
                    background:
                      "linear-gradient(180deg, rgba(4,7,18,0.82) 0%, rgba(4,7,18,0.96) 100%)",
                  }}
                >
                  <p className="text-[10.5px] leading-snug text-slate-200/95">
                    {character.emphasisSummary}
                  </p>

                  <div className="mt-2.5 space-y-1.5">
                    {character.profileAttributes.map((attr, idx) => (
                      <div key={attr.label}>
                        <div className="flex items-center justify-between gap-1 font-hud text-[10px] font-semibold uppercase tracking-[0.1em]">
                          <span className="inline-flex min-w-0 items-center gap-1 truncate text-slate-200">
                            <Shield
                              className="h-2.5 w-2.5 shrink-0"
                              style={{ color: character.accentHex }}
                              aria-hidden="true"
                            />
                            <span className="truncate">{attr.label}</span>
                          </span>
                          <span
                            className="shrink-0 font-mono text-[9.5px]"
                            style={{ color: character.accentHex }}
                          >
                            {attr.value}
                          </span>
                        </div>
                        <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-900/90 ring-1 ring-white/10">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${attr.value}%` }}
                            transition={{
                              duration: 0.32,
                              delay: 0.04 * idx,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className="h-full rounded-full"
                            style={{
                              background: `linear-gradient(90deg, rgba(${character.accentRgb}, 0.6), ${character.accentHex})`,
                              boxShadow: `0 0 8px rgba(${character.accentRgb}, 0.75)`,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2">
                    <div className="flex items-center gap-0.5" aria-hidden="true">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className="h-2.5 w-2.5"
                          fill={
                            star <= character.difficultyLevel
                              ? character.accentHex
                              : "transparent"
                          }
                          stroke={
                            star <= character.difficultyLevel
                              ? character.accentHex
                              : "#475569"
                          }
                        />
                      ))}
                    </div>
                    <span
                      className="rounded-full border px-2 py-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.14em]"
                      style={{
                        borderColor: `rgba(${character.accentRgb}, 0.65)`,
                        backgroundColor: `rgba(${character.accentRgb}, 0.16)`,
                        color: character.accentHex,
                      }}
                    >
                      {character.programmeDifficulty}
                    </span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Minimal footer: name, anime title, and SELECT indicator */}
          <div className="relative z-20 flex flex-col items-center gap-1 bg-[#03050c]/95 px-3 pb-5 pt-2">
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
                borderColor: `rgba(${character.accentRgb}, ${highlighted ? 0.95 : 0.6})`,
                backgroundColor: highlighted
                  ? `rgba(${character.accentRgb}, 0.34)`
                  : `rgba(${character.accentRgb}, 0.14)`,
                boxShadow: highlighted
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
