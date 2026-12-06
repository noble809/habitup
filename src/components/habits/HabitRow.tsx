"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import type { TodayHabit } from "@/lib/habits";
import { CheckButton } from "@/components/ui/CheckButton";
import { StreakBadge } from "@/components/ui/StreakBadge";
import { cn } from "@/components/ui/cn";

export function HabitRow({
  habit,
  done,
  onToggle,
}: {
  habit: TodayHabit;
  done: boolean;
  onToggle: (el: HTMLButtonElement) => void;
}) {
  const [bursts, setBursts] = useState(0);
  const streak = habit.streakBefore + (done ? 1 : 0);
  const meta =
    habit.graceDaysLeft > 0
      ? `New · grace period ${habit.graceDaysLeft} ${habit.graceDaysLeft === 1 ? "day" : "days"} left`
      : habit.goalText
        ? `Goal · ${habit.goalText}`
        : habit.frequencyLabel;

  return (
    <div
      className={cn(
        "relative flex items-center gap-3 rounded-lg border-2 border-ink p-3 shadow-pop-md transition-colors duration-300 md:gap-4 md:p-5",
        done ? "bg-lime-soft" : "bg-white",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-md border-2 border-ink text-h2 md:size-13",
          habit.tile,
        )}
      >
        {habit.emoji}
      </span>

      <div className="min-w-0 flex-1">
        <Link
          href={`/habits/${habit.id}`}
          className="block truncate font-display text-h3 after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-[2.5px] focus-visible:after:outline-violet"
        >
          {habit.name}
        </Link>
        <div className="mt-1 flex min-w-0 items-center gap-2">
          <motion.span key={streak} initial={{ y: -4, opacity: 0.4 }} animate={{ y: 0, opacity: 1 }}>
            <StreakBadge days={streak} />
          </motion.span>
          <span className="truncate text-label font-normal text-ink-soft">{meta}</span>
        </div>
      </div>

      <div className="relative z-10">
        <CheckButton
          done={done}
          label={done ? `Undo ${habit.name} for today` : `Check in ${habit.name}`}
          onCheck={(el) => {
            if (!done) setBursts((n) => n + 1);
            onToggle(el);
          }}
        />
        <AnimatePresence>
          {bursts > 0 && done && (
            <motion.span
              key={bursts}
              aria-hidden
              className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 font-display text-h3 font-extrabold text-violet"
              initial={{ y: 0, opacity: 1 }}
              animate={{ y: -28, opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              +1
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
