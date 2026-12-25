import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { HoloPanel } from "../HoloPanel";

interface AuthFormShellProps {
  badge: string;
  title: string;
  subtitle: string;
  alternateHref: string;
  alternateLabel: string;
  children: ReactNode;
}

export const AUTH_INPUT_CLASS =
  "mt-1.5 w-full rounded-sm border border-sky-400/25 bg-[#040814]/90 px-3.5 py-2.5 text-sm text-[#eef6ff] placeholder:text-slate-500 transition focus:border-purple-400 focus:outline-none focus:ring-1 focus:ring-purple-400/60";

export const AUTH_SUBMIT_CLASS =
  "w-full rounded-full border border-purple-300/70 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 py-3 font-hud text-xs font-extrabold uppercase tracking-[0.22em] text-white shadow-[0_0_24px_-4px_rgba(147,51,234,0.9)] transition hover:brightness-115 disabled:cursor-wait disabled:opacity-60";

export function AuthFormShell({
  badge,
  title,
  subtitle,
  alternateHref,
  alternateLabel,
  children,
}: AuthFormShellProps) {
  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14 sm:px-6 sm:py-20">
      <HoloPanel className="p-7 sm:p-9">
        <span className="inline-flex items-center border border-purple-400/45 bg-purple-500/15 px-3 py-1 font-hud text-[11px] font-bold uppercase tracking-[0.22em] text-purple-200">
          {badge}
        </span>

        <h1 className="mt-4 font-display text-2xl font-extrabold uppercase tracking-[0.06em] text-[#eef6ff]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{subtitle}</p>

        <div className="mt-6">{children}</div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-hud font-semibold uppercase tracking-[0.16em] text-slate-300 transition hover:text-sky-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Home
          </Link>
          <Link
            href={alternateHref}
            className="font-hud font-semibold uppercase tracking-[0.16em] text-purple-300 transition hover:text-purple-200"
          >
            {alternateLabel}
          </Link>
        </div>
      </HoloPanel>
    </div>
  );
}
