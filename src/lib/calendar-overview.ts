/**
 * Month overview for the Calendar page (pure, unit tested).
 *
 * Every day of a month gets a summary across habits: how many were due, how
 * many were done, and a `level` the grid colours by. Per-habit states reuse
 * `dayState` from streaks.ts, so the overview always agrees with the habit
 * detail calendar.
 */
import { monthGrid, type ISODate } from "./dates";
import { dayState, isDueToday, type DayState, type StreakHabit } from "./streaks";

export interface OverviewHabit {
  id: string;
  name: string;
  emoji: string;
  streak: StreakHabit;
  /** Local date the habit was archived, or null. Days after it are ignored. */
  archivedOn: ISODate | null;
  /** Local dates the habit was checked in. */
  done: ReadonlySet<ISODate>;
}

/**
 * What a habit was on a given day.
 * - `done`, `missed`, `grace` come from dayState.
 * - `todo`: due today and not done yet.
 * - `off`: not scheduled, not created yet, archived, or an x-per-week day
 *   without a check-in (those habits have no fixed days).
 */
export type HabitDayState = "done" | "missed" | "grace" | "todo" | "off";

/**
 * Colour of a day in the overview grid.
 * - `all`: every due habit done. `some`: at least one, not all.
 * - `grace`: nothing done but every miss was in a grace period.
 * - `none`: due habits, none done. `pending`: today, nothing done yet.
 * - `rest`: nothing was due. `future`: after today.
 */
export type OverviewLevel = "all" | "some" | "none" | "grace" | "pending" | "rest" | "future";

export interface OverviewDay {
  date: ISODate;
  isToday: boolean;
  level: OverviewLevel;
  due: number;
  done: number;
  habits: { id: string; name: string; emoji: string; state: HabitDayState }[];
}

export interface MonthOverview {
  weeks: (OverviewDay | null)[][];
  /** Past or today days where every due habit was done. */
  perfectDays: number;
  /** Check-ins in this month up to today, across the listed habits. */
  checkIns: number;
}

export function habitDayState(habit: OverviewHabit, date: ISODate, today: ISODate): HabitDayState {
  if (habit.archivedOn && date > habit.archivedOn) return "off";
  const s: DayState = dayState(habit.streak, date, today, habit.done);
  if (s === "today") {
    // dayState marks today even on rest days; only count it if it's really due.
    if (date < habit.streak.createdOn) return "off";
    return isDueToday(habit.streak, today, habit.done) ? "todo" : "off";
  }
  if (s === "future") return "off";
  return s === "done" || s === "missed" || s === "grace" ? s : "off";
}

function levelFor(states: HabitDayState[], isFuture: boolean, isToday: boolean): OverviewLevel {
  if (isFuture) return "future";
  const due = states.filter((s) => s !== "off");
  if (due.length === 0) return "rest";
  const done = due.filter((s) => s === "done").length;
  if (done === due.length) return "all";
  if (done > 0) return "some";
  if (isToday) return "pending";
  return due.every((s) => s === "grace") ? "grace" : "none";
}

export function buildMonthOverview({
  habits,
  year,
  month,
  today,
}: {
  habits: readonly OverviewHabit[];
  year: number;
  month: number;
  today: ISODate;
}): MonthOverview {
  let perfectDays = 0;
  let checkIns = 0;

  const weeks = monthGrid(year, month).map((week) =>
    week.map((date): OverviewDay | null => {
      if (!date) return null;
      const isFuture = date > today;
      const isToday = date === today;
      const rows = habits.map((h) => ({
        id: h.id,
        name: h.name,
        emoji: h.emoji,
        state: isFuture ? ("off" as const) : habitDayState(h, date, today),
      }));
      const states = rows.map((r) => r.state);
      const level = levelFor(states, isFuture, isToday);
      const done = states.filter((s) => s === "done").length;
      if (level === "all") perfectDays++;
      if (!isFuture) checkIns += done;
      return {
        date,
        isToday,
        level,
        due: states.filter((s) => s !== "off").length,
        done,
        // Habits that existed that day (created, not yet archived), for the day panel.
        habits: isFuture ? [] : rows.filter((_, i) => existed(habits[i], date)),
      };
    }),
  );

  return { weeks, perfectDays, checkIns };
}

function existed(habit: OverviewHabit, date: ISODate): boolean {
  return date >= habit.streak.createdOn && (!habit.archivedOn || date <= habit.archivedOn);
}
