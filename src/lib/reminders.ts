/**
 * Reminder scheduling (pure, unit tested).
 *
 * A habit gets an email when its reminder time has passed in the owner's
 * timezone, it's due today, it isn't done yet, and no email went out for it
 * today. The job runs every few minutes, so anything within `windowMinutes`
 * after the reminder time is still sent (a late run doesn't lose it), but a
 * reminder from hours ago isn't sent once the job comes back after an outage.
 */
import { addDays, type ISODate } from "./dates";
import { isDueToday, type StreakHabit } from "./streaks";

export interface ReminderHabit {
  id: string;
  userId: string;
  name: string;
  emoji: string;
  /** "HH:MM" or "HH:MM:SS" (Postgres `time`). */
  reminderTime: string;
  streak: StreakHabit;
  /** Local dates the habit was checked in (at least this week + today). */
  done: ReadonlySet<ISODate>;
}

export interface ReminderUser {
  id: string;
  timezone: string;
  emailReminders: boolean;
}

/** Local date and "HH:MM" for an instant in a timezone. */
export function localClock(tz: string, now: Date): { date: ISODate; time: string } {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "00";
  return { date: `${get("year")}-${get("month")}-${get("day")}`, time: `${get("hour")}:${get("minute")}` };
}

function minutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

export const sentKey = (habitId: string, date: ISODate) => `${habitId}:${date}`;

export interface DueEmail {
  userId: string;
  /** The user's local date, stored in reminder_sends. */
  date: ISODate;
  habits: ReminderHabit[];
}

/** Reminders to send now, grouped into one email per user. */
export function dueReminders({
  habits,
  users,
  sent,
  now,
  windowMinutes = 60,
}: {
  habits: readonly ReminderHabit[];
  users: ReadonlyMap<string, ReminderUser>;
  /** `sentKey(habitId, date)` for reminders already sent. */
  sent: ReadonlySet<string>;
  now: Date;
  windowMinutes?: number;
}): DueEmail[] {
  const byUser = new Map<string, DueEmail>();
  for (const h of habits) {
    const user = users.get(h.userId);
    if (!user?.emailReminders) continue;
    const { date, time } = localClock(user.timezone, now);
    const late = minutes(time) - minutes(h.reminderTime.slice(0, 5));
    if (late < 0 || late >= windowMinutes) continue;
    if (date < h.streak.createdOn) continue;
    if (h.done.has(date) || !isDueToday(h.streak, date, h.done)) continue;
    if (sent.has(sentKey(h.id, date))) continue;

    const email = byUser.get(h.userId) ?? { userId: h.userId, date, habits: [] };
    email.habits.push(h);
    byUser.set(h.userId, email);
  }
  for (const e of byUser.values()) e.habits.sort((a, b) => a.reminderTime.localeCompare(b.reminderTime));
  return [...byUser.values()];
}

export interface NextReminder {
  habitId: string;
  name: string;
  emoji: string;
  time: string;
  day: "today" | "tomorrow";
}

/**
 * The next reminder that will actually be sent: later today for a habit
 * that's due and not done, otherwise the earliest one tomorrow.
 */
export function nextReminder(
  habits: readonly Omit<ReminderHabit, "userId">[],
  tz: string,
  now: Date,
): NextReminder | null {
  const { date, time } = localClock(tz, now);
  const tomorrow = addDays(date, 1);
  const pick = (day: "today" | "tomorrow") => {
    const d = day === "today" ? date : tomorrow;
    return habits
      .filter((h) => d >= h.streak.createdOn)
      .filter((h) => (day === "today" ? h.reminderTime.slice(0, 5) > time && !h.done.has(d) : true))
      .filter((h) => isDueToday(h.streak, d, h.done))
      .sort((a, b) => a.reminderTime.localeCompare(b.reminderTime))[0];
  };
  const today = pick("today");
  if (today) return { habitId: today.id, name: today.name, emoji: today.emoji, time: today.reminderTime, day: "today" };
  const next = pick("tomorrow");
  return next ? { habitId: next.id, name: next.name, emoji: next.emoji, time: next.reminderTime, day: "tomorrow" } : null;
}
