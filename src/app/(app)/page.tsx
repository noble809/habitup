import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth";
import { formatLongDate, formatTime, greetingFor } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { getTodayData } from "@/lib/today";
import { ButtonLink } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { TodayBoard } from "@/components/habits/TodayBoard";
import { WeekStrip } from "@/components/habits/WeekStrip";
import { SquadToday } from "@/components/friends/SquadToday";

export const metadata: Metadata = { title: t.today.meta };

export default async function TodayPage() {
  const profile = await getCurrentProfile();
  const data = await getTodayData(profile);
  const name = profile.display_name ?? profile.username;
  const firstName = name.split(" ")[0];
  const emoji = data.hour < 18 && data.hour >= 5 ? "☀️" : "🌙";

  return (
    <>
      <header className="mb-6 flex items-end justify-between gap-4 md:mb-8">
        <div className="min-w-0">
          <p className="text-caps uppercase text-ink-soft">{formatLongDate(data.today)}</p>
          <h1 className="mt-1 font-display text-h1 md:text-display-l">
            {greetingFor(data.hour)}, {firstName} <span aria-hidden>{emoji}</span>
          </h1>
        </div>
        <ButtonLink href="/habits/new" className="shrink-0 max-md:hidden">
          {t.common.newHabit}
        </ButtonLink>
        <Avatar name={name} color={profile.avatar_color} className="md:hidden" />
      </header>

      <TodayBoard
        habits={data.habits}
        topStreak={data.topStreakBefore}
        aside={
          <>
            <WeekStrip week={data.week} />
            <SquadToday squad={data.squad} />
            {data.nextReminder && (
              <Card tone="sun" className="py-4">
                <p className="text-caps uppercase">
                  <span aria-hidden>⏰</span> {t.today.nextReminder}
                </p>
                <p className="mt-1 font-display text-h3">
                  {t.today.reminderAt(data.nextReminder.habitName, formatTime(data.nextReminder.time))}
                </p>
              </Card>
            )}
          </>
        }
      />
    </>
  );
}
