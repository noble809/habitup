import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { addDays, safeTimezone, todayIn } from "@/lib/dates";
import { emailConfigured, sendEmail } from "@/lib/email";
import { toStreakHabit } from "@/lib/habits";
import { reminderEmail } from "@/lib/reminder-email";
import { dueReminders, sentKey, type ReminderHabit, type ReminderUser } from "@/lib/reminders";
import { createAdminClient } from "@/lib/supabase/admin";
import { unsubscribeToken } from "@/lib/unsubscribe-token";

export const dynamic = "force-dynamic";

function authorized(request: NextRequest, secret: string): boolean {
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Reminders job, called every 5 minutes by Supabase pg_cron (see the
 * email_reminders migration). Protected by `Authorization: Bearer
 * $REMINDERS_SECRET`. Sends at most one email per habit per local day.
 */
export async function POST(request: NextRequest) {
  const secret = process.env.REMINDERS_SECRET;
  if (!secret || !authorized(request, secret)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  if (!emailConfigured()) return NextResponse.json({ error: "email not configured" }, { status: 503 });

  const admin = createAdminClient();
  const now = new Date();
  const utcToday = todayIn("UTC", now);

  const { data: habitRows, error: habitsError } = await admin
    .from("habits")
    .select("*")
    .not("reminder_time", "is", null)
    .is("archived_at", null);
  if (habitsError) return NextResponse.json({ error: habitsError.message }, { status: 500 });
  if (!habitRows?.length) return NextResponse.json({ sent: 0 });

  const userIds = [...new Set(habitRows.map((h) => h.user_id))];
  const habitIds = habitRows.map((h) => h.id);
  const [{ data: profiles }, { data: checks }, { data: sentRows }] = await Promise.all([
    admin
      .from("profiles")
      .select("id, username, display_name, timezone, email_reminders")
      .in("id", userIds)
      .eq("email_reminders", true),
    // A week and a bit covers "today" in every timezone and x-per-week counts.
    admin.from("check_ins").select("habit_id, date").in("habit_id", habitIds).gte("date", addDays(utcToday, -8)),
    admin.from("reminder_sends").select("habit_id, date").in("habit_id", habitIds).gte("date", addDays(utcToday, -1)),
  ]);

  const users = new Map<string, ReminderUser & { name: string }>(
    (profiles ?? []).map((p) => [
      p.id,
      {
        id: p.id,
        timezone: safeTimezone(p.timezone),
        emailReminders: p.email_reminders,
        name: p.display_name ?? p.username,
      },
    ]),
  );

  const doneBy = new Map<string, Set<string>>();
  for (const c of checks ?? []) {
    const set = doneBy.get(c.habit_id) ?? new Set<string>();
    set.add(c.date);
    doneBy.set(c.habit_id, set);
  }

  const habits: ReminderHabit[] = habitRows
    .filter((h) => users.has(h.user_id))
    .map((h) => ({
      id: h.id,
      userId: h.user_id,
      name: h.name,
      emoji: h.emoji,
      reminderTime: h.reminder_time as string,
      streak: toStreakHabit(h, users.get(h.user_id)!.timezone),
      done: doneBy.get(h.id) ?? new Set(),
    }));

  const due = dueReminders({
    habits,
    users,
    sent: new Set((sentRows ?? []).map((r) => sentKey(r.habit_id, r.date))),
    now,
  });

  const origin = new URL(request.url).origin;
  let sent = 0;
  const failures: string[] = [];

  for (const email of due) {
    // Claim first: if another run already claimed a habit, it's skipped here.
    const { data: claimed } = await admin
      .from("reminder_sends")
      .upsert(
        email.habits.map((h) => ({ habit_id: h.id, date: email.date })),
        { onConflict: "habit_id,date", ignoreDuplicates: true },
      )
      .select("habit_id");
    const claimedIds = new Set((claimed ?? []).map((c) => c.habit_id));
    const toSend = email.habits.filter((h) => claimedIds.has(h.id));
    if (toSend.length === 0) continue;

    const release = () =>
      admin
        .from("reminder_sends")
        .delete()
        .eq("date", email.date)
        .in("habit_id", toSend.map((h) => h.id));

    const { data: authUser } = await admin.auth.admin.getUserById(email.userId);
    const to = authUser?.user?.email;
    if (!to) {
      await release();
      failures.push(`${email.userId}: no email`);
      continue;
    }

    const token = unsubscribeToken(email.userId, secret);
    const query = `u=${encodeURIComponent(email.userId)}&t=${encodeURIComponent(token)}`;
    const content = reminderEmail({
      name: users.get(email.userId)!.name,
      habits: toSend,
      appUrl: origin,
      unsubscribeUrl: `${origin}/unsubscribe?${query}`,
    });
    const result = await sendEmail({
      to,
      ...content,
      headers: {
        "List-Unsubscribe": `<${origin}/api/reminders/unsubscribe?${query}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      },
    });
    if (result.ok) {
      sent++;
    } else {
      // Let the next run (within the window) try again.
      await release();
      failures.push(`${email.userId}: ${result.error}`);
    }
  }

  if (failures.length) console.error("[reminders] failed:", failures);
  return NextResponse.json({ sent, failed: failures.length });
}
