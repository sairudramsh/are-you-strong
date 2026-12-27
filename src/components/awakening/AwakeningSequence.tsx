"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, RotateCcw, Sparkles } from "lucide-react";
import { acceptAwakeningAction } from "@/app/onboarding/actions";
import type { CharacterProfile } from "@/lib/characters";
import { playSystemSound } from "@/lib/sound";
import { ParticleField } from "../ParticleField";
import { cn } from "@/lib/utils";

interface AwakeningSequenceProps {
  character: CharacterProfile;
  onboardingCompleted?: boolean;
}

/** Exact awakening quotes matching the owner-supplied character awakening sheet. */
const AWAKENING_QUOTES: Record<string, string> = {
  "baki-hanma": "The stronger you get, the more you realize there's no limit.",
  "toji-fushiguro": "No cursed energy. No excuses. Only results.",
  saitama: "It's simple... Train. Be consistent. Get stronger.",
  "roronoa-zoro":
    "Discipline, endurance, and the will to never give up. That's the path.",
  "izuku-midoriya":
    "I may not be the strongest yet, but I will keep training until I can be.",
  "mikasa-ackerman": "Strength isn't a gift... It's a choice you make every day.",
  "maki-zenin": "Be strong. Even without a perfect gift, you can reach the top.",
  "nobara-kugisaki":
    "I'm not here to be weak. I'm here to get stronger on my own terms.",
  "erza-scarlet":
    "A true warrior forges their strength through discipline and pain.",
  "android-18": "Strength, balance, and control. That's what makes you strong.",
  "yor-forger":
    "Grace, speed, and power... You can be gentle and still be strong.",
  tsunade:
    "Strength isn't just in your fists, but in your will to stand up again and again.",
  "rukia-kuchiki": "Discipline, focus, and steady growth... That is true strength.",
};

/** Corner filigree ornament for Sung Jin-Woo's Solo Leveling Notice window. */
function CornerFiligree({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={cn("pointer-events-none h-11 w-11 text-sky-300/95 sm:h-14 sm:w-14", className)}
    >
      <path
        d="M4 58V18C4 10 10 4 18 4H58"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <path
        d="M10 46V20C10 14 14 10 20 10H46"
        stroke="#7dd3fc"
        strokeWidth="1.2"
        strokeOpacity="0.65"
      />
      <path
        d="M4 22C12 22 14 16 14 10C14 6 10 4 4 4C4 10 6 14 10 14C16 14 22 12 22 4"
        fill="rgba(125,211,252,0.28)"
        stroke="#e0f2fe"
        strokeWidth="1.1"
      />
      <circle cx="11" cy="11" r="2.2" fill="#e0f2fe" />
      <path d="M4 34C9 31 9 25 4 22" stroke="#bae6fd" strokeWidth="1.2" />
      <path d="M34 4C31 9 25 9 22 4" stroke="#bae6fd" strokeWidth="1.2" />
    </svg>
  );
}

/** Top centerpiece winged crest for Sung Jin-Woo's Notice window. */
function TopCrest() {
  return (
    <svg
      viewBox="0 0 260 56"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none mx-auto h-10 w-52 text-sky-200 drop-shadow-[0_0_12px_rgba(56,189,248,0.85)] sm:h-12 sm:w-64"
    >
      <path
        d="M130 6L142 24L130 38L118 24L130 6Z"
        fill="rgba(186,230,253,0.35)"
        stroke="#e0f2fe"
        strokeWidth="1.8"
      />
      <path d="M130 14L135 24L130 31L125 24L130 14Z" fill="#e0f2fe" />
      <path
        d="M118 24C98 24 84 12 62 18C44 23 30 14 14 22C28 24 44 31 64 26C86 20 98 34 118 29"
        fill="rgba(125,211,252,0.22)"
        stroke="#bae6fd"
        strokeWidth="1.4"
      />
      <path
        d="M142 24C162 24 176 12 198 18C216 23 230 14 246 22C232 24 216 31 196 26C174 20 162 34 142 29"
        fill="rgba(125,211,252,0.22)"
        stroke="#bae6fd"
        strokeWidth="1.4"
      />
      <path d="M40 34C68 38 96 34 118 39" stroke="#7dd3fc" strokeWidth="1" strokeOpacity="0.7" />
      <path d="M220 34C192 38 164 34 142 39" stroke="#7dd3fc" strokeWidth="1" strokeOpacity="0.7" />
    </svg>
  );
}

