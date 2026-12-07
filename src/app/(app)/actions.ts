"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/auth";
import { safeTimezone, todayIn } from "@/lib/dates";
import { createClient } from "@/lib/supabase/server";
import { parseHabitForm } from "@/lib/habit-form";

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

  let error: unknown = null;
  if (done) {
    // Amount goals log the habit's per-check-in amount, so check-ins stay one tap.
    const { data: habit } = await supabase
      .from("habits")
      .select("goal_unit, amount_per_check_in")
      .eq("id", habitId)
      .eq("user_id", profile.id)
      .maybeSingle();
    if (!habit) return { ok: false, error: "That habit doesn't exist." };
    const amount = habit.goal_unit ? habit.amount_per_check_in : null;
    ({ error } = await supabase
      .from("check_ins")
      .upsert({ habit_id: habitId, user_id: profile.id, date, amount }, { onConflict: "habit_id,date", ignoreDuplicates: true }));
  } else {
    ({ error } = await supabase.from("check_ins").delete().eq("habit_id", habitId).eq("date", date));
  }

  if (error) return { ok: false, error: "Couldn't save that check-in. Try again?" };
  revalidatePath("/", "layout");
  return { ok: true };
}

// ─── Habits ──────────────────────────────────────────────────

export type HabitFormState = { error?: string; fieldErrors?: Record<string, string> } | undefined;

export async function createHabit(_prev: HabitFormState, formData: FormData): Promise<HabitFormState> {
  const profile = await getCurrentProfile();
  const parsed = parseHabitForm(formData, todayIn(profile.timezone));
  if (!parsed.ok) return { fieldErrors: parsed.fieldErrors };

  const supabase = await createClient();
  const { error } = await supabase.from("habits").insert({ ...parsed.fields, user_id: profile.id });
  if (error) return { error: "Couldn't create that habit. Try again?" };
  revalidatePath("/", "layout");
  redirect("/");
}

const habitIdSchema = z.uuid();

/** Bound with the habit id: `updateHabit.bind(null, id)`. */
export async function updateHabit(habitId: string, _prev: HabitFormState, formData: FormData): Promise<HabitFormState> {
  if (!habitIdSchema.safeParse(habitId).success) return { error: "That habit doesn't exist." };
  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const { data: existing } = await supabase
    .from("habits")
    .select("goal_period, goal_starts_on")
    .eq("id", habitId)
    .eq("user_id", profile.id)
    .maybeSingle();
  if (!existing) return { error: "That habit doesn't exist." };

  const keepStart = existing.goal_period === "by_date" ? existing.goal_starts_on : null;
  const parsed = parseHabitForm(formData, todayIn(profile.timezone), keepStart);
  if (!parsed.ok) return { fieldErrors: parsed.fieldErrors };

  const { error } = await supabase.from("habits").update(parsed.fields).eq("id", habitId).eq("user_id", profile.id);
  if (error) return { error: "Couldn't save your changes. Try again?" };
  revalidatePath("/", "layout");
  redirect(`/habits/${habitId}`);
}

export async function setArchived(habitId: string, archived: boolean): Promise<ActionResult> {
  if (!habitIdSchema.safeParse(habitId).success) return { ok: false, error: "That habit doesn't exist." };
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { error } = await supabase
    .from("habits")
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq("id", habitId)
    .eq("user_id", profile.id);
  if (error) return { ok: false, error: "Couldn't update that habit. Try again?" };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Permanently deletes a habit and its check-ins. The UI confirms first. */
export async function deleteHabit(habitId: string): Promise<ActionResult> {
  if (!habitIdSchema.safeParse(habitId).success) return { ok: false, error: "That habit doesn't exist." };
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { error } = await supabase.from("habits").delete().eq("id", habitId).eq("user_id", profile.id);
  if (error) return { ok: false, error: "Couldn't delete that habit. Try again?" };
  revalidatePath("/", "layout");
  redirect("/habits");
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
