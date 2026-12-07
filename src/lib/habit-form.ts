/**
 * Validation for the New / Edit habit form. Pure (no I/O), shared by the
 * createHabit and updateHabit Server Actions and unit tested.
 */
import { z } from "zod";
import { isISODate, type ISODate } from "./dates";
import { GOAL_PERIODS } from "./goals";
import type { TablesUpdate } from "./supabase/types";

const optionalText = (max: number) => z.string().trim().max(max).optional();
const optionalNumber = z.coerce.number().positive("Use a number above 0").max(100_000).optional();

export const habitFormSchema = z
  .object({
    emoji: z.string().trim().min(1, "Pick an icon").max(16),
    name: z.string().trim().min(1, "Give your habit a name").max(60, "Keep it under 60 characters"),
    frequency: z.enum(["daily", "weekdays", "x_per_week", "custom"], { message: "Pick how often" }),
    timesPerWeek: z.coerce.number().int().min(1).max(7).optional(),
    daysOfWeek: z.array(z.coerce.number().int().min(0).max(6)).optional(),
    goalText: optionalText(80),
    goalTarget: optionalNumber,
    goalUnit: optionalText(20),
    amountPerCheckIn: optionalNumber,
    goalPeriod: z.enum(GOAL_PERIODS).optional(),
    goalEndsOn: z.string().refine(isISODate, "Pick a date").optional(),
    reminderOn: z.boolean(),
    reminderTime: z
      .string()
      .regex(/^\d{2}:\d{2}$/, "Pick a reminder time")
      .optional(),
    isShared: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (v.frequency === "custom" && !(v.daysOfWeek?.length ?? 0)) {
      ctx.addIssue({ code: "custom", path: ["daysOfWeek"], message: "Pick at least one day" });
    }
    if (v.reminderOn && !v.reminderTime) {
      ctx.addIssue({ code: "custom", path: ["reminderTime"], message: "Pick a reminder time" });
    }
    if (v.goalTarget !== undefined) {
      if (!v.goalPeriod) ctx.addIssue({ code: "custom", path: ["goalPeriod"], message: "Pick when this goal runs" });
      if (v.goalUnit && v.amountPerCheckIn === undefined) {
        ctx.addIssue({
          code: "custom",
          path: ["amountPerCheckIn"],
          message: `How many ${v.goalUnit} does one check-in count for?`,
        });
      }
      if (v.goalPeriod === "by_date" && !v.goalEndsOn) {
        ctx.addIssue({ code: "custom", path: ["goalEndsOn"], message: "Pick an end date" });
      }
    }
  });

export type HabitFormValues = z.output<typeof habitFormSchema>;

export type HabitFields = Required<
  Pick<
    TablesUpdate<"habits">,
    | "emoji"
    | "name"
    | "frequency"
    | "times_per_week"
    | "days_of_week"
    | "goal_text"
    | "goal_target"
    | "goal_unit"
    | "goal_period"
    | "goal_starts_on"
    | "goal_ends_on"
    | "amount_per_check_in"
    | "reminder_time"
    | "is_shared"
  >
>;

export type ParsedHabitForm = { ok: true; fields: HabitFields } | { ok: false; fieldErrors: Record<string, string> };

/** Reads the form, turning empty strings into "not set". */
function read(formData: FormData) {
  const get = (key: string) => {
    const v = formData.get(key);
    return typeof v === "string" && v.trim() !== "" ? v : undefined;
  };
  return {
    emoji: get("emoji"),
    name: get("name") ?? "",
    frequency: get("frequency"),
    timesPerWeek: get("timesPerWeek"),
    daysOfWeek: formData.getAll("daysOfWeek"),
    goalText: get("goalText"),
    goalTarget: get("goalTarget"),
    goalUnit: get("goalUnit"),
    amountPerCheckIn: get("amountPerCheckIn"),
    goalPeriod: get("goalPeriod"),
    goalEndsOn: get("goalEndsOn"),
    reminderOn: formData.get("reminderOn") === "on",
    reminderTime: get("reminderTime"),
    isShared: formData.get("isShared") === "on",
  };
}

/**
 * @param today the user's local today (by-date goals start today and can't end in the past)
 * @param existingStartsOn keep an existing by-date goal's start when editing
 */
export function parseHabitForm(formData: FormData, today: ISODate, existingStartsOn?: string | null): ParsedHabitForm {
  const parsed = habitFormSchema.safeParse(read(formData));
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return { ok: false, fieldErrors };
  }

  const v = parsed.data;
  const hasGoal = v.goalTarget !== undefined && v.goalPeriod !== undefined;
  const byDate = hasGoal && v.goalPeriod === "by_date";
  const startsOn = byDate ? (existingStartsOn && existingStartsOn <= today ? existingStartsOn : today) : null;

  if (byDate && v.goalEndsOn && v.goalEndsOn < today && !existingStartsOn) {
    return { ok: false, fieldErrors: { goalEndsOn: "Pick a date that hasn't passed yet" } };
  }

  return {
    ok: true,
    fields: {
      emoji: v.emoji,
      name: v.name,
      frequency: v.frequency,
      times_per_week: v.frequency === "x_per_week" ? (v.timesPerWeek ?? 3) : null,
      days_of_week: v.frequency === "custom" ? [...new Set(v.daysOfWeek)].sort((a, b) => a - b) : null,
      goal_text: v.goalText ?? null,
      goal_target: hasGoal ? v.goalTarget! : null,
      goal_unit: hasGoal ? (v.goalUnit ?? null) : null,
      goal_period: hasGoal ? v.goalPeriod! : null,
      goal_starts_on: startsOn,
      goal_ends_on: byDate ? v.goalEndsOn! : null,
      amount_per_check_in: hasGoal && v.goalUnit ? v.amountPerCheckIn! : null,
      reminder_time: v.reminderOn ? v.reminderTime! : null,
      is_shared: v.isShared,
    },
  };
}
