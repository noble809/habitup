import type { DayState } from "@/lib/streaks";
import { cn } from "./cn";

const styles: Record<DayState, string> = {
  done: "bg-lime border-2 border-ink font-bold",
  missed: "bg-white border-2 border-line-soft text-ink-soft",
  grace: "bg-sky-soft border-2 border-dashed border-sky",
  today: "bg-white border-[2.5px] border-violet font-bold",
  future: "bg-cream text-ink-soft",
  off: "bg-transparent text-ink-soft/60",
};

const labels: Record<DayState, string> = {
  done: "done",
  missed: "missed",
  grace: "grace day",
  today: "today",
  future: "upcoming",
  off: "rest day",
};

export function CalendarDay({
  day,
  state,
  size = "sm",
  className,
}: {
  day: number;
  state: DayState;
  size?: "sm" | "lg";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-sm text-label tabular-nums",
        size === "lg" ? "size-14" : "size-10",
        styles[state],
        className,
      )}
      aria-label={`${day}, ${labels[state]}`}
      aria-current={state === "today" ? "date" : undefined}
    >
      {day}
    </span>
  );
}
