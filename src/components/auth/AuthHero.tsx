import { Logo } from "@/components/ui/Logo";
import { CalendarDay } from "@/components/ui/CalendarDay";
import { StreakBadge } from "@/components/ui/StreakBadge";
import { Avatar } from "@/components/ui/Avatar";

function MockHabit({ emoji, name, goal, done, className }: { emoji: string; name: string; goal: string; done: boolean; className: string }) {
  return (
    <div
      aria-hidden
      className={`absolute flex w-[420px] items-center gap-4 text-ink rounded-lg border-2 border-ink p-5 shadow-pop-lg ${done ? "bg-lime-soft" : "bg-white"} ${className}`}
    >
      <span className="flex size-13 items-center justify-center rounded-md border-2 border-ink bg-violet-soft text-h2">{emoji}</span>
      <div className="flex-1">
        <p className="font-display text-h3">{name}</p>
        <div className="mt-1 flex items-center gap-2">
          <StreakBadge days={12} />
          <span className="text-label font-normal text-ink-soft">{goal}</span>
        </div>
      </div>
      <span className={`flex size-12 items-center justify-center rounded-pill border-[2.5px] border-ink ${done ? "bg-lime shadow-pop-sm" : "bg-white"}`}>
        {done ? "✓" : ""}
      </span>
    </div>
  );
}

/** Playful violet collage for the sign-in screens (Figma 01 / M01). */
export function AuthHero() {
  return (
    <section className="relative overflow-hidden bg-violet px-6 pt-8 pb-14 text-white md:min-h-dvh md:px-16 md:pt-14">
      <div aria-hidden className="absolute -top-36 -right-20 size-80 rounded-pill border-2 border-ink bg-lime" />
      <div aria-hidden className="absolute -bottom-24 -left-36 hidden size-[420px] rounded-pill border-2 border-ink bg-pink md:block" />
      <div aria-hidden className="absolute right-[-40px] bottom-14 hidden size-44 rounded-pill border-2 border-ink bg-sun md:block" />

      <div className="relative">
        <Logo tone="white" />
        <h1 className="mt-10 max-w-[420px] font-display text-display-l md:mt-16 md:text-display-xl">
          Small habits. Big glow-up.
        </h1>
        <p className="mt-4 max-w-[400px] text-body-m md:text-body-l">
          Check in daily in seconds, grow your streaks and hype up your friends.
        </p>
      </div>

      <div aria-hidden className="relative mt-8 hidden h-[480px] md:block">
        <div className="absolute top-0 right-6 z-10 rotate-[-8deg] rounded-lg border-[2.5px] border-ink bg-flame px-6 py-3 text-center shadow-pop-md lg:right-0">
          <p className="font-display text-number">🔥 42</p>
          <p className="text-caps uppercase">Day streak</p>
        </div>
        <MockHabit emoji="🏃" name="Morning run" goal="Goal · 5 km" done className="top-20 left-4 rotate-[3deg]" />
        <MockHabit emoji="🇪🇸" name="Study Spanish" goal="Goal · 15 min" done={false} className="top-52 left-24 rotate-[-3deg]" />
        <div className="absolute top-[380px] left-8 flex rotate-[2deg] items-center gap-2 rounded-pill border-2 border-ink bg-white py-2 pr-5 pl-2 text-label text-ink shadow-pop-md">
          <Avatar name="Maya" color="pink" size="sm" /> Maya cheered you on 🎉
        </div>
        <div className="absolute top-[420px] left-56 flex -rotate-2 gap-2 rounded-lg border-2 border-ink bg-white p-3 text-ink shadow-pop-md">
          {[8, 9, 10].map((d) => (
            <CalendarDay key={d} day={d} state="done" />
          ))}
          <CalendarDay day={11} state="grace" />
          {[12, 13].map((d) => (
            <CalendarDay key={d} day={d} state="done" />
          ))}
          <CalendarDay day={14} state="today" />
        </div>
      </div>
    </section>
  );
}
