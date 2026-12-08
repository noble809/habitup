"use client";

import { useOptimistic, useState, useTransition } from "react";
import { removeFriendship } from "@/app/(app)/friends/actions";
import type { PendingRequest } from "@/lib/friends";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const o = t.friends.outgoing;

/** Requests the user sent that are still waiting, with a way to cancel them. */
export function OutgoingRequests({ requests }: { requests: PendingRequest[] }) {
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [visible, hide] = useOptimistic(requests, (state, id: string) => state.filter((r) => r.id !== id));

  if (visible.length === 0) return null;

  function cancel(id: string) {
    setError(null);
    startTransition(async () => {
      hide(id);
      const res = await removeFriendship({ id });
      // On failure the server list is unchanged, so the row comes back.
      if (!res.ok) setError(res.error);
    });
  }

  return (
    <section aria-labelledby="outgoing-title">
      <h2 id="outgoing-title" className="mb-2 text-caps uppercase text-ink-soft">
        {o.title}
      </h2>
      <ul className="flex flex-wrap gap-2">
        {visible.map((r) => (
          <li
            key={r.id}
            className="flex items-center gap-2 rounded-pill border-2 border-ink bg-white py-1 pl-1 pr-1 shadow-pop-sm"
          >
            <Avatar name={r.person.name} color={r.person.avatarColor} size="sm" />
            <span className="text-label">
              @{r.person.username}
              <span className="font-normal text-ink-soft"> · {o.waiting}</span>
            </span>
            <Button variant="ghost" size="sm" onClick={() => cancel(r.id)} aria-label={o.cancelAria(r.person.name)}>
              {o.cancel}
            </Button>
          </li>
        ))}
      </ul>
      {error && (
        <p role="alert" className="mt-2 text-label text-flame">
          {error}
        </p>
      )}
    </section>
  );
}
