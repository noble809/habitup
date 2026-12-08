/**
 * Timezone-aware date helpers. Pure functions, no I/O.
 *
 * All calendar dates are ISO strings ("YYYY-MM-DD") that represent a *local*
 * day in the user's timezone. Arithmetic is done on UTC-midnight Date objects
 * so daylight-saving changes can never shift a day.
 */

import { LOCALE, t } from "./i18n";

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

/** "Jeudi · 10 décembre" style header label (shown uppercase). */
export function formatLongDate(iso: ISODate): string {
  const d = toUTC(iso);
  const weekday = t.dates.weekdaysLong[weekdayIndex(iso)];
  const dayMonth = d.toLocaleDateString(LOCALE, { day: "numeric", month: "long", timeZone: "UTC" });
  return `${weekday} · ${dayMonth}`;
}

export function greetingFor(hour: number): string {
  if (hour < 5) return t.dates.upLate;
  if (hour < 12) return t.dates.morning;
  if (hour < 18) return t.dates.afternoon;
  return t.dates.evening;
}

/** "18:30:00" → "18h30", "07:05" → "7h05" (French 24-hour style). */
export function formatTime(time: string): string {
  const [h, m] = time.split(":").map(Number);
  return `${h}h${String(m).padStart(2, "0")}`;
}

/** "à l'instant", "il y a 5 min", "il y a 2 h", "il y a 3 j", then a short date. */
export function timeAgo(instant: string | Date, now: Date = new Date()): string {
  const then = typeof instant === "string" ? new Date(instant) : instant;
  const secs = Math.max(0, Math.round((now.getTime() - then.getTime()) / 1000));
  if (secs < 60) return t.dates.justNow;
  const mins = Math.floor(secs / 60);
  if (mins < 60) return t.dates.minutesAgo(mins);
  const hours = Math.floor(mins / 60);
  if (hours < 24) return t.dates.hoursAgo(hours);
  const days = Math.floor(hours / 24);
  if (days < 7) return t.dates.daysAgo(days);
  return `le ${then.toLocaleDateString(LOCALE, { day: "numeric", month: "short", timeZone: "UTC" })}`;
}

/** "30 nov. – 6 déc." (same month: "1 – 7 déc."). */
export function formatWeekRange(start: ISODate, end: ISODate): string {
  const fmt = (iso: ISODate, opts: Intl.DateTimeFormatOptions) =>
    toUTC(iso).toLocaleDateString(LOCALE, { ...opts, timeZone: "UTC" });
  const sameMonth = start.slice(0, 7) === end.slice(0, 7);
  const from = sameMonth ? fmt(start, { day: "numeric" }) : fmt(start, { day: "numeric", month: "short" });
  return `${from} – ${fmt(end, { day: "numeric", month: "short" })}`;
}

/** "Décembre 2026" */
export function formatMonth(year: number, month: number): string {
  const label = new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString(LOCALE, {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/** Parses "YYYY-MM" into { year, month }, or null. */
export function parseMonth(value: string | undefined | null): { year: number; month: number } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(value ?? "");
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  return month >= 1 && month <= 12 ? { year, month } : null;
}

/** Adds `delta` months to a { year, month } pair. */
export function shiftMonth(ym: { year: number; month: number }, delta: number): { year: number; month: number } {
  const index = ym.year * 12 + (ym.month - 1) + delta;
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

export function monthKey(ym: { year: number; month: number }): string {
  return `${ym.year}-${String(ym.month).padStart(2, "0")}`;
}
