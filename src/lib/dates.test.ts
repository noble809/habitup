import { describe, expect, it } from "vitest";
import {
  formatWeekRange,
  addDays,
  daysBetween,
  eachDay,
  formatLongDate,
  formatMonth,
  monthKey,
  parseMonth,
  shiftMonth,
  timeAgo,
  formatTime,
  isISODate,
  localDate,
  localHour,
  monthGrid,
  previousWeekRange,
  safeTimezone,
  startOfWeek,
  todayIn,
  weekDates,
  weekdayIndex,
} from "./dates";

describe("todayIn / localDate (timezone boundaries)", () => {
  // 2026-12-10 23:30 UTC
  const lateUTC = new Date("2026-12-10T23:30:00Z");

  it("uses the user's timezone, not UTC", () => {
    expect(todayIn("Europe/London", lateUTC)).toBe("2026-12-10");
    expect(todayIn("Europe/Berlin", lateUTC)).toBe("2026-12-11");
    expect(todayIn("America/New_York", lateUTC)).toBe("2026-12-10");
    expect(todayIn("Pacific/Kiritimati", lateUTC)).toBe("2026-12-11"); // UTC+14
  });

  it("handles the far-west side of the date line", () => {
    const earlyUTC = new Date("2026-12-11T05:00:00Z");
    expect(todayIn("Pacific/Pago_Pago", earlyUTC)).toBe("2026-12-10"); // UTC-11
  });

  it("is exact at local midnight", () => {
    // Midnight in Berlin (UTC+1 in winter) is 23:00 UTC the day before.
    expect(localDate(new Date("2026-12-10T22:59:59Z"), "Europe/Berlin")).toBe("2026-12-10");
    expect(localDate(new Date("2026-12-10T23:00:00Z"), "Europe/Berlin")).toBe("2026-12-11");
  });

  it("handles DST changes", () => {
    // UK clocks go forward on 2026-03-29 at 01:00 UTC.
    expect(localDate("2026-03-29T00:30:00Z", "Europe/London")).toBe("2026-03-29");
    expect(localDate("2026-03-28T23:30:00Z", "Europe/London")).toBe("2026-03-28");
    // In BST, 23:30 UTC is already the next day.
    expect(localDate("2026-06-01T23:30:00Z", "Europe/London")).toBe("2026-06-02");
  });

  it("falls back to the default timezone when given rubbish", () => {
    expect(safeTimezone("Not/AZone")).toBe("Europe/London");
    expect(safeTimezone(null)).toBe("Europe/London");
    expect(safeTimezone("Asia/Tokyo")).toBe("Asia/Tokyo");
    expect(todayIn("Not/AZone", new Date("2026-06-01T23:30:00Z"))).toBe("2026-06-02");
  });

  it("gets the local hour", () => {
    expect(localHour("Asia/Tokyo", new Date("2026-12-10T23:30:00Z"))).toBe(8);
    expect(localHour("Europe/London", new Date("2026-12-10T00:10:00Z"))).toBe(0);
  });
});

describe("date arithmetic", () => {
  it("adds days across months, years and DST", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-03-29", 1)).toBe("2026-03-30");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });

  it("counts days between", () => {
    expect(daysBetween("2026-12-01", "2026-12-08")).toBe(7);
    expect(daysBetween("2026-12-08", "2026-12-01")).toBe(-7);
    expect(daysBetween("2026-03-28", "2026-03-30")).toBe(2);
  });

  it("uses Monday = 0", () => {
    expect(weekdayIndex("2026-12-07")).toBe(0); // Monday
    expect(weekdayIndex("2026-12-10")).toBe(3); // Thursday
    expect(weekdayIndex("2026-12-13")).toBe(6); // Sunday
  });

  it("builds Mon–Sun weeks", () => {
    expect(startOfWeek("2026-12-13")).toBe("2026-12-07");
    expect(startOfWeek("2026-12-07")).toBe("2026-12-07");
    expect(weekDates("2026-12-10")).toEqual([
      "2026-12-07",
      "2026-12-08",
      "2026-12-09",
      "2026-12-10",
      "2026-12-11",
      "2026-12-12",
      "2026-12-13",
    ]);
    expect(previousWeekRange("2026-12-10")).toEqual({ start: "2026-11-30", end: "2026-12-06" });
  });

  it("lists days inclusively", () => {
    expect(eachDay("2026-12-30", "2027-01-02")).toEqual([
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
    ]);
    expect(eachDay("2026-12-02", "2026-12-01")).toEqual([]);
  });

  it("builds a Monday-first month grid", () => {
    const grid = monthGrid(2026, 12); // 1 Dec 2026 is a Tuesday
    expect(grid[0]).toEqual([null, "2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06"]);
    expect(grid.every((w) => w.length === 7)).toBe(true);
    expect(grid.flat().filter(Boolean)).toHaveLength(31);
    expect(monthGrid(2027, 2).flat().filter(Boolean)).toHaveLength(28);
  });

  it("validates ISO dates", () => {
    expect(isISODate("2026-12-10")).toBe(true);
    expect(isISODate("2026-02-30")).toBe(false);
    expect(isISODate("10/12/2026")).toBe(false);
  });
});

describe("formatting", () => {
  it("formats the header date", () => {
    expect(formatLongDate("2026-12-10")).toBe("Jeudi · 10 décembre");
  });

  it("formats reminder times", () => {
    expect(formatTime("18:30:00")).toBe("18h30");
    expect(formatTime("00:05")).toBe("0h05");
    expect(formatTime("07:00")).toBe("7h00");
  });
});

describe("timeAgo", () => {
  const now = new Date("2026-12-10T12:00:00Z");
  it("formats relative times", () => {
    expect(timeAgo("2026-12-10T11:59:30Z", now)).toBe("à l'instant");
    expect(timeAgo("2026-12-10T11:55:00Z", now)).toBe("il y a 5 min");
    expect(timeAgo("2026-12-10T10:00:00Z", now)).toBe("il y a 2 h");
    expect(timeAgo("2026-12-07T12:00:00Z", now)).toBe("il y a 3 j");
    expect(timeAgo("2026-11-01T12:00:00Z", now)).toBe("le 1 nov.");
  });
});

describe("months", () => {
  it("parses, shifts and formats months", () => {
    expect(parseMonth("2026-12")).toEqual({ year: 2026, month: 12 });
    expect(parseMonth("2026-13")).toBeNull();
    expect(parseMonth(undefined)).toBeNull();
    expect(shiftMonth({ year: 2026, month: 12 }, 1)).toEqual({ year: 2027, month: 1 });
    expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 12 });
    expect(monthKey({ year: 2026, month: 3 })).toBe("2026-03");
    expect(formatMonth(2026, 12)).toBe("Décembre 2026");
  });
});

describe("formatWeekRange", () => {
  it("shows both months when the week spans two", () => {
    expect(formatWeekRange("2026-11-30", "2026-12-06")).toBe("30 nov. – 6 déc.");
  });
  it("shows the month once when the week is inside one", () => {
    expect(formatWeekRange("2026-12-07", "2026-12-13")).toBe("7 – 13 déc.");
  });
});
