import type { WrapDay } from "@/lib/wrap";
import { formatLongDate } from "@/lib/dates";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const w = t.wrap.days;

const bars = {
  all: "bg-lime border-2 border-ink",
  some: "bg-sky border-2 border-ink",
  none: "bg-line-soft",
  rest: "border-2 border-dashed border-line-soft",
} as const;

/**
 * "Jour par jour": one bar per day, height = share of due habits done.
 * Lime = everything done, sky = partly done (design.md 06).
 */
export function DayChart({ days, size = "md" }: { days: WrapDay[]; size?: "md" | "sm" }) {
  const sm = size === "sm";
  return (
    <ol className={cn("flex items-end", sm ? "h-16 gap-1" : "h-36 gap-2 md:gap-3")}>
      {days.map((d, i) => {
        const pct = d.due === 0 ? 0 : d.done / d.due;
        return (
          <li key={d.date} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
            <span className="sr-only">{w.aria(formatLongDate(d.date).split(" · ")[0], d.done, d.due)}</span>
            <span
              aria-hidden
              className={cn("w-full rounded-sm", d.level === "none" || d.level === "rest" ? "h-1.5" : "", bars[d.level])}
              style={d.level === "all" || d.level === "some" ? { height: `${Math.max(pct, 0.15) * 100}%` } : undefined}
            />
            {!sm && (
              <span aria-hidden className="text-caps uppercase text-ink-soft">
                {t.dates.weekdayLetters[i]}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function DayChartLegend() {
  return (
    <div className="mt-3 flex gap-4 text-label font-normal text-ink-soft">
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className={cn("inline-block size-3.5 rounded-[4px]", bars.all)} />
        {w.legend.all}
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span aria-hidden className={cn("inline-block size-3.5 rounded-[4px]", bars.some)} />
        {w.legend.some}
      </span>
    </div>
  );
}
