import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth";
import { formatTime } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { getRemindersPageData } from "@/lib/reminders-data";
import { EmailSettings } from "@/components/reminders/EmailSettings";
import { ReminderRow } from "@/components/reminders/ReminderRow";
import { ButtonLink } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export const metadata: Metadata = { title: t.reminders.title };

const r = t.reminders;

export default async function RemindersPage() {
  const profile = await getCurrentProfile();
  const d = await getRemindersPageData(profile);

  return (
    <>
      <header className="mb-6 md:mb-7">
        <h1 className="font-display text-h1 md:text-display-l">
          {r.title} <span aria-hidden>⏰</span>
        </h1>
        <p className="mt-1 text-body-m text-ink-soft md:text-body-l">
          <span className="md:hidden">{r.subtitleShort}</span>
          <span className="max-md:hidden">{r.subtitle}</span>
        </p>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
        <div className="flex min-w-0 flex-col gap-6">
          <EmailSettings email={d.email} enabled={d.emailReminders} configured={d.configured} />

          <Card>
            <h2 className="font-display text-h3">{r.list.title}</h2>
            {d.habits.length === 0 ? (
              <div className="mt-3">
                <p className="text-body-m text-ink-soft">{r.list.empty}</p>
                <ButtonLink href="/habits/new" variant="lime" className="mt-4">
                  {t.common.newHabit}
                </ButtonLink>
              </div>
            ) : (
              <ul className="mt-1 divide-y-2 divide-line-soft">
                {d.habits.map((h) => (
                  <ReminderRow key={h.id} habit={h} />
                ))}
              </ul>
            )}
          </Card>
        </div>

        <aside className="flex flex-col gap-6 lg:self-start">
          <Card tone="sun">
            <h2 className="text-caps uppercase">
              <span aria-hidden>⏰</span> {r.next.title}
            </h2>
            {d.next ? (
              <>
                <p className="mt-2 font-display text-h2">
                  <span aria-hidden>{d.next.emoji}</span> {d.next.name}
                </p>
                <p className="mt-1 text-body-m">
                  {d.next.day === "today" ? r.next.today(formatTime(d.next.time)) : r.next.tomorrow(formatTime(d.next.time))}
                </p>
                {!d.emailReminders && <p className="mt-2 text-label">{r.next.paused}</p>}
              </>
            ) : (
              <p className="mt-2 text-body-m">{r.next.none}</p>
            )}
          </Card>

          <Card tone="sky-soft" shadow="md">
            <h2 className="font-display text-h3">
              <span aria-hidden>🛟</span> {r.how.title}
            </h2>
            <p className="mt-2 text-body-m">{r.how.body}</p>
          </Card>
        </aside>
      </div>
    </>
  );
}
