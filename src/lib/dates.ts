/**
 * Timezone-aware date helpers. Pure functions, no I/O.
 *
 * All calendar dates are ISO strings ("YYYY-MM-DD") that represent a *local*
 * day in the user's timezone. Arithmetic is done on UTC-midnight Date objects
 * so daylight-saving changes can never shift a day.
 */

export type ISODate = string;

const ISO_RE = /^\d{4}-\d{2}-\d{2}$/;
const MS_PER_DAY = 86_400_000;

export const DEFAULT_TIMEZONE = "Europe/London";

export function isISODate(value: string): value is ISODate {
  if (!ISO_RE.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Returns a valid IANA timezone, falling back to the app default. */
export function safeTimezone(tz: string | null | undefined): string {
  if (!tz) return DEFAULT_TIMEZONE;
  try {
    new Intl.DateTimeFormat("en-GB", { timeZone: tz });
    return tz;
  } catch {
    return DEFAULT_TIMEZONE;
  }
}

/** The local calendar date of an instant in a given timezone. */
export function localDate(instant: Date | string, tz: string): ISODate {
  const date = typeof instant === "string" ? new Date(instant) : instant;
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: safeTimezone(tz),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** "Today" for the user. Never use server UTC for this. */
export function todayIn(tz: string, now: Date = new Date()): ISODate {
  return localDate(now, tz);
}

/** The hour (0–23) of an instant in a given timezone. */
export function localHour(tz: string, now: Date = new Date()): number {
  const hour = new Intl.DateTimeFormat("en-GB", {
    timeZone: safeTimezone(tz),
    hour: "2-digit",
    hourCycle: "h23",
  }).format(now);
  return Number(hour);
}

function toUTC(iso: ISODate): Date {
  return new Date(`${iso}T00:00:00Z`);
}

function fromUTC(d: Date): ISODate {
  return d.toISOString().slice(0, 10);
}

export function addDays(iso: ISODate, days: number): ISODate {
  return fromUTC(new Date(toUTC(iso).getTime() + days * MS_PER_DAY));
}

/** Whole days from `a` to `b` (positive when b is later). */
export function daysBetween(a: ISODate, b: ISODate): number {
  return Math.round((toUTC(b).getTime() - toUTC(a).getTime()) / MS_PER_DAY);
}

/** 0 = Monday … 6 = Sunday (matches `habits.days_of_week`). */
export function weekdayIndex(iso: ISODate): number {
  return (toUTC(iso).getUTCDay() + 6) % 7;
}

/** Monday of the week containing `iso`. */
export function startOfWeek(iso: ISODate): ISODate {
  return addDays(iso, -weekdayIndex(iso));
}

/** The seven dates (Mon → Sun) of the week containing `iso`. */
export function weekDates(iso: ISODate): ISODate[] {
  const monday = startOfWeek(iso);
  return Array.from({ length: 7 }, (_, i) => addDays(monday, i));
}

/** The Mon–Sun range of the week before the one containing `iso`. */
export function previousWeekRange(iso: ISODate): { start: ISODate; end: ISODate } {
  const start = addDays(startOfWeek(iso), -7);
  return { start, end: addDays(start, 6) };
}

/** Inclusive list of dates from `start` to `end`. Empty if end < start. */
export function eachDay(start: ISODate, end: ISODate): ISODate[] {
  const n = daysBetween(start, end);
  if (n < 0) return [];
  return Array.from({ length: n + 1 }, (_, i) => addDays(start, i));
}

/**
 * Month grid for a calendar, Monday first. Returns full weeks; days outside
 * the month are `null` so the grid lines up.
 */
export function monthGrid(year: number, month: number): (ISODate | null)[][] {
  const first = fromUTC(new Date(Date.UTC(year, month - 1, 1)));
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const cells: (ISODate | null)[] = [
    ...Array<null>(weekdayIndex(first)).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => addDays(first, i)),
  ];
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (ISODate | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function dayOfMonth(iso: ISODate): number {
  return Number(iso.slice(8, 10));
}

/** "THURSDAY · 10 DECEMBER" style header label. */
export function formatLongDate(iso: ISODate): string {
  const d = toUTC(iso);
  const weekday = d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "UTC" });
  const dayMonth = d.toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "UTC" });
  return `${weekday} · ${dayMonth}`;
}

export function greetingFor(hour: number): string {
  if (hour < 5) return "Up late";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** "18:30:00" → "6:30 pm" */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const suffix = h >= 12 ? "pm" : "am";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, "0")} ${suffix}`;
}
