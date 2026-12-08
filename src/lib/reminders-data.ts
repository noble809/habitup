import "server-only";
import type { CurrentProfile } from "./auth";
import { addDays, todayIn, type ISODate } from "./dates";
import { emailConfigured } from "./email";
import { frequencyLabel, tileColor, toStreakHabit } from "./habits";
import { nextReminder, type NextReminder } from "./reminders";
import { createClient } from "./supabase/server";

export interface ReminderRowData {
  id: string;
  name: string;
  emoji: string;
  tile: string;
  frequencyLabel: string;
  /** "HH:MM", or null when off. */
  time: string | null;
}

export interface RemindersPageData {
  email: string | null;
  emailReminders: boolean;
  configured: boolean;
  habits: ReminderRowData[];
  next: NextReminder | null;
}

export async function getRemindersPageData(profile: CurrentProfile, now = new Date()): Promise<RemindersPageData> {
  const supabase = await createClient();
  const today = todayIn(profile.timezone, now);

  const [{ data: claims }, { data: rows }, { data: checks }] = await Promise.all([
    supabase.auth.getClaims(),
    supabase.from("habits").select("*").eq("user_id", profile.id).is("archived_at", null).order("created_at"),
    supabase.from("check_ins").select("habit_id, date").eq("user_id", profile.id).gte("date", addDays(today, -8)),
  ]);

  const doneBy = new Map<string, Set<ISODate>>();
  for (const c of checks ?? []) {
    const set = doneBy.get(c.habit_id) ?? new Set<ISODate>();
    set.add(c.date);
    doneBy.set(c.habit_id, set);
  }

  const habits = rows ?? [];
  const withReminder = habits
    .filter((h) => h.reminder_time)
    .map((h) => ({
      id: h.id,
      name: h.name,
      emoji: h.emoji,
      reminderTime: h.reminder_time as string,
      streak: toStreakHabit(h, profile.timezone),
      done: doneBy.get(h.id) ?? new Set<ISODate>(),
    }));

  const email = claims?.claims?.email;
  return {
    email: typeof email === "string" ? email : null,
    emailReminders: profile.email_reminders,
    configured: emailConfigured(),
    habits: habits.map((h) => ({
      id: h.id,
      name: h.name,
      emoji: h.emoji,
      tile: tileColor(h.id),
      frequencyLabel: frequencyLabel(h),
      time: h.reminder_time ? h.reminder_time.slice(0, 5) : null,
    })),
    next: nextReminder(withReminder, profile.timezone, now),
  };
}
