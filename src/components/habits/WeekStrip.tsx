import { dayOfMonth } from "@/lib/dates";
import type { WeekDay } from "@/lib/today";
import { CalendarDay } from "@/components/ui/CalendarDay";
import { Card } from "@/components/ui/Card";
import { t } from "@/lib/i18n";

const LETTERS = t.dates.weekdayLetters;

export function WeekStrip({ week, compact = false }: { week: WeekDay[]; compact?: boolean }) {
  // Days that count so far: past scheduled days, plus today once it's done.
  const soFar = week.filter((d) => d.state === "done" || d.state === "missed" || d.state === "grace").length;
  const doneCount = week.filter((d) => d.state === "done").length;
  return (
    <Card className={compact ? "p-3" : undefined}>
      {!compact && (
        <div className="mb-4 flex items-baseline justify-between">
          <h2 className="font-display text-h3">{t.today.thisWeek}</h2>
          <span className="text-label text-violet">
            {t.today.soFar(doneCount, soFar)}
          </span>
        </div>
      )}
      <ol className="grid grid-cols-7 gap-1.5" aria-label={t.today.thisWeek}>
        {week.map((d, i) => (
          <li key={d.date} className="flex flex-col items-center gap-2">
            <span aria-hidden className="text-caps text-ink-soft">
              {LETTERS[i]}
            </span>
            <CalendarDay day={dayOfMonth(d.date)} state={d.state} className="size-9 sm:size-10" />
          </li>
        ))}
      </ol>
    </Card>
  );
}
