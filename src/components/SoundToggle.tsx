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
  return true;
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
      data-sound="none"
      onClick={handleToggle}
      aria-pressed={enabled}
      aria-label={
        enabled
          ? "Disable system sound effects"
          : "Enable system sound effects"
      }
      title={enabled ? "System SFX: On" : "System SFX: Off"}
      className={cn(
        "inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#080e1f]/65 text-slate-300 backdrop-blur-md transition hover:border-purple-400/60 hover:text-purple-200",
        enabled &&
          "border-purple-400/70 bg-purple-500/20 text-purple-200 shadow-[0_0_18px_-5px_rgba(168,85,247,0.85)]",
        className,
      )}
    >
      {enabled ? (
        <Volume2 className="h-4 w-4" aria-hidden="true" />
      ) : (
        <VolumeX className="h-4 w-4" aria-hidden="true" />
      )}
    </button>
  );
}
