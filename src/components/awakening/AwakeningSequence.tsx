"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { acceptAwakeningAction } from "@/app/onboarding/actions";
import type { CharacterProfile } from "@/lib/characters";
import { playSystemSound } from "@/lib/sound";
import { ParticleField } from "../ParticleField";
import { CharacterArtwork } from "../character-selection/CharacterArtwork";

interface AwakeningSequenceProps {
  character: CharacterProfile;
  onboardingCompleted?: boolean;
}

/**
 * Character-specific, skippable, keyboard-accessible Awakening Quest sequence.
 * Shown right after character selection:
 * - Accept marks awakening complete and proceeds to Fitness Onboarding (if not done) or Dashboard.
 * - Decline returns cleanly to /dashboard preview with NO penalty.
 */
export function AwakeningSequence({
  character,
  onboardingCompleted = false,
}: AwakeningSequenceProps) {
  const router = useRouter();
  const [stage, setStage] = useState<"intro" | "prompt" | "accepted">("intro");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (stage !== "intro") return;
    const timer = window.setTimeout(() => setStage("prompt"), 2600);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" || event.key === "Enter" || event.key === " ") {
        setStage("prompt");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
    };
  }, [stage]);

  async function handleAccept() {
    if (submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const result = await acceptAwakeningAction();
      if (!result.ok) {
        setError(result.error ?? "Could not complete awakening.");
        return;
      }
      playSystemSound("levelUp");
      setStage("accepted");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDecline() {
    // Per spec: return to dashboard preview with option to accept later; zero penalty.
    router.push("/dashboard");
  }

  return (
    <section
      className="relative flex min-h-[calc(100vh-76px)] flex-col items-center justify-center overflow-hidden bg-[#02040a] px-4 py-12"
      aria-live="polite"
    >
      {/* Ambient character aura */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 65% 55% at 50% 45%, rgba(${character.accentRgb}, 0.24) 0%, transparent 72%)`,
        }}
        aria-hidden="true"
      />
      <ParticleField />

      {/* Skip control */}
      {stage === "intro" && (
        <button
          type="button"
          onClick={() => setStage("prompt")}
          className="absolute right-6 top-6 z-20 rounded-full border border-white/25 bg-white/5 px-4 py-1.5 font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-slate-200 transition hover:border-white/50 hover:text-white"
        >
          Skip Sequence
        </button>
      )}

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center">
        {/* Character figure echo */}
        <div className="mb-6 h-48 w-36 opacity-90 sm:h-56 sm:w-44">
          <CharacterArtwork character={character} brightened />
        </div>

        <AnimatePresence mode="wait">
          {stage === "intro" && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              className="space-y-3 border bg-[#060b18]/90 px-8 py-8 backdrop-blur-md"
              style={{
                borderColor: `rgba(${character.accentRgb}, 0.65)`,
                boxShadow: `0 0 48px -10px rgba(${character.accentRgb}, 0.7)`,
              }}
            >
              <Sparkles
                className="mx-auto h-6 w-6"
                style={{ color: character.accentHex }}
                aria-hidden="true"
              />
              {character.awakeningLines.map((line, index) => (
                <motion.p
                  key={line}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 * index, duration: 0.45 }}
                  className="font-display text-lg font-extrabold uppercase tracking-[0.1em] text-white sm:text-xl"
                >
                  {line}
                </motion.p>
              ))}
              <p className="pt-2 font-mono text-[10px] uppercase tracking-[0.24em] text-slate-400">
                Press Enter or Skip to continue
              </p>
            </motion.div>
          )}

          {stage === "prompt" && (
            <motion.div
              key="prompt"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="w-full border bg-[#060b18]/94 px-7 py-9 backdrop-blur-md sm:px-10"
              style={{
                borderColor: `rgba(${character.accentRgb}, 0.85)`,
                boxShadow: `0 0 60px -10px rgba(${character.accentRgb}, 0.8)`,
              }}
            >
              <p
                className="font-hud text-xs font-bold uppercase tracking-[0.3em]"
                style={{ color: character.accentHex }}
              >
                {character.codeName} · Awakening Quest
              </p>
              <h1 className="mt-3 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
                {character.awakeningPrompt}
              </h1>
              <p className="mt-3 text-sm text-slate-300">
                Declining carries <strong>no penalty</strong> — you can preview
                your dashboard and accept anytime later.
              </p>

              {error && (
                <p
                  role="alert"
                  className="mt-4 border border-rose-400/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-200"
                >
                  {error}
                </p>
              )}

              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleAccept()}
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 px-8 py-3 font-hud text-xs font-extrabold uppercase tracking-[0.22em] text-white transition hover:brightness-115 disabled:cursor-wait disabled:opacity-65"
                  style={{
                    borderColor: character.accentHex,
                    background: `linear-gradient(90deg, rgba(${character.accentRgb}, 0.55), rgba(${character.accentRgb}, 0.35))`,
                    boxShadow: `0 0 28px -4px rgba(${character.accentRgb}, 0.85)`,
                  }}
                >
                  {submitting ? "Awakening..." : "Accept"}
                </button>
                <button
                  type="button"
                  onClick={handleDecline}
                  className="rounded-full border border-white/25 bg-white/5 px-8 py-3 font-hud text-xs font-bold uppercase tracking-[0.22em] text-slate-200 transition hover:border-white/50 hover:text-white"
                >
                  Decline for Now
                </button>
              </div>
            </motion.div>
          )}

          {stage === "accepted" && (
            <motion.div
              key="accepted"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full border bg-[#060b18]/95 px-7 py-9 backdrop-blur-md sm:px-10"
              style={{
                borderColor: `rgba(${character.accentRgb}, 0.9)`,
                boxShadow: `0 0 65px -8px rgba(${character.accentRgb}, 0.9)`,
              }}
            >
              <Sparkles
                className="mx-auto h-10 w-10"
                style={{ color: character.accentHex }}
                aria-hidden="true"
              />
              <h2 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
                {character.awakeningAcceptLine}
              </h2>
              <p className="mt-3 text-sm text-slate-300">
                {onboardingCompleted
                  ? `Your ${character.name} path is ready. Returning visits go directly to your dashboard.`
                  : `Your ${character.name} path is active. Next, complete Fitness Onboarding so we can tailor your training and nutrition safely.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  router.push(onboardingCompleted ? "/dashboard" : "/onboarding");
                  router.refresh();
                }}
                className="mt-7 inline-flex items-center gap-2 rounded-full border-2 px-8 py-3 font-hud text-xs font-extrabold uppercase tracking-[0.22em] text-white transition hover:brightness-115"
                style={{
                  borderColor: character.accentHex,
                  background: `linear-gradient(90deg, rgba(${character.accentRgb}, 0.55), rgba(${character.accentRgb}, 0.35))`,
                }}
              >
                {onboardingCompleted
                  ? "Enter Dashboard"
                  : "Continue to Fitness Onboarding"}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
