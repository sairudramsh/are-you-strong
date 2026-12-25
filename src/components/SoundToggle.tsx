"use client";

import { useSyncExternalStore } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { isSoundEnabled, playSystemSound, setSoundEnabled } from "@/lib/sound";
import { cn } from "@/lib/utils";

interface SoundToggleProps {
  className?: string;
}

const listeners = new Set<() => void>();

function subscribe(callback: () => void) {
  listeners.add(callback);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === "ays_sound_enabled") callback();
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", handleStorage);
  };
}

function getSnapshot() {
  return isSoundEnabled();
}

function getServerSnapshot() {
  return false;
}

export function SoundToggle({ className }: SoundToggleProps) {
  const enabled = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  function handleToggle() {
    const next = !enabled;
    setSoundEnabled(next);
    listeners.forEach((listener) => listener());
    if (next) {
      playSystemSound("notify", true);
    }
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={enabled}
      aria-label={
        enabled
          ? "Disable system sound effects"
          : "Enable system sound effects"
      }
      title={enabled ? "System SFX: On" : "System SFX: Off"}
      className={cn(
        "inline-flex items-center gap-1.5 border border-sky-400/25 bg-[#081022]/80 px-2.5 py-1.5 font-hud text-xs font-semibold uppercase tracking-[0.14em] text-slate-300 transition hover:border-sky-400/60 hover:text-sky-200",
        enabled &&
          "border-sky-400/60 text-sky-300 shadow-[0_0_16px_-6px_rgba(56,189,248,0.65)]",
        className,
      )}
    >
      {enabled ? (
        <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
      ) : (
        <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
      )}
      <span className="hidden sm:inline">{enabled ? "SFX ON" : "SFX OFF"}</span>
    </button>
  );
}
