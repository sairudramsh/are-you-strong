"use client";

import type { CharacterDashboardTheme } from "@/lib/themes/character-themes";

const PARTICLES = [
  { left: "6%", top: "78%", dur: "8.2s", delay: "0s", size: 6 },
  { left: "16%", top: "62%", dur: "9.8s", delay: "1.4s", size: 4 },
  { left: "27%", top: "86%", dur: "7.5s", delay: "2.1s", size: 7 },
  { left: "39%", top: "70%", dur: "10.5s", delay: "0.8s", size: 5 },
  { left: "51%", top: "84%", dur: "8.8s", delay: "3.2s", size: 6 },
  { left: "63%", top: "66%", dur: "9.4s", delay: "1.8s", size: 4 },
  { left: "74%", top: "88%", dur: "7.9s", delay: "0.4s", size: 7 },
  { left: "84%", top: "68%", dur: "10.2s", delay: "2.6s", size: 5 },
  { left: "92%", top: "80%", dur: "8.6s", delay: "1.1s", size: 6 },
  { left: "46%", top: "48%", dur: "11.0s", delay: "4.0s", size: 4 },
];

/**
 * Character-specific ambient world effects:
 * renders genuinely distinct visual motifs, SVG geometry, and particle motion per character.
 * Always pointer-events-none, aria-hidden, and honors prefers-reduced-motion via CSS.
 */
