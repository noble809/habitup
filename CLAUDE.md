# CLAUDE.md — HabitUp

Guidance for Claude Code when working in this repository.

HabitUp is a habit-tracking web app for students and young adults. It's a solo school project by Billy.

**Read these first:**
- `docs/project.md`: features, rules (streaks, grace period, privacy), data model, routes, milestones.
- `docs/design.md`: tokens, typography, components, motion, and specs for every screen.
- Figma, the source of truth for visuals: https://www.figma.com/design/TmN19u0XqCyfFQAitAsaXC

If code and these docs disagree, ask Billy rather than guessing. Update the docs when a decision changes.

---

## Stack

- **Next.js 16** (App Router) + **TypeScript** in strict mode. Read `node_modules/next/dist/docs/` before using unfamiliar APIs — v16 differs from older Next (e.g. `middleware.ts` is now `src/proxy.ts`, strict parallel-route matching).
- `cacheComponents` is **off** on purpose: nearly every page reads the Supabase session cookie, so we use classic dynamic rendering.
- **Tailwind CSS v4**, with the design tokens from `docs/design.md` in the `@theme` block of `src/styles/globals.css` (no `tailwind.config.ts`). Default Tailwind colours, radii and font sizes are reset, so only tokens work (`bg-violet`, `rounded-card`, `shadow-pop-md`, `text-h2`, `font-display`…). `pop-press` gives the squish press.
- **Framer Motion** for animation, plus `canvas-confetti` for check-in bursts.
- **Supabase** for Postgres, Auth (email + Google) and Row Level Security. Use `@supabase/ssr` for server and browser clients.
- Fonts come from `next/font/google`: **Bricolage Grotesque** (headings, numbers) and **DM Sans** (body).
- Package manager: **npm**. Hosting: Vercel.

## Commands

```bash
npm install          # install dependencies
npm run dev          # start dev server on http://localhost:3000
npm run build        # production build (must pass before you call work done)
npm run lint         # ESLint
npm run typecheck    # next typegen && tsc --noEmit
npm test             # unit tests (Vitest)

# Supabase (CLI) — hosted project "habitup", linked via `npx supabase link`
npx supabase migration new <name>        # new SQL migration
npx supabase db push --remote --dry-run  # preview pending migrations on hosted
npx supabase db push --remote            # apply them (Billy runs this; it asks to confirm)
npm run db:types                         # regenerate src/lib/supabase/types.ts from hosted
npx supabase test db --remote            # pgTAP RLS tests in supabase/tests/ against hosted
# Optional local stack (needs Docker): npx supabase start / db reset / npm run db:types:local
```

If a script above doesn't exist yet, add it to `package.json` instead of skipping the check.

## Project structure

```
src/
  app/
    (auth)/login/  (auth)/signup/      # sign-in screens
    (app)/layout.tsx                   # sidebar (desktop) + tab bar (mobile)
    (app)/page.tsx                     # Today
    (app)/habits/page.tsx              # My habits list
    (app)/habits/[id]/page.tsx         # Habit detail (view: components/habits/HabitDetailView)
    (app)/habits/[id]/edit/page.tsx    # Edit, archive, delete
    (app)/habits/new/                  # New habit full page (hard navigation)
    @modal/(.)habits/new/              # New habit as modal (desktop) / sheet (mobile) — slot lives at the root layout
    (app)/calendar/page.tsx            # Month overview across habits (view-only)
    (app)/friends/page.tsx
    (app)/reminders/page.tsx           # Reminder settings (+ actions.ts)
    api/reminders/send/route.ts        # reminders job (pg_cron → here, Bearer REMINDERS_SECRET)
    api/reminders/unsubscribe/route.ts # signed one-click unsubscribe (POST)
    unsubscribe/page.tsx               # public confirm page for that link
    (app)/wrap/page.tsx                # Weekly wrap (+ wrap/image/route.tsx: share PNG)
    auth/callback/route.ts             # Supabase OAuth callback
  components/
    ui/          # design-system pieces: Button, Chip, Input, Avatar, StreakBadge,
                 # CheckButton, CalendarDay, Toggle, ProgressBar, ProgressRing, Card
    habits/      # HabitRow, HabitForm, ConsistencyCalendar, StatsCards, GoalCard
    calendar/    # MonthOverview (grid + day panel)
    reminders/   # EmailSettings, ReminderRow
    friends/     # FriendCard, FriendRequest, OutgoingRequests, AddFriend, ReactButton, ActivityFeed, SquadToday
    wrap/        # StoryCard, DayChart, Leaderboard, NeedsLove, WrapStories (mobile), ShareWrapButton, CountUp
    layout/      # Sidebar, TabBar, NavItem
  lib/
    supabase/    # server.ts, client.ts, admin.ts (service role, server jobs only), middleware.ts (used by src/proxy.ts), types.ts (generated)
    auth.ts      # getCurrentProfile() — the data access layer for the signed-in user
    today.ts     # server-only queries for the Today screen
    habit-detail.ts  # server-only loader for Habit detail
    friends.ts   # server-only: friendships, squad progress (Today + Friends), getFriendsPageData()
    activity.ts  # Squad activity feed builder (pure, unit tested)
    calendar.ts  # server-only loader for the Calendar page
    calendar-overview.ts  # month overview grading per day (pure, unit tested)
    reminders.ts # who gets a reminder email now + next reminder (pure, unit tested)
    reminder-email.ts  # email subject/HTML/text (pure, unit tested)
    reminders-data.ts  # server-only loader for /reminders
    email.ts     # server-only Resend sender (fetch)
    unsubscribe-token.ts  # HMAC tokens for unsubscribe links
    wrap.ts      # weekly wrap stats + leaderboard ranking (pure, unit tested)
    weekly-wrap.ts   # server-only loader for /wrap and its share image
    brand-colors.ts  # palette as hex, only for next/og images
    friend-form.ts   # zod validation for the add-a-friend input (pure, unit tested)
    goals.ts     # goal progress + "on track" (pure, unit tested)
    habit-form.ts    # zod validation for New/Edit habit (pure, unit tested)
    streaks.ts   # streak + grace-period logic (pure functions, unit tested)
    dates.ts     # timezone-aware "today", week ranges
    i18n/        # fr.ts (all UI copy) + index.ts (`t`, LOCALE). French only for now
  styles/globals.css
supabase/
  migrations/    # SQL schema + RLS policies
  seed.sql
docs/
  project.md  design.md
```

