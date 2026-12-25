"use client";

import { useState } from "react";
import Link from "next/link";
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
} from "recharts";
import { ArrowRight, Calendar, Sparkles, Swords } from "lucide-react";
import {
  CHARACTERS,
  DIFFICULTY_STYLES,
  type CharacterProfile,
  type CharacterSlug,
} from "@/lib/characters";
import { CharacterEmblem } from "./CharacterEmblem";
import { HoloPanel } from "./HoloPanel";
import { cn } from "@/lib/utils";
import { playSystemSound } from "@/lib/sound";

const FILTERS = ["All", "Beginner friendly", "Intermediate", "Hard"] as const;
type DifficultyFilter = (typeof FILTERS)[number];

export function CharactersExplorer() {
  const [filter, setFilter] = useState<DifficultyFilter>("All");
  const [selectedSlug, setSelectedSlug] =
    useState<CharacterSlug>("sung-jin-woo");

  const visibleCharacters =
    filter === "All"
      ? CHARACTERS
      : CHARACTERS.filter((character) => character.difficulty === filter);

  const selected: CharacterProfile =
    visibleCharacters.find((c) => c.slug === selectedSlug) ??
    visibleCharacters[0] ??
    CHARACTERS[0]!;

  const radarData = [
    { stat: "Strength", value: selected.emphasis.strength },
    { stat: "Endurance", value: selected.emphasis.endurance },
    { stat: "Agility", value: selected.emphasis.agility },
    { stat: "Core", value: selected.emphasis.core },
    { stat: "Mobility", value: selected.emphasis.mobility },
  ];

  function selectCharacter(slug: CharacterSlug) {
    setSelectedSlug(slug);
    playSystemSound("click");
  }

  return (
    <div className="space-y-8">
      {/* Difficulty filter bar */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-2 font-hud text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
          Filter difficulty:
        </span>
        {FILTERS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setFilter(item);
              playSystemSound("click");
            }}
            aria-pressed={filter === item}
            className={cn(
              "border px-3.5 py-1.5 font-hud text-xs font-semibold uppercase tracking-[0.16em] transition",
              filter === item
                ? "border-sky-400/75 bg-sky-500/20 text-sky-100 shadow-[0_0_16px_-6px_rgba(56,189,248,0.8)]"
                : "border-slate-700/80 bg-[#070d1b]/80 text-slate-300 hover:border-sky-400/40 hover:text-sky-200",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        {/* Character roster selector */}
        <div className="grid content-start gap-3 self-start sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
          {visibleCharacters.map((character) => {
            const isActive = character.slug === selected.slug;
            return (
              <button
                key={character.slug}
                type="button"
                onClick={() => selectCharacter(character.slug)}
                aria-pressed={isActive}
                className={cn(
                  "group relative flex w-full items-center gap-4 border p-4 text-left transition",
                  isActive
                    ? "border-sky-400/75 bg-gradient-to-r from-sky-500/15 via-[#0b152d] to-purple-600/10 shadow-[0_0_24px_-12px_rgba(56,189,248,0.85)]"
                    : "border-sky-400/15 bg-[#070d1b]/75 hover:border-sky-400/45 hover:bg-[#0b1428]/85",
                )}
              >
                <CharacterEmblem
                  slug={character.slug}
                  accentHex={character.accentHex}
                  className="h-14 w-14"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-sm font-bold uppercase tracking-[0.08em] text-[#eef6ff]">
                      {character.name}
                    </h2>
                    <span
                      className={cn(
                        "border px-2 py-0.5 font-hud text-[10px] font-bold uppercase tracking-[0.14em]",
                        DIFFICULTY_STYLES[character.difficulty],
                      )}
                    >
                      {character.difficulty}
                    </span>
                  </div>
                  <p className="mt-1 font-hud text-xs uppercase tracking-[0.14em] text-slate-400">
                    {character.franchise} · {character.archetype}
                  </p>
                  <p className="mt-1 truncate text-xs text-slate-300">
                    {character.programmeIdentity}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Detailed dossier panel */}
        <HoloPanel className="p-6 sm:p-8 lg:col-span-7">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <CharacterEmblem
                slug={selected.slug}
                accentHex={selected.accentHex}
                className="h-20 w-20"
              />
              <div>
                <p className="font-hud text-xs font-bold uppercase tracking-[0.26em] text-sky-300">
                  {selected.codeName}
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold uppercase tracking-[0.06em] text-[#eef6ff] sm:text-3xl">
                  {selected.name}
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Inspired by {selected.franchise} · {selected.archetype}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span
                    className={cn(
                      "border px-2.5 py-0.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em]",
                      DIFFICULTY_STYLES[selected.difficulty],
                    )}
                  >
                    {selected.difficulty}
                  </span>
                  <span className="border border-slate-700 bg-slate-900/70 px-2.5 py-0.5 font-hud text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                    {selected.programmeIdentity}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-6 text-sm leading-relaxed text-slate-300">
            {selected.introduction}
          </p>

          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {/* Programme emphasis radar chart */}
            <div className="border border-sky-400/15 bg-[#050a16]/75 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                  Programme Emphasis
                </h4>
                <span className="font-hud text-[10px] uppercase tracking-[0.16em] text-slate-500">
                  Template profile
                </span>
              </div>
              <div className="mt-2 h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart
                    data={radarData}
                    outerRadius="64%"
                    margin={{ top: 14, right: 32, bottom: 14, left: 32 }}
                  >
                    <PolarGrid stroke="rgba(56,189,248,0.18)" />
                    <PolarAngleAxis
                      dataKey="stat"
                      tick={{ fill: "#9ab0cf", fontSize: 11 }}
                    />
                    <PolarRadiusAxis
                      domain={[0, 100]}
                      tick={false}
                      axisLine={false}
                    />
                    <Radar
                      name={selected.name}
                      dataKey="value"
                      stroke={selected.accentHex}
                      fill={selected.accentHex}
                      fillOpacity={0.28}
                      strokeWidth={2}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
              <p className="text-[11px] text-slate-500">
                Relative training focus of this template (not fictional power
                levels). Your experience level always governs actual load.
              </p>
            </div>

            {/* Philosophy & traits */}
            <div className="space-y-5">
              <div>
                <h4 className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.2em] text-purple-300">
                  <Swords className="h-3.5 w-3.5" aria-hidden="true" />
                  Physique Inspiration
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {selected.physiqueInspiration}
                </p>
              </div>

              <div>
                <h4 className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
                  Training Philosophy
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">
                  {selected.trainingPhilosophy}
                </p>
              </div>

              <div>
                <h4 className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-slate-300">
                  Athletic Traits
                </h4>
                <ul className="mt-2 space-y-1.5 text-sm text-slate-300">
                  {selected.athleticTraits.map((trait) => (
                    <li key={trait} className="flex items-center gap-2">
                      <span
                        className="h-1.5 w-1.5 shrink-0 rotate-45"
                        style={{ backgroundColor: selected.accentHex }}
                        aria-hidden="true"
                      />
                      {trait}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Distinct weekly split preview */}
          <div className="mt-6 border-t border-sky-400/15 pt-6">
            <h4 className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.2em] text-sky-300">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Sample Weekly Split Architecture
            </h4>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {selected.weeklySplit.map((slot) => (
                <div
                  key={slot.day}
                  className="border border-slate-800/90 bg-[#050a16]/70 px-3.5 py-2.5"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-hud text-xs font-bold uppercase tracking-[0.16em] text-sky-300">
                      {slot.day}
                    </span>
                    <span className="text-right text-xs font-semibold text-slate-200">
                      {slot.focus}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">{slot.notes}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Awakening sequence teaser */}
          <div className="mt-6 border border-purple-400/25 bg-gradient-to-r from-[#060b18] via-[#0c142c] to-[#120d26] p-4">
            <h4 className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.22em] text-purple-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Awakening Sequence Preview
            </h4>
            <div className="mt-2.5 space-y-1 font-mono text-xs text-sky-100/90">
              {selected.awakeningLines.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            <p className="mt-2 text-xs text-purple-200/80">
              &ldquo;{selected.awakeningPrompt}&rdquo;
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-sky-400/15 pt-5">
            <p className="font-mono text-[11px] text-slate-400">
              {selected.questTitleExample}
            </p>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 border border-sky-400/75 bg-gradient-to-r from-sky-500/25 to-purple-600/30 px-5 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#eef6ff] transition hover:from-sky-500/40 hover:to-purple-600/45"
            >
              Claim This Path
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </HoloPanel>
      </div>
    </div>
  );
}
