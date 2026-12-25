import Link from "next/link";
import { ArrowLeft, Database, KeyRound, Lock } from "lucide-react";
import { getPublicEnvStatus } from "@/lib/env";
import { HoloPanel } from "./HoloPanel";

interface AuthPendingPanelProps {
  title: string;
  subtitle: string;
  actionLabel: string;
  alternateHref: string;
  alternateLabel: string;
}

/**
 * Honest Phase 1 auth shell. Per AGENTS.md: never pretend persistence works
 * or ship fake login/register buttons when Supabase credentials are missing.
 */
export function AuthPendingPanel({
  title,
  subtitle,
  actionLabel,
  alternateHref,
  alternateLabel,
}: AuthPendingPanelProps) {
  const env = getPublicEnvStatus();

  return (
    <div className="mx-auto flex max-w-lg flex-col justify-center px-4 py-16 sm:px-6 sm:py-24">
      <HoloPanel className="p-7 sm:p-9">
        <div className="inline-flex items-center gap-2 border border-amber-400/40 bg-amber-500/10 px-3 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-amber-200">
          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
          Phase 2 Activation Required
        </div>

        <h1 className="mt-5 font-display text-2xl font-bold uppercase tracking-[0.06em] text-[#eef6ff]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">
          {subtitle}
        </p>

        <div className="mt-6 border border-sky-400/20 bg-[#050a16]/85 p-4 text-xs leading-relaxed text-slate-300">
          <div className="flex items-center gap-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-sky-300">
            <Database className="h-4 w-4" aria-hidden="true" />
            Supabase Status
          </div>
          {env.supabaseConfigured ? (
            <p className="mt-2 text-emerald-300">
              Public Supabase environment variables are detected. Phase 2
              migrations, RLS policies, and auth handlers are the next build
              step before enabling live {actionLabel.toLowerCase()}.
            </p>
          ) : (
            <>
              <p className="mt-2 text-slate-300">
                Real authentication is intentionally disabled in Phase 1 until
                Supabase credentials are added to <code className="text-sky-200">.env.local</code>{" "}
                (never pasted in chat) and Phase 2 migrations run:
              </p>
              <ul className="mt-2.5 space-y-1 font-mono text-[11px] text-amber-200">
                {env.missingVars.map((name) => (
                  <li key={name} className="flex items-center gap-1.5">
                    <KeyRound className="h-3 w-3 shrink-0" aria-hidden="true" />
                    {name}
                  </li>
                ))}
                <li className="flex items-center gap-1.5 text-slate-400">
                  <KeyRound className="h-3 w-3 shrink-0" aria-hidden="true" />
                  SUPABASE_SERVICE_ROLE_KEY (server-only)
                </li>
              </ul>
            </>
          )}
        </div>

        <button
          type="button"
          disabled
          aria-disabled="true"
          className="mt-6 w-full cursor-not-allowed border border-slate-700 bg-slate-900/70 py-3 font-hud text-xs font-bold uppercase tracking-[0.22em] text-slate-500"
        >
          {actionLabel} (Unlocks in Phase 2)
        </button>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-sky-400/15 pt-4 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-hud font-semibold uppercase tracking-[0.16em] text-slate-300 transition hover:text-sky-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back Home
          </Link>
          <Link
            href={alternateHref}
            className="font-hud font-semibold uppercase tracking-[0.16em] text-sky-300 transition hover:text-sky-200"
          >
            {alternateLabel}
          </Link>
        </div>
      </HoloPanel>
    </div>
  );
}
