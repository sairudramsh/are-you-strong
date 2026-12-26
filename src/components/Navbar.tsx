"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Menu, User, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { SoundToggle } from "./SoundToggle";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/characters", label: "Characters" },
  { href: "/dashboard/workouts", label: "Training" },
  { href: "/about#principles", label: "Features" },
  { href: "/about", label: "About" },
] as const;

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotifOpen(false);
        setMobileOpen(false);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  return (
    <header
      className={cn(
        "z-50 transition-colors duration-300",
        isHome ? "fixed inset-x-0 top-0" : "sticky top-0",
        isHome && !scrolled
          ? "bg-gradient-to-b from-[#03060d]/85 via-[#03060d]/40 to-transparent"
          : "border-b border-purple-400/20 bg-[#040711]/90 backdrop-blur-xl",
      )}
    >
      <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1.5 lg:flex"
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : !link.href.includes("#") && pathname === link.href;
            return (
              <Link
                key={link.label}
                href={link.href}
                className={cn(
                  "rounded-full px-4 py-2 font-hud text-[13px] font-bold uppercase tracking-[0.16em] transition",
                  active
                    ? "border border-purple-400/85 bg-gradient-to-r from-purple-600/45 to-violet-600/45 text-white shadow-[0_0_22px_-6px_rgba(168,85,247,0.95)]"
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
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-expanded={notifOpen}
              aria-label="System notifications"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080e1f]/65 text-slate-200 backdrop-blur-md transition hover:border-purple-400/70 hover:text-purple-200"
            >
              <Bell className="h-4 w-4" aria-hidden="true" />
            </button>
            {notifOpen && (
              <div className="holo-panel absolute right-0 top-12 w-72 p-4 text-xs text-slate-300">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <span className="font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-purple-200">
                    System Alerts
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-slate-400 hover:text-white"
                    aria-label="Close notifications"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <p className="mt-3 leading-relaxed text-slate-300">
                  Signed-in players can view verified daily quests, XP, rank,
                  Health &amp; Recovery check-ins, and nutrition targets inside
                  the dashboard.
                </p>
              </div>
            )}
          </div>
          <Link
            href="/login"
            aria-label="Profile and sign in"
            title="Profile / Sign In"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-purple-300/60 bg-gradient-to-r from-violet-600/80 to-purple-600/80 text-white shadow-[0_0_20px_-5px_rgba(168,85,247,0.9)] transition hover:brightness-115"
          >
            <User className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <SoundToggle />
          <Link
            href="/login"
            aria-label="Profile and sign in"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-purple-300/50 bg-purple-600/40 text-white"
          >
            <User className="h-4 w-4" aria-hidden="true" />
          </Link>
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
                  : !link.href.includes("#") && pathname === link.href;
              return (
                <Link
                  key={link.label}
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
