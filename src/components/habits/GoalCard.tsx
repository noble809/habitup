import Link from "next/link";
import { formatAmount } from "@/lib/goals";
import type { HabitDetail } from "@/lib/habit-detail";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/components/ui/cn";

export function GoalCard({ goal, goalText, editHref }: { goal: HabitDetail["goal"]; goalText: string | null; editHref: string }) {
  return (
    <Card>
      <p className="text-caps uppercase text-ink-soft">
        <span aria-hidden>🎯</span> Goal
      </p>
      {goal ? (
        <>
          <h2 className="mt-2 font-display text-h3">{goal.title}</h2>
          <ProgressBar
            className="mt-3"
            value={goal.ratio}
            tone={goal.status === "done" ? "lime" : goal.status === "behind" ? "sun" : "sky"}
            label={`Goal progress: ${formatAmount(goal.current)} of ${formatAmount(goal.target)}`}
          />
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-body-m font-bold tabular-nums">
              {formatAmount(goal.current)} / {formatAmount(goal.target)} {goal.unit ?? "times"}
            </p>
            <p className={cn("text-label", goal.status === "behind" ? "text-ink-soft" : "text-violet")}>{goal.hint}</p>
          </div>
        </>
      ) : goalText ? (
        <>
          <h2 className="mt-2 font-display text-h3">{goalText}</h2>
          <p className="mt-2 text-label font-normal text-ink-soft">
            Add a target to track progress.{" "}
            <Link href={editHref} className="font-bold text-violet hover:underline">
              Set one
            </Link>
          </p>
        </>
      ) : (
        <p className="mt-2 text-body-m text-ink-soft">
          No goal yet.{" "}
          <Link href={editHref} className="font-bold text-violet hover:underline">
            Set a target
          </Link>{" "}
          to see how you&apos;re tracking.
        </p>
      )}
    </Card>
  );
}
