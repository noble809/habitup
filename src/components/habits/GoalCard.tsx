import Link from "next/link";
import { formatAmount } from "@/lib/goals";
import type { HabitDetail } from "@/lib/habit-detail";
import { Card } from "@/components/ui/Card";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const g = t.goalCard;

export function GoalCard({ goal, goalText, editHref }: { goal: HabitDetail["goal"]; goalText: string | null; editHref: string }) {
  return (
    <Card>
      <p className="text-caps uppercase text-ink-soft">
        <span aria-hidden>🎯</span> {g.title}
      </p>
      {goal ? (
        <>
          <h2 className="mt-2 font-display text-h3">{goal.title}</h2>
          <ProgressBar
            className="mt-3"
            value={goal.ratio}
            tone={goal.status === "done" ? "lime" : goal.status === "behind" ? "sun" : "sky"}
            label={g.progressAria(formatAmount(goal.current), formatAmount(goal.target))}
          />
          <div className="mt-3 flex items-baseline justify-between gap-2">
            <p className="text-body-m font-bold tabular-nums">
              {formatAmount(goal.current)} / {formatAmount(goal.target)} {goal.unit ?? t.goals.times}
            </p>
            <p className={cn("text-label", goal.status === "behind" ? "text-ink-soft" : "text-violet")}>{goal.hint}</p>
          </div>
        </>
      ) : goalText ? (
        <>
          <h2 className="mt-2 font-display text-h3">{goalText}</h2>
          <p className="mt-2 text-label font-normal text-ink-soft">
            {g.addTarget}{" "}
            <Link href={editHref} className="font-bold text-violet hover:underline">
              {g.setOne}
            </Link>
          </p>
        </>
      ) : (
        <p className="mt-2 text-body-m text-ink-soft">
          {g.none}{" "}
          <Link href={editHref} className="font-bold text-violet hover:underline">
            {g.setTarget}
          </Link>{" "}
          {g.noneRest}
        </p>
      )}
    </Card>
  );
}
