# AYS Build Plan

Do one phase at a time. Stop after each and report.

## Phase 1: Foundation and landing
- [x] Inspect the folder, set up the project, lint, tests, design tokens, layout, `.env.example`
- [x] Landing, about, characters, privacy and terms pages
Accept: production build passes; pages work at 390px and 1440px.

## Phase 2: Database and auth
Needs from owner: Supabase project URL, anon key, service role key (put in `.env.local`, never in chat).
- [x] Migrations, RLS, seed data, all auth flows, route protection
Accept: register, verify, login, reset and logout work; user A cannot read or write user B's rows; a user cannot write their own XP.

## Phase 3: Characters, onboarding, awakening
- [x] Selection, saved wizard, safety screening, awakening sequences
Accept: data survives logout; finished users are not sent through onboarding again.

## Phase 4: Workout engine
- [x] Exercise library, one template per character, plan generation, logging
Accept: unit tests cover equipment, limitations, time and level; templates differ.

## Phase 5: Quests and progression
- [x] Quests, server deadlines, XP, levels, ranks, streaks, penalties, achievements
Accept: double submit gives XP once; rest days never penalised; timezone tests pass.

Milestone: this is the first usable version. Try it for real before continuing.

## Phase 6: Nutrition
- [x] Food data, meal templates, affordability flow, meal logs
Accept: allergy and diet filters tested; calorie limits enforced.

## Phase 7: Dashboard, progress, history, profile
- [x] Real-data charts, photos, export, account deletion, and server-protected `/admin` Character Exercise Severity & Last Day Inspector
Accept: empty states correct; deleting an account removes its data and files.

## Phase 8: Admin
- [x] Management screens (characters, exercises, foods, achievements, game config) and strictly anonymous aggregate analytics
Accept: ordinary users are blocked on the server.

## Phase 9: Hardening and release
- [x] End-to-end checks, security headers, DB FK indexes, error boundary, robots.txt, accessibility polish, updated README with setup, Supabase, SMTP, GitHub and Vercel steps
Accept: all tests pass and known limitations are listed.

