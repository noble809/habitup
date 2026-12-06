import { describe, expect, it } from "vitest";
import { addDays, eachDay } from "./dates";
import {
  completionRate,
  computeStreaks,
  dayState,
  graceDaysLeft,
  isDueToday,
  isScheduled,
  DEFAULT_GRACE_DAYS,
  type StreakHabit,
} from "./streaks";

// Reference week: Mon 2026-11-30 … Sun 2026-12-06, Mon 2026-12-07 … Sun 2026-12-13.
const habit = (overrides: Partial<StreakHabit> = {}): StreakHabit => ({
  frequency: "daily",
  daysOfWeek: null,
  timesPerWeek: null,
  graceDays: DEFAULT_GRACE_DAYS,
  createdOn: "2026-11-01",
  ...overrides,
});

describe("isScheduled", () => {
  it("handles weekdays and custom days", () => {
    const weekdays = habit({ frequency: "weekdays" });
    expect(isScheduled(weekdays, "2026-12-11")).toBe(true); // Fri
    expect(isScheduled(weekdays, "2026-12-12")).toBe(false); // Sat
    const custom = habit({ frequency: "custom", daysOfWeek: [0, 2, 4] });
    expect(isScheduled(custom, "2026-12-07")).toBe(true); // Mon
    expect(isScheduled(custom, "2026-12-08")).toBe(false); // Tue
    expect(isScheduled(habit({ frequency: "custom", daysOfWeek: null }), "2026-12-07")).toBe(false);
  });
});

describe("computeStreaks: daily habits after grace", () => {
  const h = habit();

  it("is 0 with no check-ins", () => {
    expect(computeStreaks(h, [], "2026-12-10")).toEqual({ current: 0, best: 0, bestEndedOn: null });
  });

  it("counts consecutive days up to yesterday when today isn't done yet", () => {
    const days = ["2026-12-07", "2026-12-08", "2026-12-09"];
    expect(computeStreaks(h, days, "2026-12-10").current).toBe(3);
  });

  it("includes today once it's checked in", () => {
    const days = ["2026-12-07", "2026-12-08", "2026-12-09", "2026-12-10"];
    expect(computeStreaks(h, days, "2026-12-10").current).toBe(4);
  });

  it("resets to 0 when yesterday was missed", () => {
    const days = ["2026-12-06", "2026-12-07", "2026-12-08"];
    expect(computeStreaks(h, days, "2026-12-10")).toEqual({ current: 0, best: 3, bestEndedOn: "2026-12-08" });
  });

  it("restarts after a miss and keeps the best streak", () => {
    const days = [...eachDay("2026-11-10", "2026-11-20"), "2026-12-09", "2026-12-10"];
    expect(computeStreaks(h, days, "2026-12-10")).toEqual({ current: 2, best: 11, bestEndedOn: "2026-11-20" });
  });

  it("ignores check-ins dated in the future", () => {
    expect(computeStreaks(h, ["2026-12-09", "2026-12-11"], "2026-12-10").current).toBe(1);
  });

  it("a tied best streak points at the most recent run", () => {
    const days = ["2026-11-10", "2026-11-11", "2026-12-09", "2026-12-10"];
    expect(computeStreaks(h, days, "2026-12-10")).toEqual({ current: 2, best: 2, bestEndedOn: "2026-12-10" });
  });

  it("ignores duplicate dates", () => {
    expect(computeStreaks(h, ["2026-12-09", "2026-12-09"], "2026-12-10").current).toBe(1);
  });
});

