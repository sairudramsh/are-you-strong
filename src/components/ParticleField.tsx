const PARTICLES = [
  { left: "8%", top: "78%", size: 3, delay: "0s", duration: "11s", color: "bg-sky-400/65" },
  { left: "16%", top: "55%", size: 2, delay: "2.4s", duration: "13s", color: "bg-purple-400/60" },
  { left: "24%", top: "86%", size: 4, delay: "1.1s", duration: "14s", color: "bg-sky-300/50" },
  { left: "34%", top: "68%", size: 2, delay: "4.2s", duration: "12s", color: "bg-cyan-300/65" },
  { left: "44%", top: "82%", size: 3, delay: "3.1s", duration: "10s", color: "bg-blue-400/55" },
  { left: "58%", top: "74%", size: 2, delay: "0.8s", duration: "13s", color: "bg-purple-400/60" },
  { left: "66%", top: "88%", size: 3, delay: "5.0s", duration: "12s", color: "bg-sky-400/65" },
  { left: "76%", top: "62%", size: 4, delay: "1.9s", duration: "15s", color: "bg-violet-400/55" },
  { left: "84%", top: "80%", size: 2, delay: "3.8s", duration: "11s", color: "bg-sky-300/60" },
  { left: "92%", top: "66%", size: 3, delay: "0.4s", duration: "14s", color: "bg-cyan-400/55" },
] as const;

export function ParticleField() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {PARTICLES.map((particle, idx) => (
        <span
          key={idx}
          className={`animate-ays-particle absolute rounded-full blur-[0.5px] ${particle.color}`}
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
            animationDelay: particle.delay,
            animationDuration: particle.duration,
          }}
        />
      ))}
    </div>
  );
}
