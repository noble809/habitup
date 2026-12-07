import Link from "next/link";
import { dayOfMonth, formatMonth } from "@/lib/dates";
import type { HabitDetail } from "@/lib/habit-detail";
import { CalendarDay, CalendarLegendItem } from "@/components/ui/CalendarDay";
import { Card } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const c = t.calendar;

function MonthLink({ href, label, children }: { href: string | null; label: string; children: string }) {
  const cls = "flex size-11 items-center justify-center rounded-pill text-h3";
  return href ? (
    <Link href={href} aria-label={label} className={cn(cls, "hover:bg-violet-soft")} scroll={false}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={cn(cls, "opacity-30")}>
      {children}
    </span>
  );
}

export function ConsistencyCalendar({ habitId, calendar }: { habitId: string; calendar: HabitDetail["calendar"] }) {
  const title = formatMonth(calendar.year, calendar.month);
  const href = (m: string | null) => (m ? `/habits/${habitId}?month=${m}` : null);
  return (
    <Card className="md:p-7 lg:self-start">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="font-display text-h3 md:text-h2">
          <span className="hidden md:inline">{c.title}</span>
          <span className="md:hidden">{title.split(" ")[0]}</span>
        </h2>
        <div className="flex items-center">
          <MonthLink href={href(calendar.prev)} label={c.prev}>
            ‹
          </MonthLink>
          <span className="hidden min-w-32 text-center text-body-m font-bold md:inline" aria-live="polite">
            {title}
          </span>
          <MonthLink href={href(calendar.next)} label={c.next}>
            ›
          </MonthLink>
        </div>
      </div>

      <table className="w-full table-fixed border-separate border-spacing-y-1.5 md:border-spacing-y-2.5">
        <caption className="sr-only">{title}</caption>
        <thead>
          <tr>
            {t.dates.weekdaysShort.map((d, i) => (
              <th key={d} scope="col" className="text-caps uppercase text-ink-soft">
                <abbr title={t.dates.weekdaysLong[i]} className="no-underline">
                  <span className="md:hidden">{t.dates.weekdayLetters[i]}</span>
                  <span className="hidden md:inline">{d}</span>
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {calendar.weeks.map((week, i) => (
            <tr key={i}>
              {week.map((cell, j) => (
                <td key={j} className="text-center">
                  {cell && <CalendarDay day={dayOfMonth(cell.date)} state={cell.state} size="responsive" />}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        <CalendarLegendItem state="done" label={c.legend.done} />
        <CalendarLegendItem state="grace" label={c.legend.grace} />
        <CalendarLegendItem state="missed" label={c.legend.missed} />
        <CalendarLegendItem state="today" label={c.legend.today} />
      </div>
    </Card>
  );
}
