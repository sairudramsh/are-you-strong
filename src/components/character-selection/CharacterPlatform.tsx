import { cn } from "@/lib/utils";

interface CharacterPlatformProps {
  accentHex: string;
  accentRgb: string;
  active?: boolean;
  hovered?: boolean;
  className?: string;
}

/**
 * Illuminated circular holographic pedestal with vertical neon energy column
 * and subtle reflective floor bloom beneath the character's feet.
 */
export function CharacterPlatform({
  accentHex,
  accentRgb,
  active = false,
  hovered = false,
  className,
}: CharacterPlatformProps) {
  const glowBoost = active ? 0.95 : hovered ? 0.72 : 0.45;

  return (
    <div
      className={cn(
        "pointer-events-none relative mx-auto h-14 w-full max-w-[190px]",
        className,
      )}
      aria-hidden="true"
    >
      {/* Rising ambient platform bloom */}
      <div
        className="absolute inset-x-2 -top-24 bottom-3 transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse 62% 72% at 50% 100%, rgba(${accentRgb}, ${active ? 0.55 : hovered ? 0.4 : 0.24}) 0%, transparent 74%)`,
        }}
      />

      {/* Reflective floor glow */}
      <div
        className="absolute -bottom-3 inset-x-0 h-8 rounded-full blur-md transition-all duration-500"
        style={{
          background: `radial-gradient(ellipse at center, rgba(${accentRgb}, ${glowBoost * 0.55}) 0%, transparent 72%)`,
        }}
      />

      {/* Outer neon ring */}
      <div
        className="absolute inset-x-0 bottom-1 h-9 rounded-[50%] border-2 transition-all duration-500"
        style={{
          borderColor: accentHex,
          boxShadow: `0 0 ${active ? 32 : hovered ? 24 : 14}px rgba(${accentRgb}, ${glowBoost}), inset 0 0 18px rgba(${accentRgb}, ${glowBoost * 0.65})`,
          background: `radial-gradient(ellipse at center, rgba(255,255,255,0.45) 0%, rgba(${accentRgb}, ${active ? 0.62 : 0.36}) 42%, rgba(4,7,18,0.85) 84%)`,
        }}
      />

      {/* Inner sharp holographic core ring */}
      <div
        className="absolute inset-x-6 bottom-2.5 h-6 rounded-[50%] border transition-all duration-500"
        style={{
          borderColor: `rgba(255,255,255,${active ? 0.85 : 0.45})`,
          boxShadow: `inset 0 0 10px rgba(${accentRgb}, 0.8)`,
        }}
      />
    </div>
  );
}