## Notes
- **Phase 1 decisions:** Built with Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict + `noUncheckedIndexedAccess`), Tailwind CSS v4, Framer Motion (`reducedMotion="user"`), Lucide React, Recharts, Zod, and Vitest.
- **Artwork & IP:** All 6 character emblems and the hero silhouette are original geometric SVGs (`imagePath: null` slots reserved for licensed artwork in Supabase later). Prominent "not affiliated" notice included in footer and Terms. Owner should review third-party character name IP prior to public/commercial launch.
- **Auth shells:** `/login`, `/register`, and `/forgot-password` display an honest Phase 2 activation notice driven by `getPublicEnvStatus()` — no fake authentication or persistence.
- **Demo data:** The System Status Window preview on `/` is explicitly labeled `DEMO PREVIEW DATA` and uses real math from `src/lib/game-rules.ts`.
- **Sound effects:** Optional subtle Web Audio synthesizer (`src/lib/sound.ts`), off by default, never autoplays.
- **Visual polish verified:** Fixed radar chart right-side label clipping (`Endurance`), header label spacing on `/characters`, stretched roster card heights under difficulty filters, and mid-width navbar breakpoint (`lg:`).
- **Opening hero redesign:** Updated `/` and navbar to match owner's reference layout using a 100% original generated 16:9 dark anime-RPG silhouette backdrop (`public/images/hero-bg.jpg`), `Permanent Marker` brush headline (`ARE YOU STRONG?`), floating purple-pill navbar, hexagonal glowing primary CTA, and 6-item bottom translucent feature strip.
- **Interactive character selection (`/characters`):** Built modular showcase (`CharacterSelectionPage`, `CharacterDisplayCard`, `CharacterPlatform`, `CharacterArtwork`, `CharacterDetailPanel`, `CharacterStats`, `CharacterConfirmation`, `CharacterCarousel`) with minimal initial screen (artwork, name, anime title, platform, `SELECT` only), neon accents per character (Purple, Red, Violet/Blue, Gold, Emerald, Cyan), cinematic Framer Motion selection + dimming, split holographic dossier revealed only on click, mobile swipeable carousel, confirmation modal, and local preview persistence adapter ready for Phase 2 Supabase sync. `generate_image` returned HTTP 503 during artwork generation, so 6 distinct original full-body SVG silhouettes are rendered with replacement instructions in `public/images/characters/README.md`.
- **Phase 2 (Database & Auth):** Connected to Supabase project `are-you-strong` (`wcokzaepuxbqhmqodhur`). Applied 4 migrations in `supabase/migrations/` creating all 26 schema tables, RLS on 26/26 tables, least-privilege grants, `select_character(slug)` and `ensure_user_profile(username)` RPCs, and seeded 6 characters, `game_config`, and 4 starter achievements. Verified 2-user RLS isolation and write protection in a rolled-back Postgres test (`RLS_TEST_PASSED`). Built `@supabase/ssr` clients, Next.js 16 `src/proxy.ts` route protection, PKCE `/auth/callback`, Server Actions, real `/login`, `/register`, `/forgot-password`, `/reset-password`, protected `/dashboard`, and authenticated character persistence.
- **Open owner steps for production/Phase 2+:** Add `SUPABASE_SERVICE_ROLE_KEY` directly in `.env.local` (required later for Phase 7 account deletion & Phase 8 admin routes), configure custom SMTP in Supabase Auth for production verification/reset emails, add `http://localhost:3000/auth/callback` (and production URL) to Supabase Auth Redirect URLs, and optionally attach `on_auth_user_created` trigger via Supabase SQL Editor (`ensure_user_profile()` handles provisioning automatically on login/callback/dashboard).
- **Phase 3 (Characters, Onboarding & Awakening):** Added subtle anime-system glitch effect on homepage `"ARE YOU STRONG?"` (`prefers-reduced-motion` safe), cleaned up footer phase labels, built validated 9-step onboarding wizard (`/onboarding` + `/onboarding/actions.ts` saving each step directly to Supabase `fitness_assessments` with explicit health-data consent, server-computed `medical_clearance_required`, `GYM` / `Home Equipment` with conditional item follow-up / `No Equipment`, multi-select `goals`, and `body_tendency` step for hard-gainer / easy-gainer / fluctuating profiles), added migration `20261225000005_onboarding_v2_fields.sql`, built skippable keyboard-accessible character-specific Awakening sequence (`/awakening`, shown immediately after character selection before onboarding), added `/onboarding/character` route, wired journey completion checklist on `/dashboard`, and ensured finished users skip onboarding/awakening automatically unless `?edit=1` / `?replay=1`.
- **Phase 4 (Workout Engine):** Built 40-exercise safe library (`src/lib/workouts/exercises.ts`, seeded into Supabase `public.exercises`), 6 genuinely distinct character workout templates (`src/lib/workouts/templates.ts`), pure deterministic plan generator + progression evaluator (`src/lib/workouts/engine.ts` with 8 unit tests covering equipment, home equipment details, injuries/exclusions, dropped slots, medical clearance gentle-activity mode, time limits, and experience-level caps), protected `/dashboard/workouts` page with Daily/Weekly/Monthly views, expandable exercise guides, and real Supabase `workout_logs` logging with immediate pain-flag safety halt.
- **Phase 5 (Quests & Progression — First Usable Milestone):** Expanded exercise library to **56 exercises** (16 stronger compound/calisthenics/arm/core exercises seeded in Supabase `public.exercises`) and upgraded all 6 character templates to 5–6 exercises per training day. Built timezone-aware quest deadline rules (`src/lib/quests/rules.ts` with 6 unit tests covering IST/EST/UTC transitions, rest/illness/injury protection, idempotency keys, level/rank transitions), 5 tamper-proof `SECURITY DEFINER` Postgres RPCs (`ensure_daily_quest`, `complete_quest_and_award_xp` with `ON CONFLICT DO NOTHING` double-submit protection, `mark_quest_excused`, `mark_quest_missed_with_penalty` clamped at level floor, `close_overdue_quests_for_user`), and the full interactive `/dashboard/quests` page with XP ledger, streaks, achievements, and penalty log.
- **Phase 6 (Nutrition):** Built IFCT-2017-based Indian food catalogue (`src/lib/nutrition/foods.ts`, 23 foods seeded into Supabase `public.foods`), deterministic 5-meal nutrition engine (`src/lib/nutrition/engine.ts` with 6 unit tests covering Mifflin-St Jeor midpoint, hard -15%/+10% caps, BMI < 18.5 deficit block, pregnancy stop & referral, hard vegan/vegetarian/eggetarian & allergy filters, budget substitutions, and honest INR budget warnings), and `/dashboard/nutrition` UI with affordability flow ("Can you afford this meal plan?") and real Supabase `meal_logs` completion toggles.
- **Phase 7 (Progress, History, Achievements, Profile, Settings, Export, Account Deletion & `/admin` Severity Inspector):**
  - Applied live Supabase migration `progress_photos_bucket_and_rls` creating private `progress-photos` bucket (5 MB limit, jpg/png/webp) with per-user `storage.objects` RLS policies (`(storage.foldername(name))[1] = auth.uid()::text`).
  - Added `/dashboard/progress` (real Recharts weight line chart & workout/quest bar chart with honest `"Not enough data yet"` empty states, labeled `Measured` / `Game score` Status attributes, measurement form, private photo upload with 600s signed URLs and delete), `/dashboard/history`, `/dashboard/achievements`, `/dashboard/profile` (preserved character selection history), and `/dashboard/settings` (display name/timezone/deadline/SFX, CSV/JSON export links, permanent account deletion UI).
  - Added `GET /api/export?format=json|csv` (`src/lib/export/csv.ts`) and `DELETE /api/account` (requires `{ confirmation: "DELETE" }` and server-only `SUPABASE_SERVICE_ROLE_KEY`; returns honest HTTP `503` if key is missing in `.env.local`).
  - Added server-protected `/admin` Character Exercise Severity & Last Day Inspector (`src/lib/admin/severity.ts` + unit tests): checks `public.user_roles` (`role = 'admin'`) on the server; shows non-admins their `user.id` and exact SQL grant snippet; shows admins aggregate catalogue counts (no user health data or private photos), severity comparison table (`beginner`/`intermediate`/`advanced` counts, average `1.0–3.0` score, weekly sets, peak day), and last active training day + Day 7 breakdown with exercises and contraindications for all 6 characters.
  - To grant yourself admin access in Supabase SQL Editor:
    `insert into public.user_roles (user_id, role) values ('<YOUR_USER_UUID>', 'admin') on conflict (user_id, role) do nothing;`
  - **Open owner note:** Add `SUPABASE_SERVICE_ROLE_KEY` directly into `.env.local` (never paste in chat) to enable full `DELETE /api/account` execution locally and in production.
