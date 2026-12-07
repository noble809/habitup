/**
 * Streak + grace-period logic (docs/project.md §5.4). Pure functions only.
 *
 * Rules:
 * - Streak = consecutive scheduled days the habit was completed.
 * - During the grace period (`graceDays` days from creation, creation day
 *   included) a missed scheduled day does not reset the streak.
 * - After the grace period a missed scheduled day resets the streak to 0.
 * - Days that aren't scheduled are ignored (neither count nor break).
 * - Today doesn't count as missed until it's over.
 *
 * "X times a week" habits have no fixed days, so they are judged per week
 * (Mon–Sun): a past week breaks the streak if it has fewer than the target
 * check-ins (outside grace). The streak value is the number of check-ins in
 * the unbroken run of weeks, so it still reads as "days" in the UI.
 */
import {
  addDays,
  daysBetween,
  eachDay,
  startOfWeek,
  weekdayIndex,
  type ISODate,
} from "./dates";

/** Days a new habit is forgiven for misses (creation day included). Matches the DB default. */
export const DEFAULT_GRACE_DAYS = 3;

export type Frequency = "daily" | "weekdays" | "x_per_week" | "custom";

export interface StreakHabit {
  frequency: Frequency;
  /** For "custom": 0 = Mon … 6 = Sun. */
  daysOfWeek: number[] | null;
  /** For "x_per_week". */
  timesPerWeek: number | null;
  graceDays: number;
  /** Local date (user's timezone) the habit was created. */
  createdOn: ISODate;
}

export type DayState = "done" | "missed" | "grace" | "today" | "future" | "off";

export interface StreakResult {
  current: number;
  best: number;
  /** Last day of the best run (most recent if tied), or null if there's none. */
  bestEndedOn: ISODate | null;
}

/** Is `date` a day this habit is supposed to be done on? */
export function isScheduled(habit: StreakHabit, date: ISODate): boolean {
  const wd = weekdayIndex(date);
  switch (habit.frequency) {
    case "daily":
    case "x_per_week": // any day can count towards the weekly target
      return true;
    case "weekdays":
      return wd < 5;
    case "custom":
      return (habit.daysOfWeek ?? []).includes(wd);
  }
}

export function isInGrace(habit: StreakHabit, date: ISODate): boolean {
  const offset = daysBetween(habit.createdOn, date);
  return offset >= 0 && offset < habit.graceDays;
}

export function graceDaysLeft(habit: StreakHabit, today: ISODate): number {
  return Math.max(0, habit.graceDays - daysBetween(habit.createdOn, today));
}

function weeklyTarget(habit: StreakHabit): number {
  return Math.min(7, Math.max(1, habit.timesPerWeek ?? 1));
}

/**
 * Check-ins needed in the week starting `monday`. The creation week only
 * asks for as many check-ins as there were days left in it.
 */
function requiredInWeek(habit: StreakHabit, monday: ISODate): number {
  const target = weeklyTarget(habit);
  const firstDay = daysBetween(monday, habit.createdOn) > 0 ? habit.createdOn : monday;
  const daysAvailable = daysBetween(firstDay, addDays(monday, 6)) + 1;
  return Math.min(target, Math.max(0, daysAvailable));
}

function countInRange(done: Set<ISODate>, start: ISODate, end: ISODate): number {
  let n = 0;
  for (const d of eachDay(start, end)) if (done.has(d)) n++;
  return n;
}

function earliest(habit: StreakHabit, done: Set<ISODate>): ISODate {
  let first = habit.createdOn;
  for (const d of done) if (d < first) first = d;
  return first;
}

/** Streak for day-scheduled habits (daily, weekdays, custom). */
function dailyStreaks(habit: StreakHabit, done: Set<ISODate>, today: ISODate): StreakResult {
  let run = 0;
  let best = 0;
  let bestEndedOn: ISODate | null = null;
  for (const d of eachDay(earliest(habit, done), today)) {
    if (!isScheduled(habit, d)) continue;
    if (done.has(d)) {
      run += 1;
      if (run >= best) {
        best = run;
        bestEndedOn = d;
      }
    } else if (d === today || isInGrace(habit, d) || d < habit.createdOn) {
      continue;
    } else {
      run = 0;
    }
  }
  return { current: run, best, bestEndedOn };
}

