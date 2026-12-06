"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { createHabit, type HabitFormState } from "@/app/(app)/actions";
import { Button, buttonClasses } from "@/components/ui/Button";
import { ChipInput } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/components/ui/cn";
import { DEFAULT_GRACE_DAYS } from "@/lib/streaks";

const EMOJI = ["🏃", "📚", "💧", "🧘", "🇪🇸", "🌙", "💪", "🥗", "🎸", "✍️", "💻", "🛏️"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const FREQUENCIES = [
  { value: "daily", label: "Every day" },
  { value: "weekdays", label: "Weekdays" },
  { value: "x_per_week", label: "× a week" },
  { value: "custom", label: "Custom" },
] as const;

function FieldError({ message }: { message?: string }) {
  return message ? (
    <p role="alert" className="mt-1.5 text-label text-flame">
      {message}
    </p>
  ) : null;
}

export function HabitForm({ inModal = false }: { inModal?: boolean }) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<HabitFormState, FormData>(createHabit, undefined);
  const [frequency, setFrequency] = useState<string>("daily");
  const [timesPerWeek, setTimesPerWeek] = useState(3);
  const [remind, setRemind] = useState(false);
  const errors = state?.fieldErrors ?? {};

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-h1">
          New habit <span aria-hidden>✨</span>
        </h1>
        {inModal ? (
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Close"
            className="flex size-11 items-center justify-center rounded-pill border-2 border-ink bg-white text-h3"
          >
            ✕
          </button>
        ) : null}
      </div>

      <fieldset>
        <legend className="mb-2 text-label">Pick an icon</legend>
        <div className="flex flex-wrap gap-2.5">
          {EMOJI.map((e, i) => (
            <label key={e} className="cursor-pointer">
              <input type="radio" name="emoji" value={e} defaultChecked={i === 0} className="peer sr-only" />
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
              <ChipInput key={d} type="checkbox" name="daysOfWeek" value={i} label={d} defaultChecked={i < 5} />
            ))}
          </div>
        )}
        <FieldError message={errors.daysOfWeek ?? errors.frequency} />
      </fieldset>

      <Input
        label="Goal (optional)"
        name="goalText"
        placeholder="e.g. 5 km, finish 12 books"
        maxLength={80}
        autoComplete="off"
        error={errors.goalText}
      />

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
                defaultValue="18:30"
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
          <Toggle label="Share with friends" name="isShared" defaultChecked />
        </div>
      </div>

      <p className="rounded-lg border-2 border-dashed border-sky bg-sky-soft p-4 text-body-m">
        <strong>
          <span aria-hidden>🛟</span> {DEFAULT_GRACE_DAYS}-day grace period.
        </strong>{" "}
        New habits get {DEFAULT_GRACE_DAYS} days to settle in. Missing a day during that time won&apos;t reset your streak.
      </p>

      {state?.error && (
        <p role="alert" className="rounded-md border-2 border-ink bg-pink-soft px-4 py-2 text-label">
          {state.error}
        </p>
      )}

      <div className="flex flex-col-reverse gap-3 md:flex-row md:justify-end">
        {inModal ? (
          <Button variant="ghost" onClick={() => router.back()}>
            Cancel
          </Button>
        ) : (
          <Link href="/" className={buttonClasses("ghost")}>
            Cancel
          </Link>
        )}
        <Button type="submit" disabled={pending} className="w-full md:w-auto">
          {pending ? "Creating…" : "Create habit 🚀"}
        </Button>
      </div>
    </form>
  );
}
