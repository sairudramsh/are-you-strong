# ARE YOU STRONG? (AYS)

Anime-inspired, RPG-style fitness web app. **Tagline:** *PROVE YOURSELF.*

> "You are not here to watch someone else become stronger. You are here to become stronger yourself."

## Status: v1.0 Release (Phases 1–9 Complete)

All 9 planned phases are implemented, tested, and pushed to GitHub. Vercel deployment is intentionally paused on standby until you choose to connect and deploy.

### Key Features
- **Public experience:** Cinematic dark anime-RPG landing page (`/`), interactive character selection showcase (`/characters`), `/about`, `/privacy`, `/terms`, `robots.txt`, and safe App Router error boundary (`src/app/error.tsx`).
- **Gender-based character libraries (14 total):**
  - **Male (6):** Sung Jin-Woo, Baki Hanma, Toji Fushiguro, Saitama, Roronoa Zoro, Izuku Midoriya.
  - **Female (8):** Mikasa Ackerman, Maki Zenin, Nobara Kugisaki, Erza Scarlet, Android 18, Yor Forger, Tsunade, Rukia Kuchiki.
  - Non-binary / prefer-not-to-disclose users choose which library to explore. New users complete onboarding before unlocking `/characters` → `/awakening` → `/dashboard`.
- **Supabase Auth & RLS:** Email/password registration, verification, login, password reset, PKCE `/auth/callback`, Next.js 16 `src/proxy.ts` route protection, strict Row Level Security across all tables, and least-privilege grants.
- **9-step safety-first onboarding (`/onboarding`):** Personal details, gender & library preference, fitness goals (multi-select), `body_tendency`, equipment (`GYM` / `Home Equipment` + follow-up / `No Equipment`), injury/health screening with server-computed `medical_clearance_required`, explicit health-data consent, and regional cuisine/country/state selection.
- **Workout engine & multi-month roadmaps (`/dashboard/workouts`):** 56-exercise safe library, distinct templates for all 14 characters, Phase 1→4 progressive complexity ramp (`Month 1 → Month N`, Week-4 deloads, real Final Program Day), and pain-flag safety halts.
- **Quests, XP & progression (`/dashboard/quests`):** Timezone-aware deadlines + 2h grace period, tamper-proof `SECURITY DEFINER` RPCs (`ON CONFLICT DO NOTHING` double-submit protection), ranks E–S, streaks, achievements, and **zero penalties for rest, illness, injury, or health-related recovery days**.
- **Health & Recovery System (`/dashboard/health`):** Optional, strictly private menstrual-cycle preferences (`cycle_preferences`), daily symptom check-ins (`health_check_ins`), zero-penalty recovery days (`recovery_days`), and rule-based workout adaptations. **Zero admin access** to individual health records.
- **Nutrition engine (`/dashboard/nutrition`):** Mifflin-St Jeor midpoint targeting with hard `-15% / +10%` caps, BMI `< 18.5` deficit block, diet & allergy filters, IFCT-2017 Indian foods + USDA FDC-estimate international foods across 8 cuisine styles, regional Indian state meal swaps, and budget affordability substitutions.
- **Progress, export & account deletion (`/dashboard/progress`, `/history`, `/achievements`, `/profile`, `/settings`):** Recharts weight & workout/quest charts with honest empty states, private `progress-photos` Storage bucket (5 MB, jpg/png/webp, 600s signed URLs), `GET /api/export?format=json|csv` (`Cache-Control: no-store`, including health/recovery records), and permanent `DELETE /api/account` (`{ confirmation: "DELETE" }`).
- **Admin console (`/admin`):** Server-protected via `public.user_roles` (`role = 'admin'`). Manages `characters`, `exercises`, `foods`, `achievements`, and `game_config`, shows Phase 1→4 severity/complexity inspector for all 14 characters, and displays strictly anonymous aggregate analytics (`get_admin_aggregate_analytics()`).
- **Security headers (`next.config.ts`):** `poweredByHeader: false`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `X-DNS-Prefetch-Control: on`.

## Tech Stack
Next.js 16.5 (App Router, Turbopack), React 19, TypeScript (strict + `noUncheckedIndexedAccess`), Tailwind CSS v4, Framer Motion (`reducedMotion="user"`), Lucide React, Recharts, Zod v4, Vitest, ESLint 9, `@supabase/supabase-js`, and `@supabase/ssr`.

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open `http://localhost:3000`.

