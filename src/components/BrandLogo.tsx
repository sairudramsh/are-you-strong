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
        "group inline-flex flex-col leading-none focus-visible:rounded-sm",
        className,
      )}
      aria-label="ARE YOU STRONG? Home"
    >
      <span className="inline-flex items-start gap-1">
        <span className="font-display text-2xl font-extrabold italic tracking-[0.06em] text-[#f5f8ff] drop-shadow-[0_0_14px_rgba(168,85,247,0.45)] transition group-hover:text-sky-100">
          AYS
        </span>
        <svg
          viewBox="0 0 18 14"
          className="mt-0.5 h-3 w-3.5 text-purple-300 drop-shadow-[0_0_6px_rgba(168,85,247,0.9)]"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M2 11 L4 4 L9 8 L14 4 L16 11 Z" />
        </svg>
      </span>
      {!compact && (
        <span className="mt-0.5 font-hud text-[9.5px] font-bold uppercase tracking-[0.22em] text-slate-200/85">
          Are You Strong?
        </span>
      )}
    </Link>
  );
}
