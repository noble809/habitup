import type { ActivityEvent } from "@/lib/activity";
import { timeAgo } from "@/lib/dates";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { t } from "@/lib/i18n";

const a = t.activity;

function describe(e: ActivityEvent): { text: string; emoji: string } {
  const name = e.friend.name;
  switch (e.kind) {
    case "checkIn":
      return { text: a.checkIn(name, e.habit.name), emoji: "✅" };
    case "milestone":
      return { text: a.milestone(name, e.days, e.habit.name), emoji: "🔥" };
    case "newHabit":
      return { text: a.newHabit(name, e.habit.name), emoji: "✨" };
    case "reaction":
      if (e.reaction === "cheer") {
        return { text: e.direction === "received" ? a.cheerReceived(name) : a.cheerSent(name), emoji: "🎉" };
      }
      return { text: e.direction === "received" ? a.nudgeReceived(name) : a.nudgeSent(name), emoji: "👋" };
  }
}

/** "Activité de la team" (Figma 05 "Squad activity"). */
export function ActivityFeed({ events, now }: { events: ActivityEvent[]; now: Date }) {
  return (
    <Card role="region" aria-labelledby="activity-title">
      <h2 id="activity-title" className="mb-4 font-display text-h2">
        {a.title}
      </h2>
      {events.length === 0 ? (
        <p className="text-body-m text-ink-soft">{a.empty}</p>
      ) : (
        <ul className="flex flex-col gap-5">
          {events.map((e, i) => {
            const { text, emoji } = describe(e);
            return (
              <li
                key={e.id}
                className="flex items-start gap-3 motion-safe:animate-stagger-in"
                style={{ animationDelay: `${Math.min(i, 10) * 40}ms` }}
              >
                <Avatar name={e.friend.name} color={e.friend.avatarColor} size="sm" />
                <div className="min-w-0 flex-1">
                  <p className="text-body-m">{text}</p>
                  <p className="text-label font-normal text-ink-soft">
                    <time dateTime={e.at}>{timeAgo(e.at, now)}</time>
                  </p>
                </div>
                <span aria-hidden className="text-h3">
                  {emoji}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
