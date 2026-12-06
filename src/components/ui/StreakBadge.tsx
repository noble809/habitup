import { cn } from "./cn";

/** 🔥 + days. Faded when the streak is 0; the flame flickers while alive. */
export function StreakBadge({ days, className }: { days: number; className?: string }) {
  const alive = days > 0;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-pill border-[1.5px] border-ink bg-flame-soft px-2 py-0.5",
        "font-display text-label font-extrabold tabular-nums",
        !alive && "opacity-50",
        className,
      )}
      aria-label={`${days} day streak`}
    >
      <span aria-hidden className={cn("inline-block", alive && "motion-safe:animate-flicker")}>
        🔥
      </span>
      <span aria-hidden>{days}</span>
    </span>
  );
}
