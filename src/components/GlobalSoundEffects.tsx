"use client";

import { useEffect } from "react";
import { playSystemSound, type SystemSound } from "@/lib/sound";

const VALID_SOUNDS = new Set<SystemSound>([
  "tap",
  "pop",
  "hover",
  "click",
  "switch",
  "error",
  "tick",
  "urgentTick",
  "notify",
  "questComplete",
  "levelUp",
  "rankUp",
]);

function findInteractive(target: EventTarget | null): HTMLElement | null {
  if (!(target instanceof Element)) return null;
  return target.closest(
    'button, a[href], input[type="checkbox"], input[type="radio"], select, [role="button"], [role="tab"]',
  ) as HTMLElement | null;
}

/**
 * Global zero-dependency UI sound delegator.
 * Automatically adds tactile tap, pop, switch, and subtle hover sounds
 * across all buttons, links, checkboxes, and tabs (respects SoundToggle mute).
 */
export function GlobalSoundEffects() {
  useEffect(() => {
    const isFinePointer = window.matchMedia(
      "(hover: hover) and (pointer: fine)",
    ).matches;

    function onClick(event: MouseEvent) {
      const el = findInteractive(event.target);
      if (!el) return;

      const explicit = el.dataset.sound;
      if (explicit === "none") return;
      if (explicit && VALID_SOUNDS.has(explicit as SystemSound)) {
        playSystemSound(explicit as SystemSound);
        return;
      }

      if (
        el.hasAttribute("disabled") ||
        el.getAttribute("aria-disabled") === "true"
      ) {
        playSystemSound("error");
        return;
      }

      const tag = el.tagName.toLowerCase();
      const inputType =
        tag === "input" ? (el as HTMLInputElement).type : "";
      const role = el.getAttribute("role");

      if (inputType === "checkbox" || inputType === "radio" || role === "tab") {
        playSystemSound("switch");
        return;
      }

      // Links, menu toggles, and rounded pills get a crisp bubbly pop; action buttons get a tactile tap
      if (tag === "a" || el.getAttribute("aria-expanded") !== null) {
        playSystemSound("pop");
        return;
      }

      playSystemSound("tap");
    }

    function onPointerOver(event: PointerEvent) {
      if (!isFinePointer || event.pointerType !== "mouse") return;
      const el = findInteractive(event.target);
      if (!el || el.dataset.sound === "none") return;
      if (el.hasAttribute("disabled")) return;
      // Only fire when entering the element itself, not bouncing between child spans/icons
      const related = event.relatedTarget;
      if (related instanceof Node && el.contains(related)) return;
      playSystemSound("hover");
    }

    document.addEventListener("click", onClick, true);
    if (isFinePointer) {
      document.addEventListener("pointerover", onPointerOver, true);
    }

    return () => {
      document.removeEventListener("click", onClick, true);
      if (isFinePointer) {
        document.removeEventListener("pointerover", onPointerOver, true);
      }
    };
  }, []);

  return null;
}