### Environment Variables (`.env.local`)
Never commit `.env.local` or paste secret keys in chat.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anon/publishable key (RLS enforces security) |
| `SUPABASE_SERVICE_ROLE_KEY` | **Server-only** | Required for `DELETE /api/account` full auth deletion (never prefix with `NEXT_PUBLIC_`) |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical site URL for auth callbacks (`http://localhost:3000` locally) |

### Verification Commands

```bash
npm run lint
npm run typecheck
npm run test
npm run build
```

## Supabase Setup & Migrations
Apply all SQL migrations in `supabase/migrations/` in chronological order:
1. `20261225000001_initial_schema.sql`
2. `20261225000002_rls_and_triggers.sql`
3. `20261225000003_seed_data.sql`
4. `20261225000004_grants_and_hardening.sql`
5. `20261225000005_onboarding_v2_fields.sql`
6. `20261226000001_phase8_admin_grants_and_analytics.sql`
7. `20261226000002_regional_cuisine_fields.sql`
8. `20261226000003_female_library_and_health_recovery.sql`
9. `20261226000004_phase9_performance_indexes.sql`

Additional Supabase Dashboard steps for production:
- **Storage bucket:** Ensure private bucket `progress-photos` exists (5 MB limit, `image/jpeg`, `image/png`, `image/webp`) with per-user `storage.objects` RLS.
- **Auth Redirect URLs:** Add `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback` in Supabase Auth → URL Configuration.
- **Custom SMTP:** Configure a production SMTP provider in Supabase Auth → SMTP Settings (the built-in mailer is heavily rate-limited).
- **Leaked Password Protection:** Enable HaveIBeenPwned checks in Supabase Auth → Password Security (if available on your plan).
- **Grant Admin Role:** Run in Supabase SQL Editor (replace email with your account email):
  ```sql
  insert into public.user_roles (user_id, role)
  select id, 'admin' from auth.users where email = 'you@example.com'
  on conflict (user_id, role) do nothing;
  ```
- **Optional signup trigger:** `ensure_user_profile()` runs automatically on login/callback/dashboard; you can also attach `on_auth_user_created` in SQL Editor if you want rows created immediately at signup.

## GitHub & Vercel Deployment
- **GitHub:** Push `main` to `https://github.com/sairudramsh/are-you-strong`.
- **Vercel (when ready):**
  1. Import the GitHub repository in Vercel (framework auto-detected as Next.js).
  2. Add all 4 environment variables above (`NEXT_PUBLIC_SITE_URL` set to your `https://...` domain; keep `SUPABASE_SERVICE_ROLE_KEY` server-only).
  3. Deploy and add `https://<your-vercel-domain>/auth/callback` to Supabase Auth Redirect URLs.

## Known Limitations & Pre-Launch Reminders
- **Manual signed-in browser QA recommended:** Full automated E2E runs require real credentials; please verify signed-in flows in a browser with a disposable test account: female onboarding → `/characters` → `/awakening` → `/dashboard/health` check-in/cycle deletion, private photo upload/delete, CSV/JSON export, and `DELETE /api/account`.
- **Nutrition data estimates:** Food macros use estimated reference values (`IFCT 2017` Indian foods and `USDA FDC` international estimates). Always advise users to consult qualified professionals for medical or therapeutic diets.
- **Cycle dates are informational:** Estimated cycle dates are never treated as confirmed dates and never force rest or training intensity alone.
- **RLS InitPlan warnings:** Supabase Performance Advisor flags `auth.uid()` initplan wrappers (`INFO`/`WARN` at high scale). Policies are verified secure; rewriting all 58 policies can be scheduled if traffic scales up.
- **SECURITY DEFINER notices:** The 8 flagged `SECURITY DEFINER` RPCs are intentional and enforce `auth.uid()` or `is_admin(auth.uid())` internally with `anon` execution revoked.
- **Third-party IP & artwork licensing:** ARE YOU STRONG? (AYS) is an independent project not affiliated with, endorsed by, or sponsored by any anime studio, publisher, or copyright holder. Confirm rights/licenses for third-party character names and supplied PNG artwork before public or commercial launch.
- **Medical disclaimer:** Educational fitness guidance for adults 18+ only — not medical advice, diagnosis, or treatment.
