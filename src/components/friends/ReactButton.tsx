"use client";

import { useState, useTransition } from "react";
import { sendReaction } from "@/app/(app)/actions";
import type { SquadMember } from "@/lib/friends";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const q = t.squad;

const pill = "inline-flex min-h-12 shrink-0 items-center gap-1 rounded-pill border-[1.5px] border-ink px-3 text-label";

/**
 * "🎉 Bravo" when the friend is done for the day, otherwise "👋 Coup de pouce".
 * `pill` is the compact Today / mobile version, `block` the full-width card button.
 * One of each per friend per day, so once sent it turns into a status label.
 */
export function ReactButton({ member, size = "pill" }: { member: SquadMember; size?: "pill" | "block" }) {
  const finished = member.total > 0 && member.done >= member.total;
  const kind = finished ? "cheer" : "nudge";
  // Optimistic: shows "Envoyé" at once and rolls back if the send fails.
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  // Nothing due today (rest day, or nothing shared): nothing to cheer or nudge.
  if (member.total === 0) return null;

  if (sent || member.sentToday[kind]) {
    return (
      <span
        role="status"
        className={
          size === "block"
            ? "inline-flex min-h-12 w-full items-center justify-center rounded-pill border-2 border-ink bg-lime-soft text-body-m font-bold"
            : cn(pill, "bg-lime-soft")
        }
      >
        {q.sent}
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          setSent(true);
          const res = await sendReaction({ toUser: member.id, kind });
          if (!res.ok) setSent(false);
        })
      }
      aria-label={finished ? q.cheerAria(member.name) : q.nudgeAria(member.name)}
      className={
        size === "block"
          ? buttonClasses(finished ? "secondary" : "lime", "md", "w-full")
          : cn(pill, "pop-press shadow-pop-sm", finished ? "bg-pink-soft" : "bg-white")
      }
    >
      {size === "block" ? (finished ? t.friends.card.cheer : t.friends.card.nudge) : finished ? q.cheer : q.nudge}
    </button>
  );
}