describe("computeStreaks: grace period", () => {
  // Created Mon 2026-12-07 → grace covers 07, 08, 09 (3 days incl. creation day).
  const h = habit({ createdOn: "2026-12-07" });

  it("defaults to 3 days", () => {
    expect(DEFAULT_GRACE_DAYS).toBe(3);
  });

  it("keeps the streak through a missed day inside grace", () => {
    const days = ["2026-12-07", "2026-12-09", "2026-12-10"]; // missed the 8th
    expect(computeStreaks(h, days, "2026-12-10").current).toBe(3);
  });

  it("missing every grace day leaves the streak unbroken", () => {
    expect(computeStreaks(h, ["2026-12-10"], "2026-12-10").current).toBe(1);
  });

  it("the last grace day is still forgiven", () => {
    const days = ["2026-12-08", "2026-12-10"]; // 9th is day 3 of grace
    expect(computeStreaks(h, days, "2026-12-10").current).toBe(2);
  });

  it("the first day after grace is not forgiven", () => {
    const days = ["2026-12-09", "2026-12-11"]; // 10th is the first non-grace day
    expect(computeStreaks(h, days, "2026-12-11").current).toBe(1);
  });

  it("a miss on the first non-grace day shows up as soon as that day is over", () => {
    expect(computeStreaks(h, ["2026-12-09"], "2026-12-10").current).toBe(1); // 10th is today, not missed yet
    expect(computeStreaks(h, ["2026-12-09"], "2026-12-11").current).toBe(0); // 10th now missed
  });

  it("supports a custom grace length per habit", () => {
    const long = habit({ createdOn: "2026-12-07", graceDays: 7 });
    expect(computeStreaks(long, ["2026-12-12", "2026-12-14"], "2026-12-14").current).toBe(2); // 13th in grace
    const short = habit({ createdOn: "2026-12-07", graceDays: 2 });
    expect(computeStreaks(short, ["2026-12-07", "2026-12-09"], "2026-12-09").current).toBe(2); // 8th in grace
    expect(computeStreaks(short, ["2026-12-08", "2026-12-10"], "2026-12-10").current).toBe(1); // 9th missed
  });

  it("grace 0 means no forgiveness at all", () => {
    const none = habit({ createdOn: "2026-12-07", graceDays: 0 });
    expect(computeStreaks(none, ["2026-12-08"], "2026-12-09").current).toBe(1);
    expect(computeStreaks(none, ["2026-12-07", "2026-12-09"], "2026-12-09").current).toBe(1);
  });

  it("reports grace days left", () => {
    expect(graceDaysLeft(h, "2026-12-07")).toBe(3);
    expect(graceDaysLeft(h, "2026-12-09")).toBe(1);
    expect(graceDaysLeft(h, "2026-12-10")).toBe(0);
    expect(graceDaysLeft(h, "2027-01-01")).toBe(0);
  });

  it("days before creation never break a streak", () => {
    const old = habit({ createdOn: "2026-12-07", graceDays: 0 });
    expect(computeStreaks(old, ["2026-12-07", "2026-12-08"], "2026-12-08").current).toBe(2);
  });
});

describe("computeStreaks: weekday-only habits", () => {
  const h = habit({ frequency: "weekdays" });

  it("skips weekends without breaking", () => {
    // Thu 3, Fri 4, (weekend), Mon 7, Tue 8
    const days = ["2026-12-03", "2026-12-04", "2026-12-07", "2026-12-08"];
    expect(computeStreaks(h, days, "2026-12-08").current).toBe(4);
  });

  it("on a Monday morning, Friday's check-in still holds the streak", () => {
    expect(computeStreaks(h, ["2026-12-03", "2026-12-04"], "2026-12-07").current).toBe(2);
  });

  it("ignores weekend check-ins (they neither count nor break)", () => {
    const days = ["2026-12-04", "2026-12-05", "2026-12-07"];
    expect(computeStreaks(h, days, "2026-12-07").current).toBe(2);
  });

  it("a missed Friday breaks it", () => {
    expect(computeStreaks(h, ["2026-12-03", "2026-12-07"], "2026-12-07").current).toBe(1);
  });
});

describe("computeStreaks: custom days", () => {
  // Mon / Wed / Fri
  const h = habit({ frequency: "custom", daysOfWeek: [0, 2, 4] });

  it("only looks at scheduled days", () => {
    const days = ["2026-11-30", "2026-12-02", "2026-12-04", "2026-12-07"];
    expect(computeStreaks(h, days, "2026-12-08").current).toBe(4);
  });

  it("missing a scheduled day breaks it", () => {
    const days = ["2026-11-30", "2026-12-04", "2026-12-07"]; // missed Wed 2nd
    expect(computeStreaks(h, days, "2026-12-08")).toEqual({ current: 2, best: 2, bestEndedOn: "2026-12-07" });
  });
});

