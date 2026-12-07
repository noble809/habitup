"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { sendReaction } from "@/app/(app)/actions";
import type { SquadMember } from "@/lib/today";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const q = t.squad;

function ReactButton({ member }: { member: SquadMember }) {
  const finished = member.total > 0 && member.done >= member.total;
  const kind = finished ? "cheer" : "nudge";
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={sent || pending}
      onClick={() =>
        startTransition(async () => {
          setSent(true);
          const res = await sendReaction({ toUser: member.id, kind });
          if (!res.ok) setSent(false);
        })
      }
      aria-label={finished ? q.cheerAria(member.name) : q.nudgeAria(member.name)}
      className={cn(
        "pop-press inline-flex min-h-11 shrink-0 items-center gap-1 rounded-pill border-[1.5px] border-ink px-3 text-label shadow-pop-sm",
        finished ? "bg-pink-soft" : "bg-white",
        "disabled:shadow-none",
      )}
    >
      {sent ? q.sent : finished ? q.cheer : q.nudge}
    </button>
  );
}

export function SquadToday({ squad }: { squad: SquadMember[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-h3">{q.title}</h2>
        <Link href="/friends" className="text-label text-violet hover:underline">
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
