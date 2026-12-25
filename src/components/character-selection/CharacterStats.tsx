"use client";

import { motion } from "framer-motion";
import { Shield, Star } from "lucide-react";
import type { CharacterProfile } from "@/lib/characters";

interface CharacterStatsProps {
  character: CharacterProfile;
}

/**
 * Animated character-specific attribute bars + programme difficulty rating.
 * Rendered ONLY inside CharacterDetailPanel after a user clicks a character.
 */
export function CharacterStats({ character }: CharacterStatsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-3">
        {character.profileAttributes.map((attr, index) => (
          <div key={attr.label}>
            <div className="flex items-center justify-between gap-2 font-hud text-xs font-bold uppercase tracking-[0.14em]">
              <span className="inline-flex items-center gap-1.5 text-slate-200">
                <Shield
                  className="h-3.5 w-3.5"
                  style={{ color: character.accentHex }}
                  aria-hidden="true"
                />
                {attr.label}
              </span>
              <span
                className="font-mono text-[11px]"
                style={{ color: character.accentHex }}
              >
                {attr.value}%
              </span>
            </div>
            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-900/90 ring-1 ring-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${attr.value}%` }}
                transition={{
                  duration: 0.6,
                  delay: 0.08 * index,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="h-full rounded-full"
                style={{
                  background: `linear-gradient(90deg, rgba(${character.accentRgb}, 0.55), ${character.accentHex})`,
                  boxShadow: `0 0 12px rgba(${character.accentRgb}, 0.75)`,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Programme Difficulty Classification */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5">
        <div>
          <span className="font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
            Programme Difficulty
          </span>
          <p className="text-[10px] text-slate-500">
            Training tier classification — not fictional power level
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className="h-3.5 w-3.5"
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
            className="rounded-full border px-2.5 py-0.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em]"
            style={{
              borderColor: `rgba(${character.accentRgb}, 0.65)`,
              backgroundColor: `rgba(${character.accentRgb}, 0.14)`,
              color: character.accentHex,
            }}
          >
            {character.programmeDifficulty}
          </span>
        </div>
      </div>
    </div>
  );
}