- **Phase 8 (Admin Management Screens & Analytics):** Added migration `20261226000001_phase8_admin_grants_and_analytics.sql` granting catalogue writes to `authenticated` (enforced strictly to admins by existing `*_admin_write` RLS policies) and creating `get_admin_aggregate_analytics()` RPC (strictly anonymous counts only — zero emails, health data, or private photos). Built `requireAdmin()` server guard (`src/lib/admin/auth.ts`), Zod schemas (`src/lib/validation/admin.ts` + tests), real Server Actions (`src/app/admin/actions.ts`), and 6-tab `<AdminConsole />` (`Overview & Severity` with Recharts popularity chart & Phase 1→4 ramps + Final Program Days, `Characters`, `Exercises`, `Foods`, `Achievements`, `Game Config`).
- **Phase 9 (Hardening & Release — v1.0):**
  - Ran Supabase Security & Performance Advisors: **zero critical/error security findings**; applied additive migration `20261226000004_phase9_performance_indexes.sql` (19 missing foreign-key covering indexes).
  - Hardened `next.config.ts` with `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, and `X-DNS-Prefetch-Control`.
  - Added App Router `src/app/error.tsx` (friendly recovery UI, no stack trace leaks) and `src/app/robots.ts` (blocking private/API/admin routes).
  - Updated `GET /api/export` to include `cycle_preferences`, `health_check_ins`, and `recovery_days` with `Cache-Control: no-store`; updated `DELETE /api/account` to list up to 1000 storage files and set `Cache-Control: no-store`.
  - Cleaned stale Phase 1/2/5/8 copy in `Navbar.tsx`, `Footer.tsx`, and `LandingSections.tsx`; added Escape-key dismissal in `Navbar.tsx`.
  - Rewrote `README.md` with complete setup, env vars, all 9 migrations, Supabase Dashboard checklist (SMTP, redirect URLs, leaked password protection, admin SQL), GitHub/Vercel steps, known limitations, and IP/medical disclaimers.
- **Additional features delivered alongside Phases 1–9:** Multi-month personalized character roadmaps (`Month 1 → Month N`), progressive Phase 1→4 workout complexity ramps, regional cuisine/country/state nutrition (8 cuisines, Indian regional swaps), 8-character female library + gender-based selection, private Health & Recovery module (`cycle_preferences`, `health_check_ins`, `recovery_days` with zero admin access and zero-penalty recovery), and sliced transparent PNG assets for all 14 characters.
- **Deployment status:** Pushed to GitHub; Vercel deployment intentionally held on standby per owner instruction.
