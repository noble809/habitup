"use client";

import { useOptimistic, useState, useTransition, type ReactNode } from "react";
import { motion } from "framer-motion";
import { setCheckIn } from "@/app/(app)/actions";
import type { TodayHabit } from "@/lib/habits";
import { burstFrom } from "@/lib/confetti";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { ButtonLink } from "@/components/ui/Button";
import { HabitRow } from "./HabitRow";

type Toggle = { id: string; done: boolean };

function encouragement(done: number, total: number, streak: number): string {
  const left = total - done;
  if (total === 0) return "Nothing scheduled today. Enjoy the rest day! 🌴";
  if (left === 0) return "All done! Every streak is safe for today. 🎉";
  if (done === 0) return "Fresh day, fresh start. Tap a circle to check in.";
  const more = left === 1 ? "One more" : left === 2 ? "Two more" : `${left} more`;
  return streak > 0
    ? `${more} to go and your ${streak} day streak lives on. You've got this! 💪`
    : `${more} to go. You've got this! 💪`;
}

export function TodayBoard({
  habits,
  topStreak,
  aside,
}: {
  habits: TodayHabit[];
  topStreak: number;
  aside: ReactNode;
}) {
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [optimistic, applyToggle] = useOptimistic(
    habits,
    (state: TodayHabit[], t: Toggle) => state.map((h) => (h.id === t.id ? { ...h, doneToday: t.done } : h)),
  );

  const done = optimistic.filter((h) => h.doneToday).length;
  const total = optimistic.length;

  function toggle(habit: TodayHabit, el: HTMLButtonElement) {
    const next = !habit.doneToday;
    setError(null);
    if (next) void burstFrom(el);
    startTransition(async () => {
      applyToggle({ id: habit.id, done: next });
      const res = await setCheckIn({ habitId: habit.id, done: next });
      // On failure the server state is unchanged, so the optimistic value rolls back.
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <>
      <section
        aria-label="Today's progress"
        className="relative flex items-center gap-4 rounded-xl border-2 border-ink bg-violet p-4 text-white shadow-pop-lg md:gap-8 md:px-9 md:py-8"
      >
        <ProgressRing
          value={total ? done / total : 0}
          label={total ? `${done}/${total}` : "—"}
          size={88}
          stroke={11}
        />
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-h2 md:text-h1">
            {done} of {total} done today
          </h2>
          <p className="mt-1 text-body-m md:text-body-l" aria-live="polite">
            {encouragement(done, total, topStreak)}
          </p>
        </div>
        {topStreak > 0 && (
          <motion.div
            initial={{ rotate: -14, scale: 0.6, opacity: 0 }}
            animate={{ rotate: -4, scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.5 }}
            className="hidden shrink-0 rounded-lg border-[2.5px] border-ink bg-flame px-5 py-3 text-center shadow-pop-md lg:block"
          >
            <span className="font-display text-number">
              <span aria-hidden className="inline-block motion-safe:animate-flicker">🔥</span> {topStreak}
            </span>
            <span className="block text-caps uppercase">Day streak</span>
          </motion.div>
        )}
      </section>

      <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
        <section aria-labelledby="todays-habits">
          <div className="mb-3 flex items-baseline justify-between gap-2">
            <h2 id="todays-habits" className="font-display text-h2">
              Today&apos;s habits
            </h2>
            <span className="hidden text-label font-normal text-ink-soft sm:inline">Tap the circle to check in</span>
          </div>

          {error && (
            <p role="alert" className="mb-3 rounded-md border-2 border-ink bg-pink-soft px-4 py-2 text-label">
              {error}
            </p>
          )}

          {total === 0 ? (
            <div className="rounded-lg border-2 border-dashed border-ink bg-white p-8 text-center">
              <p className="text-h2" aria-hidden>
                🌱
              </p>
              <p className="mt-2 font-display text-h3">Nothing to check in today</p>
              <p className="mt-1 text-body-m text-ink-soft">Start small. One tiny habit is all it takes.</p>
              <ButtonLink href="/habits/new" className="mt-5">
                + New habit
              </ButtonLink>
            </div>
          ) : (
            <ul className="flex flex-col gap-3 md:gap-4">
              {optimistic.map((habit, i) => (
                <li
                  key={habit.id}
                  className={habit.doneToday ? "max-md:order-1 motion-safe:animate-stagger-in" : "motion-safe:animate-stagger-in"}
                  style={{ animationDelay: `${i * 40}ms` }}
                >
                  <HabitRow habit={habit} done={habit.doneToday} onToggle={(el) => toggle(habit, el)} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="flex flex-col gap-6">{aside}</aside>
      </div>
    </>
  );
}
