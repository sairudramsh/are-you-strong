"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Check, ChevronRight, Sparkles, Swords } from "lucide-react";
import type { CharacterProfile } from "@/lib/characters";
import { CharacterArtwork } from "./CharacterArtwork";
import { CharacterPlatform } from "./CharacterPlatform";
import { CharacterStats } from "./CharacterStats";

interface CharacterDetailPanelProps {
  character: CharacterProfile | null;
  allCharacters: readonly CharacterProfile[];
  isConfirmed: boolean;
  isSubmitting: boolean;
  onChoose: (character: CharacterProfile) => void;
  onBack: () => void;
  onSwitchCharacter: (character: CharacterProfile) => void;
}

/**
 * Large futuristic holographic detail overlay shown ONLY after a character is clicked.
 * Desktop: cinematic split layout (prominent character left, glass dossier right).
 * Mobile: responsive full-screen scrollable sheet.
 */
export function CharacterDetailPanel({
  character,
  allCharacters,
  isConfirmed,
  isSubmitting,
  onChoose,
  onBack,
  onSwitchCharacter,
}: CharacterDetailPanelProps) {
  useEffect(() => {
    if (!character) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onBack();
    };
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [character, onBack]);

  return (
    <AnimatePresence>
      {character && (
        <motion.div
          key="detail-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#02040a]/82 p-0 backdrop-blur-md lg:p-8"
          role="dialog"
          aria-modal="true"
          aria-labelledby="character-detail-heading"
          onClick={(event) => {
            if (event.target === event.currentTarget) onBack();
          }}
        >
          <motion.div
            key={character.slug}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex h-full w-full max-w-6xl flex-col overflow-y-auto border bg-[#060a16]/94 lg:h-auto lg:max-h-[90vh] lg:overflow-hidden"
            style={{
              borderColor: `rgba(${character.accentRgb}, 0.65)`,
              boxShadow: `0 0 65px -15px rgba(${character.accentRgb}, 0.65), inset 0 1px 0 rgba(255,255,255,0.12)`,
            }}
          >
            {/* Ambient diagonal glow */}
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background: `radial-gradient(ellipse 55% 65% at 22% 50%, rgba(${character.accentRgb}, 0.22) 0%, transparent 70%)`,
              }}
              aria-hidden="true"
            />

            <div className="relative z-10 grid flex-1 lg:grid-cols-12">
              {/* LEFT: Prominent full-body character showcase */}
              <div className="relative flex flex-col items-center justify-between border-b border-white/10 px-6 pb-8 pt-8 lg:col-span-5 lg:border-b-0 lg:border-r lg:pb-10 lg:pt-10">
                <div className="flex w-full items-center justify-between">
                  <button
                    type="button"
                    onClick={onBack}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-3.5 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.18em] text-slate-200 transition hover:border-white/45 hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Back to Characters
                  </button>
                  {isConfirmed && (
                    <span
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-hud text-[10px] font-bold uppercase tracking-[0.18em] text-white"
                      style={{
                        borderColor: `rgba(${character.accentRgb}, 0.75)`,
                        backgroundColor: `rgba(${character.accentRgb}, 0.22)`,
                      }}
                    >
                      <Check className="h-3 w-3" aria-hidden="true" />
                      Current Path
                    </span>
                  )}
                </div>

                <div className="relative mt-6 h-[290px] w-full max-w-[270px] sm:h-[340px] lg:h-[370px]">
                  <CharacterArtwork
                    character={character}
                    showBackdropPortrait
                    brightened
                  />
                </div>

                <div className="-mt-8 w-full max-w-[240px]">
                  <CharacterPlatform
                    accentHex={character.accentHex}
                    accentRgb={character.accentRgb}
                    active
                  />
                </div>

                {/* Quick switcher dots to browse other characters directly */}
                <div className="mt-5 flex items-center gap-2">
                  {allCharacters.map((entry) => {
                    const active = entry.slug === character.slug;
                    return (
                      <button
                        key={entry.slug}
                        type="button"
                        onClick={() => onSwitchCharacter(entry)}
                        title={`Inspect ${entry.name}`}
                        aria-label={`Inspect ${entry.name}`}
                        className="h-2.5 rounded-full transition-all"
                        style={{
                          width: active ? 24 : 10,
                          backgroundColor: active
                            ? entry.accentHex
                            : `rgba(${entry.accentRgb}, 0.35)`,
                          boxShadow: active
                            ? `0 0 10px ${entry.accentHex}`
                            : "none",
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* RIGHT: Futuristic holographic dossier */}
              <div className="flex flex-col justify-between gap-4 p-5 sm:p-6 lg:col-span-7 lg:max-h-[90vh] lg:overflow-y-auto">
                <div className="space-y-4">
                  {/* A. Character Information */}
                  <div>
                    <p
                      className="font-hud text-xs font-bold uppercase tracking-[0.28em]"
                      style={{ color: character.accentHex }}
                    >
                      {character.codeName} · {character.archetype}
                    </p>
                    <h2
                      id="character-detail-heading"
                      className="mt-1 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl"
                    >
                      {character.name}
                    </h2>
                    <p className="mt-0.5 font-hud text-xs font-semibold uppercase tracking-[0.18em] text-slate-400">
                      {character.franchise} · {character.programmeIdentity}
                    </p>
                    <p className="mt-2.5 text-sm leading-relaxed text-slate-200">
                      {character.introduction}
                    </p>
                    <p className="mt-2 border-l-2 pl-3 text-xs leading-relaxed text-slate-300" style={{ borderColor: character.accentHex }}>
                      <strong className="font-semibold text-white">
                        Physical Characteristics:
                      </strong>{" "}
                      {character.physiqueInspiration}
                    </p>
                  </div>

                  {/* B & C. Fitness Profile + Difficulty */}
                  <div className="border border-white/10 bg-[#040712]/75 p-4">
                    <h3 className="mb-2.5 flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.22em] text-slate-200">
                      <Swords
                        className="h-3.5 w-3.5"
                        style={{ color: character.accentHex }}
                        aria-hidden="true"
                      />
                      Fitness Profile
                    </h3>
                    <CharacterStats character={character} />
                  </div>

                  {/* D. Training Philosophy */}
                  <div className="border border-white/10 bg-[#040712]/60 px-4 py-3">
                    <h3 className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.22em] text-slate-200">
                      <Sparkles
                        className="h-3.5 w-3.5"
                        style={{ color: character.accentHex }}
                        aria-hidden="true"
                      />
                      Training Philosophy
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-300 sm:text-sm">
                      {character.trainingPhilosophy}
                    </p>
                  </div>
                </div>

                {/* E. Action Buttons */}
                <div className="flex flex-col gap-2.5 border-t border-white/10 pt-4 sm:flex-row sm:items-center">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => onChoose(character)}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border-2 px-6 py-3 font-hud text-xs font-extrabold uppercase tracking-[0.22em] text-white transition hover:brightness-115 disabled:cursor-wait disabled:opacity-65 sm:text-sm"
                    style={{
                      borderColor: character.accentHex,
                      background: `linear-gradient(90deg, rgba(${character.accentRgb}, 0.55), rgba(${character.accentRgb}, 0.35))`,
                      boxShadow: `0 0 28px -4px rgba(${character.accentRgb}, 0.85)`,
                    }}
                  >
                    {isSubmitting
                      ? "Saving Selection..."
                      : isConfirmed
                        ? "Keep This Character"
                        : "Choose This Character"}
                    <ChevronRight className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={onBack}
                    className="rounded-full border border-white/25 bg-white/5 px-6 py-3 font-hud text-xs font-bold uppercase tracking-[0.2em] text-slate-200 transition hover:border-white/50 hover:text-white"
                  >
                    Back to Characters
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
