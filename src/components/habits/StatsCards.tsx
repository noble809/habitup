import { cn } from "@/components/ui/cn";

export interface Stat {
  label: string;
  value: string;
  icon?: string;
  caption?: string;
  tone: "flame-soft" | "sun" | "sky-soft" | "pink-soft";
}

const tones = {
  "flame-soft": "bg-flame-soft",
  sun: "bg-sun",
  "sky-soft": "bg-sky-soft",
  "pink-soft": "bg-pink-soft",
} as const;

/** Four big-number stat cards (Habit detail). 2 × 2 on mobile, a row on desktop. */
export function StatsCards({ stats }: { stats: Stat[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
      {stats.map((s, i) => (
        <div
          key={s.label}
          className={cn(
            "flex flex-col rounded-card border-2 border-ink p-4 shadow-pop-md motion-safe:animate-stagger-in md:p-5",
            tones[s.tone],
          )}
          style={{ animationDelay: `${i * 40}ms` }}
        >
          <dt className="text-caps uppercase text-ink-soft">{s.label}</dt>
          <dd className="mt-1 flex items-center gap-1 font-display text-h1 md:text-number">
            {s.icon && <span aria-hidden>{s.icon}</span>}
            {s.value}
          </dd>
          {s.caption && (
            <dd className="mt-1 hidden text-label font-normal text-ink-soft md:block">
              {s.caption}
            </dd>
          )}
        </div>
      ))}
    </dl>
  );
}
