# ARE YOU STRONG? (AYS)

Anime-inspired, RPG-style fitness web app. **Tagline:** *PROVE YOURSELF.*

> "You are not here to watch someone else become stronger. You are here to become stronger yourself."

## Current Status: Phase 1 (Foundation & Landing)

Built following [`AGENTS.md`](./AGENTS.md), [`docs/SPEC.md`](./docs/SPEC.md), and [`docs/PLAN.md`](./docs/PLAN.md):

- **Design system**: Dark game-system theme (void black, dark navy, electric blue & purple, holographic panels, restrained glassmorphism, `Orbitron` / `Rajdhani` / `Inter` fonts, `prefers-reduced-motion` support, optional subtle Web Audio SFX off by default).
- **Public pages**: `/`, `/characters` (interactive codex with Recharts programme-emphasis radar & weekly splits), `/about`, `/privacy`, `/terms`.
- **Auth shells**: `/login`, `/register`, `/forgot-password` honestly show Phase 2 activation requirements rather than faking login or persistence.
- **Pure business rules (`src/lib/`)**: `game-rules.ts` (XP formula `200 + 50 * (n - 1)`, Rank E–S mapping, safe penalty clamping, deadline + 2h grace period) with Vitest tests.
- **Original artwork**: Bespoke geometric SVG character emblems and hero silhouette (no third-party likenesses).

## Tech Stack

Next.js (App Router), React, TypeScript (strict), Tailwind CSS v4, Framer Motion, Lucide React, Recharts, Zod, Vitest, ESLint, `@supabase/supabase-js` & `@supabase/ssr` (ready for Phase 2).

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Verification Commands

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Phase 2 Requirements (Supabase)

Add these values to `.env.local` (never commit them or paste keys in chat):

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server-only — never prefix with `NEXT_PUBLIC_`)
- `NEXT_PUBLIC_SITE_URL`

## Deployment

- **GitHub**: Source repository pushed and ready.
- **Vercel**: Held on standby per owner instruction until ready to connect and configure environment variables.

## Disclaimer

ARE YOU STRONG? (AYS) is an independent project and is not affiliated with, endorsed by, or sponsored by any anime studio, publisher, or copyright holder. Character names are used strictly as thematic training inspirations; all artwork emblems are original. Owner should review third-party IP implications before public or commercial launch.
