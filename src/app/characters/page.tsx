import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";
import { CharactersExplorer } from "@/components/CharactersExplorer";

export const metadata: Metadata = {
  title: "Characters",
  description:
    "Explore six anime-inspired training archetypes, distinct weekly splits, programme emphasis profiles, and awakening previews.",
};

export default function CharactersPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-3xl">
        <p className="font-hud text-xs font-bold uppercase tracking-[0.28em] text-sky-300">
          Character Codex · Six Paths
        </p>
        <h1 className="holo-glow-text mt-2 font-display text-3xl font-extrabold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-5xl">
          Choose Your Archetype
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
          Select one primary character when Phase 2 &amp; 3 onboarding launch.
          Each archetype drives a genuinely distinct weekly split and exercise
          selection. Switching characters later builds a new plan while keeping
          your full training history intact.
        </p>
      </div>

      <div className="mt-6 flex items-start gap-3 border border-sky-400/20 bg-sky-500/5 px-4 py-3 text-xs leading-relaxed text-slate-300">
        <ShieldAlert
          className="mt-0.5 h-4 w-4 shrink-0 text-sky-300"
          aria-hidden="true"
        />
        <p>
          All emblems shown here are original geometric artwork — no third-party
          character likenesses are used. Character difficulty never overrides
          your own experience level or stated health limitations.
        </p>
      </div>

      <div className="mt-10">
        <CharactersExplorer />
      </div>
    </div>
  );
}
