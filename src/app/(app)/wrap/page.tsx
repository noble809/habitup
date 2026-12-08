import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentProfile } from "@/lib/auth";
import { formatWeekRange } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { getWrapPageData } from "@/lib/weekly-wrap";
import { Card } from "@/components/ui/Card";
import { ButtonLink } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { CountUp } from "@/components/wrap/CountUp";
import { DayChart, DayChartLegend } from "@/components/wrap/DayChart";
import { Leaderboard } from "@/components/wrap/Leaderboard";
import { NeedsLove } from "@/components/wrap/NeedsLove";
import { ShareWrapButton } from "@/components/wrap/ShareWrapButton";
import { StoryCard } from "@/components/wrap/StoryCard";
import { WrapStories } from "@/components/wrap/WrapStories";

export const metadata: Metadata = { title: t.wrap.metaTitle };

const w = t.wrap;

function WeekLink({ week, label, children }: { week: string | null; label: string; children: string }) {
  const cls = "flex size-12 items-center justify-center rounded-pill text-h3";
  return week ? (
    <Link href={`/wrap?week=${week}`} aria-label={label} className={cn(cls, "hover:bg-violet-soft")}>
      {children}
    </Link>
  ) : (
    <span aria-hidden className={cn(cls, "opacity-30")}>
      {children}
    </span>
  );
}

export default async function WrapPage({ searchParams }: PageProps<"/wrap">) {
  const { week } = await searchParams;
  const profile = await getCurrentProfile();
  const data = await getWrapPageData(profile, typeof week === "string" ? week : undefined);
  const { wrap } = data;
  const range = formatWeekRange(wrap.start, wrap.end);

  return (
    <>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 md:mb-8">
        <div className="min-w-0">
          <div className="-ml-3 flex items-center">
            <WeekLink week={data.prev} label={w.prevWeek}>
              ‹
            </WeekLink>
            <p className="text-caps uppercase text-ink-soft">{range}</p>
            <WeekLink week={data.next} label={w.nextWeek}>
              ›
            </WeekLink>
          </div>
          <h1 className="font-display text-h1 md:text-display-l">
            {w.title} <span aria-hidden>🎁</span>
          </h1>
        </div>
        {wrap.habitCount > 0 && (
          <div className="max-md:hidden">
            <ShareWrapButton week={wrap.start} />
          </div>
        )}
      </header>

      {wrap.habitCount === 0 ? (
        <div className="rounded-card border-2 border-dashed border-ink bg-white p-6 text-center md:p-10">
          <p aria-hidden className="text-display-l">
            🎁
          </p>
          <h2 className="mt-2 font-display text-h3">{w.empty.title}</h2>
          <p className="mx-auto mt-1 max-w-md text-body-m text-ink-soft">{w.empty.blurb}</p>
          <ButtonLink href="/" variant="lime" className="mt-5">
            {t.common.backToToday}
          </ButtonLink>
        </div>
      ) : (
        <div className="flex flex-col gap-6 md:gap-8">
          <WrapStories data={data} />

          <section aria-label={w.title} className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6 md:px-2 md:pt-2">
            <StoryCard tone="violet" step={1} label={w.checkIns.label} emoji="🚀" value={<CountUp value={wrap.checkIns} />} className="md:-rotate-2">
              {w.checkIns.text(wrap.checkIns, wrap.lastWeek, wrap.bestWeekEver)}
            </StoryCard>
            <StoryCard
              tone="flame"
              step={2}
              label={w.streak.label}
              emoji="🔥"
              value={
                wrap.longestStreak
                  ? w.streak.value(wrap.longestStreak.count, wrap.longestStreak.weekly)
                  : "0"
              }
              className="md:mt-3 md:rotate-1"
            >
              {wrap.longestStreak ? (
                <>
                  <span aria-hidden>{wrap.longestStreak.emoji}</span> {w.streak.text(wrap.longestStreak.name)}
                </>
              ) : (
                w.streak.none
              )}
            </StoryCard>
            <StoryCard
              tone="lime"
              step={3}
              label={w.consistent.label}
              emoji={wrap.mostConsistent?.emoji ?? "🌱"}
              value={wrap.mostConsistent ? `${wrap.mostConsistent.done} / ${wrap.mostConsistent.due}` : "–"}
              className="md:-rotate-1"
            >
              {wrap.mostConsistent
                ? w.consistent.text(wrap.mostConsistent.name, wrap.mostConsistent.done, wrap.mostConsistent.due)
                : w.consistent.none}
            </StoryCard>
          </section>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 md:gap-6 lg:grid-cols-3">
            <Card>
              <h2 className="mb-4 font-display text-h3">{w.days.title}</h2>
              <DayChart days={wrap.days} />
              <DayChartLegend />
            </Card>
            <NeedsLove habit={wrap.needsLove} />
            <div className="md:col-span-2 lg:col-span-1">
              <Leaderboard entries={data.leaderboard} />
            </div>
          </div>

          <div className="md:hidden">
            <ShareWrapButton week={wrap.start} variant="secondary" full />
          </div>
        </div>
      )}
    </>
  );
}
