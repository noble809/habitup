import { describe, expect, it } from "vitest";
import { addDays, eachDay } from "./dates";
import { buildActivityFeed, isMilestone, type FeedCheckIn, type FeedHabit, type FeedInput } from "./activity";
import { DEFAULT_GRACE_DAYS, type StreakHabit } from "./streaks";

const ME = "me";
const maya = { id: "maya", name: "Maya", avatarColor: "pink" };
const jonah = { id: "jonah", name: "Jonah", avatarColor: "sun" };
const NOW = new Date("2026-12-08T18:00:00Z");

const streak = (overrides: Partial<StreakHabit> = {}): StreakHabit => ({
  frequency: "daily",
  daysOfWeek: null,
  timesPerWeek: null,
  graceDays: DEFAULT_GRACE_DAYS,
  createdOn: "2026-10-01",
  ...overrides,
});

const habit = (overrides: Partial<FeedHabit> = {}): FeedHabit => ({
  id: "run",
  userId: maya.id,
  name: "Morning run",
  emoji: "🏃",
  createdAt: "2026-10-01T08:00:00Z",
  streak: streak(),
  ...overrides,
});

/** A check-in at 08:00 UTC on each date. */
const checks = (habitId: string, dates: string[]): FeedCheckIn[] =>
  dates.map((date) => ({ habitId, date, createdAt: `${date}T08:00:00Z` }));

const feed = (input: Partial<FeedInput>) =>
  buildActivityFeed({ meId: ME, friends: [maya, jonah], habits: [], checkIns: [], reactions: [], now: NOW, ...input });

describe("isMilestone", () => {
  it("matches the celebrated streak lengths only", () => {
    expect(isMilestone(7)).toBe(true);
    expect(isMilestone(100)).toBe(true);
    expect(isMilestone(8)).toBe(false);
    expect(isMilestone(0)).toBe(false);
  });
});

