# ARE YOU STRONG? (AYS): Agent Rules

Anime-inspired, RPG-style fitness web app. Tagline: PROVE YOURSELF.

## Read first
- `docs/SPEC.md` is the source of truth for features and behaviour.
- `docs/PLAN.md` defines build order and tracks progress.

## Stack
Next.js (App Router), React, TypeScript (strict), Tailwind CSS, Framer Motion, Lucide, Recharts, Supabase (Auth, Postgres, RLS, Storage), Zod, Vitest, Playwright. Deploy on Vercel. Use current stable versions and commit the lockfile.

## How to work
- Inspect existing files before changing anything. Never delete or overwrite user files without asking.
- Work on ONE phase of `docs/PLAN.md` at a time. Plan it, build it, verify it, then stop and report.
- Verify with lint, typecheck, tests, production build, and a browser check at 390px and 1440px.
- A phase is done only when its acceptance checks pass. Report anything untested or failing.
- Update the checkboxes and the Notes section of `docs/PLAN.md` after each phase.
- If the spec is unclear or contradicts itself, ask. Do not invent product rules.

## Non-negotiables
- No fake buttons, TODO stubs in shipped features, or sample data shown as real. Label demo data.
- If credentials are missing, say what is needed and stop. Never pretend persistence works.
- Secrets live in env vars. The service role key is server-only. Keep `.env.example` current.
- RLS on every table. XP, streaks, ranks, penalties, quest status and roles are written only by server code.
- All schema changes go through migration files.
- Validate every input on the server.
- Ask before running destructive database commands, deploying, or pushing to a remote.

## Safety
- Never punish with extra exercise, food restriction or lost sleep.
- Never prescribe an exercise that conflicts with a user's stated limitations.
- Never generate extreme calorie targets.

## Code
Feature-based folders, reusable components, business rules (XP, deadlines, workouts, nutrition) as pure, tested functions in `lib/`.
