import { describe, expect, it } from "vitest";
import { buildWeeklyWrap, rankLeaderboard, weekScore, type LeaderboardEntry, type WrapHabit } from "./wrap";
import type { StreakHabit } from "./streaks";

// Wrapped week: Mon 30 Nov – Sun 6 Dec 2026. Today is Thu 10 Dec.
const MONDAY = "2026-11-30";
const TODAY = "2026-12-10";
const WEEK = ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"];

function habit(id: string, done: string[], streak: Partial<StreakHabit> = {}, extra: Partial<WrapHabit> = {}): WrapHabit {
  return {
    id,
    name: id,
    emoji: "✨",
    streak: { frequency: "daily", daysOfWeek: null, timesPerWeek: null, graceDays: 0, createdOn: "2026-11-01", ...streak },
    archivedOn: null,
    done: new Set(done),
    reminderTime: null,
    ...extra,
  };
}

describe("buildWeeklyWrap", () => {
  it("counts this week's and last week's check-ins", () => {
    const w = buildWeeklyWrap({
      habits: [habit("a", [...WEEK, "2026-11-25", "2026-12-08"]), habit("b", ["2026-12-01"])],
      monday: MONDAY,
      today: TODAY,
    });
    expect(w).toMatchObject({ start: MONDAY, end: "2026-12-06", checkIns: 8, lastWeek: 1, habitCount: 2 });
  });

  it("accepts any day of the week and snaps to its Monday", () => {
    expect(buildWeeklyWrap({ habits: [], monday: "2026-12-03", today: TODAY }).start).toBe(MONDAY);
  });

  it("grades each day for the chart", () => {
    const w = buildWeeklyWrap({
      habits: [habit("a", WEEK), habit("b", ["2026-11-30"], { frequency: "weekdays" })],
      monday: MONDAY,
      today: TODAY,
    });
    expect(w.days.map((d) => d.level)).toEqual(["all", "some", "some", "some", "some", "all", "all"]);
    expect(w.days[5]).toMatchObject({ due: 1, done: 1 }); // Saturday: weekdays habit is off
  });

  it("flags the best week ever only when an earlier week exists and is beaten", () => {
    const first = buildWeeklyWrap({
      habits: [habit("a", WEEK, { createdOn: MONDAY })],
      monday: MONDAY,
      today: TODAY,
    });
    expect(first.bestWeekEver).toBe(false);

    const beaten = buildWeeklyWrap({ habits: [habit("a", [...WEEK, "2026-11-24"])], monday: MONDAY, today: TODAY });
    expect(beaten.bestWeekEver).toBe(true);

    const tied = buildWeeklyWrap({
      habits: [habit("a", ["2026-12-01", "2026-11-24"])],
      monday: MONDAY,
      today: TODAY,
    });
    expect(tied.bestWeekEver).toBe(false);
  });

  it("picks the longest streak as of Sunday, ignoring later check-ins", () => {
    const w = buildWeeklyWrap({
      habits: [habit("short", ["2026-12-06"]), habit("long", [...WEEK, "2026-11-29", "2026-12-07", "2026-12-08"])],
      monday: MONDAY,
      today: TODAY,
    });
    expect(w.longestStreak).toMatchObject({ id: "long", count: 8, weekly: false });
  });

  it("finds the most consistent habit and a different one that needs love", () => {
    const w = buildWeeklyWrap({
      habits: [
        habit("perfect", WEEK),
        habit("half", WEEK.slice(0, 3)),
        habit("rare", ["2026-12-01"], {}, { reminderTime: "18:00:00" }),
      ],
      monday: MONDAY,
      today: TODAY,
    });
    expect(w.mostConsistent).toMatchObject({ id: "perfect", done: 7, due: 7 });
    expect(w.needsLove).toMatchObject({ id: "rare", done: 1, due: 7, reminderTime: "18:00:00" });
  });

  it("has no 'needs love' when everything was done", () => {
    const w = buildWeeklyWrap({ habits: [habit("a", WEEK)], monday: MONDAY, today: TODAY });
    expect(w.needsLove).toBeNull();
  });

  it("ignores habits created after the week or archived before it", () => {
    const w = buildWeeklyWrap({
      habits: [
        habit("later", [], { createdOn: "2026-12-08" }),
        habit("gone", [], {}, { archivedOn: "2026-11-20" }),
      ],
      monday: MONDAY,
      today: TODAY,
    });
    expect(w).toMatchObject({ habitCount: 0, mostConsistent: null, needsLove: null, longestStreak: null });
    expect(w.days.every((d) => d.level === "rest")).toBe(true);
  });
});

describe("weekScore", () => {
  it("uses the weekly target for x-per-week habits, capped at the target", () => {
    const h = habit("w", ["2026-11-30", "2026-12-01", "2026-12-02", "2026-12-03"], {
      frequency: "x_per_week",
      timesPerWeek: 3,
    });
    expect(weekScore(h, MONDAY, TODAY)).toEqual({ done: 3, due: 3 });
  });

  it("asks less of an x-per-week habit created late in the week", () => {
    const h = habit("w", [], { frequency: "x_per_week", timesPerWeek: 3, createdOn: "2026-12-06" });
    expect(weekScore(h, MONDAY, TODAY)).toEqual({ done: 0, due: 1 });
  });

  it("doesn't count grace days as due misses", () => {
    const h = habit("g", [], { createdOn: "2026-12-05", graceDays: 3 });
    // Sat + Sun are grace (still due, not done): 0 / 2.
    expect(weekScore(h, MONDAY, TODAY)).toEqual({ done: 0, due: 2 });
  });
});

describe("rankLeaderboard", () => {
  const e = (id: string, count: number, isMe = false): LeaderboardEntry => ({
    id,
    name: id,
    avatarColor: "sky",
    count,
    isMe,
  });

  it("sorts by check-ins and shares ranks on ties", () => {
    const r = rankLeaderboard([e("maya", 35), e("me", 31, true), e("aisha", 31), e("leo", 2)]);
    expect(r.map((x) => [x.id, x.rank])).toEqual([
      ["maya", 1],
      ["me", 2],
      ["aisha", 2],
      ["leo", 4],
    ]);
  });

  it("keeps you visible when you'd fall outside the top", () => {
    const r = rankLeaderboard([e("a", 9), e("b", 8), e("c", 7), e("me", 1, true)], 3);
    expect(r.map((x) => x.id)).toEqual(["a", "b", "me"]);
    expect(r[2].rank).toBe(4);
  });
});
