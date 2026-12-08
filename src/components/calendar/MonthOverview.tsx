"use client";

import Link from "next/link";
import { useState } from "react";
import type { HabitDayState, MonthOverview as Overview, OverviewDay, OverviewLevel } from "@/lib/calendar-overview";
import { dayOfMonth, formatLongDate } from "@/lib/dates";
import { Card } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const c = t.calendarPage;

/** Fill per level. Borders are separate so "today" can swap in its violet one. */
const fills: Record<OverviewLevel, string> = {
  all: "bg-lime font-bold",
  some: "bg-lime-soft",
  none: "bg-white text-ink-soft",
  grace: "bg-sky-soft",
  pending: "bg-white",
  rest: "bg-transparent text-ink-soft/60",
  future: "bg-cream text-ink-soft",
};
const borders: Record<OverviewLevel, string> = {
  all: "border-2 border-ink",
  some: "border-2 border-ink",
  none: "border-2 border-line-soft",
  grace: "border-2 border-dashed border-sky",
  pending: "border-2 border-line-soft",
  rest: "border-2 border-transparent",
  future: "border-2 border-transparent",
};

const stateIcon: Record<HabitDayState, string> = { done: "✓", missed: "✕", grace: "⏳", todo: "○", off: "·" };
const stateStyle: Record<HabitDayState, string> = {
  done: "bg-lime border-ink",
  missed: "bg-white border-line-soft text-ink-soft",
  grace: "bg-sky-soft border-dashed border-sky",
  todo: "bg-white border-violet",
  off: "bg-cream border-transparent text-ink-soft",
};

function cellLabel(day: OverviewDay): string {
  const date = formatLongDate(day.date).replace(" · ", " ");
  let label = c.dayAria(date, day.done, day.due);
  if (day.level === "grace") label += `, ${c.graceAria}`;
  if (day.isToday) label += `, ${c.todayAria}`;
  return label;
}

/** Default selection: today if it's in this month, else the month's last past day. */
function initialDay(overview: Overview): string | null {
  const days = overview.weeks.flat().filter((d): d is OverviewDay => d !== null && d.level !== "future");
  return days.find((d) => d.isToday)?.date ?? days.at(-1)?.date ?? null;
}

/**
 * Month grid across habits (each day graded by how much got done) plus a
 * panel listing the selected day's habits. View-only: check-ins happen on Today.
 */
export function MonthOverview({ overview, header }: { overview: Overview; header: React.ReactNode }) {
  const [selected, setSelected] = useState(() => initialDay(overview));
  const day = overview.weeks.flat().find((d) => d?.date === selected) ?? null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
      <Card className="md:p-7 lg:self-start">
        {header}

        <table className="w-[calc(100%+1.5rem)] max-w-none -mx-3 table-fixed border-separate border-spacing-0.5 md:mx-0 md:w-full md:border-spacing-2">
          <thead>
            <tr>
              {t.dates.weekdaysShort.map((d, i) => (
                <th key={d} scope="col" className="pb-1 text-caps uppercase text-ink-soft">
                  <abbr title={t.dates.weekdaysLong[i]} className="no-underline">
                    <span className="md:hidden">{t.dates.weekdayLetters[i]}</span>
                    <span className="hidden md:inline">{d}</span>
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {overview.weeks.map((week, i) => (
              <tr key={i}>
                {week.map((cell, j) => (
                  <td key={j} className="p-0 text-center">
                    {cell && <DayCell day={cell} selected={cell.date === selected} onSelect={setSelected} />}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
          {(["all", "some", "none", "grace"] as const).map((level) => (
            <span key={level} className="inline-flex items-center gap-1.5 text-label font-normal text-ink-soft">
              <span aria-hidden className={cn("inline-block size-4 rounded-[4px]", fills[level], borders[level])} />
              {c.legend[level]}
            </span>
          ))}
          <span className="inline-flex items-center gap-1.5 text-label font-normal text-ink-soft">
            <span aria-hidden className="inline-block size-4 rounded-[4px] border-[2.5px] border-violet bg-white" />
            {c.legend.today}
          </span>
        </div>
      </Card>

      <DayPanel day={day} />
    </div>
  );
}

function DayCell({
  day,
  selected,
  onSelect,
}: {
  day: OverviewDay;
  selected: boolean;
  onSelect: (date: string) => void;
}) {
  const base = cn(
    "relative flex h-12 w-full items-center justify-center rounded-sm text-label tabular-nums md:h-14 md:rounded-md",
    fills[day.level],
    day.isToday ? "border-[2.5px] border-violet" : borders[day.level],
  );

  if (day.level === "future") {
    return (
      <span className={base} aria-label={cellLabel(day)}>
        {dayOfMonth(day.date)}
      </span>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onSelect(day.date)}
      aria-pressed={selected}
      aria-label={cellLabel(day)}
      aria-current={day.isToday ? "date" : undefined}
      className={cn(base, "pop-press", selected && "-translate-y-0.5 shadow-pop-sm")}
    >
      {dayOfMonth(day.date)}
      {/* Shape cue for progress, so the grade isn't shown by colour alone. */}
      {day.due > 0 && (
        <span aria-hidden className="absolute inset-x-1.5 bottom-1 h-1 overflow-hidden rounded-pill bg-ink/15 md:inset-x-2.5 md:bottom-1.5">
          <span className="block h-full rounded-pill bg-ink" style={{ width: `${(day.done / day.due) * 100}%` }} />
        </span>
      )}
    </button>
  );
}

function DayPanel({ day }: { day: OverviewDay | null }) {
  return (
    <Card role="region" aria-labelledby="day-panel-title" aria-live="polite" className="lg:self-start">
      {!day ? (
        <p className="text-body-m text-ink-soft">{c.panel.future}</p>
      ) : (
        <>
          <h2 id="day-panel-title" className="font-display text-h3 md:text-h2">
            {formatLongDate(day.date).replace(" · ", " ")}
          </h2>
          <p className="mt-1 text-body-m text-ink-soft">
            {day.level === "all" ? c.panel.allDone : c.panel.summary(day.done, day.due)}
          </p>

          {day.habits.length === 0 ? (
            <p className="mt-4 text-body-m">{c.panel.before}</p>
          ) : (
            <>
              {day.due === 0 && <p className="mt-4 text-body-m">{c.panel.rest}</p>}
              <ul className="mt-4 flex flex-col gap-2">
                {day.habits.map((h) => (
                  <li key={h.id}>
                    <Link
                      href={`/habits/${h.id}`}
                      aria-label={`${c.panel.openHabit(h.name)}, ${c.states[h.state]}`}
                      className="flex min-h-12 items-center gap-3 rounded-md px-2 py-1.5 hover:bg-violet-soft"
                    >
                      <span aria-hidden className="text-h3">
                        {h.emoji}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-body-m font-bold">{h.name}</span>
                      <span
                        className={cn(
                          "inline-flex shrink-0 items-center gap-1 rounded-pill border-2 px-2.5 py-0.5 text-label",
                          stateStyle[h.state],
                        )}
                      >
                        <span aria-hidden>{stateIcon[h.state]}</span>
                        {c.states[h.state]}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </Card>
  );
}
