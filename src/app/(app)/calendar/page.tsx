import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { getCalendarPageData } from "@/lib/calendar";
import { formatMonth } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { MonthOverview } from "@/components/calendar/MonthOverview";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";

export const metadata: Metadata = { title: t.calendarPage.title };

const c = t.calendarPage;

function href(month: string | null, habit: string | null): string {
  const q = new URLSearchParams();
  if (month) q.set("month", month);
  if (habit) q.set("habit", habit);
  const s = q.toString();
  return s ? `/calendar?${s}` : "/calendar";
}

function MonthLink({ to, label, children }: { to: string | null; label: string; children: string }) {
  const cls = "flex size-12 items-center justify-center rounded-pill text-h3";
  return to ? (
    <Link href={to} aria-label={label} className={cn(cls, "hover:bg-violet-soft")} scroll={false}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={cn(cls, "opacity-30")}>
      {children}
    </span>
  );
}

export default async function CalendarPage({ searchParams }: PageProps<"/calendar">) {
  const { month, habit } = await searchParams;
  const profile = await getCurrentProfile();
  const d = await getCalendarPageData(profile, {
    month: typeof month === "string" ? month : undefined,
    habit: typeof habit === "string" ? habit : undefined,
  });
  const monthParam = `${d.year}-${String(d.month).padStart(2, "0")}`;
  const title = formatMonth(d.year, d.month);

  return (
    <>
      <header className="mb-6 md:mb-7">
        <h1 className="font-display text-h1 md:text-display-l">
          {c.title} <span aria-hidden>📅</span>
        </h1>
        <p className="mt-1 text-body-m text-ink-soft md:text-body-l">
          <span className="md:hidden">{c.subtitleShort}</span>
          <span className="max-md:hidden">{c.subtitle}</span>
        </p>
      </header>

      {d.habits.length === 0 ? (
        <div className="rounded-card border-2 border-dashed border-ink bg-white p-6 text-center md:p-10">
          <p aria-hidden className="text-display-l">
            📅
          </p>
          <h2 className="mt-2 font-display text-h3">{c.empty.title}</h2>
          <p className="mt-1 text-body-m text-ink-soft">{c.empty.blurb}</p>
          <ButtonLink href="/habits/new" variant="lime" className="mt-5">
            {t.common.newHabit}
          </ButtonLink>
        </div>
      ) : (
        <>
          <nav aria-label={c.filterLabel} className="-mx-4 mb-5 overflow-x-auto px-4 md:mx-0 md:px-0">
            <ul className="flex w-max gap-2 py-1 md:w-auto md:flex-wrap">
              {[{ id: null, name: c.allHabits, emoji: null }, ...d.habits].map((h) => {
                const active = d.habitId === h.id;
                return (
                  <li key={h.id ?? "all"}>
                    <Link
                      href={href(monthParam, h.id)}
                      aria-current={active ? "true" : undefined}
                      scroll={false}
                      className={cn(
                        "inline-flex min-h-12 items-center gap-1.5 whitespace-nowrap rounded-pill border-2 border-ink px-4 text-label",
                        active ? "bg-ink text-white shadow-pop-sm" : "bg-white hover:bg-violet-soft",
                      )}
                    >
                      {h.emoji && <span aria-hidden>{h.emoji}</span>}
                      {h.name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <MonthOverview
            // Fresh selection when the month or filter changes.
            key={`${monthParam}-${d.habitId ?? "all"}`}
            overview={d.overview}
            header={
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-h3 md:text-h2" aria-live="polite">
                    {title}
                  </h2>
                  <p className="text-label font-normal text-ink-soft">
                    {c.perfectDays(d.overview.perfectDays)} · {c.checkIns(d.overview.checkIns)}
                  </p>
                </div>
                <div className="flex items-center">
                  <MonthLink to={d.prev && href(d.prev, d.habitId)} label={t.calendar.prev}>
                    ‹
                  </MonthLink>
                  <MonthLink to={d.next && href(d.next, d.habitId)} label={t.calendar.next}>
                    ›
                  </MonthLink>
                </div>
              </div>
            }
          />
        </>
      )}
    </>
  );
}
