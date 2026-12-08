"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/auth";
import { emailConfigured, sendEmail } from "@/lib/email";
import { t } from "@/lib/i18n";
import { requestOrigin } from "@/lib/origin";
import { reminderEmail } from "@/lib/reminder-email";
import { createClient } from "@/lib/supabase/server";
import { unsubscribeToken } from "@/lib/unsubscribe-token";

const e = t.reminders.errors;

export type ReminderActionResult = { ok: true } | { ok: false; error: string };

const reminderSchema = z.object({
  habitId: z.uuid(),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/)
    .nullable(),
});

/** Set (or clear, with `time: null`) one habit's reminder time. */
export async function setReminder(input: z.input<typeof reminderSchema>): Promise<ReminderActionResult> {
  const parsed = reminderSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: e.saveFailed };
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("habits")
    .update({ reminder_time: parsed.data.time })
    .eq("id", parsed.data.habitId)
    .eq("user_id", profile.id)
    .select("id");
  if (error || !data?.length) return { ok: false, error: e.saveFailed };
  revalidatePath("/", "layout");
  return { ok: true };
}

/** Master switch for reminder emails. */
export async function setEmailReminders(input: { on: boolean }): Promise<ReminderActionResult> {
  const parsed = z.object({ on: z.boolean() }).safeParse(input);
  if (!parsed.success) return { ok: false, error: e.saveFailed };
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ email_reminders: parsed.data.on })
    .eq("id", profile.id);
  if (error) return { ok: false, error: e.saveFailed };
  revalidatePath("/reminders");
  return { ok: true };
}

// Best-effort cooldown so the test button can't burn the email quota. Per
// server instance, which is enough for a button that only emails yourself.
const lastTest = new Map<string, number>();
const COOLDOWN_MS = 60_000;

/** Sends the signed-in user a sample reminder email. */
export async function sendTestEmail(): Promise<ReminderActionResult> {
  const profile = await getCurrentProfile();
  if (!emailConfigured()) return { ok: false, error: t.reminders.email.notConfigured };
  const last = lastTest.get(profile.id) ?? 0;
  if (Date.now() - last < COOLDOWN_MS) return { ok: false, error: e.testTooSoon };

  const supabase = await createClient();
  const [{ data: claims }, { data: habits }] = await Promise.all([
    supabase.auth.getClaims(),
    supabase
      .from("habits")
      .select("name, emoji, reminder_time")
      .eq("user_id", profile.id)
      .is("archived_at", null)
      .order("reminder_time", { ascending: true, nullsFirst: false })
      .limit(3),
  ]);
  const to = claims?.claims?.email;
  if (typeof to !== "string") return { ok: false, error: e.testFailed };

  const origin = await requestOrigin();
  const secret = process.env.REMINDERS_SECRET;
  const unsubscribeUrl = secret
    ? `${origin}/unsubscribe?u=${profile.id}&t=${encodeURIComponent(unsubscribeToken(profile.id, secret))}`
    : `${origin}/reminders`;
  const sample = (habits ?? []).map((h) => ({ name: h.name, emoji: h.emoji, reminderTime: h.reminder_time ?? "18:00" }));

  lastTest.set(profile.id, Date.now());
  const result = await sendEmail({
    to,
    ...reminderEmail({
      name: profile.display_name ?? profile.username,
      habits: sample.length ? sample : [{ name: "Ton habitude", emoji: "✨", reminderTime: "18:00" }],
      appUrl: origin,
      unsubscribeUrl,
      test: true,
    }),
  });
  if (!result.ok) {
    lastTest.delete(profile.id);
    console.error("[reminders] test email failed:", result.error);
    return { ok: false, error: e.testFailed };
  }
  return { ok: true };
}
