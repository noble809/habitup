import type { SquadMember } from "@/lib/friends";
import { Avatar } from "@/components/ui/Avatar";
import { Chip } from "@/components/ui/Chip";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { StreakBadge } from "@/components/ui/StreakBadge";
import { t } from "@/lib/i18n";
import { ReactButton } from "./ReactButton";
import { RemoveFriend } from "./RemoveFriend";

const c = t.friends.card;

/**
 * Friend card (Figma 05 "Friend cards" on desktop, the compact M05 card on
 * mobile): who they are, today's progress, shared habits and Cheer/Nudge.
 */
export function FriendCard({ friend }: { friend: SquadMember }) {
  const { name, username, avatarColor, done, total, streak } = friend;
  const finished = total > 0 && done >= total;
  const progress = total > 0 ? done / total : 0;
  const tone = finished ? "lime" : "sun";

  return (
    <article
      aria-label={name}
      className="flex h-full flex-col gap-3 rounded-card border-2 border-ink bg-white p-4 shadow-pop-md md:gap-4 md:p-6"
    >
      <header className="flex items-center gap-3">
        <Avatar name={name} color={avatarColor} size="lg" className="max-md:size-11" />
        <div className="min-w-0 flex-1">
          <h3 className="truncate font-display text-h3">{name}</h3>
          <p className="truncate text-label font-normal text-ink-soft">
            @{username}
            <span className="md:hidden">
              {" · "}
              {total > 0 ? c.todayShort(done, total) : c.restDay}
            </span>
          </p>
        </div>
        <StreakBadge days={streak} />
        <RemoveFriend friendshipId={friend.friendshipId} name={name} />
      </header>

      {/* Desktop: label row above the bar. */}
      <div className="hidden md:block">
        <div className="mb-1.5 flex items-baseline justify-between">
          <span className="text-label font-normal text-ink-soft">{c.today}</span>
          <span className="font-display text-body-m font-bold tabular-nums">
            {total > 0 ? (
              <>
                {done} / {total}
                {finished && (
                  <>
                    {" "}
                    <span aria-hidden>🎉</span>
                    <span className="sr-only">{c.allDone}</span>
                  </>
                )}
              </>
            ) : (
              c.restDay
            )}
          </span>
        </div>
        <ProgressBar value={progress} tone={tone} label={c.progressAria(name, done, total)} />
      </div>

      {friend.habits.length > 0 ? (
        <ul aria-label={c.sharedHabits(name)} className="hidden flex-wrap gap-1.5 md:flex">
          {friend.habits.map((h) => (
            <li key={h.id}>
              <Chip className="py-1">
                <span aria-hidden>{h.emoji}</span> {h.name}
              </Chip>
            </li>
          ))}
        </ul>
      ) : (
        <p className="hidden text-label font-normal text-ink-soft md:block">{c.noShared}</p>
      )}

      {/* Desktop: full-width button at the bottom of the card. */}
      <div className="mt-auto hidden md:block">
        <ReactButton member={friend} size="block" />
      </div>

      {/* Mobile: bar + pill on one row. */}
      <div className="flex items-center gap-3 md:hidden">
        <ProgressBar value={progress} tone={tone} label={c.progressAria(name, done, total)} className="flex-1" />
        <ReactButton member={friend} />
      </div>
    </article>
  );
}
