import { describe, expect, it } from "vitest";
import { parseHabitForm } from "./habit-form";

const TODAY = "2026-12-10";

function form(values: Record<string, string | string[]>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(values)) {
    for (const item of Array.isArray(v) ? v : [v]) fd.append(k, item);
  }
  return fd;
}

const base = { emoji: "🏃", name: "Morning run", frequency: "daily", isShared: "on" };

describe("parseHabitForm", () => {
  it("accepts a minimal daily habit", () => {
    const res = parseHabitForm(form(base), TODAY);
    expect(res).toEqual({
      ok: true,
      fields: expect.objectContaining({
        name: "Morning run",
        frequency: "daily",
        times_per_week: null,
        days_of_week: null,
        goal_target: null,
        reminder_time: null,
        is_shared: true,
      }),
    });
  });

  it("requires a name and trims it", () => {
    const bad = parseHabitForm(form({ ...base, name: "   " }), TODAY);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.fieldErrors.name).toBeDefined();
    const ok = parseHabitForm(form({ ...base, name: "  Read  " }), TODAY);
    expect(ok.ok && ok.fields.name).toBe("Read");
  });

  it("custom habits need days, which get de-duplicated and sorted", () => {
    const bad = parseHabitForm(form({ ...base, frequency: "custom" }), TODAY);
    expect(!bad.ok && bad.fieldErrors.daysOfWeek).toBe("Choisis au moins un jour");
    const ok = parseHabitForm(form({ ...base, frequency: "custom", daysOfWeek: ["4", "0", "4", "2"] }), TODAY);
    expect(ok.ok && ok.fields.days_of_week).toEqual([0, 2, 4]);
  });

  it("only keeps times_per_week for x_per_week", () => {
    const ok = parseHabitForm(form({ ...base, frequency: "x_per_week", timesPerWeek: "4" }), TODAY);
    expect(ok.ok && ok.fields.times_per_week).toBe(4);
    const daily = parseHabitForm(form({ ...base, timesPerWeek: "4" }), TODAY);
    expect(daily.ok && daily.fields.times_per_week).toBeNull();
  });

  it("reminders need a time when switched on", () => {
    const bad = parseHabitForm(form({ ...base, reminderOn: "on" }), TODAY);
    expect(!bad.ok && bad.fieldErrors.reminderTime).toBeDefined();
    const ok = parseHabitForm(form({ ...base, reminderOn: "on", reminderTime: "07:30" }), TODAY);
    expect(ok.ok && ok.fields.reminder_time).toBe("07:30");
    const off = parseHabitForm(form({ ...base, reminderTime: "07:30" }), TODAY);
    expect(off.ok && off.fields.reminder_time).toBeNull();
  });

  describe("goals", () => {
    it("a count goal needs a period", () => {
      const bad = parseHabitForm(form({ ...base, goalTarget: "12" }), TODAY);
      expect(!bad.ok && bad.fieldErrors.goalPeriod).toBeDefined();
      const ok = parseHabitForm(form({ ...base, goalTarget: "12", goalPeriod: "month" }), TODAY);
      expect(ok.ok && ok.fields).toMatchObject({
        goal_target: 12,
        goal_unit: null,
        goal_period: "month",
        amount_per_check_in: null,
        goal_starts_on: null,
        goal_ends_on: null,
      });
    });

    it("an amount goal needs the amount per check-in", () => {
      const bad = parseHabitForm(form({ ...base, goalTarget: "100", goalUnit: "km", goalPeriod: "month" }), TODAY);
      expect(!bad.ok && bad.fieldErrors.amountPerCheckIn).toBe("Combien de km compte une validation ?");
      const ok = parseHabitForm(
        form({ ...base, goalTarget: "100", goalUnit: "km", goalPeriod: "month", amountPerCheckIn: "5" }),
        TODAY,
      );
      expect(ok.ok && ok.fields).toMatchObject({ goal_unit: "km", amount_per_check_in: 5 });
    });

    it("a by-date goal starts today and needs a future end date", () => {
      const noEnd = parseHabitForm(form({ ...base, goalTarget: "10", goalPeriod: "by_date" }), TODAY);
      expect(!noEnd.ok && noEnd.fieldErrors.goalEndsOn).toBe("Choisis une date de fin");
      const past = parseHabitForm(form({ ...base, goalTarget: "10", goalPeriod: "by_date", goalEndsOn: "2026-12-01" }), TODAY);
      expect(!past.ok && past.fieldErrors.goalEndsOn).toBeDefined();
      const ok = parseHabitForm(form({ ...base, goalTarget: "10", goalPeriod: "by_date", goalEndsOn: "2027-03-20" }), TODAY);
      expect(ok.ok && ok.fields).toMatchObject({ goal_starts_on: TODAY, goal_ends_on: "2027-03-20" });
    });

    it("editing keeps an existing by-date goal's start", () => {
      const ok = parseHabitForm(
        form({ ...base, goalTarget: "10", goalPeriod: "by_date", goalEndsOn: "2027-03-20" }),
        TODAY,
        "2026-09-01",
      );
      expect(ok.ok && ok.fields.goal_starts_on).toBe("2026-09-01");
    });

    it("rejects zero or negative targets", () => {
      const bad = parseHabitForm(form({ ...base, goalTarget: "0", goalPeriod: "week" }), TODAY);
      expect(!bad.ok && bad.fieldErrors.goalTarget).toBeDefined();
    });

    it("drops unit/period/amount when there's no target", () => {
      const ok = parseHabitForm(form({ ...base, goalUnit: "km", goalPeriod: "week", amountPerCheckIn: "5" }), TODAY);
      expect(ok.ok && ok.fields).toMatchObject({ goal_target: null, goal_unit: null, goal_period: null, amount_per_check_in: null });
    });

    it("keeps free-text goals on their own", () => {
      const ok = parseHabitForm(form({ ...base, goalText: "Run 100 km this term" }), TODAY);
      expect(ok.ok && ok.fields.goal_text).toBe("Run 100 km this term");
    });
  });
});
