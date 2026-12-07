import Link from "next/link";
import { formatTime, timeAgo } from "@/lib/dates";
import { formatAmount } from "@/lib/goals";
import type { HabitDetail } from "@/lib/habit-detail";
import { DEFAULT_GRACE_DAYS } from "@/lib/streaks";
import { ButtonLink } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { cn } from "@/components/ui/cn";
import { ConsistencyCalendar } from "./ConsistencyCalendar";
import { DoneTodayButton } from "./DoneTodayButton";
import { GoalCard } from "./GoalCard";
import { StatsCards, type Stat } from "./StatsCards";
import { ArchiveToggle } from "./HabitActions";

function bestCaption(endedOn: string | null, today: string): string {
  if (!endedOn) return "your record so far";
  const sameMonth = endedOn.slice(0, 7) === today.slice(0, 7);
  if (sameMonth) return "set this month";
  const month = new Date(`${endedOn}T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", timeZone: "UTC" });
  return `set in ${month}`;
}

/** Presentational Habit detail screen (Figma 03 / M03). Data comes from getHabitDetail. */
export function HabitDetailView({ d }: { d: HabitDetail }) {
  const { habit } = d;
  const archived = Boolean(habit.archived_at);
  const editHref = `/habits/${habit.id}/edit`;
  const sharedLabel = habit.is_shared
    ? d.friendCount > 0
      ? `Shared with ${d.friendCount} ${d.friendCount === 1 ? "friend" : "friends"}`
      : "Shared with friends"
    : "Private";

  const stats: Stat[] = [
    { label: "Current streak", icon: "🔥", value: String(d.streak.current), caption: "days in a row", tone: "flame-soft" },
    { label: "Best streak", icon: "🏆", value: String(d.streak.best), caption: bestCaption(d.streak.bestEndedOn, d.today), tone: "sun" },
    { label: "Completion", value: `${d.completion}%`, caption: "since you started", tone: "sky-soft" },
    {
      label: "Total check-ins",
      value: String(d.totalCheckIns),
      caption: habit.goal_unit && d.totalAmount > 0 ? `≈ ${formatAmount(d.totalAmount)} ${habit.goal_unit}` : "and counting",
      tone: "pink-soft",
    },
  ];

  const canCheckIn = !archived && (d.dueToday || d.doneToday);

  return (
    <div className="pb-20 md:pb-0">
      {/* Mobile top bar */}
      <div className="mb-5 flex items-center justify-between md:hidden">
        <Link href="/habits" aria-label="Back to My habits" className="flex size-11 items-center justify-center rounded-pill border-2 border-ink bg-white">
          ←
        </Link>
        <span className="text-body-m font-bold text-ink-soft">Habit</span>
        <Link href={editHref} aria-label="Edit habit" className="flex size-11 items-center justify-center rounded-pill border-2 border-ink bg-white">
          ⋯
        </Link>
      </div>

      <Link href="/habits" className="mb-5 hidden w-fit items-center gap-2 text-body-m font-bold text-ink-soft hover:text-ink md:flex">
        ← My habits
      </Link>

      <header className="mb-6 flex flex-col gap-5 md:mb-8 md:flex-row md:items-center md:justify-between">
        <div className="flex min-w-0 items-center gap-4 md:gap-6">
          <span
            aria-hidden
            className={cn(
              "flex size-18 shrink-0 -rotate-6 items-center justify-center rounded-lg border-[2.5px] border-ink text-h1 shadow-pop-md md:size-24 md:text-[44px]",
              d.tile,
            )}
          >
            {habit.emoji}
          </span>
          <div className="min-w-0">
            <h1 className="font-display text-h1 md:text-display-l">{habit.name}</h1>
            {/* Mobile meta line */}
            <p className="mt-1 text-label font-normal text-ink-soft md:hidden">
              {d.frequencyLabel}
              {habit.reminder_time && <> · <span aria-hidden>⏰</span> {formatTime(habit.reminder_time)}</>}
              {" · "}
              {habit.is_shared ? <><span aria-hidden>👀</span> {d.friendCount} friends</> : <><span aria-hidden>🔒</span> Private</>}
            </p>
            <div className="mt-3 hidden flex-wrap gap-2 md:flex">
              <Chip>{d.frequencyLabel}</Chip>
              {habit.reminder_time && (
                <Chip>
                  <span aria-hidden>⏰</span> {formatTime(habit.reminder_time)}
                </Chip>
              )}
              <Chip>
                <span aria-hidden>{habit.is_shared ? "👀" : "🔒"}</span> {sharedLabel}
              </Chip>
            </div>
          </div>
        </div>
        <div className="hidden shrink-0 items-start gap-3 md:flex">
          <ButtonLink href={editHref} variant="secondary">
            Edit
          </ButtonLink>
          {canCheckIn && <DoneTodayButton habitId={habit.id} done={d.doneToday} />}
        </div>
      </header>

      {archived && (
        <Card tone="sky-soft" className="mb-6 flex flex-col gap-3 border-dashed sm:flex-row sm:items-center sm:justify-between">
          <p className="text-body-m">
            <strong>This habit is archived.</strong> It&apos;s hidden from Today, and its history is safe.
          </p>
          <ArchiveToggle habitId={habit.id} archived />
        </Card>
      )}

      <StatsCards stats={stats} />

      <div className="mt-6 grid gap-6 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-7">
        <ConsistencyCalendar habitId={habit.id} calendar={d.calendar} />

        <div className="flex flex-col gap-6">
          <GoalCard goal={d.goal} goalText={habit.goal_text} editHref={editHref} />

          <Card tone="violet-soft">
            <h2 className="font-display text-h3">
              <span aria-hidden>🛟</span> How streaks work
            </h2>
            <p className="mt-2 text-body-m text-ink-soft">
              New habits get a {habit.grace_days || DEFAULT_GRACE_DAYS} day grace period, so a missed day won&apos;t reset your
              streak while you settle in.
              {d.graceDaysLeft > 0 && (
                <strong className="text-ink">
                  {" "}
                  You have {d.graceDaysLeft} {d.graceDaysLeft === 1 ? "day" : "days"} left.
                </strong>
              )}{" "}
              After that, miss a scheduled day and the streak starts again. Rest days never count.
            </p>
          </Card>

          {habit.is_shared && (
            <Card className="hidden md:block">
              <h2 className="font-display text-h3">
                <span aria-hidden>👀</span> Your hype squad
              </h2>
              {d.squad.length > 0 ? (
                <>
                  <div className="mt-3 flex">
                    {d.squad.map((f, i) => (
                      <Avatar key={f.id} name={f.name} color={f.avatarColor} className={i > 0 ? "-ml-2" : undefined} />
                    ))}
                  </div>
                  <p className="mt-3 text-label font-normal text-ink-soft">
                    {d.latestCheer
                      ? `${d.latestCheer.name} cheered you on ${timeAgo(d.latestCheer.at)} 🎉`
                      : "They can see this habit and cheer you on."}
                  </p>
                </>
              ) : (
                <p className="mt-2 text-body-m text-ink-soft">
                  <Link href="/friends" className="font-bold text-violet hover:underline">
                    Add friends
                  </Link>{" "}
                  so someone can hype you up.
                </p>
              )}
            </Card>
          )}
        </div>
      </div>

      {/* Mobile sticky action */}
      {canCheckIn && (
        <div className="fixed inset-x-0 bottom-[88px] z-30 border-t-2 border-ink bg-cream px-4 py-3 md:hidden">
          <DoneTodayButton habitId={habit.id} done={d.doneToday} />
        </div>
      )}
    </div>
  );
}
