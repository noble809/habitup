/**
 * Weekly wrap (pure, unit tested): everything the /wrap page and the share
 * image show for one Monday–Sunday week. Day states reuse the Calendar's
 * `habitDayState`, and streaks come from streaks.ts, so every screen agrees.
 */
import { habitDayState, type OverviewHabit } from "./calendar-overview";
import { addDays, daysBetween, eachDay, startOfWeek, type ISODate } from "./dates";
import { computeStreaks } from "./streaks";

export interface WrapHabit extends OverviewHabit {
  reminderTime: string | null;
}

export type WrapDayLevel = "all" | "some" | "none" | "rest";

export interface WrapDay {
  date: ISODate;
  due: number;
  done: number;
  level: WrapDayLevel;
}

export interface WrapHabitRef {
  id: string;
  name: string;
  emoji: string;
}

export interface WeeklyWrap {
  start: ISODate;
  end: ISODate;
  /** Habits that existed during the week. 0 means there's nothing to wrap. */
  habitCount: number;
  checkIns: number;
  lastWeek: number;
  /** More check-ins than any earlier week (needs at least one earlier week with a habit). */
  bestWeekEver: boolean;
  days: WrapDay[];
  /** Highest current streak at the end of the week. */
  longestStreak: (WrapHabitRef & { count: number; weekly: boolean }) | null;
  /** Best done/due ratio this week (ties: more check-ins). */
  mostConsistent: (WrapHabitRef & { done: number; due: number }) | null;
  /** Lowest ratio under 100%, never the same habit as `mostConsistent`. */
  needsLove: (WrapHabitRef & { done: number; due: number; reminderTime: string | null }) | null;
}

function existedDuring(h: OverviewHabit, start: ISODate, end: ISODate): boolean {
  return h.streak.createdOn <= end && (!h.archivedOn || h.archivedOn >= start);
}

function countIn(h: OverviewHabit, start: ISODate, end: ISODate): number {
  let n = 0;
  for (const d of h.done) {
    if (d >= start && d <= end && d >= h.streak.createdOn && (!h.archivedOn || d <= h.archivedOn)) n++;
  }
  return n;
}

/** Check-ins done vs. due for one habit in one week. */
export function weekScore(h: OverviewHabit, monday: ISODate, today: ISODate): { done: number; due: number } {
  const sunday = addDays(monday, 6);
  if (h.streak.frequency === "x_per_week") {
    // No fixed days: the target, capped by the days the habit was around that week.
    const from = h.streak.createdOn > monday ? h.streak.createdOn : monday;
    const to = h.archivedOn && h.archivedOn < sunday ? h.archivedOn : sunday;
    const available = Math.max(0, daysBetween(from, to) + 1);
    const due = Math.min(Math.max(1, h.streak.timesPerWeek ?? 1), available);
    return { done: Math.min(countIn(h, monday, sunday), due), due };
  }
  let done = 0;
  let due = 0;
  for (const d of eachDay(monday, sunday)) {
    const s = habitDayState(h, d, today);
    if (s === "off") continue;
    due++;
    if (s === "done") done++;
  }
  return { done, due };
}

/**
 * @param monday first day of the wrapped week
 * @param today the user's local today (normally after the week)
 */
export function buildWeeklyWrap({
  habits,
  monday,
  today,
}: {
  habits: readonly WrapHabit[];
  monday: ISODate;
  today: ISODate;
}): WeeklyWrap {
  const start = startOfWeek(monday);
  const end = addDays(start, 6);
  const active = habits.filter((h) => existedDuring(h, start, end));

  const total = (from: ISODate) =>
    habits.reduce((n, h) => n + countIn(h, from, addDays(from, 6)), 0);
  const checkIns = total(start);
  const lastWeek = total(addDays(start, -7));

  // Best week ever: compare with every earlier week since the oldest habit.
  const oldest = habits.reduce<ISODate | null>(
    (min, h) => (min === null || h.streak.createdOn < min ? h.streak.createdOn : min),
    null,
  );
  let bestWeekEver = false;
  if (oldest && checkIns > 0 && startOfWeek(oldest) < start) {
    bestWeekEver = true;
    for (let w = startOfWeek(oldest); w < start; w = addDays(w, 7)) {
      if (total(w) >= checkIns) {
        bestWeekEver = false;
        break;
      }
    }
  }

  const days: WrapDay[] = eachDay(start, end).map((date) => {
    const states = active.map((h) => (date > today ? "off" : habitDayState(h, date, today)));
    const due = states.filter((s) => s !== "off").length;
    const done = states.filter((s) => s === "done").length;
    const level: WrapDayLevel = due === 0 ? "rest" : done === due ? "all" : done > 0 ? "some" : "none";
    return { date, due, done, level };
  });

  const ref = (h: WrapHabit): WrapHabitRef => ({ id: h.id, name: h.name, emoji: h.emoji });

  let longestStreak: WeeklyWrap["longestStreak"] = null;
  const streakDay = end < today ? end : today;
  for (const h of active) {
    const upTo = [...h.done].filter((d) => d <= streakDay);
    const count = computeStreaks(h.streak, upTo, streakDay).current;
    if (count > 0 && (!longestStreak || count > longestStreak.count)) {
      longestStreak = { ...ref(h), count, weekly: h.streak.frequency === "x_per_week" };
    }
  }

  const scored = active
    .map((h) => ({ h, ...weekScore(h, start, today) }))
    .filter((s) => s.due > 0)
    .map((s) => ({ ...s, ratio: s.done / s.due }));

  const best = [...scored].sort((a, b) => b.ratio - a.ratio || b.done - a.done)[0];
  const mostConsistent = best && best.done > 0 ? { ...ref(best.h), done: best.done, due: best.due } : null;

  const worst = scored
    .filter((s) => s.ratio < 1 && s.h.id !== mostConsistent?.id)
    .sort((a, b) => a.ratio - b.ratio || b.due - a.due)[0];
  const needsLove = worst
    ? { ...ref(worst.h), done: worst.done, due: worst.due, reminderTime: worst.h.reminderTime }
    : null;

  return {
    start,
    end,
    habitCount: active.length,
    checkIns,
    lastWeek,
    bestWeekEver,
    days,
    longestStreak,
    mostConsistent,
    needsLove,
  };
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatarColor: string;
  count: number;
  isMe: boolean;
}

/**
 * Squad leaderboard, most check-ins first. Ties share a rank (1, 2, 2, 4).
 * Shows the top `limit`, plus you at the end if you'd be cut off.
 */
export function rankLeaderboard(
  entries: readonly LeaderboardEntry[],
  limit = 5,
): (LeaderboardEntry & { rank: number })[] {
  const sorted = [...entries].sort(
    (a, b) => b.count - a.count || Number(b.isMe) - Number(a.isMe) || a.name.localeCompare(b.name),
  );
  const ranked = sorted.map((e) => ({
    ...e,
    rank: sorted.findIndex((x) => x.count === e.count) + 1,
  }));
  const top = ranked.slice(0, limit);
  const me = ranked.find((e) => e.isMe);
  if (me && !top.includes(me)) top[top.length - 1] = me;
  return top;
}
