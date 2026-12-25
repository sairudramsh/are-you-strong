import type { CharacterSlug } from "@/lib/characters";
import { cn } from "@/lib/utils";

interface CharacterEmblemProps {
  slug: CharacterSlug;
  accentHex: string;
  className?: string;
}

/**
 * Original abstract geometric emblems representing each training archetype.
 * Zero copyrighted likenesses or third-party artwork.
 */
export function CharacterEmblem({
  slug,
  accentHex,
  className,
}: CharacterEmblemProps) {
  return (
    <svg
      viewBox="0 0 80 80"
      className={cn("h-16 w-16 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`glow-${slug}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={accentHex} stopOpacity="0.28" />
          <stop offset="100%" stopColor={accentHex} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="40" cy="40" r="36" fill={`url(#glow-${slug})`} />
      <polygon
        points="40,6 70,23 70,57 40,74 10,57 10,23"
        fill="rgba(5,10,22,0.85)"
        stroke={accentHex}
        strokeWidth="1.6"
        strokeOpacity="0.7"
      />
      <polygon
        points="40,12 64,26 64,54 40,68 16,54 16,26"
        fill="none"
        stroke={accentHex}
        strokeWidth="0.7"
        strokeOpacity="0.3"
        strokeDasharray="3 3"
      />

      {slug === "sung-jin-woo" && (
        <g stroke={accentHex} fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 18 L51 38 L40 62 L29 38 Z" fill={accentHex} fillOpacity="0.16" />
          <path d="M40 24 L40 56" />
          <path d="M23 44 Q40 31 57 44" strokeOpacity="0.75" />
        </g>
      )}

      {slug === "baki-hanma" && (
        <g stroke={accentHex} fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="40,20 55,34 49,57 31,57 25,34" fill={accentHex} fillOpacity="0.16" />
          <path d="M29 37 L40 46 L51 37" />
          <path d="M35 28 L45 28" />
          <circle cx="40" cy="46" r="3" fill={accentHex} />
        </g>
      )}

      {slug === "toji-fushiguro" && (
        <g stroke={accentHex} fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M22 52 L39 21 L44 37 L58 25 L41 59 L36 43 Z" fill={accentHex} fillOpacity="0.18" />
          <circle cx="40" cy="40" r="17" strokeOpacity="0.35" strokeDasharray="4 4" />
        </g>
      )}

      {slug === "saitama" && (
        <g stroke={accentHex} fill="none" strokeWidth="2.2" strokeLinecap="round">
          <circle cx="40" cy="40" r="16" fill={accentHex} fillOpacity="0.14" />
          <circle cx="40" cy="40" r="7" fill={accentHex} fillOpacity="0.35" />
          <line x1="40" y1="16" x2="40" y2="23" />
          <line x1="40" y1="57" x2="40" y2="64" />
          <line x1="16" y1="40" x2="23" y2="40" />
          <line x1="57" y1="40" x2="64" y2="40" />
        </g>
      )}

      {slug === "roronoa-zoro" && (
        <g stroke={accentHex} fill="none" strokeWidth="2.1" strokeLinecap="round">
          <line x1="21" y1="56" x2="59" y2="22" />
          <line x1="25" y1="60" x2="61" y2="28" strokeOpacity="0.65" />
          <line x1="19" y1="24" x2="59" y2="56" />
          <circle cx="40" cy="40" r="5" fill={accentHex} fillOpacity="0.3" />
        </g>
      )}

      {slug === "izuku-midoriya" && (
        <g stroke={accentHex} fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
          <path d="M40 19 L54 44 L44 44 L49 60 L26 36 L36 36 Z" fill={accentHex} fillOpacity="0.18" />
          <circle cx="40" cy="40" r="20" strokeOpacity="0.28" strokeDasharray="2 4" />
        </g>
      )}
    </svg>
  );
}
