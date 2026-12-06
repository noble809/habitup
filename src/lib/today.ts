import "server-only";
import { cache } from "react";
import { createClient } from "./supabase/server";
import type { CurrentProfile } from "./auth";
import { addDays, localHour, todayIn, weekDates, type ISODate } from "./dates";
import { frequencyLabel, tileColor, toStreakHabit, type TodayHabit } from "./habits";
import { computeStreaks, graceDaysLeft, isDueToday, isInGrace, isScheduled } from "./streaks";
import type { DayState } from "./streaks";

export interface WeekDay {
  date: ISODate;
  state: DayState;
}

export interface SquadMember {
  id: string;
  name: string;
  username: string;
  avatarColor: string;
  done: number;
  total: number;
  streak: number;
}

export interface TodayData {
  today: ISODate;
  hour: number;
  habits: TodayHabit[];
  week: WeekDay[];
  /** Best live streak across habits, not counting today. */
  topStreakBefore: number;
  nextReminder: { habitName: string; time: string } | null;
  squad: SquadMember[];
}

function groupDates(rows: { habit_id: string; date: string }[]): Map<string, Set<ISODate>> {
  const map = new Map<string, Set<ISODate>>();
  for (const r of rows) {
    const set = map.get(r.habit_id) ?? new Set<ISODate>();
    set.add(r.date);
    map.set(r.habit_id, set);
  }
  return map;
}

/** The user's active habits + all their check-in dates. Cached per request. */
const loadMine = cache(async (userId: string) => {
  const supabase = await createClient();
  const [{ data: habitRows }, { data: checkRows }] = await Promise.all([
    supabase
      .from("habits")
      .select("*")
      .eq("user_id", userId)
      .is("archived_at", null)
      .order("created_at", { ascending: true }),
    supabase.from("check_ins").select("habit_id, date").eq("user_id", userId),
  ]);
  return { habits: habitRows ?? [], doneByHabit: groupDates(checkRows ?? []) };
});

/** Longest live streak across the user's habits (for the sidebar card). */
export async function getTopStreak(profile: CurrentProfile): Promise<number> {
  const today = todayIn(profile.timezone);
  const { habits, doneByHabit } = await loadMine(profile.id);
  let top = 0;
  for (const row of habits) {
    const dates = doneByHabit.get(row.id) ?? new Set<ISODate>();
    top = Math.max(top, computeStreaks(toStreakHabit(row, profile.timezone), dates, today).current);
  }
  return top;
}

export async function getTodayData(profile: CurrentProfile): Promise<TodayData> {
  const tz = profile.timezone;
  const now = new Date();
  const today = todayIn(tz, now);
  const { habits, doneByHabit } = await loadMine(profile.id);

  const todayHabits: TodayHabit[] = [];
  let topStreakBefore = 0;

  for (const row of habits) {
    const h = toStreakHabit(row, tz);
    const done = doneByHabit.get(row.id) ?? new Set<ISODate>();
    const withoutToday = [...done].filter((d) => d !== today);
    const streakBefore = computeStreaks(h, withoutToday, today).current;
    const doneToday = done.has(today);
    topStreakBefore = Math.max(topStreakBefore, streakBefore + (doneToday ? 1 : 0));

    if (!isDueToday(h, today, done)) continue;
    todayHabits.push({
      id: row.id,
      name: row.name,
      emoji: row.emoji,
      goalText: row.goal_text,
      frequencyLabel: frequencyLabel(row),
      doneToday,
      streakBefore,
      graceDaysLeft: graceDaysLeft(h, today),
      tile: tileColor(row.id),
    });
  }

  // This week strip: a day is "done" when every habit scheduled that day was done.
  const week: WeekDay[] = weekDates(today).map((date) => {
    if (date > today) return { date, state: "future" };
    const scheduled = habits
      .map((row) => ({ row, h: toStreakHabit(row, tz) }))
      .filter(({ h }) => date >= h.createdOn && h.frequency !== "x_per_week" && isScheduled(h, date));
    const allDone =
      scheduled.length > 0 && scheduled.every(({ row }) => doneByHabit.get(row.id)?.has(date));
    if (allDone) return { date, state: "done" };
    if (date === today) return { date, state: "today" };
    if (scheduled.length === 0) return { date, state: "off" };
    const missedOutsideGrace = scheduled.some(
      ({ row, h }) => !doneByHabit.get(row.id)?.has(date) && !isInGrace(h, date),
    );
    return { date, state: missedOutsideGrace ? "missed" : "grace" };
  });

  // Next reminder: the soonest reminder later today for a habit not done yet.
  const nowHHMM = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(now);
  const upcoming = habits
    .filter((r) => r.reminder_time && r.reminder_time.slice(0, 5) > nowHHMM)
    .filter((r) => todayHabits.some((t) => t.id === r.id && !t.doneToday))
    .sort((a, b) => (a.reminder_time ?? "").localeCompare(b.reminder_time ?? ""));
  const nextReminder = upcoming[0]
    ? { habitName: upcoming[0].name, time: upcoming[0].reminder_time as string }
    : null;

  return {
    today,
    hour: localHour(tz, now),
    habits: todayHabits,
    week,
    topStreakBefore,
    nextReminder,
    squad: await getSquadToday(profile.id, now),
  };
}

/** Accepted friends with their progress today (shared habits only — RLS enforces this). */
async function getSquadToday(userId: string, now: Date): Promise<SquadMember[]> {
  const supabase = await createClient();
  const { data: friendships } = await supabase
    .from("friendships")
    .select("requester_id, addressee_id")
    .eq("status", "accepted");

  const friendIds = (friendships ?? []).map((f) => (f.requester_id === userId ? f.addressee_id : f.requester_id));
  if (friendIds.length === 0) return [];

  const [{ data: profiles }, { data: habits }, { data: checks }] = await Promise.all([
    supabase.from("profiles").select("id, username, display_name, avatar_color, timezone").in("id", friendIds),
    supabase.from("habits").select("*").in("user_id", friendIds).is("archived_at", null),
    // Enough history for current streaks without pulling everything.
    supabase
      .from("check_ins")
      .select("habit_id, date")
      .in("user_id", friendIds)
      .gte("date", addDays(todayIn("UTC", now), -120)),
  ]);

  const doneByHabit = groupDates(checks ?? []);

  return (profiles ?? [])
    .map((p) => {
      const friendToday = todayIn(p.timezone, now);
      let done = 0;
      let total = 0;
      let streak = 0;
      for (const row of (habits ?? []).filter((h) => h.user_id === p.id)) {
        const h = toStreakHabit(row, p.timezone);
        const dates = doneByHabit.get(row.id) ?? new Set<ISODate>();
        streak = Math.max(streak, computeStreaks(h, dates, friendToday).current);
        if (!isDueToday(h, friendToday, dates)) continue;
        total += 1;
        if (dates.has(friendToday)) done += 1;
      }
      return {
        id: p.id,
        name: p.display_name ?? p.username,
        username: p.username,
        avatarColor: p.avatar_color,
        done,
        total,
        streak,
      };
    })
    .sort((a, b) => b.done / Math.max(1, b.total) - a.done / Math.max(1, a.total));
}