Component names should match the Figma components (Button, Habit row → `HabitRow`, Check button → `CheckButton`, Calendar day → `CalendarDay`, Sidebar, Tab bar → `TabBar`, and so on).

## Rules

### Design
- Use the tokens only. Don't hard-code hex values, ad-hoc shadows or font sizes. Colours come from the `ink / cream / violet / lime / flame / pink / sky / sun` palette and their `-soft` versions.
- Follow the "sticker" look: 2px ink outline, and a hard shadow with no blur (`pop-sm` 2px, `pop-md` 4px, `pop-lg` 6px). Buttons are pills.
- Habit icons are **emoji strings** stored in the DB, not an icon library.
- Desktop first (1440), and every screen must work down to 375px. Below `md`, the sidebar becomes the bottom tab bar with the centre "+" button.
- Every animation must respect `prefers-reduced-motion`. Use the motion specs in design.md §5 (pop press, check-in burst, flame flicker, stagger in).
- Touch targets are at least 44px. Never show a state with colour alone (see design.md §8).

### Data and privacy (most important)
- **Every table has RLS enabled**, with policies in migrations. Never turn RLS off to "make it work".
- Never ship the Supabase **service role key** to the browser. Only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are public.
- Friends can only read habits where `is_shared = true` and the friendship is `accepted`. Write a test or SQL check for this policy.
- Change the schema only through migration files in `supabase/migrations/`. Regenerate `types.ts` after each one.
- The hosted project does **not** auto-grant new tables. Every new table's migration must `grant` the operations its RLS policies allow to `authenticated` (and `service_role` if a job needs it), never to `anon`. Without a grant, queries fail with "permission denied" even when a policy matches.

### Business logic
- **Streaks** are calculated from `check_ins` in `src/lib/streaks.ts`. The rules are in project.md §5.4:
  - A new habit has a grace period (`grace_days`, default **3**, creation day included) during which a missed scheduled day does not reset the streak.
  - After the grace period, a missed scheduled day resets the streak to 0.
  - Days that aren't scheduled are ignored.
  - Today doesn't count as missed until it's over.
- "Today" is always worked out in the **user's timezone** (`profiles.timezone`), never in server UTC.
- A check-in is unique per `(habit_id, date)`. Tapping again undoes it.
- Check-ins update the UI **optimistically** and roll back on error.
- Keep `streaks.ts` and `dates.ts` pure and fully unit tested, including grace-period edges, weekday-only habits and timezone boundaries.

### Code style
- TypeScript strict. No `any` unless there's a comment explaining why.
- Use Server Components by default. Add `"use client"` only for interactivity or animation.
- Do mutations with Server Actions, and validate input with **zod**.
- Keep components small and match the Figma variants as props (for example `<Button variant="primary|secondary|lime|ghost">`, `<CalendarDay state="done|missed|grace|today|future">`).
- UI copy is friendly, short and encouraging (design.md §7). Never shame missed days.
- The UI is in **French** (informal "tu", gender-neutral wording). Never hard-code user-facing text in components: add it to `src/lib/i18n/fr.ts` and use `t.…`. Format dates with `LOCALE` from `@/lib/i18n`. English can be added later as `en.ts` typed `Messages`.

### Workflow
- Before saying a task is done, run `npm run lint`, `npm run typecheck`, `npm test` and `npm run build`, and fix any failures.
- Work in small commits with clear messages. One feature per branch or PR.
- Don't add new dependencies without a reason. Prefer what's already in the stack.
- Never commit `.env*` files. Keep `.env.example` up to date.

## Environment variables

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=        # server only: reminders job + unsubscribe links
RESEND_API_KEY=                   # server only: reminder emails (Resend)
REMINDERS_FROM=                   # sender; empty = Resend test sender
REMINDERS_SECRET=                 # cron auth + signs unsubscribe links
NEXT_PUBLIC_VAPID_PUBLIC_KEY=     # web push (optional)
VAPID_PRIVATE_KEY=
```

Google sign-in is configured in the Supabase dashboard (Auth → Providers → Google), with the redirect URL set to `/auth/callback`.

## Open questions (check with Billy)

- Whether XP/levels are a real feature.
