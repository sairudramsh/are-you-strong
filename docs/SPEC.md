# AYS Product Specification

Message: "You are not here to watch someone else become stronger. You are here to become stronger yourself."
Secondary tagline: YOUR BODY. YOUR ARC. YOUR EVOLUTION.

## 1. Design
Premium dark "game system" interface inspired by anime RPG aesthetics: black and dark navy, electric blue and purple, glowing holographic panels, restrained glassmorphism, futuristic headings with a readable body font, smooth transitions, atmospheric backgrounds.
Avoid generic fitness templates, rounded cards everywhere, white backgrounds, cartoon styling, clutter and heavy animation. Define design tokens once. Respect `prefers-reduced-motion`.
Sounds (quest complete, level up, rank up, notification) are subtle, off until the user enables them, and never autoplay.

## 2. Routes
- Public: `/`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/auth/callback`, `/characters`, `/about`, `/privacy`, `/terms`
- Signed in: `/onboarding/character`, `/onboarding`, `/awakening`, `/dashboard` and `/dashboard/{quests,workouts,nutrition,progress,history,achievements,profile,settings}`
- Admin: `/admin`

Journey: landing > register > verify email > login > choose character > assessment > awakening > programme generated > dashboard. Returning users skip completed steps.

## 3. Landing page
Hero "ARE YOU STRONG?" with "Your journey begins with a single decision. Choose your character. Accept your missions. Transform yourself." Buttons: START YOUR JOURNEY, EXPLORE CHARACTERS. Character silhouette, energy effects, lightweight particles.
Sections: How It Works (choose, awaken, receive programme, complete quests, evolve), character showcase, features, final CTA "YOUR STORY IS WAITING. START NOW."

## 4. Auth
Supabase email/password: register, verify, login, logout, forgot and reset password, persistent session, protected routes enforced on the server. Production needs custom SMTP (document the setup).

## 5. Characters
One primary character. Changing it creates a new plan and keeps all history.

| Character (anime) | Emphasis | Programme identity | Difficulty |
|---|---|---|---|
| Sung Jin-Woo (Solo Leveling) | Lean muscle, functional strength, conditioning | Progressive full body and conditioning | Intermediate |
| Baki Hanma (Baki) | Muscle, explosive strength, combat conditioning | Strength, power and boxing rounds | Hard |
| Toji Fushiguro (Jujutsu Kaisen) | Power, agility, functional strength | Heavy compounds, sprints, agility | Hard |
| Saitama (One Punch Man) | Foundation, cardio, consistency | Simple bodyweight and running base | Beginner friendly |
| Roronoa Zoro (One Piece) | Strength, grip, core | Pulling, carries, rotation and core | Hard |
| Izuku Midoriya (My Hero Academia) | All-round athleticism, mobility | Skill progressions and mobility | Intermediate |

Each needs: introduction, physique inspiration, athletic traits, training philosophy, its own template and its own awakening text. Templates must differ in weekly split and exercise selection. Never copy a fictional training routine or diet literally. Character difficulty never overrides the user's experience level.

**Artwork:** use original silhouettes or emblems. Do not download or generate likenesses of these characters. Store image paths in the database so licensed art can be added. Note: character names and franchises are also third-party IP; the owner must check this before any public or commercial launch. Show a "not affiliated" notice.

## 6. Onboarding
Multi-step wizard with progress bar, saved per step, editable later.
1. Age, height (cm), weight (kg), gender (optional)
2. Experience: beginner, intermediate, advanced
3. Health screening (chest pain, fainting, heart or blood pressure condition, pregnancy, doctor advised against exercise). Then optional private injuries, disabilities, mobility limits, excluded exercises
4. Occupation: student, professional, self-employed, athlete, other
5. Equipment: none, dumbbells, bands, home gym, full gym (multi-select)
6. Minutes per day, training days, location, rest days
7. Goal: lean muscle, muscle, fat loss, strength, endurance, athletic, boxing/MMA
8. Diet (vegetarian, eggetarian, non-vegetarian, vegan), allergies, restrictions, daily budget, available foods, cooking facilities, hostel/mess/home

Rules (defaults, confirm with owner): users must be 18+. Any positive screening answer shows advice to get medical clearance and limits the plan to gentle activity until the user confirms clearance. Ask consent before storing health data.

## 7. Awakening
Character-specific, original text, skippable, keyboard accessible.
Sung Jin-Woo example: fade to black, blue particles, window: "PLAYER DETECTED" / "ARE YOU READY?" / "YOUR JOURNEY TOWARDS BECOMING STRONGER BEGINS HERE." Then "AWAKENING QUEST: Will you accept the challenge?" ACCEPT / DECLINE. Accept: "CONGRATULATIONS, PLAYER. YOUR TRAINING JOURNEY HAS BEGUN." Decline: return to dashboard preview with the option to accept later; no penalty.

## 8. Workout engine
Rule-based and deterministic (no paid AI API). Inputs: character, age, body data, experience, goal, equipment, limitations, time, rest days.
- Order: take character template, pick level variant, filter out excluded and contraindicated exercises, substitute by movement pattern and equipment, fit to available time.
- If no safe substitute exists, drop the slot and tell the user.
- Includes strength, cardio, mobility, flexibility, core and recovery; daily, weekly and monthly views.
- Each item: day, title, category, exercise, sets, reps or duration, rest, difficulty, equipment, instructions, progression target.
- Progression only when targets were met and reported difficulty was manageable; small steps; hold or reduce after pain, high difficulty or missed sessions.
- Exercise library: instructions, muscles, demo media (placeholder until supplied), common mistakes, safety notes, equipment, movement pattern, contraindication tags.
- Logging: sets, reps, weight, duration, difficulty (1-10), pain flag. A pain flag stops progression and advises rest or a professional.

## 9. Daily quests
Example: "DAILY QUEST: SHADOW HUNTER, DAY 01". Each mission shows instructions, targets, checkbox, actual performance and status. The user submits a session report.
- States: not_started, in_progress, completed, partial, unreported, missed (user says they did not train), rest_day.
- Deadline: default 23:59 in the user's stored IANA timezone, configurable, plus a 2 hour grace period. Judged by server time. Changing timezone or deadline applies from the next day.
- Close overdue quests with an idempotent server job (Supabase pg_cron), also checked when the user opens the app.
- Penalties (unreported or missed): lose streak bonus, optional -20 XP (never below 0 or below current level), reflection quest, or reschedule. Store reason and date. Rest days are never penalised. Illness or injury can be marked and is not penalised.

## 10. XP, levels, ranks
Admin-configurable values: workout completed +100; every quest item completed +50 bonus; weekly target +300; strength milestone +200; training arc (4 weeks) +500.
- Level n to n+1 needs 200 + 50 x (n - 1) XP.
- Ranks by level: E 1-9, D 10-19, C 20-34, B 35-49, A 50-69, S 70+. Ranks are game progress, not a fitness certification.
- XP ledger is append-only with a unique key (user, source type, source id). Extra sets earn no extra XP.
- Strength milestones are self-reported: label them so and reject implausible jumps.
- Progress bars, level-up animation, rank badges, achievements, weekly streaks, monthly milestones. Rest days do not break streaks.

## 11. Nutrition
Deterministic meal templates built from a food table with values from a cited source (default: Indian Food Composition Tables; currency INR; confirm with owner).
- Energy estimate: Mifflin-St Jeor with activity factor; if gender is not given, use the midpoint and say it is approximate.
- Deficit at most about 15%, surplus at most about 10%. No deficit if BMI is under 18.5. Stop and refer to a professional for pregnancy or a reported eating disorder or relevant medical condition.
- Breakfast, morning snack, lunch, evening snack, dinner: food, quantity, kcal, protein, carbs, fat, preparation. Values are estimates.
- Hard filter for allergies and diet type.
- Ask "CAN YOU AFFORD THIS MEAL PLAN?" (yes, partially, no). If not yes, ask budget, diet, foods at home, hostel/mess dependence, cooking ability, foods to avoid; regenerate.
- Substitutions (whey to eggs, milk, curd, pulses or soya; almonds to peanuts; quinoa to rice; imported to seasonal fruit) must be re-portioned and rechecked. If the budget cannot meet the targets, say so honestly.
- Meal completion logging; regenerate any time.

## 12. Dashboard and tracking
- Top: welcome, character, rank, level, XP bar, streak.
- Status: strength, endurance, mobility, consistency, overall. Label each as Measured (from logs) or Game score, show the formula, and show "not enough data" rather than a number.
- Today: quests, completion, deadline, meals and macros.
- Charts (real data only): weekly workouts, monthly performance, weight, strength, completion rate.
- History: workouts, missed quests, rest days, nutrition.
- Quick actions: START WORKOUT, VIEW MEAL PLAN, CHECK STATUS, VIEW ACHIEVEMENTS.
- Track weight, height, chest, waist, arms, thighs, performance, consistency, cardio, nutrition adherence; monthly comparison; export (CSV and JSON).
- Optional progress photos: private bucket, per-user paths, short-lived signed URLs, deletable.

## 13. Profile and settings
Show email, username, character, fitness details, level, rank, achievements, history, nutrition preferences. Allow edits, character change, previous programmes, export, sound and deadline settings, and account deletion (server route that removes rows, photos and the auth user, after confirmation).

## 14. Admin
Role checked on the server and by RLS; first admin assigned by a documented SQL step. Manage characters and artwork, templates, exercises and videos, nutrition templates, XP, ranks, quest rules; view aggregate analytics only, not users' health data or photos.

## 15. Database
Tables: profiles, user_roles, user_preferences, characters, user_characters, fitness_assessments, exercises, workout_templates, template_exercises, workout_plans, plan_days, plan_exercises, daily_quests, quest_items, workout_logs, foods, nutrition_templates, nutrition_plans, meal_logs, progress_records, achievements, user_achievements, xp_transactions, user_streaks, penalties, game_config.
Use foreign keys, constraints, indexes, timestamps.
RLS: users see only their own rows. They may edit their own profile, preferences, assessments and logs, but are **read-only** on XP, streaks, achievements, penalties, roles and quest status. Catalogue tables are readable by users, writable by admins. Test isolation with two users.

## 16. UX
Responsive on desktop, tablet, Android and iPhone; mobile navigation; accessible forms; loading, error, empty and success states; confirmation dialogs.