describe("buildActivityFeed", () => {
  it("is empty with no activity", () => {
    expect(feed({})).toEqual([]);
  });

  it("lists recent check-ins, newest first", () => {
    const events = feed({ habits: [habit()], checkIns: checks("run", ["2026-12-07", "2026-12-08"]) });
    expect(events.map((e) => [e.kind, e.at])).toEqual([
      ["checkIn", "2026-12-08T08:00:00Z"],
      ["checkIn", "2026-12-07T08:00:00Z"],
    ]);
    expect(events[0]).toMatchObject({ friend: maya, habit: { name: "Morning run", emoji: "🏃" } });
  });

  it("drops events older than the window but still uses them for streaks", () => {
    // 7 days in a row ending today: only the last 7 days of events show,
    // and today's is the 7-day milestone.
    const dates = eachDay("2026-12-02", "2026-12-08");
    const old = checks("run", ["2026-11-20"]);
    const events = feed({ habits: [habit()], checkIns: [...old, ...checks("run", dates)], days: 7 });
    expect(events.some((e) => e.at.startsWith("2026-11-20"))).toBe(false);
    expect(events[0]).toMatchObject({ kind: "milestone", days: 7 });
  });

  it("ignores events in the future", () => {
    const events = feed({
      habits: [habit()],
      checkIns: [{ habitId: "run", date: "2026-12-09", createdAt: "2026-12-09T08:00:00Z" }],
    });
    expect(events).toEqual([]);
  });

  it("turns the check-in that reaches a milestone into a milestone event, once", () => {
    const dates = eachDay(addDays("2026-12-08", -20), "2026-12-08"); // 21 days in a row
    const events = feed({ habits: [habit()], checkIns: checks("run", dates), days: 30, limit: 50 });
    const milestones = events.filter((e) => e.kind === "milestone");
    expect(milestones.map((e) => (e.kind === "milestone" ? e.days : 0))).toEqual([21, 14, 7]);
    expect(events.filter((e) => e.kind === "checkIn")).toHaveLength(18);
  });

  it("counts streaks as of the check-in day, not today", () => {
    // 7 days in a row ending 3 days ago, then a gap: the 7th day is still a milestone.
    const dates = eachDay("2026-11-29", "2026-12-05");
    const events = feed({ habits: [habit()], checkIns: checks("run", dates) });
    expect(events.find((e) => e.at.startsWith("2026-12-05"))).toMatchObject({ kind: "milestone", days: 7 });
  });

  it("skips weekends for weekday habits when counting milestones", () => {
    // Mon 23 Nov → Tue 1 Dec is 7 weekdays.
    const weekdays = habit({ streak: streak({ frequency: "weekdays" }) });
    const dates = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-11-26", "2026-11-27", "2026-11-30", "2026-12-01"];
    const events = feed({ habits: [weekdays], checkIns: checks("run", dates), days: 30 });
    expect(events[0]).toMatchObject({ kind: "milestone", days: 7, at: "2026-12-01T08:00:00Z" });
  });

  it("only shows a milestone on the check-in that changed an x-per-week streak", () => {
    // 2x a week: week 1 (Mon 23 Nov) twice, week 2 (Mon 30 Nov) twice, then a
    // third check-in that doesn't change the streak.
    const weekly = habit({ streak: streak({ frequency: "x_per_week", timesPerWeek: 2 }) });
    const dates = ["2026-11-23", "2026-11-25", "2026-11-30", "2026-12-02", "2026-12-04"];
    const events = feed({ habits: [weekly], checkIns: checks("run", dates), days: 30 });
    expect(events.every((e) => e.kind === "checkIn")).toBe(true);
  });

  it("shows new habits created in the window", () => {
    const events = feed({ habits: [habit({ id: "guitar", userId: jonah.id, name: "Guitare", emoji: "🎸", createdAt: "2026-12-08T15:00:00Z" })] });
    expect(events).toEqual([
      { id: "habit:guitar", at: "2026-12-08T15:00:00Z", friend: jonah, kind: "newHabit", habit: { name: "Guitare", emoji: "🎸" } },
    ]);
  });

  it("ignores habits and check-ins of people who aren't friends", () => {
    const stranger = habit({ id: "x", userId: "stranger", createdAt: "2026-12-08T10:00:00Z" });
    expect(feed({ habits: [stranger], checkIns: checks("x", ["2026-12-08"]) })).toEqual([]);
    // A check-in whose habit wasn't loaded (archived, or private) is skipped too.
    expect(feed({ checkIns: checks("missing", ["2026-12-08"]) })).toEqual([]);
  });

  it("shows cheers and nudges the user sent or received", () => {
    const events = feed({
      reactions: [
        { id: "r1", fromUser: maya.id, toUser: ME, kind: "cheer", createdAt: "2026-12-08T12:00:00Z" },
        { id: "r2", fromUser: ME, toUser: jonah.id, kind: "nudge", createdAt: "2026-12-08T11:00:00Z" },
        // Between two other people: never shown (RLS hides these anyway).
        { id: "r3", fromUser: maya.id, toUser: jonah.id, kind: "cheer", createdAt: "2026-12-08T10:00:00Z" },
        // From someone who is no longer a friend.
        { id: "r4", fromUser: "stranger", toUser: ME, kind: "nudge", createdAt: "2026-12-08T09:00:00Z" },
      ],
    });
    expect(events).toEqual([
      { id: "reaction:r1", at: "2026-12-08T12:00:00Z", friend: maya, kind: "reaction", reaction: "cheer", direction: "received" },
      { id: "reaction:r2", at: "2026-12-08T11:00:00Z", friend: jonah, kind: "reaction", reaction: "nudge", direction: "sent" },
    ]);
  });

  it("caps the number of events", () => {
    const dates = eachDay("2026-12-02", "2026-12-08");
    const events = feed({
      habits: [habit(), habit({ id: "read", name: "Lire", emoji: "📚" })],
      checkIns: [...checks("run", dates), ...checks("read", dates)],
      limit: 5,
    });
    expect(events).toHaveLength(5);
  });
});
