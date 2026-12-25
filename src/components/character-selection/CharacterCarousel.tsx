"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CharacterProfile, CharacterSlug } from "@/lib/characters";
import { CharacterDisplayCard } from "./CharacterDisplayCard";

interface CharacterCarouselProps {
  characters: readonly CharacterProfile[];
  selectedSlug: CharacterSlug | null;
  confirmedSlug: CharacterSlug | null;
  onSelect: (character: CharacterProfile) => void;
}

/**
 * Mobile swipeable carousel with previous/next controls and neon dot indicators.
 */
export function CharacterCarousel({
  characters,
  selectedSlug,
  confirmedSlug,
  onSelect,
}: CharacterCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const current = characters[activeIndex] ?? characters[0]!;

  function goPrev() {
    setActiveIndex((prev) => (prev - 1 + characters.length) % characters.length);
  }

  function goNext() {
    setActiveIndex((prev) => (prev + 1) % characters.length);
  }

  return (
    <div className="relative flex flex-col items-center">
      <div className="relative flex w-full max-w-[330px] items-center justify-center">
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous character"
          className="absolute -left-3 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#050814]/90 text-white backdrop-blur-md transition hover:border-purple-400/75"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="w-full overflow-visible px-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.slug}
              initial={{ opacity: 0, x: 28, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -28, scale: 0.96 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.18}
              onDragEnd={(_, info) => {
                if (info.offset.x < -55) goNext();
                if (info.offset.x > 55) goPrev();
              }}
              className="touch-pan-y"
            >
              <CharacterDisplayCard
                character={current}
                isSelected={selectedSlug === current.slug}
                isHovered={false}
                isDimmed={selectedSlug !== null && selectedSlug !== current.slug}
                isConfirmed={confirmedSlug === current.slug}
                onHoverStart={() => {}}
                onHoverEnd={() => {}}
                onSelect={onSelect}
              />
            </motion.div>
          </AnimatePresence>
        </div>

        <button
          type="button"
          onClick={goNext}
          aria-label="Next character"
          className="absolute -right-3 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#050814]/90 text-white backdrop-blur-md transition hover:border-purple-400/75"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Dot indicators */}
      <div
        className="mt-6 flex items-center gap-2.5"
        role="tablist"
        aria-label="Choose character slide"
      >
        {characters.map((character, idx) => {
          const isActive = idx === activeIndex;
          return (
            <button
              key={character.slug}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`View ${character.name}`}
              onClick={() => setActiveIndex(idx)}
              className="h-2.5 rounded-full transition-all duration-300"
              style={{
                width: isActive ? 26 : 10,
                backgroundColor: isActive
                  ? character.accentHex
                  : "rgba(148,163,184,0.35)",
                boxShadow: isActive
                  ? `0 0 12px rgba(${character.accentRgb}, 0.85)`
                  : "none",
              }}
            />
          );
        })}
      </div>
      <p className="mt-2 font-hud text-[11px] uppercase tracking-[0.2em] text-slate-400">
        Swipe or tap arrows · {activeIndex + 1} / {characters.length}
      </p>
    </div>
  );
}
