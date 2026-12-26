"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronRight, LayoutGrid } from "lucide-react";
import { ParticleField } from "./ParticleField";

export function LandingContent() {
  return (
    <section className="relative flex min-h-screen h-screen flex-col items-center justify-center overflow-hidden bg-[#03060d]">
      {/* Original generated dark anime-RPG backdrop */}
      <Image
        src="/images/hero-bg.jpg"
        alt="Original silhouetted warriors divided by electric blue light shafts above a lone cloaked athlete standing before a glowing violet portal"
        fill
        priority
        sizes="100vw"
        className="object-cover object-top"
      />

      {/* Atmospheric vignette overlays so silhouettes glow & headline pops */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_72%_52%_at_50%_54%,rgba(5,7,18,0.78)_0%,rgba(4,6,15,0.34)_58%,rgba(3,6,13,0.74)_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-[#03060d] via-[#050714]/65 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#03060d]/85 via-[#03060d]/35 to-transparent"
        aria-hidden="true"
      />

      <ParticleField />

      {/* Centered Hero Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center px-4 pt-16 text-center sm:px-6"
      >
        <h1
          className="hero-glitch-wrapper select-none text-[clamp(2.6rem,7.8vw,6.2rem)] leading-[1.0] tracking-[0.04em]"
          style={{ fontFamily: "var(--font-brush)" }}
        >
          <span
            className="hero-glitch-layer hero-white-glow mr-4 inline-block -skew-x-6 text-[#f8fafc] sm:mr-8"
            data-text="ARE YOU"
          >
            ARE YOU
          </span>
          <span
            className="hero-glitch-layer hero-purple-glow inline-block -skew-x-6 bg-gradient-to-b from-[#e9d5ff] via-[#c084fc] to-[#7c3aed] bg-clip-text text-transparent"
            data-text="STRONG?"
          >
            STRONG?
          </span>
        </h1>

        {/* Flanked horizontal line subtitle */}
        <div className="mt-4 flex w-full max-w-lg items-center justify-center gap-4">
          <span className="h-px flex-1 bg-gradient-to-r from-transparent via-purple-300/60 to-purple-300/80" />
          <p className="font-hud text-xs font-semibold uppercase tracking-[0.42em] text-slate-100/90 sm:text-sm">
            Prove Yourself.
          </p>
          <span className="h-px flex-1 bg-gradient-to-l from-transparent via-purple-300/60 to-purple-300/80" />
        </div>

        <p className="mt-4 text-base font-bold tracking-[0.01em] text-[#f5f8ff] drop-shadow-[0_2px_12px_rgba(3,6,13,0.9)] sm:text-lg">
          Your body. Your arc. Your evolution.
        </p>
        <p className="mt-1.5 max-w-xl text-xs font-medium text-slate-200/85 drop-shadow-[0_2px_10px_rgba(3,6,13,0.9)] sm:text-sm">
          Choose your character. Accept your missions. Train in real life.
          Become stronger.
        </p>

        {/* Primary Hexagonal Glowing CTA + Secondary Pill */}
        <div className="mt-7 flex flex-col items-center gap-3">
          <Link
            href="/register"
            className="hex-cta-outer group relative inline-flex bg-gradient-to-r from-sky-400 via-blue-400 to-purple-400 p-[2px] shadow-[0_0_32px_-4px_rgba(56,189,248,0.85),0_0_46px_-10px_rgba(168,85,247,0.85)] transition duration-200 hover:scale-[1.03] hover:shadow-[0_0_40px_-2px_rgba(56,189,248,0.95),0_0_54px_-6px_rgba(168,85,247,0.95)]"
          >
            <span className="hex-cta-inner inline-flex items-center gap-2 bg-gradient-to-r from-[#0e2a5c]/95 via-[#2a1f6e]/95 to-[#461a7e]/95 px-10 py-3.5 font-hud text-sm font-bold uppercase tracking-[0.22em] text-white transition group-hover:from-[#123775] group-hover:to-[#562099] sm:px-14 sm:text-[15px]">
              Start Your Journey
              <ChevronRight
                className="h-4 w-4 text-sky-200 transition-transform group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </Link>

          <Link
            href="/characters"
            className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-[#070b18]/72 px-7 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-slate-100 backdrop-blur-md transition hover:border-purple-400/70 hover:bg-[#121933]/85"
          >
            Explore Characters
            <LayoutGrid className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
