import Link from "next/link";
import type { WrapPageData } from "@/lib/weekly-wrap";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const b = t.wrap.leaderboard;

/** "Classement de la team": shared-habit check-ins last week, you in violet-soft. */
export function Leaderboard({ entries }: { entries: WrapPageData["leaderboard"] }) {
  return (
    <Card className="h-full">
      <h2 className="font-display text-h3">
        <span aria-hidden>🏆</span> {b.title}
      </h2>
      <p className="text-label font-normal text-ink-soft">{b.note}</p>
      {entries.length === 0 ? (
        <>
          <p className="mt-3 text-body-m">{b.empty}</p>
          <Link href="/friends" className="mt-2 inline-flex min-h-12 items-center text-body-m font-bold text-violet underline">
            {b.findFriends}
          </Link>
        </>
      ) : (
        <ol className="mt-3 flex flex-col gap-1.5">
          {entries.map((e) => (
            <li
              key={e.id}
              aria-current={e.isMe ? "true" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-md px-2.5 py-1.5",
                e.isMe && "border-2 border-ink bg-violet-soft",
              )}
            >
              <span className="w-5 text-center font-display text-h3 text-ink-soft tabular-nums">{e.rank}</span>
              <Avatar name={e.name} color={e.avatarColor} size="sm" />
              <span className="min-w-0 flex-1 truncate text-body-m font-bold">{e.isMe ? b.you : e.name}</span>
              <span className="font-display text-body-m font-bold tabular-nums">
                <span aria-hidden>{e.count} ✅</span>
                <span className="sr-only">{b.count(e.count)}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
