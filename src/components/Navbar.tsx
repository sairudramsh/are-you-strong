"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, User, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SoundToggle } from "./SoundToggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/characters", label: "Characters" },
  { href: "/#features", label: "Features" },
  { href: "/about", label: "About" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "z-50 transition-colors duration-300",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        isHome && !scrolled
          ? "bg-gradient-to-b from-[#03060d]/85 via-[#03060d]/40 to-transparent"
          : "border-b border-purple-400/20 bg-[#040711]/88 backdrop-blur-xl",
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : link.href !== "/#features" && pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-full px-5 py-2 font-hud text-[13px] font-bold uppercase tracking-[0.16em] transition",
                  active
                    ? "border border-purple-400/80 bg-gradient-to-r from-purple-600/45 to-violet-600/45 text-white shadow-[0_0_22px_-6px_rgba(168,85,247,0.95)]"
                    : "border border-transparent text-slate-200/90 hover:border-white/15 hover:bg-white/5 hover:text-white",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          <SoundToggle />
          <Link
            href="/login"
            className="rounded-full border border-white/30 bg-[#070b18]/65 px-5 py-2 font-hud text-[13px] font-bold uppercase tracking-[0.16em] text-slate-100 backdrop-blur-md transition hover:border-sky-300/70 hover:bg-white/10"
          >
            Login
          </Link>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 rounded-full border border-purple-300/60 bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 px-5 py-2 font-hud text-[13px] font-bold uppercase tracking-[0.16em] text-white shadow-[0_0_24px_-4px_rgba(147,51,234,0.95)] transition hover:brightness-115"
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            Sign Up
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <SoundToggle />
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#080e1f]/80 text-slate-100 backdrop-blur-md transition hover:border-purple-400/70"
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
        <div className="border-t border-purple-400/20 bg-[#050814]/97 px-4 pb-6 pt-4 backdrop-blur-xl lg:hidden">
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : link.href !== "/#features" && pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "rounded-full px-4 py-2.5 font-hud text-sm font-bold uppercase tracking-[0.16em] transition",
                    active
                      ? "border border-purple-400/75 bg-purple-600/35 text-white"
                      : "text-slate-200 hover:bg-white/5 hover:text-white",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-3 border-t border-white/10 pt-4">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-full border border-white/30 py-2.5 text-center font-hud text-xs font-bold uppercase tracking-[0.18em] text-slate-100"
              >
                Login
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-purple-600 py-2.5 text-center font-hud text-xs font-bold uppercase tracking-[0.18em] text-white"
              >
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                Sign Up
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
