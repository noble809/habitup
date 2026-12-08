"use client";

import { useState, useTransition } from "react";
import { removeFriendship } from "@/app/(app)/friends/actions";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const c = t.friends.card;

/** "⋯" on a friend card: asks before removing someone from the team. */
export function RemoveFriend({
  friendshipId,
  name,
}: {
  friendshipId: string;
  name: string;
}) {
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <div className="relative shrink-0">
      <button
        type="button"
        onClick={() => setConfirming((v) => !v)}
        aria-expanded={confirming}
        aria-label={c.removeAria(name)}
        className="inline-flex size-12 shrink-0 items-center justify-center rounded-pill text-h3 text-ink-soft hover:bg-ink/5"
      >
        <span aria-hidden>⋯</span>
      </button>
      {confirming && (
        <div
          role="group"
          aria-label={c.removeAria(name)}
          className="absolute right-0 top-13 z-10 flex w-64 flex-col gap-2 rounded-md border-2 border-ink bg-cream p-3 shadow-pop-md"
          onKeyDown={(e) => e.key === "Escape" && setConfirming(false)}
        >
          <p className="text-label">{c.removeConfirm(name)}</p>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="secondary"
              disabled={pending}
              autoFocus
              onClick={() =>
                startTransition(async () => {
                  const res = await removeFriendship({ id: friendshipId });
                  // On success the page revalidates and the card goes away.
                  if (!res.ok) setError(res.error);
                })
              }
            >
              {c.removeYes}
            </Button>
            <Button
              size="sm"
              variant="ghost"
              disabled={pending}
              onClick={() => setConfirming(false)}
            >
              {c.removeNo}
            </Button>
          </div>
          {error && (
            <p role="alert" className="text-label text-flame">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