/** Streak for "X times a week" habits, judged week by week. */
function weeklyStreaks(habit: StreakHabit, done: Set<ISODate>, today: ISODate): StreakResult {
  const thisWeek = startOfWeek(today);
  let run = 0;
  let best = 0;
  let bestEndedOn: ISODate | null = null;
  for (let monday = startOfWeek(earliest(habit, done)); monday <= thisWeek; monday = addDays(monday, 7)) {
    const sunday = addDays(monday, 6);
    const count = countInRange(done, monday, sunday < today ? sunday : today);
    const met = count >= requiredInWeek(habit, monday);
    const inProgress = monday === thisWeek;
    const graceWeek = daysBetween(habit.createdOn, sunday) < habit.graceDays;

    if (met || inProgress || graceWeek) {
      run += count;
      if (count > 0 && run >= best) {
        best = run;
        bestEndedOn = lastDoneIn(done, monday, sunday < today ? sunday : today);
      }
    } else {
      run = 0;
    }
  }
  return { current: run, best, bestEndedOn };
}

function lastDoneIn(done: Set<ISODate>, start: ISODate, end: ISODate): ISODate | null {
  for (let d = end; d >= start; d = addDays(d, -1)) if (done.has(d)) return d;
  return null;
}

/**
 * Current and best streak, calculated from check-in dates.
 * @param checkIns local dates the habit was checked in
 * @param today the user's local "today"
 */
export function computeStreaks(
  habit: StreakHabit,
  checkIns: Iterable<ISODate>,
  today: ISODate,
): StreakResult {
  const done = new Set<ISODate>();
  for (const d of checkIns) if (d <= today) done.add(d);
  return habit.frequency === "x_per_week"
    ? weeklyStreaks(habit, done, today)
    : dailyStreaks(habit, done, today);
}

/** State of one calendar cell (design.md §4, Calendar day). */
export function dayState(
  habit: StreakHabit,
  date: ISODate,
  today: ISODate,
  done: ReadonlySet<ISODate>,
): DayState {
  if (date > today) return "future";
  if (done.has(date)) return "done";
  if (date === today) return "today";
  if (date < habit.createdOn) return "off";
  if (habit.frequency === "x_per_week" || !isScheduled(habit, date)) return "off";
  return isInGrace(habit, date) ? "grace" : "missed";
}

/** Should this habit show up on the Today list? */
export function isDueToday(habit: StreakHabit, today: ISODate, done: ReadonlySet<ISODate>): boolean {
  if (done.has(today)) return true;
  if (habit.frequency !== "x_per_week") return isScheduled(habit, today);
  const monday = startOfWeek(today);
  return countInRange(new Set(done), monday, today) < weeklyTarget(habit);
}

/**
 * Completion % (0–100): done scheduled days / scheduled days so far.
 * Today only counts once it's done.
 */
export function completionRate(habit: StreakHabit, checkIns: Iterable<ISODate>, today: ISODate): number {
  const done = new Set<ISODate>();
  for (const d of checkIns) if (d <= today && d >= habit.createdOn) done.add(d);
  if (daysBetween(habit.createdOn, today) < 0) return 0;

  let hit = 0;
  let expected = 0;
  if (habit.frequency === "x_per_week") {
    const thisWeek = startOfWeek(today);
    for (let monday = startOfWeek(habit.createdOn); monday <= thisWeek; monday = addDays(monday, 7)) {
      const sunday = addDays(monday, 6);
      const count = countInRange(done, monday, sunday < today ? sunday : today);
      const required = requiredInWeek(habit, monday);
      const need = monday === thisWeek ? Math.min(count, required) : required;
      hit += Math.min(count, need);
      expected += need;
    }
  } else {
    for (const d of eachDay(habit.createdOn, today)) {
      if (!isScheduled(habit, d)) continue;
      if (done.has(d)) {
        hit += 1;
        expected += 1;
      } else if (d !== today) {
        expected += 1;
      }
    }
  }
  return expected === 0 ? 0 : Math.round((hit / expected) * 100);
}
