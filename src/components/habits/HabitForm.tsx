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
import { t } from "@/lib/i18n";

const f = t.form;
const EMOJI = ["🏃", "📚", "💧", "🧘", "🇪🇸", "🌙", "💪", "🥗", "🎸", "✍️", "💻", "🛏️"];
const DAYS = t.dates.weekdaysShort;
const FREQUENCIES = [
  { value: "daily", label: t.frequency.daily },
  { value: "weekdays", label: t.frequency.weekdays },
  { value: "x_per_week", label: t.frequency.perWeekSuffix },
  { value: "custom", label: t.frequency.custom },
] as const;
const PERIODS = [
  { value: "week", label: f.periods.week },
  { value: "month", label: f.periods.month },
  { value: "by_date", label: f.periods.by_date },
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
  "min-h-12 w-full rounded-md border-2 border-ink bg-white px-3 text-body-m focus:border-violet focus:shadow-pop-sm focus:outline-none";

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
      {t.common.cancel}
    </Button>
  ) : (
    <Link href={habit ? `/habits/${habit.id}` : "/"} className={buttonClasses("ghost")}>
      {t.common.cancel}
    </Link>
  );

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h1">
          {editing ? t.common.editHabitTitle : t.common.newHabitTitle} <span aria-hidden>{editing ? "✏️" : "✨"}</span>
        </h1>
        {inModal && (
          <button
            type="button"
            onClick={() => router.back()}
            aria-label={t.common.close}
            className="flex size-12 items-center justify-center rounded-pill border-2 border-ink bg-white text-h3"
          >
            ✕
          </button>
        )}
      </div>

      <fieldset>
        <legend className="mb-2 text-label">{f.pickIcon}</legend>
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
        label={f.name}
        name="name"
        placeholder={f.namePlaceholder}
        maxLength={60}
        required
        autoComplete="off"
        defaultValue={habit?.name}
        error={errors.name}
      />

      <fieldset>
        <legend className="mb-2 text-label">{f.howOften}</legend>
        <div className="flex flex-wrap gap-2">
          {FREQUENCIES.map((freq) => (
            <ChipInput
              key={freq.value}
              name="frequency"
              value={freq.value}
              label={freq.value === "x_per_week" ? `${timesPerWeek}${freq.label}` : freq.label}
              checked={frequency === freq.value}
              onChange={() => setFrequency(freq.value)}
            />
          ))}
        </div>

        {frequency === "x_per_week" && (
          <div className="mt-3 flex items-center gap-3">
            <label htmlFor="timesPerWeek" className="text-label">
              {f.timesPerWeek}
            </label>
            <select
              id="timesPerWeek"
              name="timesPerWeek"
              value={timesPerWeek}
              onChange={(e) => setTimesPerWeek(Number(e.target.value))}
              className="min-h-12 rounded-md border-2 border-ink bg-white px-3 text-body-m"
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
          label={f.goal}
          name="goalText"
          placeholder={f.goalPlaceholder}
          maxLength={80}
          autoComplete="off"
          defaultValue={habit?.goal_text ?? undefined}
          error={errors.goalText}
        />

        <details open={Boolean(habit?.goal_target) || goalErrors} className="group rounded-lg border-2 border-ink bg-white">
          <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between px-4 text-body-m font-bold">
            <span>
              <span aria-hidden>🎯</span> {f.trackTarget}
            </span>
            <span aria-hidden className="transition-transform group-open:rotate-180">
              ▾
            </span>
          </summary>
          <div className="grid grid-cols-1 gap-4 border-t-2 border-line-soft p-4 sm:grid-cols-2">
            <div>
              <label htmlFor="goalTarget" className="text-label">
                {f.target}
              </label>
              <input
                id="goalTarget"
                name="goalTarget"
                type="number"
                inputMode="decimal"
                min="0"
                step="any"
                placeholder={f.targetPlaceholder}
                defaultValue={habit?.goal_target ?? undefined}
                className={cn(smallInput, "mt-1.5")}
              />
              <FieldError message={errors.goalTarget} />
            </div>
            <div>
              <label htmlFor="goalUnit" className="text-label">
                {f.unit} <span className="font-normal text-ink-soft">{f.unitHint}</span>
              </label>
              <input
                id="goalUnit"
                name="goalUnit"
                maxLength={20}
                placeholder={f.unitPlaceholder}
                value={goalUnit}
                onChange={(e) => setGoalUnit(e.target.value)}
                className={cn(smallInput, "mt-1.5")}
              />
              <FieldError message={errors.goalUnit} />
            </div>
            {goalUnit.trim() && (
              <div className="sm:col-span-2">
                <label htmlFor="amountPerCheckIn" className="text-label">
                  {f.perCheckIn}
                </label>
                <div className="mt-1.5 flex items-center gap-2">
                  <input
                    id="amountPerCheckIn"
                    name="amountPerCheckIn"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="any"
                    placeholder={f.perCheckInPlaceholder}
                    defaultValue={habit?.amount_per_check_in ?? undefined}
                    className={cn(smallInput, "max-w-32")}
                  />
                  <span className="text-body-m">{goalUnit.trim()}</span>
                </div>
                <FieldError message={errors.amountPerCheckIn} />
              </div>
            )}
            <fieldset className="sm:col-span-2">
              <legend className="mb-1.5 text-label">{f.when}</legend>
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
                  aria-label={f.goalEndDate}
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
              <span aria-hidden>⏰</span> {f.remindMe}
            </p>
            {remind && (
              <input
                type="time"
                name="reminderTime"
                defaultValue={habit?.reminder_time?.slice(0, 5) ?? "18:30"}
                aria-label={f.reminderTime}
                className="mt-2 min-h-12 rounded-pill border-2 border-ink bg-sun px-4 text-label"
              />
            )}
          </div>
          <Toggle label={f.remindMe} name="reminderOn" checked={remind} onChange={(e) => setRemind(e.target.checked)} />
        </div>
        <FieldError message={errors.reminderTime} />
        <div className="h-0.5 bg-line-soft" />
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-body-m font-bold">
              <span aria-hidden>👯</span> {f.share}
            </p>
            <p className="text-label font-normal text-ink-soft">{f.shareHint}</p>
          </div>
          <Toggle label={f.share} name="isShared" defaultChecked={habit?.is_shared ?? true} />
        </div>
      </div>

      {!editing && (
        <p className="rounded-lg border-2 border-dashed border-sky bg-sky-soft p-4 text-body-m">
          <strong>
            <span aria-hidden>🛟</span> {f.graceTitle(DEFAULT_GRACE_DAYS)}
          </strong>{" "}
          {f.graceBody(DEFAULT_GRACE_DAYS)}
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
          {pending ? t.common.saving : editing ? f.saveChanges : f.create}
        </Button>
      </div>
    </form>
  );
}
