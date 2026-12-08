import type { ReactNode } from "react";
import { cn } from "@/components/ui/cn";

const tones = {
  violet: { card: "bg-violet text-white", on: "bg-white", off: "bg-white/35" },
  flame: { card: "bg-flame text-white", on: "bg-white", off: "bg-white/35" },
  lime: { card: "bg-lime text-ink", on: "bg-ink", off: "bg-ink/25" },
} as const;

/**
 * One of the three tilted wrap cards (Figma 06 "Story cards"): segmented
 * progress bar, label, big emoji, big value and a short line.
 */
export function StoryCard({
  tone,
  step,
  steps = 3,
  label,
  emoji,
  value,
  children,
  className,
}: {
  tone: keyof typeof tones;
  step: number;
  steps?: number;
  label: string;
  emoji: string;
  value: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const t = tones[tone];
  return (
    <article
      aria-label={label}
      className={cn(
        "flex min-h-[22rem] flex-col rounded-xl border-2 border-ink p-6 shadow-pop-lg md:p-7",
        t.card,
        className,
      )}
    >
      <div aria-hidden className="flex gap-1.5">
        {Array.from({ length: steps }, (_, i) => (
          <span key={i} className={cn("h-1.5 flex-1 rounded-pill", i < step ? t.on : t.off)} />
        ))}
      </div>
      <h2 className="mt-3 text-caps uppercase">{label}</h2>
      <p aria-hidden className="mt-3 text-display-l">
        {emoji}
      </p>
      <p className="mt-auto pt-6 font-display text-display-xl tabular-nums">{value}</p>
      <p className="mt-3 text-body-m md:text-body-l">{children}</p>
    </article>
  );
}
