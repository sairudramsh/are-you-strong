"use client";

export type SystemSound =
  | "tap"
  | "pop"
  | "hover"
  | "click"
  | "switch"
  | "error"
  | "tick"
  | "urgentTick"
  | "notify"
  | "questComplete"
  | "levelUp"
  | "rankUp";

const STORAGE_KEY = "ays_sound_enabled";

let audioCtx: AudioContext | null = null;
let lastHoverAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtor) return null;
  if (!audioCtx) {
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Sound effects default ON for tactile UI feedback once the user interacts,
 * and stay OFF immediately if the user toggles mute in the navbar.
 */
export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(STORAGE_KEY) !== "false";
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
}

function playTone(
  ctx: AudioContext,
  frequency: number,
  durationSec: number,
  startOffsetSec = 0,
  volume = 0.04,
  type: OscillatorType = "sine",
  endFrequency?: number,
) {
  const start = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(
      Math.max(40, endFrequency),
      start + durationSec,
    );
  }

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + durationSec + 0.02);
}

/**
 * Plays a crisp synthesized UI/system sound via Web Audio API (zero external files).
 */
export function playSystemSound(sound: SystemSound, force = false): void {
  if (!force && !isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (sound) {
    case "tap":
      // Tactile futuristic button tap
      playTone(ctx, 540, 0.055, 0, 0.045, "triangle", 210);
      playTone(ctx, 1180, 0.025, 0, 0.015, "sine", 720);
      break;
    case "pop":
      // Crisp bubbly pop for pills, links, toggles, and modals
      playTone(ctx, 290, 0.075, 0, 0.05, "sine", 740);
      break;
    case "hover": {
      // Ultra-subtle rate-limited hover tick
      const now = performance.now();
      if (now - lastHoverAt < 90) return;
      lastHoverAt = now;
      playTone(ctx, 1080, 0.022, 0, 0.009, "sine", 900);
      break;
    }
    case "click":
      playTone(ctx, 640, 0.055, 0, 0.04, "triangle", 320);
      break;
    case "switch":
      playTone(ctx, 420, 0.05, 0, 0.036, "triangle", 620);
      playTone(ctx, 760, 0.045, 0.03, 0.022, "sine", 860);
      break;
    case "error":
      playTone(ctx, 240, 0.09, 0, 0.042, "sawtooth", 170);
      playTone(ctx, 190, 0.12, 0.08, 0.038, "triangle", 130);
      break;
    case "tick":
      playTone(ctx, 880, 0.04, 0, 0.028, "triangle", 620);
      break;
    case "urgentTick":
      playTone(ctx, 1180, 0.05, 0, 0.04, "triangle", 820);
      break;
    case "notify":
      playTone(ctx, 480, 0.12, 0, 0.038, "sine");
      playTone(ctx, 720, 0.18, 0.075, 0.035, "sine");
      break;
    case "questComplete":
      playTone(ctx, 523.25, 0.14, 0, 0.04, "triangle");
      playTone(ctx, 659.25, 0.16, 0.085, 0.04, "triangle");
      playTone(ctx, 783.99, 0.25, 0.17, 0.045, "sine");
      break;
    case "levelUp":
      playTone(ctx, 440, 0.14, 0, 0.04, "triangle");
      playTone(ctx, 554.37, 0.14, 0.085, 0.04, "triangle");
      playTone(ctx, 659.25, 0.16, 0.17, 0.042, "triangle");
      playTone(ctx, 880, 0.34, 0.25, 0.048, "sine");
      break;
    case "rankUp":
      playTone(ctx, 392, 0.18, 0, 0.036, "sawtooth");
      playTone(ctx, 587.33, 0.22, 0.11, 0.04, "triangle");
      playTone(ctx, 783.99, 0.28, 0.22, 0.044, "sine");
      playTone(ctx, 1046.5, 0.44, 0.33, 0.05, "sine");
      break;
  }
}
