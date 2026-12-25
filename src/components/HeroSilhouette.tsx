export function HeroSilhouette() {
  return (
    <div className="relative mx-auto flex h-[340px] w-full max-w-[380px] items-center justify-center sm:h-[420px] sm:max-w-[440px]">
      {/* Outer holographic halo */}
      <div
        className="animate-ays-pulse-ring absolute inset-6 rounded-full bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.22)_0%,rgba(124,58,237,0.14)_42%,transparent_72%)] blur-xl"
        aria-hidden="true"
      />

      {/* Orbital HUD rings */}
      <svg
        viewBox="0 0 420 420"
        className="h-full w-full drop-shadow-[0_0_28px_rgba(56,189,248,0.25)]"
        role="img"
        aria-label="Original futuristic athlete silhouette inside a glowing holographic system frame"
      >
        <defs>
          <linearGradient id="hero-aura" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#3b82f6" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.2" />
          </linearGradient>
          <linearGradient id="hero-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0f1f40" />
            <stop offset="60%" stopColor="#070d1b" />
            <stop offset="100%" stopColor="#03060d" />
          </linearGradient>
          <radialGradient id="hero-core" cx="50%" cy="38%" r="45%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Background glow disc */}
        <circle cx="210" cy="210" r="158" fill="url(#hero-core)" />

        {/* Outer technical rings */}
        <circle
          cx="210"
          cy="210"
          r="182"
          fill="none"
          stroke="rgba(56,189,248,0.22)"
          strokeWidth="1"
          strokeDasharray="6 10"
        />
        <circle
          cx="210"
          cy="210"
          r="156"
          fill="none"
          stroke="rgba(168,85,247,0.28)"
          strokeWidth="1.2"
          strokeDasharray="36 14 8 14"
        />
        <circle
          cx="210"
          cy="210"
          r="128"
          fill="none"
          stroke="rgba(56,189,248,0.18)"
          strokeWidth="0.9"
        />

        {/* Subtle diamond reticle */}
        <polygon
          points="210,36 374,210 210,384 46,210"
          fill="none"
          stroke="rgba(56,189,248,0.14)"
          strokeWidth="1"
        />

        {/* Horizontal scan accents */}
        <line x1="28" y1="210" x2="72" y2="210" stroke="#38bdf8" strokeWidth="1.5" strokeOpacity="0.55" />
        <line x1="348" y1="210" x2="392" y2="210" stroke="#a855f7" strokeWidth="1.5" strokeOpacity="0.55" />

        {/* Original stylized athlete silhouette (zero copyrighted likeness) */}
        <g className="animate-ays-float">
          {/* Energy spine aura */}
          <path
            d="M210 88 C227 88 238 101 238 119 C238 134 228 146 218 150 L254 166 C268 172 276 184 278 202 L286 276 C287 287 278 294 268 291 L252 246 L246 312 L252 372 L224 372 L212 292 L208 292 L196 372 L168 372 L174 312 L168 246 L152 291 C142 294 133 287 134 276 L142 202 C144 184 152 172 166 166 L202 150 C192 146 182 134 182 119 C182 101 193 88 210 88 Z"
            fill="url(#hero-body)"
            stroke="url(#hero-aura)"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Glowing core energy emblem on chest */}
          <polygon
            points="210,180 223,196 210,218 197,196"
            fill="#38bdf8"
            fillOpacity="0.22"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <line
            x1="210"
            y1="186"
            x2="210"
            y2="212"
            stroke="#e0f2fe"
            strokeWidth="1.2"
            strokeOpacity="0.85"
          />

          {/* Subtle glowing eye slit visor (abstract, anonymous) */}
          <line x1="196" y1="118" x2="206" y2="119" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
          <line x1="214" y1="119" x2="224" y2="118" stroke="#38bdf8" strokeWidth="2.2" strokeLinecap="round" />
        </g>

        {/* Minimal HUD tick readouts */}
        <text
          x="210"
          y="24"
          textAnchor="middle"
          fill="rgba(125,211,252,0.75)"
          fontSize="10"
          letterSpacing="4"
          fontFamily="monospace"
        >
          SYS // AWAKENING READY
        </text>
        <text
          x="210"
          y="404"
          textAnchor="middle"
          fill="rgba(192,132,252,0.72)"
          fontSize="10"
          letterSpacing="3.5"
          fontFamily="monospace"
        >
          RANK E → S PROGRESSION
        </text>
      </svg>
    </div>
  );
}
