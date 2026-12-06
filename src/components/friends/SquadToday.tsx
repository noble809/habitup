"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { sendReaction } from "@/app/(app)/actions";
import type { SquadMember } from "@/lib/today";
import { Avatar } from "@/components/ui/Avatar";
import { Card } from "@/components/ui/Card";
import { cn } from "@/components/ui/cn";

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
      aria-label={`${finished ? "Send a cheer to" : "Give a nudge to"} ${member.name}`}
      className={cn(
        "pop-press inline-flex min-h-11 shrink-0 items-center gap-1 rounded-pill border-[1.5px] border-ink px-3 text-label shadow-pop-sm",
        finished ? "bg-pink-soft" : "bg-white",
        "disabled:shadow-none",
      )}
    >
      {sent ? "Sent! ✨" : finished ? "🎉 Cheer" : "👋 Nudge"}
    </button>
  );
}

export function SquadToday({ squad }: { squad: SquadMember[] }) {
  return (
    <Card>
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="font-display text-h3">Squad today</h2>
        <Link href="/friends" className="text-label text-violet hover:underline">
          See all
        </Link>
      </div>
      {squad.length === 0 ? (
        <p className="text-body-m text-ink-soft">
          Habits stick better with friends.{" "}
          <Link href="/friends" className="font-bold text-violet hover:underline">
            Add your squad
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
                  <span className="sr-only">streak</span> {m.streak}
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
