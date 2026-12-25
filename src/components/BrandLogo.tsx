import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  compact?: boolean;
}

export function BrandLogo({ className, compact = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "group inline-flex items-center gap-3 focus-visible:rounded-sm",
        className,
      )}
      aria-label="ARE YOU STRONG? Home"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center">
        <svg
          viewBox="0 0 40 40"
          className="h-9 w-9 drop-shadow-[0_0_10px_rgba(56,189,248,0.45)] transition-transform duration-300 group-hover:scale-105"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="ays-crest-grad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#38bdf8" />
              <stop offset="100%" stopColor="#a855f7" />
            </linearGradient>
          </defs>
          <polygon
            points="20,2 37,11 37,29 20,38 3,29 3,11"
            fill="rgba(7,13,27,0.9)"
            stroke="url(#ays-crest-grad)"
            strokeWidth="1.8"
          />
          <path
            d="M20 9 L29 27 L24.5 27 L20 17.5 L15.5 27 L11 27 Z"
            fill="url(#ays-crest-grad)"
          />
          <line
            x1="15"
            y1="23.5"
            x2="25"
            y2="23.5"
            stroke="#03060d"
            strokeWidth="1.8"
          />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display text-sm font-bold tracking-[0.18em] text-[#eef6ff] sm:text-[15px]">
          AYS
        </span>
        {!compact && (
          <span className="font-hud text-[10px] font-semibold uppercase tracking-[0.26em] text-sky-300/80">
            Prove Yourself
          </span>
        )}
      </span>
    </Link>
  );
}
