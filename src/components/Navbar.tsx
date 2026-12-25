"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SoundToggle } from "./SoundToggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/#how-it-works", label: "How It Works" },
  { href: "/characters", label: "Characters" },
  { href: "/about", label: "About" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-sky-400/15 bg-[#03060d]/82 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href !== "/#how-it-works" && pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "font-hud text-sm font-semibold uppercase tracking-[0.16em] transition",
                  active
                    ? "text-sky-300"
                    : "text-slate-300 hover:text-sky-200",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <SoundToggle />
          <Link
            href="/login"
            className="border border-sky-400/25 px-4 py-2 font-hud text-xs font-semibold uppercase tracking-[0.18em] text-slate-200 transition hover:border-sky-400/60 hover:text-sky-200"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="border border-sky-400/70 bg-gradient-to-r from-sky-500/25 to-purple-600/30 px-4 py-2 font-hud text-xs font-bold uppercase tracking-[0.18em] text-[#eef6ff] shadow-[0_0_22px_-8px_rgba(56,189,248,0.85)] transition hover:from-sky-500/40 hover:to-purple-600/45"
          >
            Start Journey
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <SoundToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center border border-sky-400/25 bg-[#081022]/90 text-slate-200 transition hover:border-sky-400/60"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-sky-400/15 bg-[#050a16]/98 px-4 pb-6 pt-4 lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="border border-transparent px-3 py-2.5 font-hud text-sm font-semibold uppercase tracking-[0.16em] text-slate-200 transition hover:border-sky-400/25 hover:bg-sky-500/5 hover:text-sky-200"
              >
                {link.label}
              </Link>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-sky-400/15 pt-4">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="border border-sky-400/30 py-2.5 text-center font-hud text-xs font-semibold uppercase tracking-[0.18em] text-slate-200"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="border border-sky-400/70 bg-gradient-to-r from-sky-500/30 to-purple-600/35 py-2.5 text-center font-hud text-xs font-bold uppercase tracking-[0.18em] text-[#eef6ff]"
              >
                Start Journey
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
