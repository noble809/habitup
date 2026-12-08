import { describe, expect, it } from "vitest";
import { buildMonthOverview, habitDayState, type OverviewHabit } from "./calendar-overview";
import type { StreakHabit } from "./streaks";

// December 2026: the 1st is a Tuesday, the 5th/6th a weekend.
const TODAY = "2026-12-10";

function habit(
  id: string,
  streak: Partial<StreakHabit> = {},
  done: string[] = [],
  archivedOn: string | null = null,
): OverviewHabit {
  return {
    id,
    name: id,
    emoji: "✨",
    streak: { frequency: "daily", daysOfWeek: null, timesPerWeek: null, graceDays: 0, createdOn: "2026-11-01", ...streak },
    archivedOn,
    done: new Set(done),
  };
}

function day(overview: ReturnType<typeof buildMonthOverview>, date: string) {
  const d = overview.weeks.flat().find((x) => x?.date === date);
  if (!d) throw new Error(`no ${date}`);
  return d;
}

describe("buildMonthOverview", () => {
  it("lays the month out Monday first with blanks", () => {
    const o = buildMonthOverview({ habits: [], year: 2026, month: 12, today: TODAY });
    expect(o.weeks[0][0]).toBeNull(); // Monday 30 Nov
    expect(o.weeks[0][1]?.date).toBe("2026-12-01");
    expect(o.weeks.flat().filter(Boolean)).toHaveLength(31);
  });

  it("grades days by how many due habits were done", () => {
    const a = habit("a", {}, ["2026-12-01", "2026-12-02"]);
    const b = habit("b", {}, ["2026-12-01"]);
    const o = buildMonthOverview({ habits: [a, b], year: 2026, month: 12, today: TODAY });
    expect(day(o, "2026-12-01")).toMatchObject({ level: "all", due: 2, done: 2 });
    expect(day(o, "2026-12-02")).toMatchObject({ level: "some", due: 2, done: 1 });
    expect(day(o, "2026-12-03")).toMatchObject({ level: "none", due: 2, done: 0 });
  });

  it("marks today as pending, not missed, until something is done", () => {
    const o = buildMonthOverview({ habits: [habit("a")], year: 2026, month: 12, today: TODAY });
    expect(day(o, TODAY)).toMatchObject({ level: "pending", isToday: true, due: 1 });
    expect(day(o, TODAY).habits[0].state).toBe("todo");
  });

  it("shows future days as future with no habits", () => {
    const o = buildMonthOverview({ habits: [habit("a")], year: 2026, month: 12, today: TODAY });
    expect(day(o, "2026-12-11")).toMatchObject({ level: "future", due: 0, habits: [] });
  });

  it("ignores unscheduled days (weekend for a weekdays habit)", () => {
    const o = buildMonthOverview({
      habits: [habit("a", { frequency: "weekdays" })],
      year: 2026,
      month: 12,
      today: TODAY,
    });
    expect(day(o, "2026-12-05")).toMatchObject({ level: "rest", due: 0 });
    expect(day(o, "2026-12-05").habits[0].state).toBe("off");
  });

  it("shows a missed day inside the grace period as grace", () => {
    const o = buildMonthOverview({
      habits: [habit("a", { createdOn: "2026-12-08", graceDays: 3 })],
      year: 2026,
      month: 12,
      today: TODAY,
    });
    expect(day(o, "2026-12-08").level).toBe("grace");
    expect(day(o, "2026-12-07")).toMatchObject({ level: "rest", habits: [] }); // before it existed
  });

  it("is 'none', not 'grace', when a grace miss sits next to a real miss", () => {
    const o = buildMonthOverview({
      habits: [habit("old"), habit("new", { createdOn: "2026-12-08", graceDays: 3 })],
      year: 2026,
      month: 12,
      today: TODAY,
    });
    expect(day(o, "2026-12-09").level).toBe("none");
  });

  it("counts x-per-week habits only on days they were done", () => {
    const w = habit("w", { frequency: "x_per_week", timesPerWeek: 2 }, ["2026-12-01"]);
    const o = buildMonthOverview({ habits: [w], year: 2026, month: 12, today: TODAY });
    expect(day(o, "2026-12-01")).toMatchObject({ level: "all", due: 1, done: 1 });
    expect(day(o, "2026-12-02")).toMatchObject({ level: "rest", due: 0 });
  });

  it("counts an x-per-week habit as due today only while the weekly target isn't met", () => {
    const met = habit("w", { frequency: "x_per_week", timesPerWeek: 2 }, ["2026-12-07", "2026-12-08"]);
    const notMet = habit("w", { frequency: "x_per_week", timesPerWeek: 2 }, ["2026-12-07"]);
    expect(habitDayState(met, TODAY, TODAY)).toBe("off");
    expect(habitDayState(notMet, TODAY, TODAY)).toBe("todo");
  });

  it("drops archived habits after the day they were archived", () => {
    const a = habit("a", {}, ["2026-12-01"], "2026-12-02");
    const o = buildMonthOverview({ habits: [a], year: 2026, month: 12, today: TODAY });
    expect(day(o, "2026-12-02")).toMatchObject({ level: "none", due: 1 });
    expect(day(o, "2026-12-03")).toMatchObject({ level: "rest", due: 0, habits: [] });
  });

  it("totals perfect days and check-ins, ignoring the future", () => {
    const a = habit("a", {}, ["2026-12-01", "2026-12-02", TODAY, "2026-12-20"]);
    const o = buildMonthOverview({ habits: [a], year: 2026, month: 12, today: TODAY });
    expect(o.perfectDays).toBe(3);
    expect(o.checkIns).toBe(3);
  });
});
