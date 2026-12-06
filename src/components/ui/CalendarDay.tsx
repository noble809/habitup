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

const sizes = {
  sm: "size-10 rounded-sm",
  lg: "size-14 rounded-md",
  responsive: "size-10 rounded-sm md:size-14 md:rounded-md",
} as const;

export function CalendarDay({
  day,
  state,
  size = "sm",
  className,
}: {
  day: number;
  state: DayState;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      className={cn("inline-flex items-center justify-center text-label tabular-nums", sizes[size], styles[state], className)}
      aria-label={`${day}, ${labels[state]}`}
      aria-current={state === "today" ? "date" : undefined}
    >
      {day}
    </span>
  );
}

/** Small swatch + label for calendar legends. */
export function CalendarLegendItem({ state, label }: { state: DayState; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-label font-normal text-ink-soft">
      <span aria-hidden className={cn("inline-block size-4 rounded-[4px]", styles[state])} />
      {label}
    </span>
  );
}
