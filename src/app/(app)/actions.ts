"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/auth";
import { safeTimezone, todayIn } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";

export type ActionResult = { ok: true } | { ok: false; error: string };

// ─── Check-ins ───────────────────────────────────────────────

const checkInSchema = z.object({
  habitId: z.uuid(),
  done: z.boolean(),
});

/**
 * Set today's check-in for a habit. `done` is the target state, so retries
 * are safe. "Today" is worked out on the server in the user's timezone.
 */
export async function setCheckIn(input: z.input<typeof checkInSchema>): Promise<ActionResult> {
  const parsed = checkInSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "That didn't look right. Try again?" };

  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const date = todayIn(profile.timezone);
  const { habitId, done } = parsed.data;

  const { error } = done
    ? await supabase
        .from("check_ins")
        .upsert({ habit_id: habitId, user_id: profile.id, date }, { onConflict: "habit_id,date", ignoreDuplicates: true })
    : await supabase.from("check_ins").delete().eq("habit_id", habitId).eq("date", date);

  if (error) return { ok: false, error: "Couldn't save that check-in. Try again?" };
  revalidatePath("/", "layout");
  return { ok: true };
}

// ─── Habits ──────────────────────────────────────────────────

const habitSchema = z
  .object({
    emoji: z.string().trim().min(1, "Pick an icon").max(16),
    name: z.string().trim().min(1, "Give your habit a name").max(60, "Keep it under 60 characters"),
    frequency: z.enum(["daily", "weekdays", "x_per_week", "custom"]),
    timesPerWeek: z.coerce.number().int().min(1).max(7).optional(),
    daysOfWeek: z.array(z.coerce.number().int().min(0).max(6)).optional(),
    goalText: z.string().trim().max(80).optional(),
    reminderOn: z.boolean(),
    reminderTime: z
      .string()
      .regex(/^\d{2}:\d{2}$/)
      .optional(),
    isShared: z.boolean(),
  })
  .refine((v) => v.frequency !== "custom" || (v.daysOfWeek?.length ?? 0) > 0, {
    message: "Pick at least one day",
    path: ["daysOfWeek"],
  })
  .refine((v) => !v.reminderOn || Boolean(v.reminderTime), {
    message: "Pick a reminder time",
    path: ["reminderTime"],
  });

export type HabitFormState = { error?: string; fieldErrors?: Record<string, string> } | undefined;

export async function createHabit(_prev: HabitFormState, formData: FormData): Promise<HabitFormState> {
  const parsed = habitSchema.safeParse({
    emoji: formData.get("emoji"),
    name: formData.get("name"),
    frequency: formData.get("frequency"),
    timesPerWeek: formData.get("timesPerWeek") || undefined,
    daysOfWeek: formData.getAll("daysOfWeek"),
    goalText: formData.get("goalText") || undefined,
    reminderOn: formData.get("reminderOn") === "on",
    reminderTime: formData.get("reminderTime") || undefined,
    isShared: formData.get("isShared") === "on",
  });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { fieldErrors };
  }

  const v = parsed.data;
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { error } = await supabase.from("habits").insert({
    user_id: profile.id,
    emoji: v.emoji,
    name: v.name,
    frequency: v.frequency,
    times_per_week: v.frequency === "x_per_week" ? (v.timesPerWeek ?? 3) : null,
    days_of_week: v.frequency === "custom" ? [...new Set(v.daysOfWeek)].sort() : null,
    goal_text: v.goalText || null,
    reminder_time: v.reminderOn ? v.reminderTime : null,
    is_shared: v.isShared,
  });

  if (error) return { error: "Couldn't create that habit. Try again?" };
  revalidatePath("/", "layout");
  redirect("/");
}

// ─── Friends ─────────────────────────────────────────────────

const reactionSchema = z.object({
  toUser: z.uuid(),
  kind: z.enum(["cheer", "nudge"]),
});

export async function sendReaction(input: z.input<typeof reactionSchema>): Promise<ActionResult> {
  const parsed = reactionSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "That didn't look right." };
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { error } = await supabase
    .from("reactions")
    .insert({ from_user: profile.id, to_user: parsed.data.toUser, kind: parsed.data.kind });
  if (error) return { ok: false, error: "Couldn't send that. Try again?" };
  return { ok: true };
}

// ─── Profile ─────────────────────────────────────────────────

/** Keeps profiles.timezone in sync with the browser (Google sign-ups start on the default). */
export async function syncTimezone(tz: string): Promise<void> {
  const clean = safeTimezone(z.string().max(64).catch("").parse(tz));
  if (clean !== tz) return;
  const profile = await getCurrentProfile();
  if (profile.timezone === clean) return;
  const supabase = await createClient();
  await supabase.from("profiles").update({ timezone: clean }).eq("id", profile.id);
  revalidatePath("/", "layout");
}
