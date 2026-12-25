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

  if (imgFailed || character.imagePath === null) {
    const initials = character.name
      .split(" ")
      .map((part) => part[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase();

    return (
      <div
        className={cn(
          "relative flex h-full w-full select-none flex-col items-center justify-end pb-4",
          className,
        )}
      >
        {/* Ambient radial glow matching character accent */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 top-6 transition-opacity duration-500"
          style={{
            background: `radial-gradient(ellipse 70% 62% at 50% 55%, rgba(${character.accentRgb}, ${brightened ? 0.42 : 0.22}) 0%, transparent 72%)`,
          }}
          aria-hidden="true"
        />
        {/* Original holographic archetype crest placeholder until owner supplies licensed PNG */}
        <svg
          viewBox="0 0 180 280"
          className={cn(
            "relative z-10 h-[92%] w-auto max-w-full transition-transform duration-500",
            brightened && "scale-[1.04]",
          )}
          role="img"
          aria-label={`${character.name} (${character.franchise})`}
        >
          <defs>
            <linearGradient id={`grad-${character.slug}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={character.accentHex} stopOpacity="0.92" />
              <stop offset="55%" stopColor={character.accentHex} stopOpacity="0.32" />
              <stop offset="100%" stopColor="#050814" stopOpacity="0.85" />
            </linearGradient>
          </defs>
          {/* Halo ring */}
          <ellipse
            cx="90"
            cy="64"
            rx="46"
            ry="46"
            fill="none"
            stroke={character.accentHex}
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {/* Stylized athletic silhouette emblem */}
          <circle cx="90" cy="64" r="24" fill={`url(#grad-${character.slug})`} stroke={character.accentHex} strokeWidth="2" />
          <path
            d="M44 134 C48 106, 132 106, 136 134 L126 210 L108 268 L94 268 L90 212 L86 268 L72 268 L54 210 Z"
            fill={`url(#grad-${character.slug})`}
            stroke={character.accentHex}
            strokeOpacity="0.85"
            strokeWidth="1.8"
          />
          {/* Energy shoulder wings */}
          <path
            d="M46 126 L18 110 L38 148"
            fill="none"
            stroke={character.accentHex}
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <path
            d="M134 126 L162 110 L142 148"
            fill="none"
            stroke={character.accentHex}
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          {/* Center monogram */}
          <text
            x="90"
            y="71"
            textAnchor="middle"
            fill="#ffffff"
            fontSize="20"
            fontWeight="800"
            letterSpacing="2"
            style={{ fontFamily: "var(--font-display), sans-serif" }}
          >
            {initials}
          </text>
          <text
            x="90"
            y="165"
            textAnchor="middle"
            fill="#e2e8f0"
            fontSize="9"
            fontWeight="700"
            letterSpacing="2.2"
          >
            {character.codeName.replaceAll("_", " ")}
          </text>
        </svg>
        <span className="relative z-10 mt-1 rounded-full border border-white/15 bg-black/50 px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-slate-400">
          Add PNG art in Admin
        </span>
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