export function CharacterAtmosphere({
  theme,
}: {
  theme: CharacterDashboardTheme;
}) {
  return (
    <div
      className={`pointer-events-none fixed inset-0 z-0 overflow-hidden ${theme.surfacePattern}`}
      aria-hidden="true"
    >
      {/* Unique Character World SVG Backdrop Motif */}
      {theme.effectType === "shadow-wisps" && (
        <svg
          className="animate-theme-pulse-slow absolute -right-16 top-10 h-[520px] w-[520px] opacity-25"
          viewBox="0 0 400 400"
          fill="none"
        >
          <path
            d="M200 20C235 80 315 110 340 190C365 270 300 350 200 380C100 350 35 270 60 190C85 110 165 80 200 20Z"
            fill="rgba(168,85,247,0.14)"
            stroke="#a855f7"
            strokeWidth="1.2"
          />
          <path d="M120 340L155 150L185 215L200 95L215 215L245 150L280 340" stroke="#c084fc" strokeWidth="1.5" strokeOpacity="0.4" />
        </svg>
      )}

      {theme.effectType === "arena-embers" && (
        <div
          className="absolute inset-x-0 top-0 h-56 opacity-35"
          style={{
            background:
              "repeating-linear-gradient(90deg, transparent 0px, transparent 60px, rgba(239,68,68,0.2) 61px, rgba(239,68,68,0.2) 64px)",
            maskImage: "linear-gradient(to bottom, black, transparent)",
          }}
        />
      )}

      {theme.effectType === "blade-slashes" && (
        <svg
          className="animate-theme-pulse-slow absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
        >
          <line x1="120" y1="800" x2="980" y2="-40" stroke="#10b981" strokeWidth="2.5" />
          <line x1="200" y1="800" x2="1060" y2="-40" stroke="#34d399" strokeWidth="1.2" />
          <line x1="280" y1="800" x2="1140" y2="-40" stroke="#2dd4bf" strokeWidth="2" />
        </svg>
      )}

      {theme.effectType === "lightning-arcs" && (
        <svg
          className="animate-theme-pulse-slow absolute right-0 top-0 h-[440px] w-[480px] opacity-30"
          viewBox="0 0 400 400"
          fill="none"
        >
          <path d="M290 10L210 140L265 155L160 320" stroke="#22d3ee" strokeWidth="2.2" />
          <path d="M350 40L275 180L315 190L235 370" stroke="#34d399" strokeWidth="1.6" />
        </svg>
      )}

      {theme.effectType === "tactical-wings" && (
        <svg
          className="absolute right-8 top-12 h-64 w-64 opacity-[0.14]"
          viewBox="0 0 240 240"
          fill="none"
        >
          <circle cx="120" cy="120" r="92" stroke="#a855f7" strokeWidth="1.5" strokeDasharray="8 6" />
          <circle cx="120" cy="120" r="64" stroke="#cbd5e1" strokeWidth="1" />
          <line x1="120" y1="14" x2="120" y2="226" stroke="#a855f7" strokeWidth="1" />
          <line x1="14" y1="120" x2="226" y2="120" stroke="#a855f7" strokeWidth="1" />
        </svg>
      )}

      {theme.effectType === "cobalt-blades" && (
        <svg
          className="animate-theme-pulse-slow absolute inset-0 h-full w-full opacity-20"
          viewBox="0 0 1200 800"
          preserveAspectRatio="none"
        >
          <polygon points="900,0 1200,0 1050,800 760,800" fill="rgba(59,130,246,0.12)" />
          <line x1="760" y1="800" x2="900" y2="0" stroke="#60a5fa" strokeWidth="1.8" />
        </svg>
      )}

      {theme.effectType === "hud-telemetry" && (
        <svg
          className="absolute right-6 top-16 h-60 w-60 opacity-20"
          viewBox="0 0 200 200"
          fill="none"
        >
          <circle cx="100" cy="100" r="82" stroke="#38bdf8" strokeWidth="1.2" strokeDasharray="4 4" />
          <circle cx="100" cy="100" r="56" stroke="#e2e8f0" strokeWidth="0.9" />
          <path d="M100 10V32M100 168V190M10 100H32M168 100H190" stroke="#38bdf8" strokeWidth="2" />
        </svg>
      )}

      {theme.effectType === "forge-armor" && (
        <div
          className="absolute inset-0 opacity-20"
          style={{
            background:
              "radial-gradient(circle at 80% 15%, rgba(251,146,60,0.45), transparent 40%), radial-gradient(circle at 12% 85%, rgba(220,38,38,0.4), transparent 45%)",
          }}
        />
      )}

      {theme.effectType === "kinetic-gold" && (
        <svg
          className="animate-theme-pulse-slow absolute right-0 top-0 h-[500px] w-[500px] opacity-20"
          viewBox="0 0 400 400"
          fill="none"
        >
          {[0, 30, 60, 90, 120, 150].map((deg) => (
            <line
              key={deg}
              x1="280"
              y1="140"
              x2={280 + Math.cos((deg * Math.PI) / 180) * 320}
              y2={140 + Math.sin((deg * Math.PI) / 180) * 320}
              stroke="#facc15"
              strokeWidth="1.4"
            />
          ))}
        </svg>
      )}

      {/* Animated Atmospheric Particles */}
      {PARTICLES.map((p, idx) => {
        if (theme.effectType === "ice-crystals") {
          return (
            <span
              key={idx}
              className="animate-theme-snow absolute block rotate-45 rounded-[1px]"
              style={{
                left: p.left,
                top: "-10px",
                width: `${p.size + 2}px`,
                height: `${p.size + 2}px`,
                background: idx % 2 === 0 ? "#e0f2fe" : "#7dd3fc",
                boxShadow: "0 0 10px rgba(125,211,252,0.8)",
                animationDuration: p.dur,
                animationDelay: p.delay,
              }}
            />
          );
        }

        if (theme.effectType === "urban-rain") {
          return (
            <span
              key={idx}
              className="animate-theme-rain absolute block w-[1.5px]"
              style={{
                left: p.left,
                top: "-40px",
                height: `${p.size * 7}px`,
                background:
                  "linear-gradient(to bottom, transparent, rgba(56,189,248,0.85))",
                animationDuration: `${2.2 + (idx % 4) * 0.45}s`,
                animationDelay: p.delay,
              }}
            />
          );
        }

        const isPetal =
          theme.effectType === "rose-petals" ||
          theme.effectType === "crimson-petals";
        const isDiamond = theme.effectType === "chakra-diamonds";

        return (
          <span
            key={idx}
            className="animate-theme-drift absolute block"
            style={{
              left: p.left,
              top: p.top,
              width: `${isPetal ? p.size + 4 : p.size}px`,
              height: `${isPetal ? p.size : p.size}px`,
              borderRadius: isPetal ? "999px 2px 999px 2px" : isDiamond ? "2px" : "999px",
              transform: isDiamond ? "rotate(45deg)" : undefined,
              background:
                idx % 2 === 0 ? theme.primaryHex : theme.secondaryHex,
              boxShadow: `0 0 12px rgba(${theme.primaryRgb}, 0.85)`,
              animationDuration: p.dur,
              animationDelay: p.delay,
            }}
          />
        );
      })}
    </div>
  );
}
