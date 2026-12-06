import "server-only";
import { notFound } from "next/navigation";
import type { CurrentProfile } from "./auth";
import { createClient } from "./supabase/server";
import { getFriendIds } from "./friends";
import { monthGrid, monthKey, parseMonth, shiftMonth, todayIn, type ISODate } from "./dates";
import { frequencyLabel, tileColor, toGoal, toStreakHabit, type HabitRowData } from "./habits";
import { goalProgress, goalTitle, type GoalProgress } from "./goals";
import {
  completionRate,
  computeStreaks,
  dayState,
  graceDaysLeft,
  isDueToday,
  type DayState,
  type StreakResult,
} from "./streaks";

export interface CalendarCell {
  date: ISODate;
  state: DayState;
}

export interface HabitDetail {
  habit: HabitRowData;
  today: ISODate;
  frequencyLabel: string;
  tile: string;
  streak: StreakResult;
  completion: number;
  totalCheckIns: number;
  totalAmount: number;
  doneToday: boolean;
  dueToday: boolean;
  graceDaysLeft: number;
  calendar: {
    year: number;
    month: number;
    weeks: (CalendarCell | null)[][];
    prev: string | null;
    next: string | null;
  };
  goal: (GoalProgress & { title: string; unit: string | null }) | null;
  friendCount: number;
  squad: { id: string; name: string; avatarColor: string }[];
  latestCheer: { name: string; at: string } | null;
}

export async function getHabitDetail(
  profile: CurrentProfile,
  habitId: string,
  monthParam: string | undefined,
): Promise<HabitDetail> {
  if (!/^[0-9a-f-]{36}$/i.test(habitId)) notFound();
  const supabase = await createClient();
  const tz = profile.timezone;
  const today = todayIn(tz);

  const [{ data: habit }, { data: checkRows }, friendIds, { data: cheer }] = await Promise.all([
    supabase.from("habits").select("*").eq("id", habitId).eq("user_id", profile.id).maybeSingle(),
    supabase.from("check_ins").select("date, amount").eq("habit_id", habitId).order("date"),
    getFriendIds(profile.id),
    supabase
      .from("reactions")
      .select("from_user, created_at")
      .eq("to_user", profile.id)
      .eq("kind", "cheer")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);
  if (!habit) notFound();

  const checks = (checkRows ?? []).map((c) => ({ date: c.date, amount: c.amount == null ? null : Number(c.amount) }));
  const dates = checks.map((c) => c.date);
  const done = new Set(dates);
  const h = toStreakHabit(habit, tz);

  // Month shown in the calendar: ?month=YYYY-MM, kept between the habit's first month and now.
  const current = { year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) };
  const firstDate = dates[0] && dates[0] < h.createdOn ? dates[0] : h.createdOn;
  const first = { year: Number(firstDate.slice(0, 4)), month: Number(firstDate.slice(5, 7)) };
  const requested = parseMonth(monthParam) ?? current;
  const key = (ym: { year: number; month: number }) => ym.year * 12 + ym.month;
  const shown = key(requested) > key(current) ? current : key(requested) < key(first) ? first : requested;

  const weeks = monthGrid(shown.year, shown.month).map((week) =>
    week.map((date) => (date ? { date, state: dayState(h, date, today, done) } : null)),
  );

  const goal = toGoal(habit);
  const squadIds = habit.is_shared ? friendIds : [];
  const profileIds = [...new Set([...squadIds.slice(0, 5), ...(cheer ? [cheer.from_user] : [])])];
  const { data: people } = profileIds.length
    ? await supabase.from("profiles").select("id, username, display_name, avatar_color").in("id", profileIds)
    : { data: [] };
  const nameOf = (id: string) => {
    const p = people?.find((x) => x.id === id);
    return p ? (p.display_name ?? p.username) : "A friend";
  };

  return {
    habit,
    today,
    frequencyLabel: frequencyLabel(habit),
    tile: tileColor(habit.id),
    streak: computeStreaks(h, dates, today),
    completion: completionRate(h, dates, today),
    totalCheckIns: checks.length,
    totalAmount: checks.reduce((sum, c) => sum + (c.amount ?? 0), 0),
    doneToday: done.has(today),
    dueToday: isDueToday(h, today, done),
    graceDaysLeft: graceDaysLeft(h, today),
    calendar: {
      ...shown,
      weeks,
      prev: key(shown) > key(first) ? monthKey(shiftMonth(shown, -1)) : null,
      next: key(shown) < key(current) ? monthKey(shiftMonth(shown, 1)) : null,
    },
    goal: goal
      ? { ...goalProgress(goal, checks, today), title: habit.goal_text ?? goalTitle(goal), unit: goal.unit }
      : null,
    friendCount: squadIds.length,
    squad: squadIds.slice(0, 5).map((id) => ({
      id,
      name: nameOf(id),
      avatarColor: people?.find((p) => p.id === id)?.avatar_color ?? "sky",
    })),
    latestCheer: cheer ? { name: nameOf(cheer.from_user), at: cheer.created_at } : null,
  };
}
