"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CheckCircle2, Database } from "lucide-react";
import type { CharacterProfile } from "@/lib/characters";
import type { SavedCharacterSelection } from "@/lib/character-selection-store";

interface CharacterConfirmationProps {
  character: CharacterProfile | null;
  savedRecord: SavedCharacterSelection | null;
  onClose: () => void;
}

/**
 * Confirmation notification shown after user commits "CHOOSE THIS CHARACTER".
 */
export function CharacterConfirmation({
  character,
  savedRecord,
  onClose,
}: CharacterConfirmationProps) {
  return (
    <AnimatePresence>
      {character && savedRecord && (
        <motion.div
          key="confirmation-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#02040a]/88 p-4 backdrop-blur-lg"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="character-confirmed-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md border bg-[#060b18]/96 p-7 text-center sm:p-9"
            style={{
              borderColor: `rgba(${character.accentRgb}, 0.78)`,
              boxShadow: `0 0 60px -10px rgba(${character.accentRgb}, 0.75)`,
            }}
          >
            <CheckCircle2
              className="mx-auto h-12 w-12"
              style={{ color: character.accentHex }}
              aria-hidden="true"
            />
            <p
              className="mt-4 font-hud text-xs font-bold uppercase tracking-[0.3em]"
              style={{ color: character.accentHex }}
            >
              Character Selected
            </p>
            <h2
              id="character-confirmed-title"
              className="mt-2 font-display text-xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-2xl"
            >
              {character.name.toUpperCase()} HAS BEEN CHOSEN.
            </h2>
            <p className="mt-2 font-hud text-sm font-semibold uppercase tracking-[0.2em] text-slate-300">
              Your journey is about to begin.
            </p>

            {/* Honest persistence status */}
            <div className="mt-5 flex items-start gap-2.5 border border-white/10 bg-[#040712]/80 p-3 text-left text-xs text-slate-300">
              <Database
                className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                aria-hidden="true"
              />
              {savedRecord.persistenceMode === "supabase" ? (
                <p>
                  Saved securely to your <strong>AYS Supabase account</strong>{" "}
                  (`user_characters` — history preserved when switching paths).
                  Enter your <strong>Awakening Sequence</strong> next, followed
                  by Fitness Onboarding.
                </p>
              ) : (
                <p>
                  Saved locally in your browser preview.{" "}
                  <strong>Sign in or register</strong> to save your character
                  choice permanently and launch your Awakening Sequence.
                </p>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <Link
                href={
                  savedRecord.persistenceMode === "supabase"
                    ? "/awakening?replay=1"
                    : "/register"
                }
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 px-6 py-3 font-hud text-xs font-extrabold uppercase tracking-[0.2em] text-white transition hover:brightness-115"
                style={{
                  borderColor: character.accentHex,
                  background: `linear-gradient(90deg, rgba(${character.accentRgb}, 0.5), rgba(${character.accentRgb}, 0.3))`,
                }}
              >
                {savedRecord.persistenceMode === "supabase"
                  ? "Enter Awakening Sequence"
                  : "Sign Up to Save Choice"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/20 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-slate-300 transition hover:border-white/45 hover:text-white"
              >
                Return to Character Showcase
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
