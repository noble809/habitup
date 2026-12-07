"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { createHabit, type HabitFormState } from "@/app/(app)/actions";
import type { HabitRowData } from "@/lib/habits";
import { DEFAULT_GRACE_DAYS } from "@/lib/streaks";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ChipInput } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/components/ui/cn";

const EMOJI = ["🏃", "📚", "💧", "🧘", "🇪🇸", "🌙", "💪", "🥗", "🎸", "✍️", "💻", "🛏️"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FREQUENCIES = [
  { value: "daily", label: "Every day" },
  { value: "weekdays", label: "Weekdays" },
  { value: "x_per_week", label: "× a week" },
  { value: "custom", label: "Custom" },
] as const;
const PERIODS = [
  { value: "week", label: "This week" },
  { value: "month", label: "This month" },
  { value: "by_date", label: "By a date" },
] as const;

type FormAction = (state: HabitFormState, formData: FormData) => Promise<HabitFormState>;

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="mt-1.5 text-label text-flame">
      {message}
    </p>
  ) : null;
}

const smallInput =
  "min-h-11 w-full rounded-md border-2 border-ink bg-white px-3 text-body-m focus:border-violet focus:shadow-pop-sm focus:outline-none";

export function HabitForm({
  inModal = false,
  habit,
  action = createHabit,
}: {
  inModal?: boolean;
  /** Present when editing. */
  habit?: HabitRowData;
  action?: FormAction;
}) {
  const router = useRouter();
  const editing = Boolean(habit);
  const [state, formAction, pending] = useActionState<HabitFormState, FormData>(action, undefined);
  const [frequency, setFrequency] = useState<string>(habit?.frequency ?? "daily");
  const [timesPerWeek, setTimesPerWeek] = useState(habit?.times_per_week ?? 3);
  const [remind, setRemind] = useState(Boolean(habit?.reminder_time));
  const [goalUnit, setGoalUnit] = useState(habit?.goal_unit ?? "");
  const [goalPeriod, setGoalPeriod] = useState<string>(habit?.goal_period ?? "month");
  const errors = state?.fieldErrors ?? {};
  const goalErrors = ["goalTarget", "goalUnit", "amountPerCheckIn", "goalPeriod", "goalEndsOn"].some((k) => errors[k]);
  const emojiOptions = habit && !EMOJI.includes(habit.emoji) ? [habit.emoji, ...EMOJI] : EMOJI;
  const selectedEmoji = habit?.emoji ?? EMOJI[0];
  const customDays = habit?.days_of_week ?? [0, 1, 2, 3, 4];

  const cancel = inModal ? (
    <Button variant="ghost" onClick={() => router.back()}>
      Cancel
    </Button>
  ) : (
    <Link href={habit ? `/habits/${habit.id}` : "/"} className={buttonClasses("ghost")}>
      Cancel
    </Link>
  );

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h1">
          {editing ? "Edit habit" : "New habit"} <span aria-hidden>{editing ? "✏️" : "✨"}</span>
        </h1>
        {inModal && (
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Close"
            className="flex size-11 items-center justify-center rounded-pill border-2 border-ink bg-white text-h3"
          >
            ✕
          </button>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 text-label">Pick an icon</legend>
        <div className="flex flex-wrap gap-2.5">
          {emojiOptions.map((e) => (
            <label key={e} className="cursor-pointer">
              <input type="radio" name="emoji" value={e} defaultChecked={e === selectedEmoji} className="peer sr-only" />
              <span
                aria-label={e}
                className={cn(
                  "flex size-12 items-center justify-center rounded-md border-2 border-line-soft bg-white text-h2 transition-transform",
                  "peer-checked:-rotate-6 peer-checked:border-ink peer-checked:bg-lime peer-checked:shadow-pop-sm",
                  "peer-focus-visible:outline-[2.5px] peer-focus-visible:outline-violet peer-focus-visible:outline-offset-2",
                )}
              >
                {e}
              </span>
            </label>
          ))}
        </div>
        <FieldError message={errors.emoji} />
      </fieldset>

      <Input
        label="Habit name"
        name="name"
        placeholder="e.g. Read 20 pages"
        maxLength={60}
        required
        autoComplete="off"
        defaultValue={habit?.name}
        error={errors.name}
      />

      <fieldset>
        <legend className="mb-2 text-label">How often?</legend>
        <div className="flex flex-wrap gap-2">
          {FREQUENCIES.map((f) => (
            <ChipInput
              key={f.value}
              name="frequency"
              value={f.value}
              label={f.value === "x_per_week" ? `${timesPerWeek}${f.label}` : f.label}
              checked={frequency === f.value}
              onChange={() => setFrequency(f.value)}
            />
          ))}
        </div>

        {frequency === "x_per_week" && (
          <div className="mt-3 flex items-center gap-3">
            <label htmlFor="timesPerWeek" className="text-label">
              Times per week
            </label>
            <select
              id="timesPerWeek"
              name="timesPerWeek"
              value={timesPerWeek}
              onChange={(e) => setTimesPerWeek(Number(e.target.value))}
              className="min-h-11 rounded-md border-2 border-ink bg-white px-3 text-body-m"
            >
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>
        )}

        {frequency === "custom" && (
          <div className="mt-3 flex flex-wrap gap-2">
            {DAYS.map((d, i) => (
              <ChipInput key={d} type="checkbox" name="daysOfWeek" value={i} label={d} defaultChecked={customDays.includes(i)} />
            ))}
          </div>
        )}
        <FieldError message={errors.daysOfWeek ?? errors.frequency} />
      </fieldset>

      <div className="flex flex-col gap-3">
        <Input
          label="Goal (optional)"
          name="goalText"
          placeholder="e.g. Run 100 km this term"
          maxLength={80}
          autoComplete="off"
          defaultValue={habit?.goal_text ?? undefined}
          error={errors.goalText}
        />

        <details open={Boolean(habit?.goal_target) || goalErrors} className="group rounded-lg border-2 border-ink bg-white">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-body-m font-bold">
            <span>
              <span aria-hidden>🎯</span> Track a target
            </span>
            <span aria-hidden className="transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="grid gap-4 border-t-2 border-line-soft p-4 sm:grid-cols-2">
            <div>
              <label htmlFor="goalTarget" className="text-label">
                Target
              </label>
              <input
                id="goalTarget"
                name="goalTarget"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder="e.g. 100"
                defaultValue={habit?.goal_target ?? undefined}
                className={cn(smallInput, "mt-1.5")}
              />
              <FieldError message={errors.goalTarget} />
            </div>
            <div>
              <label htmlFor="goalUnit" className="text-label">
                Unit <span className="font-normal text-ink-soft">(blank = count check-ins)</span>
              </label>
              <input
                id="goalUnit"
                name="goalUnit"
                maxLength={20}
                placeholder="e.g. km, pages"
                value={goalUnit}
                onChange={(e) => setGoalUnit(e.target.value)}
                className={cn(smallInput, "mt-1.5")}
              />
              <FieldError message={errors.goalUnit} />
            </div>
            {goalUnit.trim() && (
              <div className="sm:col-span-2">
                <label htmlFor="amountPerCheckIn" className="text-label">
                  Each check-in counts as
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="amountPerCheckIn"
                    name="amountPerCheckIn"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    placeholder="e.g. 5"
                    defaultValue={habit?.amount_per_check_in ?? undefined}
                    className={cn(smallInput, "max-w-32")}
                  />
                  <span className="text-body-m">{goalUnit.trim()}</span>
                </div>
                <FieldError message={errors.amountPerCheckIn} />
              </div>
            )}
            <fieldset className="sm:col-span-2">
              <legend className="mb-1.5 text-label">When?</legend>
              <div className="flex flex-wrap gap-2">
                {PERIODS.map((p) => (
                  <ChipInput
                    key={p.value}
                    name="goalPeriod"
                    value={p.value}
                    label={p.label}
                    checked={goalPeriod === p.value}
                    onChange={() => setGoalPeriod(p.value)}
                  />
                ))}
              </div>
              {goalPeriod === "by_date" && (
                <input
                  type="date"
                  name="goalEndsOn"
                  aria-label="Goal end date"
                  defaultValue={habit?.goal_ends_on ?? undefined}
                  className={cn(smallInput, "mt-3 max-w-48")}
                />
              )}
              <FieldError message={errors.goalPeriod ?? errors.goalEndsOn} />
            </fieldset>
          </div>
        </details>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border-2 border-ink bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-body-m font-bold">
              <span aria-hidden>⏰</span> Remind me
            </p>
            {remind && (
              <input
                type="time"
                name="reminderTime"
                defaultValue={habit?.reminder_time?.slice(0, 5) ?? "18:30"}
                aria-label="Reminder time"
                className="mt-2 min-h-11 rounded-pill border-2 border-ink bg-sun px-4 text-label"
              />
            )}
          </div>
          <Toggle label="Remind me" name="reminderOn" checked={remind} onChange={(e) => setRemind(e.target.checked)} />
        </div>
        <FieldError message={errors.reminderTime} />
        <div className="h-0.5 bg-line-soft" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-body-m font-bold">
              <span aria-hidden>👯</span> Share with friends
            </p>
            <p className="text-label font-normal text-ink-soft">Friends see your progress on this habit</p>
          </div>
          <Toggle label="Share with friends" name="isShared" defaultChecked={habit?.is_shared ?? true} />
        </div>
      </div>

      {!editing && (
        <p className="rounded-lg border-2 border-dashed border-sky bg-sky-soft p-4 text-body-m">
          <strong>
            <span aria-hidden>🛟</span> {DEFAULT_GRACE_DAYS}-day grace period.
          </strong>{" "}
          New habits get {DEFAULT_GRACE_DAYS} days to settle in. Missing a day during that time won&apos;t reset your streak.
        </p>
      )}

      {state?.error && (
        <p role="alert" className="rounded-md border-2 border-ink bg-pink-soft px-4 py-2 text-label">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
        {cancel}
        <Button type="submit" disabled={pending} className="w-full md:w-auto">
          {pending ? "Saving…" : editing ? "Save changes" : "Create habit 🚀"}
        </Button>
      </div>
    </form>
  );
}
