import { describe, expect, it } from "vitest";
import { dueReminders, localClock, nextReminder, sentKey, type ReminderHabit, type ReminderUser } from "./reminders";
import { reminderEmail } from "./reminder-email";
import { unsubscribeToken, verifyUnsubscribeToken } from "./unsubscribe-token";
import type { StreakHabit } from "./streaks";

// Tue 8 Dec 2026. Paris is UTC+1 in winter.
const at = (utc: string) => new Date(`2026-12-08T${utc}:00Z`);
const PARIS: ReminderUser = { id: "u1", timezone: "Europe/Paris", emailReminders: true };

function habit(id: string, reminderTime: string, extra: Partial<ReminderHabit> = {}, streak: Partial<StreakHabit> = {}): ReminderHabit {
  return {
    id,
    userId: "u1",
    name: id,
    emoji: "✨",
    reminderTime,
    streak: { frequency: "daily", daysOfWeek: null, timesPerWeek: null, graceDays: 3, createdOn: "2026-12-01", ...streak },
    done: new Set(),
    ...extra,
  };
}

const users = (u: ReminderUser = PARIS) => new Map([[u.id, u]]);

describe("localClock", () => {
  it("gives the local date and time, across midnight", () => {
    expect(localClock("Europe/Paris", at("23:30"))).toEqual({ date: "2026-12-09", time: "00:30" });
    expect(localClock("America/New_York", at("03:00"))).toEqual({ date: "2026-12-07", time: "22:00" });
  });
});

describe("dueReminders", () => {
  it("sends once the reminder time has passed in the user's timezone", () => {
    const h = habit("read", "18:00:00");
    expect(dueReminders({ habits: [h], users: users(), sent: new Set(), now: at("16:55") })).toEqual([]); // 17:55 Paris
    const due = dueReminders({ habits: [h], users: users(), sent: new Set(), now: at("17:02") }); // 18:02 Paris
    expect(due).toHaveLength(1);
    expect(due[0]).toMatchObject({ userId: "u1", date: "2026-12-08" });
  });

  it("skips reminders older than the window (job was down)", () => {
    const h = habit("read", "08:00");
    expect(dueReminders({ habits: [h], users: users(), sent: new Set(), now: at("09:30") })).toEqual([]); // 10:30
    expect(dueReminders({ habits: [h], users: users(), sent: new Set(), now: at("07:59") })).toHaveLength(1); // 08:59
  });

  it("skips habits already done, already sent, or not due today", () => {
    const now = at("17:05");
    const done = habit("done", "18:00", { done: new Set(["2026-12-08"]) });
    const sent = habit("sent", "18:00");
    const weekend = habit("weekend", "18:00", {}, { frequency: "custom", daysOfWeek: [5, 6] });
    const notYet = habit("new", "18:00", {}, { createdOn: "2026-12-09" });
    const result = dueReminders({
      habits: [done, sent, weekend, notYet],
      users: users(),
      sent: new Set([sentKey("sent", "2026-12-08")]),
      now,
    });
    expect(result).toEqual([]);
  });

  it("respects the email switch", () => {
    const off = users({ ...PARIS, emailReminders: false });
    expect(dueReminders({ habits: [habit("a", "18:00")], users: off, sent: new Set(), now: at("17:05") })).toEqual([]);
  });

  it("skips x-per-week habits once the weekly target is met", () => {
    const met = habit("gym", "18:00", { done: new Set(["2026-12-07"]) }, { frequency: "x_per_week", timesPerWeek: 1 });
    const open = habit("yoga", "18:00", {}, { frequency: "x_per_week", timesPerWeek: 1 });
    const due = dueReminders({ habits: [met, open], users: users(), sent: new Set(), now: at("17:05") });
    expect(due[0].habits.map((h) => h.id)).toEqual(["yoga"]);
  });

  it("groups a user's reminders into one email, earliest first", () => {
    const due = dueReminders({
      habits: [habit("late", "18:00"), habit("early", "17:45"), { ...habit("other", "18:00"), userId: "u2" }],
      users: new Map([
        ["u1", PARIS],
        ["u2", { id: "u2", timezone: "Europe/London", emailReminders: true }],
      ]),
      sent: new Set(),
      now: at("17:05"), // 18:05 Paris, 17:05 London
    });
    expect(due).toHaveLength(1);
    expect(due[0].habits.map((h) => h.id)).toEqual(["early", "late"]);
  });
});

describe("nextReminder", () => {
  it("is the soonest one later today that isn't done", () => {
    const habits = [
      habit("past", "07:00"),
      habit("done", "19:00", { done: new Set(["2026-12-08"]) }),
      habit("eve", "21:00"),
      habit("soon", "20:00"),
    ];
    expect(nextReminder(habits, "Europe/Paris", at("17:00"))).toMatchObject({ habitId: "soon", day: "today" });
  });

  it("falls back to tomorrow's earliest scheduled one", () => {
    const habits = [habit("am", "07:00"), habit("wed-off", "06:00", {}, { frequency: "custom", daysOfWeek: [0] })];
    expect(nextReminder(habits, "Europe/Paris", at("21:00"))).toMatchObject({ habitId: "am", day: "tomorrow" });
  });

  it("is null without reminders", () => {
    expect(nextReminder([], "Europe/Paris", at("12:00"))).toBeNull();
  });
});

describe("reminderEmail", () => {
  const base = { name: "Billy", appUrl: "https://habitup.test", unsubscribeUrl: "https://habitup.test/u?t=x" };

  it("names the habit in the subject when there's one", () => {
    const e = reminderEmail({ ...base, habits: [{ name: "Lecture", emoji: "📚", reminderTime: "18:30:00" }] });
    expect(e.subject).toBe("📚 C'est l'heure : Lecture");
    expect(e.text).toContain("📚 Lecture (18h30)");
    expect(e.text).toContain(base.unsubscribeUrl);
  });

  it("counts habits when there are several", () => {
    const h = { name: "a", emoji: "✨", reminderTime: "08:00" };
    expect(reminderEmail({ ...base, habits: [h, h] }).subject).toBe("⏰ 2 habitudes t'attendent aujourd'hui");
  });

  it("escapes habit names in the HTML", () => {
    const e = reminderEmail({ ...base, habits: [{ name: '<img src=x onerror="x">', emoji: "✨", reminderTime: "08:00" }] });
    expect(e.html).not.toContain("<img");
    expect(e.html).toContain("&lt;img src=x onerror=&quot;x&quot;&gt;");
  });
});

describe("unsubscribe token", () => {
  it("only verifies for the same user and secret", () => {
    const token = unsubscribeToken("u1", "s3cret");
    expect(verifyUnsubscribeToken("u1", token, "s3cret")).toBe(true);
    expect(verifyUnsubscribeToken("u2", token, "s3cret")).toBe(false);
    expect(verifyUnsubscribeToken("u1", token, "other")).toBe(false);
    expect(verifyUnsubscribeToken("u1", "short", "s3cret")).toBe(false);
  });
});