/** Corner-bracketed holographic button for Sung Jin-Woo's Notice window. */
function NoticeBracketButton({
  children,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="group relative inline-flex h-12 min-w-[144px] items-center justify-center border border-sky-400/25 bg-[linear-gradient(180deg,rgba(24,52,96,0.65)_0%,rgba(12,26,56,0.8)_100%)] px-8 text-base font-bold tracking-wide text-white shadow-[inset_0_0_18px_rgba(56,189,248,0.18)] transition hover:border-sky-300/70 hover:shadow-[inset_0_0_24px_rgba(56,189,248,0.34),0_0_20px_-4px_rgba(56,189,248,0.65)] active:scale-[0.98] disabled:cursor-wait disabled:opacity-65"
    >
      {/* 4 sharp corner brackets matching the exact reference */}
      <span className="pointer-events-none absolute -left-[1px] -top-[1px] h-2.5 w-2.5 border-l-2 border-t-2 border-sky-300/90 transition group-hover:border-sky-100" />
      <span className="pointer-events-none absolute -right-[1px] -top-[1px] h-2.5 w-2.5 border-r-2 border-t-2 border-sky-300/90 transition group-hover:border-sky-100" />
      <span className="pointer-events-none absolute -bottom-[1px] -left-[1px] h-2.5 w-2.5 border-b-2 border-l-2 border-sky-300/90 transition group-hover:border-sky-100" />
      <span className="pointer-events-none absolute -bottom-[1px] -right-[1px] h-2.5 w-2.5 border-b-2 border-r-2 border-sky-300/90 transition group-hover:border-sky-100" />
      {children}
    </button>
  );
}

/**
 * Character-specific Awakening Quest sequence with live countdown & holographic wobble:
 * - Sung Jin-Woo: exact Solo Leveling ornate blue "Notice" window with 5-second countdown.
 * - All 13 other characters: wide split awakening banner with sliced portrait, live 10-second ring,
 *   exact quote, wobbling projection effect, and glowing green YES / red NO controls.
 * - Declining or timer expiry ALWAYS carries zero penalty.
 */
