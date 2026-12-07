/**
 * Goal progress (docs/project.md §5.5). Pure functions only.
 *
 * - Count goals (no unit): progress = check-ins in the period.
 * - Amount goals (with a unit): progress = sum of check-in amounts.
 * - "On track" compares progress with a straight line from 0 to the target
 *   across the period. Today isn't counted against you until it's over.
 */
import { addDays, daysBetween, startOfWeek, type ISODate } from "./dates";

export type GoalPeriod = "week" | "month" | "by_date";
export const GOAL_PERIODS: readonly GoalPeriod[] = ["week", "month", "by_date"];

export interface Goal {
  target: number;
  unit: string | null;
  period: GoalPeriod;
  startsOn: ISODate | null;
  endsOn: ISODate | null;
}

export type GoalStatus = "done" | "on_track" | "behind" | "not_started" | "ended";

export interface GoalProgress {
  current: number;
  target: number;
  /** 0–1, capped at 1. */
  ratio: number;
  status: GoalStatus;
  start: ISODate;
  end: ISODate;
  hint: string;
}

export interface GoalCheckIn {
  date: ISODate;
  amount: number | null;
}

function endOfMonth(iso: ISODate): ISODate {
  const [y, m] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10);
}

/** The date range the goal is measured over, as of `today`. */
export function goalWindow(goal: Goal, today: ISODate): { start: ISODate; end: ISODate } {
  switch (goal.period) {
    case "week": {
      const start = startOfWeek(today);
      return { start, end: addDays(start, 6) };
    }
    case "month":
      return { start: `${today.slice(0, 8)}01`, end: endOfMonth(today) };
    case "by_date":
      return { start: goal.startsOn ?? today, end: goal.endsOn ?? today };
  }
}

/** Rounds to at most 1 decimal and drops trailing zeros: 12.0 → "12", 3.25 → "3.3". */
export function formatAmount(n: number): string {
  return String(Math.round(n * 10) / 10);
}

export function goalProgress(goal: Goal, checkIns: Iterable<GoalCheckIn>, today: ISODate): GoalProgress {
  const { start, end } = goalWindow(goal, today);
  const target = Math.max(goal.target, Number.EPSILON);

  let current = 0;
  for (const c of checkIns) {
    if (c.date < start || c.date > end || c.date > today) continue;
    current += goal.unit ? (c.amount ?? 0) : 1;
  }

  const totalDays = daysBetween(start, end) + 1;
  // Full days already behind us inside the window (today doesn't count yet).
  const daysPast = Math.min(totalDays, Math.max(0, daysBetween(start, today)));
  const expected = (goal.target * daysPast) / totalDays;

  let status: GoalStatus;
  if (current >= goal.target) status = "done";
  else if (today < start) status = "not_started";
  else if (today > end) status = "ended";
  else status = current + 1e-9 >= expected ? "on_track" : "behind";

  const hints: Record<GoalStatus, string> = {
    done: "goal smashed 🎉",
    on_track: "on track 🚀",
    behind: "keep going 💪",
    not_started: "starts soon",
    ended: "this goal has ended",
  };

  return {
    current,
    target: goal.target,
    ratio: Math.min(1, current / target),
    status,
    start,
    end,
    hint: hints[status],
  };
}

export function periodLabel(goal: Pick<Goal, "period" | "endsOn">): string {
  if (goal.period === "week") return "this week";
  if (goal.period === "month") return "this month";
  if (!goal.endsOn) return "";
  const d = new Date(`${goal.endsOn}T00:00:00Z`);
  return `by ${d.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" })}`;
}

/** "100 km by 20 Dec", "12 times this month". */
export function goalTitle(goal: Goal): string {
  const unit = goal.unit ?? (goal.target === 1 ? "time" : "times");
  return `${formatAmount(goal.target)} ${unit} ${periodLabel(goal)}`.trim();
}
