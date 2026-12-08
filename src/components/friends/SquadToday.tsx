import Link from "next/link";
import type { SquadMember } from "@/lib/friends";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { t } from "@/lib/i18n";
import { ReactButton } from "./ReactButton";

const q = t.squad;

export function SquadToday({ squad }: { squad: SquadMember[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-h3">{q.title}</h2>
        <Link href="/friends" className="-my-3 inline-flex min-h-12 items-center text-label text-violet hover:underline">
          {q.seeAll}
        </Link>
      </div>
      {squad.length === 0 ? (
        <p className="text-body-m text-ink-soft">
          {q.empty}{" "}
          <Link href="/friends" className="font-bold text-violet hover:underline">
            {q.addSquad}
          </Link>
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {squad.slice(0, 4).map((m) => (
            <li key={m.id} className="flex items-center gap-3">
              <Avatar name={m.name} color={m.avatarColor} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-body-m font-bold">{m.name}</p>
                <p className="text-label font-normal text-ink-soft">
                  {m.done}/{m.total} · <span aria-hidden>🔥</span>
                  <span className="sr-only">{q.streak}</span> {m.streak}
                </p>
              </div>
              <ReactButton member={m} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
