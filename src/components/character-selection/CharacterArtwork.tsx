"use client";

import { useState } from "react";
import type { CharacterProfile } from "@/lib/characters";
import { cn } from "@/lib/utils";

interface CharacterArtworkProps {
  character: CharacterProfile;
  className?: string;
  /** Shows a subtle zoomed-in atmospheric portrait of the same character behind the upper bay. */
  showBackdropPortrait?: boolean;
  brightened?: boolean;
}

/**
 * Renders the owner-provided transparent PNG artwork for each character,
 * enhanced with character-specific neon drop-shadow lighting and an optional
 * faded portrait backdrop in the upper display bay.
 */
export function CharacterArtwork({
  character,
  className,
  showBackdropPortrait = false,
  brightened = false,
}: CharacterArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = character.imagePath ?? character.artworkPath;

  if (imgFailed) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center text-center text-xs text-slate-400",
          className,
        )}
      >
        <span>{character.name} artwork unavailable</span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative flex h-full w-full select-none items-end justify-center",
        className,
      )}
    >
      {/* Subtle zoomed upper portrait echo matching the reference display bays */}
      {showBackdropPortrait && (
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-[56%] overflow-hidden opacity-[0.18]"
          style={{
            maskImage:
              "radial-gradient(ellipse 75% 80% at 50% 42%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.35) 60%, transparent 100%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 75% 80% at 50% 42%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.35) 60%, transparent 100%)",
          }}
          aria-hidden="true"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt=""
            className="h-full w-full scale-[2.3] object-cover object-top blur-[2px] saturate-125"
          />
        </div>
      )}

      {/* Ambient radial energy behind full-body figure */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 top-8 transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse 68% 58% at 50% 62%, rgba(${character.accentRgb}, ${brightened ? 0.36 : 0.18}) 0%, transparent 72%)`,
        }}
        aria-hidden="true"
      />

      {/* Crisp full-body transparent PNG */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${character.name} (${character.franchise})`}
        onError={() => setImgFailed(true)}
        draggable={false}
        className={cn(
          "relative z-10 h-full w-full object-contain object-bottom transition-all duration-500",
          brightened ? "scale-[1.04] brightness-110" : "brightness-95",
        )}
        style={{
          filter: brightened
            ? `drop-shadow(0 0 18px rgba(${character.accentRgb}, 0.8))`
            : `drop-shadow(0 0 10px rgba(${character.accentRgb}, 0.38))`,
        }}
      />
    </div>
  );
}
