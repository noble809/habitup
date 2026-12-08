# HabitUp — Project

> A web app that helps students and young adults build habits and stick to them.
> School project, built solo by Billy. Design: see [design.md](./design.md) and the [Figma file](https://www.figma.com/design/TmN19u0XqCyfFQAitAsaXC).

---

## 1. Problem

Many people want better habits, like exercising, reading or studying regularly. Starting is easy. Staying consistent is hard:

- Motivation drops after a few days.
- Progress is hard to see.
- One missed day is often enough to make someone give up.

## 2. Solution

HabitUp lets users create their own habits, check them off each day in a few seconds, keep streaks going and set personal goals. Visual tools such as a consistency calendar and a weekly wrap show progress at a glance. Friends can follow each other's progress and cheer each other on.

## 3. Audience

Mainly students and young adults who want a simple, motivating way to organise their daily routine. The tone is playful and very animated, and the app is designed desktop first, then mobile.

## 4. Objectives

1. Make it easy to create and track habits.
2. Encourage consistency through streaks and goals.
3. Show progress clearly.
4. Keep each user's data private and secure.

---

## 5. Features

### 5.1 Accounts and auth
- Sign up and sign in with **email + password** or **Google** (Supabase Auth).
- Password reset by email.
- Profile: display name, unique `@username`, avatar colour or initials.

### 5.2 Habits
- Create a habit with:
  - an emoji icon
  - a name
  - a frequency: every day, weekdays, X times a week, or custom days
  - an optional goal
  - an optional reminder time
  - a "share with friends" toggle
- Edit, archive and delete habits.

### 5.3 Daily check-ins
- The Today screen lists today's habits, with to-do items first on mobile.
- One tap on the check button marks a habit done for today. Tap again to undo.
- Each check-in should take about two seconds and ends with a celebration animation.
- Progress banner: "3 of 5 done today" with a ring.

### 5.4 Streaks (with grace period)
- **Streak** = consecutive scheduled days the habit was completed.
- **Grace period for new habits:** for the first **3 days** after a habit is created (creation day included), a missed day does **not** reset the streak. The day shows as a "Grace" day on the calendar. *(Decided by Billy, 2026-12-06. Stored per habit in `grace_days`.)*
- **After the grace period**, missing a scheduled day resets the streak to 0.
- Days the habit isn't scheduled (for example weekends for a "weekdays" habit) neither count nor break the streak.
- Track the **current streak** and the **best streak** for each habit.
- **"X times a week" habits** have no fixed days, so they're judged per week (Mon–Sun): a finished week with fewer check-ins than the target breaks the streak (outside grace); the current week is always "in progress". The streak number is the count of check-ins across the unbroken run of weeks. The week the habit was created only asks for as many check-ins as there were days left. *(Implementation decision — confirm with Billy.)*
- Unscheduled days and days before the habit existed show as a neutral **"rest"** cell on calendars (no colour, muted number). This is an extra `CalendarDay` state not in Figma yet.

### 5.5 Goals
- An optional personal goal per habit, either a target count ("30 sessions this month") or a quantity ("Run 100 km this term").
- Shown as a progress bar with an "on track" hint.
- **How it works (implementation decision, confirm with Billy):**
  - A goal has an optional free-text label (`goal_text`, e.g. "Run 100 km this term") and an optional **target** over a **period**: this week, this month, or by a date (`goal_period` = `week` | `month` | `by_date`, with `goal_starts_on` / `goal_ends_on` for by-date goals).
  - **Count goal** (no unit): progress = check-ins in the period. **Amount goal** (unit such as "km"): progress = sum of check-in amounts.
  - To keep check-ins one tap, an amount goal sets how much one check-in is worth (`amount_per_check_in`, e.g. 5 km). It's copied onto `check_ins.amount` at check-in time, so editing it later doesn't rewrite history.
  - "On track" = progress is at or above a straight line from 0 to the target across the period. Today isn't counted against you until it's over. Hints: "on track 🚀", "keep going 💪", "goal smashed 🎉".

### 5.6 Consistency calendar
- A month grid per habit with states Done, Missed, Grace, Today and Future.
- Stats: current streak, best streak, completion %, total check-ins.
- **Calendar page (`/calendar`)**, decided by Billy 2026-12-08: one month grid across all habits. Each day is graded by the habits due that day: **all done** (lime), **some** (lime-soft), **none** (white), **grace** (nothing done, every miss in a grace period), **rest** (nothing due). A small bar in each cell shows done/due so the grade isn't colour-only. Tapping a day opens a panel listing that day's habits and their state. Filter chips switch to one habit. Months go from the oldest habit to now (`?month=YYYY-MM&habit=<id>`).
- The calendar is **view-only**: check-ins are only made (or undone) for today, so past streaks can't be rewritten.
- x-per-week habits have no fixed days, so they only count on days they were done (and today while the week's target isn't met). Archived habits count up to the day they were archived.

### 5.7 Reminders
- A reminder time per habit.
- **Email only for the MVP** (decided by Billy, 2026-12-08). Browser push may come later.
- The Today screen shows the "Next reminder" card.
- **When an email goes out:** once the habit's reminder time has passed in the user's timezone (up to 60 min late, so a slow job run doesn't lose it), only if the habit is due that day and not done yet, and **at most once per habit per day** (`reminder_sends`). Reminders due at the same run are grouped into one email.
- **Reminders page (`/reminders`)**, not in Figma: a master "email reminders" switch (`profiles.email_reminders`, on by default), a "send me a test email" button, one row per habit (switch + time, saved instantly), a sun "Next reminder" card and a short "how it works" card.
- Every email has a signed one-click unsubscribe link (`/unsubscribe`, POST only so link scanners can't trigger it) and `List-Unsubscribe` headers.
- **How it runs:** Supabase `pg_cron` calls `POST /api/reminders/send` every 5 minutes with `Authorization: Bearer $REMINDERS_SECRET` (Vercel's free plan only allows daily crons). The route uses the service role key and sends through Resend's HTTP API (no SDK).
- **Setup (once):**
  1. `npx supabase db push --remote` (migration `email_reminders`), then `npm run db:types`.
  2. Create a Resend account and API key. Set `RESEND_API_KEY`, `REMINDERS_SECRET` (`openssl rand -hex 32`) and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local` and in Vercel. Until a domain is verified in Resend, leave `REMINDERS_FROM` empty: the test sender only delivers to the Resend account's own address.
  3. After deploying, in the Supabase SQL editor run:
     `select vault.create_secret('https://<your-app>/api/reminders/send', 'reminders_url');`
     `select vault.create_secret('<same value as REMINDERS_SECRET>', 'reminders_cron_secret');`
     The cron job does nothing until both exist.

### 5.8 Accountability partners (friends)
- Add friends by **@username** only (decided 2026-12-08). Email lookup would let anyone check whether an email has an account, so it's left out of the MVP. They must accept the request; if they had already asked you, adding them accepts their request.
- **Declining deletes the request**, so the sender just sees it disappear and either person can ask again later. Either person can cancel a pending request or remove a friend, which hides shared habits straight away.
- Friends can see your **shared** habits, today's progress and streaks. Unshared habits stay private.
- Send a **cheer** 🎉 to a friend who finished their day, or a **nudge** 👋 to one who hasn't. At most **one of each per friend per day** (UTC date, enforced by a unique index), so nudges can't become spam.
- A "Squad activity" feed shows the last 7 days of friends' check-ins, streak milestones (7, 14, 21, 30, 50, 75, 100… days), new shared habits, and cheers/nudges you sent or received. It's built from existing tables in `src/lib/activity.ts` (no feed table), so it only ever shows what RLS already lets you read.

### 5.9 Weekly wrap
- A summary of the past week (Mon–Sun), shown as tappable story cards:
  - total check-ins, compared with last week
  - longest streak
  - most consistent habit
  - a day-by-day chart
  - the habit that "needs some love", with a suggestion
  - a squad leaderboard
- "Share my wrap" button.
- Decisions (Billy, 2026-12-08):
  - It shows the **last full week** (previous Mon–Sun) by default; arrows go back to older weeks (`/wrap?week=YYYY-MM-DD`).
  - **Sharing makes an image**: a 1080×1920 PNG from `/wrap/image` (Next's built-in `ImageResponse`), opened in the share sheet on phones and downloaded on desktop. It only shows your own numbers, never friends'.
  - The **leaderboard counts shared habits only**, for everyone including you, so it's fair and private habits never leak through a number.
  - "Most consistent" = best done/due ratio that week; "needs some love" = the lowest one under 100% (never the same habit). x-per-week habits are judged against their weekly target.
  - On phones the wrap opens as a full-screen story (Next/Previous, arrow keys or swipe; no auto-advance). Closing it shows the regular page.

---

## 6. Tech stack

| Layer | Choice |
|---|---|
| Framework | **Next.js** (App Router) + **TypeScript** |
| Styling | Tailwind CSS using the tokens from design.md |
| Animation | Framer Motion (+ a small confetti library, e.g. `canvas-confetti`) |
| Backend / DB | **Supabase** (Postgres + Row Level Security) |
| Auth | Supabase Auth: email/password + Google OAuth |
| Reminders | Supabase scheduled function (pg_cron / Edge Function) that sends emails; Web Push for browser notifications |
| Hosting | Vercel (frontend) + Supabase (backend) |

## 7. Suggested data model (Supabase)

```sql
profiles (
  id uuid primary key references auth.users,
  username text unique not null,
  display_name text,
  avatar_color text,
  timezone text default 'Europe/London',   -- needed to know what "today" is
  created_at timestamptz default now()
)

habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  name text not null,
  emoji text not null,
  frequency text not null,            -- 'daily' | 'weekdays' | 'x_per_week' | 'custom'
  days_of_week int[],                 -- for 'custom' (0=Mon … 6=Sun)
  times_per_week int,                 -- for 'x_per_week'
  goal_text text,                     -- e.g. 'Run 100 km this term'
  goal_target numeric, goal_unit text,   -- unit null = count check-ins
  goal_period text,                   -- 'week' | 'month' | 'by_date' (required with a target)
  goal_starts_on date, goal_ends_on date,  -- for 'by_date'
  amount_per_check_in numeric,        -- for amount goals: logged with each check-in
  reminder_time time,                 -- null = no reminder
  is_shared boolean default true,
  grace_days int default 3,
  archived_at timestamptz,
  created_at timestamptz default now()
)

check_ins (
  id uuid primary key default gen_random_uuid(),
  habit_id uuid references habits(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  date date not null,                 -- the user's local date
  amount numeric,                     -- optional, for quantity goals
  created_at timestamptz default now(),
  unique (habit_id, date)
)

friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid references profiles(id) on delete cascade,
  addressee_id uuid references profiles(id) on delete cascade,
  status text not null default 'pending',   -- 'pending' | 'accepted' ('declined' is allowed by the schema but unused: declining deletes the row)
  created_at timestamptz default now(),
  unique (requester_id, addressee_id)
)

reactions (                            -- cheers and nudges
  id uuid primary key default gen_random_uuid(),
  from_user uuid references profiles(id) on delete cascade,
  to_user uuid references profiles(id) on delete cascade,
  habit_id uuid references habits(id) on delete set null,
  kind text not null,                  -- 'cheer' | 'nudge'
  created_at timestamptz default now()
)
```

Streaks are **calculated from `check_ins`** (for example in a SQL function or on the server), not stored. This keeps them correct if a user undoes a check-in. If that turns out slow, cache `current_streak` and `best_streak` on `habits`.

### Row Level Security (privacy)
- `profiles`: anyone signed in can read basic public fields (username, display name, avatar). Users can only update their own profile.
- `habits` and `check_ins`: the owner has full access. Accepted friends can **read** them only when `habits.is_shared = true`.
- `friendships`: only the two people involved can read a row. Only the addressee can accept or decline.
- `reactions`: the sender can insert, only to accepted friends, once per kind per friend per UTC day; `created_at` can't be set by the client. Only the sender and receiver can read.

### Streak algorithm (outline)
```
for each scheduled day d from today backwards:
  if d == today and not checked in yet: skip (today isn't missed until it ends)
  if checked in on d: streak += 1
  else if d < habit.created_at + grace_days: continue   // grace day, streak kept
  else: break                                           // missed → streak ends
```
Use the user's **timezone** to decide what "today" means.

---

## 8. Pages / routes

| Route | Screen (Figma) |
|---|---|
| `/login`, `/signup` | 01 / M01 Sign in |
| `/` (today) | 02 / M02 Today |
| `/habits/[id]` | 03 / M03 Habit detail |
| `/habits/new` (modal / sheet) | 04 / M04 New habit |
| `/friends` | 05 / M05 Friends |
| `/wrap` | 06 / M06 Weekly wrap |
| `/habits/[id]/edit` | Edit habit (reuses the New habit form) + archive / delete. Not in Figma. |
| `/habits` | My habits list (active + archived). Not in Figma, built simply. |
| `/calendar` | Month overview across habits. Not in Figma, built from §5.6. |
| `/reminders` | Reminder settings (§5.7). Not in Figma. |
| `/unsubscribe` | Public page behind the email unsubscribe link. |
| `/settings` | Not designed yet |

## 9. Milestones (suggested)

1. **Setup:** Next.js + TS + Tailwind tokens, Supabase project, auth (email + Google), profiles.
2. **Core:** create and edit habits, the Today screen, check-in and undo.
3. **Streaks and calendar:** streak calculation with grace period, the habit detail page with the month grid and stats, goals.
4. **Friends:** requests, shared progress, cheers and nudges, activity feed (with RLS policies tested).
5. **Reminders:** scheduled emails and web push.
6. **Weekly wrap:** weekly stats and story UI.
7. **Polish:** animations, mobile layout, empty states, accessibility, deploy.

## 10. Non-functional requirements

- **Privacy and security:** RLS on every table, no service key in the browser, and only shared habits are visible to friends.
- **Speed:** a check-in updates the UI instantly (optimistic) and syncs in the background.
- **Responsive:** desktop first (1440), works down to 375px phones.
- **Accessible:** keyboard navigable, 44px touch targets, honours `prefers-reduced-motion`.

## 11. Open questions

- Deadline for the school project?
- Should XP/levels (shown in the sidebar mock-up) be a real feature or decoration?
- ~~Are reminders email only for now?~~ Yes, email only for the MVP (2026-12-08).
