import { cn } from "./cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-flex size-10 items-center justify-center rounded-md border-2 border-ink bg-lime shadow-pop-sm", className)}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
        <path d="M10 16V4M10 4L4.5 9.5M10 4l5.5 5.5" stroke="var(--color-ink)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function Logo({ className, tone = "ink" }: { className?: string; tone?: "ink" | "white" }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className={cn("font-display text-h2", tone === "white" ? "text-white" : "text-ink")}>HabitUp</span>
    </span>
  );
}