export function AwakeningSequence({
  character,
  onboardingCompleted = false,
}: AwakeningSequenceProps) {
  const router = useRouter();
  const isJinWoo = character.slug === "sung-jin-woo";
  const initialSeconds = isJinWoo ? 5 : 10;

  const [stage, setStage] = useState<"prompt" | "accepted">("prompt");
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (stage !== "prompt" || secondsLeft <= 0) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        const next = prev > 0 ? prev - 1 : 0;
        if (next > 0) {
          playSystemSound(next <= 3 ? "urgentTick" : "tick");
        }
        return next;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [stage, secondsLeft]);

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
      playSystemSound("rankUp");
      setStage("accepted");
    } finally {
      setSubmitting(false);
    }
  }

  function handleDecline() {
    // Zero penalty: return cleanly to dashboard preview with option to accept later.
    router.push("/dashboard");
  }

  const isUrgent = stage === "prompt" && secondsLeft > 0 && secondsLeft <= 3;
  const expired = stage === "prompt" && secondsLeft === 0;
  const quote =
    AWAKENING_QUOTES[character.slug] ?? character.awakeningLines.join(" ");

  // SVG countdown ring geometry for non-Jin-Woo characters
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, secondsLeft / initialSeconds);
  const strokeDashoffset = circumference * (1 - progress);

  return (
    <section
      className="relative flex min-h-[calc(100vh-76px)] flex-col items-center justify-center overflow-hidden bg-[#02050d] px-4 py-10 sm:py-14"
      aria-live="polite"
    >
      {/* Ambient aura */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: isJinWoo
            ? "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(14, 165, 233, 0.22) 0%, rgba(15, 23, 42, 0.35) 55%, transparent 80%)"
            : `radial-gradient(ellipse 70% 55% at 50% 50%, rgba(${character.accentRgb}, 0.26) 0%, transparent 74%)`,
        }}
        aria-hidden="true"
      />
      <ParticleField />

      <AnimatePresence mode="wait">
        {stage === "accepted" ? (
          <motion.div
            key="accepted"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative z-10 w-full max-w-xl rounded-sm border bg-[#071024]/95 px-7 py-10 text-center backdrop-blur-md sm:px-10"
            style={{
              borderColor: isJinWoo ? "#38bdf8" : `rgba(${character.accentRgb}, 0.9)`,
              boxShadow: isJinWoo
                ? "0 0 65px -8px rgba(56,189,248,0.85)"
                : `0 0 65px -8px rgba(${character.accentRgb}, 0.9)`,
            }}
          >
            <Sparkles
              className="mx-auto h-10 w-10"
              style={{ color: isJinWoo ? "#38bdf8" : character.accentHex }}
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
                borderColor: isJinWoo ? "#38bdf8" : character.accentHex,
                background: isJinWoo
                  ? "linear-gradient(90deg, rgba(14,165,233,0.55), rgba(37,99,235,0.45))"
                  : `linear-gradient(90deg, rgba(${character.accentRgb}, 0.55), rgba(${character.accentRgb}, 0.35))`,
              }}
            >
              {onboardingCompleted
                ? "Enter Dashboard"
                : "Continue to Fitness Onboarding"}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </motion.div>
        ) : isJinWoo ? (
          /* =============================================================
             SUNG JIN-WOO — EXACT SOLO LEVELING "NOTICE" AWAKENING WINDOW
             ============================================================= */
          <motion.div
            key="jinwoo-notice"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative z-10 w-full max-w-[540px]"
          >
            <div
              className={cn(
                "relative rounded-sm border-2 border-sky-300/75 bg-[linear-gradient(180deg,rgba(15,29,60,0.96)_0%,rgba(12,21,46,0.98)_55%,rgba(16,32,68,0.96)_100%)] px-6 pb-9 pt-6 text-center shadow-[0_0_55px_-8px_rgba(56,189,248,0.75),inset_0_0_48px_rgba(14,165,233,0.22)] sm:px-10 sm:pb-11 sm:pt-7",
                isUrgent ? "animate-ays-wobble-urgent" : "animate-ays-wobble",
              )}
            >
              {/* Subtle inner glass border */}
              <div
                className="pointer-events-none absolute inset-2 border border-sky-400/25"
                aria-hidden="true"
              />

              {/* Ornate Corner Filigrees */}
              <CornerFiligree className="absolute -left-2 -top-2" />
              <CornerFiligree className="absolute -right-2 -top-2 -scale-x-100" />
              <CornerFiligree className="absolute -bottom-2 -left-2 -scale-y-100" />
              <CornerFiligree className="absolute -bottom-2 -right-2 -scale-x-100 -scale-y-100" />

              {/* Top winged crest overlapping top border */}
              <div className="relative -mt-10 mb-1 sm:-mt-12">
                <TopCrest />
              </div>

              <h1 className="text-2xl font-extrabold tracking-wide text-white drop-shadow-[0_0_16px_rgba(186,230,253,0.55)] sm:text-[32px]">
                Notice
              </h1>

              {/* Glowing hairline divider with center diamond */}
              <div className="relative mx-auto my-4 flex w-[84%] items-center justify-center">
                <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-sky-300/65 to-sky-200/90" />
                <span className="mx-2 h-1.5 w-1.5 rotate-45 bg-sky-200 shadow-[0_0_8px_#bae6fd]" />
                <span className="h-[1px] flex-1 bg-gradient-to-l from-transparent via-sky-300/65 to-sky-200/90" />
              </div>

              <div className="mt-5 space-y-1 text-lg font-bold leading-snug text-white sm:text-[21px]">
                <p>If you refuse to accept, your heart will</p>
                <p>stop beating in</p>
                <p
                  className={cn(
                    "pt-0.5 text-xl font-extrabold tabular-nums transition-colors sm:text-2xl",
                    isUrgent
                      ? "text-[#ff7828] drop-shadow-[0_0_18px_rgba(251,146,60,0.95)]"
                      : "text-[#fb923c] drop-shadow-[0_0_12px_rgba(251,146,60,0.75)]",
                  )}
                >
                  {secondsLeft} {secondsLeft === 1 ? "second" : "seconds"}.
                </p>
              </div>

              <p className="mt-7 text-base font-bold text-white sm:text-xl">
                Would you like to accept?
              </p>

              {expired && (
                <p className="mt-3 text-xs font-medium text-sky-200/90">
                  Countdown ended — fictional drama only, zero penalty. You can
                  still accept or decline below.
                </p>
              )}

              {error && (
                <p
                  role="alert"
                  className="mt-4 border border-rose-400/40 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200"
                >
                  {error}
                </p>
              )}

              <div className="mt-7 flex flex-wrap items-center justify-center gap-5 sm:gap-8">
                <NoticeBracketButton
                  disabled={submitting}
                  onClick={() => void handleAccept()}
                >
                  {submitting ? "Awakening..." : "Accept"}
                </NoticeBracketButton>
                <NoticeBracketButton onClick={handleDecline}>
                  Decline
                </NoticeBracketButton>
              </div>

              {expired && (
                <button
                  type="button"
                  onClick={() => setSecondsLeft(initialSeconds)}
                  className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-sky-300/80 transition hover:text-sky-100"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  Replay Countdown
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          /* =============================================================
             ALL 13 OTHER CHARACTERS — SPLIT HOLOGRAPHIC AWAKENING PANEL
             ============================================================= */
          <motion.div
            key={`awake-${character.slug}`}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="relative z-10 w-full max-w-4xl"
          >
            <div
              className={cn(
                "relative grid overflow-hidden rounded-md border-2 bg-[#040711]/95 md:grid-cols-12",
                isUrgent ? "animate-ays-wobble-urgent" : "animate-ays-wobble",
              )}
              style={{
                borderColor: `rgba(${character.accentRgb}, 0.88)`,
                boxShadow: `0 0 55px -8px rgba(${character.accentRgb}, 0.72), inset 0 0 36px rgba(${character.accentRgb}, 0.14)`,
              }}
            >
              {/* Left portrait panel (cropped clean artwork from owner's sheet) */}
              <div className="relative h-64 w-full overflow-hidden md:col-span-6 md:h-auto md:min-h-[380px]">
                <Image
                  src={`/images/awakening/${character.slug}.jpg`}
                  alt={`${character.name} awakening portrait`}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 480px"
                  className="object-cover object-top"
                />
                {/* Smooth fade into right holographic HUD */}
                <div
                  className="pointer-events-none absolute inset-0 hidden bg-gradient-to-r from-transparent via-transparent to-[#040711] md:block"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040711] via-transparent to-transparent md:hidden"
                  aria-hidden="true"
                />
              </div>

              {/* Right live holographic HUD */}
              <div className="relative flex flex-col justify-between bg-[#040711] px-6 py-7 text-center md:col-span-6 md:px-8 md:py-8">
                {/* Ambient corner glow */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-30"
                  style={{
                    background: `radial-gradient(ellipse 80% 70% at 85% 20%, rgba(${character.accentRgb}, 0.45), transparent 65%)`,
                  }}
                  aria-hidden="true"
                />

                <div className="relative z-10">
                  {/* SYSTEM / CHARACTER AWAKENING header */}
                  <p className="font-hud text-xs font-extrabold uppercase tracking-[0.28em] text-white">
                    System
                  </p>
                  <div className="mt-1 flex items-center justify-center gap-2.5">
                    <span
                      className="h-[1px] flex-1"
                      style={{
                        background: `linear-gradient(90deg, transparent, rgba(${character.accentRgb}, 0.85))`,
                      }}
                    />
                    <span className="font-hud text-[11px] font-bold uppercase tracking-[0.22em] text-slate-200">
                      Character Awakening
                    </span>
                    <span
                      className="h-[1px] flex-1"
                      style={{
                        background: `linear-gradient(270deg, transparent, rgba(${character.accentRgb}, 0.85))`,
                      }}
                    />
                  </div>

                  {/* Character name & anime title */}
                  <h1 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-white sm:text-3xl">
                    {character.name}
                  </h1>
                  <p
                    className="mt-1 font-hud text-xs font-bold uppercase tracking-[0.26em]"
                    style={{ color: character.accentHex }}
                  >
                    {character.franchise}
                  </p>

                  {/* Middle row: exact quote + live animated 10-second SVG ring */}
                  <div className="mt-6 flex items-center justify-between gap-4 text-left">
                    <p className="flex-1 text-sm italic leading-relaxed text-slate-100 sm:text-[15px]">
                      &ldquo;{quote}&rdquo;
                    </p>

                    <div className="relative h-24 w-24 shrink-0">
                      <svg
                        viewBox="0 0 96 96"
                        className="h-full w-full -rotate-90"
                        aria-hidden="true"
                      >
                        <circle
                          cx="48"
                          cy="48"
                          r={radius}
                          fill="rgba(4,7,17,0.85)"
                          stroke="rgba(255,255,255,0.12)"
                          strokeWidth="6"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r={radius}
                          fill="none"
                          stroke={isUrgent ? "#f43f5e" : character.accentHex}
                          strokeWidth="6"
                          strokeLinecap="round"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          className="transition-[stroke-dashoffset,stroke] duration-700 ease-linear"
                          style={{
                            filter: `drop-shadow(0 0 8px ${
                              isUrgent ? "#f43f5e" : character.accentHex
                            })`,
                          }}
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-display text-2xl font-extrabold leading-none tabular-nums text-white">
                          {secondsLeft}
                        </span>
                        <span className="mt-0.5 font-hud text-[9px] font-bold uppercase tracking-[0.16em] text-slate-300">
                          {secondsLeft === 1 ? "Second" : "Seconds"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-7">
                  <p className="font-hud text-sm font-extrabold uppercase tracking-[0.22em] text-white">
                    Accept This Path?
                  </p>

                  {expired && (
                    <p className="mt-2 text-xs text-slate-300">
                      Timer ended — take your time, zero penalty.
                    </p>
                  )}

                  {error && (
                    <p
                      role="alert"
                      className="mt-3 border border-rose-400/40 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200"
                    >
                      {error}
                    </p>
                  )}

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={() => void handleAccept()}
                      className="rounded-md border-2 border-emerald-400 bg-emerald-500/20 py-2.5 font-hud text-base font-extrabold uppercase tracking-[0.2em] text-white shadow-[0_0_24px_-4px_rgba(52,211,153,0.85),inset_0_0_16px_rgba(52,211,153,0.35)] transition hover:bg-emerald-500/35 disabled:cursor-wait disabled:opacity-65"
                    >
                      {submitting ? "..." : "YES"}
                    </button>
                    <button
                      type="button"
                      onClick={handleDecline}
                      className="rounded-md border-2 border-rose-500 bg-rose-500/20 py-2.5 font-hud text-base font-extrabold uppercase tracking-[0.2em] text-white shadow-[0_0_24px_-4px_rgba(244,63,94,0.85),inset_0_0_16px_rgba(244,63,94,0.35)] transition hover:bg-rose-500/35"
                    >
                      NO
                    </button>
                  </div>

                  {expired && (
                    <button
                      type="button"
                      onClick={() => setSecondsLeft(initialSeconds)}
                      className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 transition hover:text-white"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      Replay Countdown
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
