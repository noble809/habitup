import { describe, expect, it } from "vitest";
import { formatAmount, goalProgress, goalTitle, goalWindow, type Goal } from "./goals";

const goal = (overrides: Partial<Goal> = {}): Goal => ({
  target: 10,
  unit: null,
  period: "month",
  startsOn: null,
  endsOn: null,
  ...overrides,
});

describe("goalWindow", () => {
  it("week = Mon–Sun containing today", () => {
    expect(goalWindow(goal({ period: "week" }), "2026-12-10")).toEqual({ start: "2026-12-07", end: "2026-12-13" });
  });

  it("month = calendar month, including leap years", () => {
    expect(goalWindow(goal(), "2026-12-10")).toEqual({ start: "2026-12-01", end: "2026-12-31" });
    expect(goalWindow(goal(), "2028-02-03")).toEqual({ start: "2028-02-01", end: "2028-02-29" });
  });

  it("by_date uses the stored range", () => {
    const g = goal({ period: "by_date", startsOn: "2026-09-01", endsOn: "2026-12-20" });
    expect(goalWindow(g, "2026-12-10")).toEqual({ start: "2026-09-01", end: "2026-12-20" });
  });
});

describe("goalProgress: count goals", () => {
  it("counts check-ins in the window only", () => {
    const p = goalProgress(
      goal({ target: 4, period: "week" }),
      [
        { date: "2026-12-06", amount: null }, // last week
        { date: "2026-12-07", amount: null },
        { date: "2026-12-08", amount: null },
        { date: "2026-12-14", amount: null }, // next week
      ],
      "2026-12-10",
    );
    expect(p.current).toBe(2);
    expect(p.ratio).toBe(0.5);
  });

  it("is on track at the start of the period with nothing done yet", () => {
    expect(goalProgress(goal({ period: "week" }), [], "2026-12-07").status).toBe("on_track");
  });

  it("doesn't count today against you until it's over", () => {
    // 7 per week; by Wednesday morning, Mon + Tue done = exactly on track.
    const g = goal({ target: 7, period: "week" });
    const days = [{ date: "2026-12-07", amount: null }, { date: "2026-12-08", amount: null }];
    expect(goalProgress(g, days, "2026-12-09").status).toBe("on_track");
    expect(goalProgress(g, days.slice(0, 1), "2026-12-09").status).toBe("behind");
  });

  it("is done once the target is reached, and caps the ratio at 1", () => {
    const g = goal({ target: 2, period: "week" });
    const p = goalProgress(
      g,
      ["2026-12-07", "2026-12-08", "2026-12-09"].map((date) => ({ date, amount: null })),
      "2026-12-09",
    );
    expect(p.status).toBe("done");
    expect(p.ratio).toBe(1);
    expect(p.hint).toBe("objectif explosé 🎉");
  });

  it("ignores check-ins after today", () => {
    expect(goalProgress(goal({ period: "week" }), [{ date: "2026-12-11", amount: null }], "2026-12-10").current).toBe(0);
  });
});

describe("goalProgress: amount goals", () => {
  const term = goal({ target: 100, unit: "km", period: "by_date", startsOn: "2026-12-01", endsOn: "2026-12-20" });

  it("sums amounts (missing amounts count as 0)", () => {
    const p = goalProgress(
      term,
      [
        { date: "2026-12-01", amount: 5 },
        { date: "2026-12-02", amount: 7.5 },
        { date: "2026-12-03", amount: null },
      ],
      "2026-12-04",
    );
    expect(p.current).toBe(12.5);
  });

  it("compares with a straight line to the target", () => {
    // 20-day window; after 10 full days, 50 km is the line.
    const days = Array.from({ length: 10 }, (_, i) => ({ date: `2026-12-${String(i + 1).padStart(2, "0")}`, amount: 5 }));
    expect(goalProgress(term, days, "2026-12-11").status).toBe("on_track");
    expect(goalProgress(term, days.slice(0, 9), "2026-12-11").status).toBe("behind");
  });

  it("reports not started / ended outside the window", () => {
    expect(goalProgress(term, [], "2026-11-30").status).toBe("not_started");
    expect(goalProgress(term, [{ date: "2026-12-05", amount: 40 }], "2026-12-21").status).toBe("ended");
  });
});

describe("labels", () => {
  it("formats amounts", () => {
    expect(formatAmount(12)).toBe("12");
    expect(formatAmount(3.25)).toBe("3,3");
    expect(formatAmount(0.1 + 0.2)).toBe("0,3");
    expect(formatAmount(1500)).toBe("1\u202f500");
  });

  it("builds a default title", () => {
    expect(goalTitle(goal({ target: 12 }))).toBe("12 fois ce mois-ci");
    expect(goalTitle(goal({ target: 1, period: "week" }))).toBe("1 fois cette semaine");
    expect(goalTitle(goal({ target: 100, unit: "km", period: "by_date", startsOn: "2026-12-01", endsOn: "2026-12-20" }))).toBe(
      "100 km d'ici le 20 déc.",
    );
  });
});
