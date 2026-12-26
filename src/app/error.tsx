"use client";

import Link from "next/link";
import { AlertTriangle, RotateCcw } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-2xl items-center justify-center px-4 py-16">
      <div className="holo-panel w-full p-8 text-center sm:p-10">
        <AlertTriangle
          className="mx-auto h-10 w-10 text-amber-300"
          aria-hidden="true"
        />
        <p className="mt-4 font-hud text-xs font-bold uppercase tracking-[0.26em] text-amber-300">
          System Interrupted
        </p>
        <h1 className="mt-2 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-slate-100 sm:text-3xl">
          Something Went Wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-300">
          An unexpected error interrupted this screen. Your saved progress and
          health records remain protected in the database.
        </p>
        {error.digest && (
          <p className="mt-3 font-mono text-xs text-slate-500">
            Reference: {error.digest}
          </p>
        )}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 px-6 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-white transition hover:brightness-110"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Try Again
          </button>
          <Link
            href="/"
            className="rounded-full border border-white/25 px-6 py-2.5 font-hud text-xs font-bold uppercase tracking-[0.2em] text-slate-100 transition hover:border-sky-400/70"
          >
            Return Home
          </Link>
        </div>
      </div>
    </section>
  );
}
