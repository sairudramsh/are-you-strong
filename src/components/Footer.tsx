"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/") return null;

  return (
    <footer className="mt-20 border-t border-sky-400/15 bg-[#03060d]/95">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <BrandLogo />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              You are not here to watch someone else become stronger. You are
              here to become stronger yourself.
            </p>
            <p className="mt-3 font-hud text-xs font-semibold uppercase tracking-[0.22em] text-sky-300/80">
              Your Body. Your Arc. Your Evolution.
            </p>
          </div>

          <div>
            <h2 className="font-hud text-xs font-bold uppercase tracking-[0.22em] text-slate-200">
              Platform
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/characters" className="transition hover:text-sky-300">
                  Characters
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition hover:text-sky-300">
                  About & Safety
                </Link>
              </li>
              <li>
                <Link href="/register" className="transition hover:text-sky-300">
                  Register
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition hover:text-sky-300">
                  Login
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="font-hud text-xs font-bold uppercase tracking-[0.22em] text-slate-200">
              Legal & Safety
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li>
                <Link href="/privacy" className="transition hover:text-sky-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition hover:text-sky-300">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex items-start gap-3 border border-amber-400/20 bg-amber-500/5 px-4 py-3 text-xs leading-relaxed text-amber-100/80">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <p>
            <strong className="font-semibold text-amber-200">
              Not affiliated notice:
            </strong>{" "}
            ARE YOU STRONG? (AYS) is an independent fitness web app and is not
            affiliated with, endorsed by, or sponsored by any anime studio,
            publisher, or copyright holder. Character names are used as thematic
            training inspirations only; verify artwork licensing before public
            or commercial launch. AYS is designed for adults 18+ and provides
            educational fitness guidance, not medical advice.
          </p>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-slate-800/80 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} ARE YOU STRONG? (AYS). v1.0 Release.</p>
          <p className="font-hud uppercase tracking-[0.18em]">
            Tagline: Prove Yourself
          </p>
        </div>
      </div>
    </footer>
  );
}
