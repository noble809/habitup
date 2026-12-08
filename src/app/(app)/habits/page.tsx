import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { todayIn, type ISODate } from "@/lib/dates";
import { frequencyLabel, goalLabel, tileColor, toStreakHabit, type HabitRowData } from "@/lib/habits";
import { t } from "@/lib/i18n";
import { computeStreaks } from "@/lib/streaks";
import { createClient } from "@/lib/supabase/server";
import { DeleteHabitMenu } from "@/components/habits/HabitActions";
import { ButtonLink } from "@/components/ui/Button";
import { StreakBadge } from "@/components/ui/StreakBadge";
import { cn } from "@/components/ui/cn";

export const metadata: Metadata = { title: t.habits.meta };

function HabitCard({ habit, streak }: { habit: HabitRowData; streak: number }) {
  const goal = goalLabel(habit);
  return (
    <div
      className={cn(
        "relative flex items-center gap-3 rounded-lg border-2 border-ink p-4 shadow-pop-md md:gap-4 md:p-5",
        habit.archived_at ? "bg-cream" : "bg-white",
      )}
    >
      <span aria-hidden className={cn("flex size-13 shrink-0 items-center justify-center rounded-md border-2 border-ink text-h2", tileColor(habit.id))}>
        {habit.emoji}
      </span>
      <span className="min-w-0 flex-1">
        <Link
          href={`/habits/${habit.id}`}
          className="block truncate font-display text-h3 after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-[2.5px] focus-visible:after:outline-violet"
        >
          {habit.name}
        </Link>
        <span className="mt-1 flex min-w-0 items-center gap-2">
          <StreakBadge days={streak} />
          <span className="truncate text-label font-normal text-ink-soft">
            {frequencyLabel(habit)}
            {goal && t.habits.goal(goal)}
            {!habit.is_shared && t.habits.privateSuffix}
          </span>
        </span>
      </span>
      <span aria-hidden className="text-h3 text-ink-soft max-sm:hidden">
        →
      </span>
      <DeleteHabitMenu habitId={habit.id} name={habit.name} />
    </div>
  );
}

export default async function MyHabitsPage() {
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const today = todayIn(profile.timezone);
  const [{ data: habits }, { data: checks }] = await Promise.all([
    supabase.from("habits").select("*").eq("user_id", profile.id).order("created_at"),
    supabase.from("check_ins").select("habit_id, date").eq("user_id", profile.id),
  ]);

  const byHabit = new Map<string, ISODate[]>();
  for (const c of checks ?? []) byHabit.set(c.habit_id, [...(byHabit.get(c.habit_id) ?? []), c.date]);
  const streakOf = (h: HabitRowData) => computeStreaks(toStreakHabit(h, profile.timezone), byHabit.get(h.id) ?? [], today).current;

  const active = (habits ?? []).filter((h) => !h.archived_at);
  const archived = (habits ?? []).filter((h) => h.archived_at);

  return (
    <>
      <header className="mb-6 flex items-end justify-between gap-4 md:mb-8">
        <div>
          <h1 className="font-display text-h1 md:text-display-l">{t.habits.title}</h1>
          <p className="mt-1 text-body-m text-ink-soft">
            {t.habits.activeCount(active.length)}
          </p>
        </div>
        <ButtonLink href="/habits/new" className="shrink-0 max-md:hidden">
          {t.common.newHabit}
        </ButtonLink>
      </header>

      {active.length === 0 ? (
        <div className="rounded-lg border-2 border-dashed border-ink bg-white p-8 text-center">
          <p className="text-h2" aria-hidden>
            🌱
          </p>
          <p className="mt-2 font-display text-h3">{t.habits.emptyTitle}</p>
          <p className="mt-1 text-body-m text-ink-soft">{t.common.startSmall}</p>
          <ButtonLink href="/habits/new" className="mt-5">
            {t.common.newHabit}
          </ButtonLink>
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {active.map((h) => (
            <li key={h.id}>
              <HabitCard habit={h} streak={streakOf(h)} />
            </li>
          ))}
        </ul>
      )}

      {archived.length > 0 && (
        <section aria-labelledby="archived" className="mt-10">
          <h2 id="archived" className="mb-3 font-display text-h2">
            {t.habits.archived} <span aria-hidden>📦</span>
          </h2>
          <ul className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {archived.map((h) => (
              <li key={h.id}>
                <HabitCard habit={h} streak={streakOf(h)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
