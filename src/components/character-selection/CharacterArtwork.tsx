"use client";

import { useState } from "react";
import type { CharacterProfile } from "@/lib/characters";
import { cn } from "@/lib/utils";

interface CharacterArtworkProps {
  character: CharacterProfile;
  className?: string;
  /** Shows the faint zoomed-in atmospheric silhouette halo in the upper card bay. */
  showBackdropPortrait?: boolean;
  brightened?: boolean;
}

/**
 * Renders 6 genuinely distinct, 100% original full-body stylized athlete silhouettes
 * with character-specific rim lighting and energy wisps.
 * Automatically upgrades to `/images/characters/<slug>.jpg` (or DB `imagePath`)
 * once supplied or licensed artwork is placed in `public/images/characters/`.
 */
export function CharacterArtwork({
  character,
  className,
  showBackdropPortrait = false,
  brightened = false,
}: CharacterArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const customSrc = character.imagePath;

  if (customSrc && !imgFailed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={customSrc}
        alt={`${character.name} training archetype artwork`}
        onError={() => setImgFailed(true)}
        className={cn(
          "h-full w-full object-contain object-bottom transition duration-500",
          brightened && "brightness-110 contrast-105",
          className,
        )}
      />
    );
  }

  const accent = character.accentHex;
  const gradId = `art-body-${character.slug}`;
  const auraId = `art-aura-${character.slug}`;
  const rimId = `art-rim-${character.slug}`;

  return (
    <div className={cn("relative h-full w-full select-none", className)}>
      {/* Faint dramatic zoomed upper portrait silhouette (mirrors reference bay composition) */}
      {showBackdropPortrait && (
        <svg
          viewBox="0 0 220 180"
          className="pointer-events-none absolute inset-x-0 top-0 h-[52%] w-full opacity-[0.22]"
          aria-hidden="true"
        >
          <defs>
            <radialGradient id={`halo-${character.slug}`} cx="50%" cy="45%" r="55%">
              <stop offset="0%" stopColor={accent} stopOpacity="0.55" />
              <stop offset="100%" stopColor="#03060d" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="220" height="180" fill={`url(#halo-${character.slug})`} />
          <g fill="#060913" stroke={accent} strokeWidth="1.2" strokeOpacity="0.65">
            {character.slug === "sung-jin-woo" && (
              <>
                <path d="M110 22 C136 22 152 42 150 74 C149 95 138 112 126 122 L170 156 L170 180 L50 180 L50 156 L94 122 C82 112 71 95 70 74 C68 42 84 22 110 22 Z" />
                <line x1="94" y1="68" x2="104" y2="70" stroke={accent} strokeWidth="2.5" strokeOpacity="0.9" />
                <line x1="116" y1="70" x2="126" y2="68" stroke={accent} strokeWidth="2.5" strokeOpacity="0.9" />
              </>
            )}
            {character.slug === "baki-hanma" && (
              <path d="M110 24 C140 20 158 46 154 78 C151 98 139 112 128 120 L184 150 L184 180 L36 180 L36 150 L92 120 C81 112 69 98 66 78 C62 46 80 20 110 24 Z" />
            )}
            {character.slug === "toji-fushiguro" && (
              <path d="M110 22 C134 22 148 40 147 68 C146 92 135 110 124 120 L182 148 L182 180 L38 180 L38 148 L96 120 C85 110 74 92 73 68 C72 40 86 22 110 22 Z" />
            )}
            {character.slug === "saitama" && (
              <path d="M110 26 C132 26 146 46 146 72 C146 94 134 114 124 122 L168 154 L168 180 L52 180 L52 154 L96 122 C86 114 74 94 74 72 C74 46 88 26 110 26 Z" />
            )}
            {character.slug === "roronoa-zoro" && (
              <path d="M110 24 C135 24 151 44 150 74 C149 96 138 114 126 122 L178 152 L178 180 L42 180 L42 152 L94 122 C82 114 71 96 70 74 C69 44 85 24 110 24 Z" />
            )}
            {character.slug === "izuku-midoriya" && (
              <path d="M110 22 C142 16 158 44 154 74 C150 96 138 112 126 122 L168 154 L168 180 L52 180 L52 154 L94 122 C82 112 70 96 66 74 C62 44 78 16 110 22 Z" />
            )}
          </g>
        </svg>
      )}

      {/* Full-body head-to-toe original stylized silhouette */}
      <svg
        viewBox="0 0 220 380"
        className={cn(
          "relative z-10 h-full w-full overflow-visible transition duration-500",
          brightened ? "scale-[1.03]" : "",
        )}
        style={{
          filter: brightened
            ? `drop-shadow(0 0 18px rgba(${character.accentRgb}, 0.78))`
            : `drop-shadow(0 0 10px rgba(${character.accentRgb}, 0.35))`,
        }}
        role="img"
        aria-label={`${character.name} original full-body archetype silhouette`}
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#232c47" />
            <stop offset="55%" stopColor="#10162a" />
            <stop offset="100%" stopColor="#080b16" />
          </linearGradient>
          <radialGradient id={auraId} cx="50%" cy="62%" r="48%">
            <stop offset="0%" stopColor={accent} stopOpacity="0.52" />
            <stop offset="55%" stopColor={accent} stopOpacity="0.18" />
            <stop offset="100%" stopColor={accent} stopOpacity="0" />
          </radialGradient>
          <linearGradient id={rimId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.96" />
            <stop offset="38%" stopColor={accent} stopOpacity="1" />
            <stop offset="100%" stopColor={accent} stopOpacity="0.65" />
          </linearGradient>
        </defs>

        {/* Behind-figure energy aura */}
        <ellipse cx="110" cy="235" rx="74" ry="125" fill={`url(#${auraId})`} />

        {/* 1. Sung Jin-Woo — Sleek trench-coat shadow athlete (PURPLE) */}
        {character.slug === "sung-jin-woo" && (
          <g>
            {/* Wispy shadow aura tendrils */}
            <path
              d="M58 290 C36 250 42 198 62 172 C52 214 60 250 76 286 Z"
              fill={accent}
              fillOpacity="0.28"
            />
            <path
              d="M162 288 C186 244 178 190 154 166 C168 208 160 248 144 282 Z"
              fill={accent}
              fillOpacity="0.24"
            />
            {/* Flowing coat tail */}
            <path
              d="M84 134 L54 272 L40 296 L78 286 L86 312 L106 270 L114 270 L132 312 L144 282 L178 292 L162 260 L136 134 Z"
              fill="#0b0e19"
              stroke={accent}
              strokeWidth="1.3"
              strokeOpacity="0.65"
            />
            {/* Head + sharp layered hair silhouette */}
            <path
              d="M110 56 C122 56 129 66 128 80 L133 78 L127 89 C125 97 118 103 110 104 C102 103 95 97 93 89 L88 79 L93 80 C91 66 98 56 110 56 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.7"
            />
            {/* Faint violet glowing eye slits */}
            <line x1="101" y1="81" x2="107" y2="82" stroke="#f3e8ff" strokeWidth="1.9" strokeLinecap="round" />
            <line x1="113" y1="82" x2="119" y2="81" stroke="#f3e8ff" strokeWidth="1.9" strokeLinecap="round" />
            {/* Torso + arms + legs */}
            <path
              d="M102 104 L118 104 L148 122 L152 178 L146 218 L136 218 L136 164 L132 164 L130 226 L136 350 L115 352 L112 246 L108 246 L105 352 L84 350 L90 226 L88 164 L84 164 L84 218 L74 218 L68 178 L72 122 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Sleek boots */}
            <path d="M84 348 L106 348 L104 364 L78 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.3" />
            <path d="M114 348 L136 348 L142 364 L116 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.3" />
          </g>
        )}

        {/* 2. Baki Hanma — Wide muscular combat boxer stance (RED) */}
        {character.slug === "baki-hanma" && (
          <g>
            {/* Dynamic ember arcs */}
            <path d="M52 240 C42 190 58 148 78 134" stroke={accent} strokeWidth="1.8" fill="none" strokeOpacity="0.45" strokeDasharray="8 6" />
            <path d="M168 232 C178 182 162 142 142 126" stroke={accent} strokeWidth="1.8" fill="none" strokeOpacity="0.45" strokeDasharray="8 6" />
            {/* Head + tousled short athletic hair */}
            <path
              d="M110 56 C125 54 134 66 132 82 C131 94 121 104 110 105 C99 104 89 94 88 82 C86 66 95 54 110 56 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
            />
            {/* Heavy broad-shouldered combat athlete frame */}
            <path
              d="M96 105 L124 105 L162 124 L170 174 L160 228 L144 226 L142 174 L136 226 L146 286 L144 352 L119 352 L114 266 L106 266 L101 352 L76 352 L74 286 L84 226 L78 174 L76 226 L60 228 L50 174 L58 124 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Taped forearms / combat shorts accent lines */}
            <line x1="60" y1="205" x2="77" y2="207" stroke={accent} strokeWidth="2.2" strokeOpacity="0.8" />
            <line x1="143" y1="207" x2="160" y2="205" stroke={accent} strokeWidth="2.2" strokeOpacity="0.8" />
            <path d="M84 224 L136 224 L142 268 L114 268 L110 250 L106 268 L78 268 Z" fill={accent} fillOpacity="0.22" stroke={accent} strokeWidth="1.2" />
            <path d="M75 350 L101 350 L98 364 L70 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.3" />
            <path d="M119 350 L145 350 L150 364 L122 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.3" />
          </g>
        )}

        {/* 3. Toji Fushiguro — Dense athletic sprinter-lifter stance (VIOLET/BLUE) */}
        {character.slug === "toji-fushiguro" && (
          <g>
            {/* Kinetic vertical speed streaks */}
            <line x1="48" y1="100" x2="48" y2="285" stroke={accent} strokeWidth="1.2" strokeOpacity="0.32" />
            <line x1="172" y1="120" x2="172" y2="305" stroke={accent} strokeWidth="1.2" strokeOpacity="0.32" />
            {/* Head */}
            <path
              d="M110 50 C123 50 130 62 129 76 C128 89 120 98 110 99 C100 98 92 89 91 76 C90 62 97 50 110 50 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
            />
            {/* Broad upper torso + compression tee + wide athletic joggers */}
            <path
              d="M98 99 L122 99 L158 118 L160 184 L152 222 L138 220 L138 164 L132 212 L148 318 L140 352 L116 352 L113 244 L107 244 L104 352 L80 352 L72 318 L88 212 L82 164 L82 220 L68 222 L60 184 L62 118 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Subtle jogger waist belt */}
            <line x1="87" y1="210" x2="133" y2="210" stroke={accent} strokeWidth="2.5" strokeOpacity="0.85" />
            {/* Sneakers */}
            <path d="M79 349 L104 349 L102 364 L74 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.4" />
            <path d="M116 349 L141 349 L146 364 L118 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.4" />
          </g>
        )}

        {/* 4. Saitama — Calm minimalist everyday consistency athlete (GOLD) */}
        {character.slug === "saitama" && (
          <g>
            {/* Radiant golden halo ring behind head/shoulders */}
            <circle cx="110" cy="128" r="56" fill="none" stroke={accent} strokeWidth="1.2" strokeOpacity="0.34" strokeDasharray="10 8" />
            {/* Flowing minimalist athletic windbreaker aura */}
            <path
              d="M84 118 L54 252 L86 244 L110 220 L134 244 L166 252 L136 118 Z"
              fill={accent}
              fillOpacity="0.14"
              stroke={accent}
              strokeWidth="1.1"
              strokeOpacity="0.45"
            />
            {/* Clean shaved athletic head */}
            <ellipse
              cx="110"
              cy="76"
              rx="18"
              ry="23"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
            />
            {/* Balanced straight athletic posture */}
            <path
              d="M100 99 L120 99 L148 116 L150 176 L144 218 L131 218 L132 162 L129 224 L132 350 L113 352 L111 238 L109 238 L107 352 L88 350 L91 224 L88 162 L89 218 L76 218 L70 176 L72 116 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Running shoes */}
            <path d="M87 349 L107 349 L105 364 L82 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.4" />
            <path d="M113 349 L133 349 L138 364 L115 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.4" />
          </g>
        )}

        {/* 5. Roronoa Zoro — Grounded martial grip/core athlete with training staff (EMERALD) */}
        {character.slug === "roronoa-zoro" && (
          <g>
            {/* Generic heavy matte training staff angled across back (zero copyrighted sword) */}
            <line
              x1="46"
              y1="268"
              x2="168"
              y2="96"
              stroke="#1f2937"
              strokeWidth="7"
              strokeLinecap="round"
            />
            <line
              x1="46"
              y1="268"
              x2="168"
              y2="96"
              stroke={accent}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeOpacity="0.85"
            />
            {/* Diagonal green wind streaks */}
            <path d="M40 205 Q105 182 178 158" stroke={accent} strokeWidth="1.3" fill="none" strokeOpacity="0.38" />
            {/* Head + swept short hair */}
            <path
              d="M110 54 C124 54 131 65 130 80 C129 93 121 102 110 103 C99 102 91 93 90 80 C89 65 96 54 110 54 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
            />
            {/* Grounded wide martial stance */}
            <path
              d="M97 103 L123 103 L156 122 L160 184 L152 224 L138 222 L138 166 L136 226 L152 348 L124 352 L114 252 L106 252 L96 352 L68 348 L84 226 L82 166 L82 222 L68 224 L60 184 L64 122 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Core waist sash accent */}
            <rect x="83" y="210" width="54" height="12" rx="2" fill={accent} fillOpacity="0.28" stroke={accent} strokeWidth="1.1" />
            <path d="M68 347 L96 347 L93 364 L63 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.4" />
            <path d="M124 347 L152 347 L157 364 L127 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.4" />
          </g>
        )}

        {/* 6. Izuku Midoriya — Agile springy calisthenics/mobility ready stance (CYAN) */}
        {character.slug === "izuku-midoriya" && (
          <g>
            {/* Crackling cyan kinetic energy arcs */}
            <polyline points="62,256 76,222 66,192 84,158" fill="none" stroke={accent} strokeWidth="1.6" strokeOpacity="0.72" />
            <polyline points="158,248 144,214 156,184 138,152" fill="none" stroke={accent} strokeWidth="1.6" strokeOpacity="0.72" />
            {/* Head + wavy messy athletic hair silhouette */}
            <path
              d="M110 56 C126 52 135 66 132 82 C130 95 121 104 110 105 C99 104 90 95 88 82 C85 66 94 52 110 56 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
            />
            {/* Compact poised tech-wear runner/calisthenics stance */}
            <path
              d="M99 105 L121 105 L146 122 L156 178 L146 218 L134 214 L132 164 L132 222 L144 302 L134 352 L114 352 L112 246 L108 246 L102 352 L82 352 L76 300 L88 222 L88 164 L86 214 L74 218 L64 178 L74 122 Z"
              fill={`url(#${gradId})`}
              stroke={`url(#${rimId})`}
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            {/* Subtle hoodie accent trim & ankle cuffs */}
            <line x1="90" y1="220" x2="130" y2="220" stroke={accent} strokeWidth="1.8" strokeOpacity="0.75" />
            <path d="M81 349 L103 349 L100 364 L76 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.4" />
            <path d="M114 349 L136 349 L142 364 L117 364 Z" fill="#070a12" stroke={accent} strokeWidth="1.4" />
          </g>
        )}
      </svg>
    </div>
  );
}
