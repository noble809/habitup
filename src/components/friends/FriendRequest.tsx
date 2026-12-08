"use client";

import { useState, useTransition } from "react";
import { respondToRequest } from "@/app/(app)/friends/actions";
import type { PendingRequest } from "@/lib/friends";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const r = t.friends.request;

/** Pink-soft banner for a request sent to the user (Figma "Friend request"). */
export function FriendRequest({ request }: { request: PendingRequest }) {
  const [answered, setAnswered] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const { name, avatarColor, username } = request.person;

  function respond(accept: boolean) {
    setError(null);
    startTransition(async () => {
      // Optimistic: the banner goes at once and comes back if the server says no.
      setAnswered(true);
      const res = await respondToRequest({ id: request.id, accept });
      if (!res.ok) {
        setAnswered(false);
        setError(res.error);
      }
    });
  }

  if (answered) return null;

  return (
    <section
      aria-label={r.title(name)}
      className="flex flex-col gap-3 rounded-card border-2 border-ink bg-pink-soft p-4 shadow-pop-md motion-safe:animate-stagger-in md:flex-row md:items-center md:gap-4 md:px-5"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3 md:gap-4">
        <Avatar name={name} color={avatarColor} />
        <div className="min-w-0">
          <p className="text-body-m font-bold">{r.title(name)}</p>
          <p className="text-label font-normal text-ink-soft">
            @{username} · {r.blurb}
          </p>
          {error && (
            <p role="alert" className="mt-1 text-label text-flame">
              {error}
            </p>
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-2.5 md:flex md:gap-4">
        <Button variant="ghost" disabled={pending} onClick={() => respond(false)} aria-label={r.declineAria(name)} className="max-md:border-2 max-md:border-ink max-md:bg-white">
          {r.decline}
        </Button>
        <Button variant="lime" disabled={pending} onClick={() => respond(true)} aria-label={r.acceptAria(name)}>
          {r.accept}
        </Button>
      </div>
    </section>
  );
}
