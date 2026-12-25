"use client";

export type SystemSound = "click" | "questComplete" | "levelUp" | "rankUp" | "notify";

const STORAGE_KEY = "ays_sound_enabled";

let audioCtx: AudioContext | null = null;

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
    void audioCtx.resume();
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(STORAGE_KEY) === "true";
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
  volume = 0.035,
  type: OscillatorType = "sine",
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, ctx.currentTime + startOffsetSec);

  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffsetSec);
  gain.gain.exponentialRampToValueAtTime(
    volume,
    ctx.currentTime + startOffsetSec + 0.02,
  );
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    ctx.currentTime + startOffsetSec + durationSec,
  );

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffsetSec);
  osc.stop(ctx.currentTime + startOffsetSec + durationSec + 0.02);
}

/**
 * Plays a subtle system chime only when the user has explicitly enabled sound.
 * Never autoplays on page load.
 */
export function playSystemSound(sound: SystemSound, force = false): void {
  if (!force && !isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  switch (sound) {
    case "click":
      playTone(ctx, 560, 0.06, 0, 0.022, "triangle");
      break;
    case "notify":
      playTone(ctx, 440, 0.12, 0, 0.03, "sine");
      playTone(ctx, 660, 0.16, 0.08, 0.028, "sine");
      break;
    case "questComplete":
      playTone(ctx, 523.25, 0.14, 0, 0.03, "triangle");
      playTone(ctx, 659.25, 0.16, 0.09, 0.03, "triangle");
      playTone(ctx, 783.99, 0.24, 0.18, 0.032, "sine");
      break;
    case "levelUp":
      playTone(ctx, 440, 0.14, 0, 0.032, "triangle");
      playTone(ctx, 554.37, 0.14, 0.09, 0.032, "triangle");
      playTone(ctx, 659.25, 0.16, 0.18, 0.035, "triangle");
      playTone(ctx, 880, 0.34, 0.27, 0.038, "sine");
      break;
    case "rankUp":
      playTone(ctx, 392, 0.18, 0, 0.032, "sawtooth");
      playTone(ctx, 587.33, 0.22, 0.12, 0.03, "triangle");
      playTone(ctx, 783.99, 0.28, 0.24, 0.035, "sine");
      playTone(ctx, 1046.5, 0.42, 0.36, 0.04, "sine");
      break;
  }
}