describe("computeStreaks: x times a week", () => {
  const h = habit({ frequency: "x_per_week", timesPerWeek: 3 });

  it("counts check-ins across weeks that met the target", () => {
    const days = ["2026-11-30", "2026-12-02", "2026-12-04", "2026-12-07"];
    expect(computeStreaks(h, days, "2026-12-08").current).toBe(4);
  });

  it("the current week is in progress and never breaks the streak", () => {
    const days = ["2026-11-30", "2026-12-01", "2026-12-02"];
    expect(computeStreaks(h, days, "2026-12-13").current).toBe(3);
  });

  it("a past week under target breaks it", () => {
    const days = ["2026-11-23", "2026-11-24", "2026-11-25", "2026-12-01", "2026-12-07"];
    expect(computeStreaks(h, days, "2026-12-08")).toEqual({ current: 1, best: 3, bestEndedOn: "2026-11-25" });
  });

  it("the creation week only asks for the days that were left", () => {
    // Created Sat 5th, target 3: only 2 days left that week.
    const late = habit({ frequency: "x_per_week", timesPerWeek: 3, createdOn: "2026-12-05", graceDays: 0 });
    expect(computeStreaks(late, ["2026-12-05", "2026-12-06", "2026-12-07"], "2026-12-08").current).toBe(3);
  });

  it("a short week that ends inside grace doesn't break it", () => {
    const fresh = habit({ frequency: "x_per_week", timesPerWeek: 3, createdOn: "2026-11-30", graceDays: 7 });
    expect(computeStreaks(fresh, ["2026-11-30", "2026-12-07"], "2026-12-08").current).toBe(2);
  });

  it("with the 3-day default, only a week ending within 3 days of creation is forgiven", () => {
    // Created Mon: the week ends on day 7, after grace → 1 of 3 breaks it.
    const monday = habit({ frequency: "x_per_week", timesPerWeek: 3, createdOn: "2026-11-30" });
    expect(computeStreaks(monday, ["2026-11-30", "2026-12-07"], "2026-12-08").current).toBe(1);
    // Created Sat: the week ends on day 2, inside grace → 0 of 2 is forgiven.
    const saturday = habit({ frequency: "x_per_week", timesPerWeek: 3, createdOn: "2026-12-05" });
    expect(computeStreaks(saturday, ["2026-12-07"], "2026-12-08").current).toBe(1);
  });
});

describe("dayState", () => {
  const h = habit({ frequency: "weekdays", createdOn: "2026-12-01" });
  const done = new Set(["2026-12-01", "2026-12-03", "2026-12-10"]);
  const today = "2026-12-10";

  it("maps each day to a calendar state", () => {
    expect(dayState(h, "2026-11-30", today, done)).toBe("off"); // before creation
    expect(dayState(h, "2026-12-01", today, done)).toBe("done");
    expect(dayState(h, "2026-12-02", today, done)).toBe("grace");
    expect(dayState(h, "2026-12-06", today, done)).toBe("off"); // Sunday
    expect(dayState(h, "2026-12-08", today, done)).toBe("missed"); // grace ended on the 7th
    expect(dayState(h, "2026-12-10", today, done)).toBe("done");
    expect(dayState(h, "2026-12-09", "2026-12-09", done)).toBe("today");
    expect(dayState(h, "2026-12-11", today, done)).toBe("future");
  });
});

describe("isDueToday", () => {
  it("follows the schedule", () => {
    const h = habit({ frequency: "weekdays" });
    expect(isDueToday(h, "2026-12-12", new Set())).toBe(false);
    expect(isDueToday(h, "2026-12-11", new Set())).toBe(true);
  });

  it("x per week drops off once the weekly target is hit, unless done today", () => {
    const h = habit({ frequency: "x_per_week", timesPerWeek: 2 });
    expect(isDueToday(h, "2026-12-09", new Set(["2026-12-07"]))).toBe(true);
    expect(isDueToday(h, "2026-12-09", new Set(["2026-12-07", "2026-12-08"]))).toBe(false);
    expect(isDueToday(h, "2026-12-08", new Set(["2026-12-07", "2026-12-08"]))).toBe(true);
  });
});

describe("completionRate", () => {
  it("doesn't penalise today before it's over", () => {
    const h = habit({ createdOn: "2026-12-07" });
    expect(completionRate(h, ["2026-12-07", "2026-12-08", "2026-12-09"], "2026-12-10")).toBe(100);
    expect(completionRate(h, ["2026-12-07", "2026-12-09"], "2026-12-10")).toBe(67);
  });

  it("only counts scheduled days", () => {
    const h = habit({ frequency: "weekdays", createdOn: "2026-12-07" });
    const days = eachDay("2026-12-07", "2026-12-11");
    expect(completionRate(h, days, addDays("2026-12-11", 3))).toBe(100);
  });

  it("is 0 for a brand-new habit", () => {
    expect(completionRate(habit({ createdOn: "2026-12-10" }), [], "2026-12-10")).toBe(0);
  });
});
