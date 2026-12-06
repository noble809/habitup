/** Shared habit helpers (pure, safe for client and server). */
import { localDate, type ISODate } from "./dates";
import type { Frequency, StreakHabit } from "./streaks";
import { GOAL_PERIODS, goalTitle, type Goal, type GoalPeriod } from "./goals";
import type { Tables } from "./supabase/types";

export type HabitRowData = Tables<"habits">;

export const FREQUENCIES: readonly Frequency[] = ["daily", "weekdays", "x_per_week", "custom"];

export function toStreakHabit(habit: HabitRowData, tz: string): StreakHabit {
  return {
    frequency: (FREQUENCIES as readonly string[]).includes(habit.frequency)
      ? (habit.frequency as Frequency)
      : "daily",
    daysOfWeek: habit.days_of_week,
    timesPerWeek: habit.times_per_week,
    graceDays: habit.grace_days,
    createdOn: localDate(habit.created_at, tz),
  };
}

/** Structured goal for a habit, or null if it only has free text (or nothing). */
export function toGoal(habit: HabitRowData): Goal | null {
  if (habit.goal_target == null || !(GOAL_PERIODS as readonly string[]).includes(habit.goal_period ?? "")) return null;
  return {
    target: Number(habit.goal_target),
    unit: habit.goal_unit,
    period: habit.goal_period as GoalPeriod,
    startsOn: habit.goal_starts_on,
    endsOn: habit.goal_ends_on,
  };
}

/** What to show after "Goal ·" on a habit row. */
export function goalLabel(habit: HabitRowData): string | null {
  if (habit.goal_text) return habit.goal_text;
  const goal = toGoal(habit);
  return goal ? goalTitle(goal) : null;
}

const WEEKDAY_SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function frequencyLabel(habit: Pick<HabitRowData, "frequency" | "days_of_week" | "times_per_week">): string {
  switch (habit.frequency) {
    case "daily":
      return "Every day";
    case "weekdays":
      return "Weekdays";
    case "x_per_week":
      return `${habit.times_per_week ?? 1}× a week`;
    default:
      return (habit.days_of_week ?? [])
        .slice()
        .sort()
        .map((d) => WEEKDAY_SHORT[d])
        .join(" · ");
  }
}

/** Soft background for a habit's emoji tile, picked from its id so it's stable. */
const TILE_COLORS = ["bg-sky-soft", "bg-flame-soft", "bg-violet-soft", "bg-sun", "bg-pink-soft", "bg-lime-soft"] as const;
export function tileColor(id: string): (typeof TILE_COLORS)[number] {
  let hash = 0;
  for (const ch of id) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  return TILE_COLORS[Math.abs(hash) % TILE_COLORS.length];
}

/** What the Today screen needs per habit. */
export interface TodayHabit {
  id: string;
  name: string;
  emoji: string;
  goalText: string | null;
  frequencyLabel: string;
  doneToday: boolean;
  /** Streak if today is NOT done; the UI adds 1 when it is checked in. */
  streakBefore: number;
  graceDaysLeft: number;
  tile: string;
}

export type { ISODate };
