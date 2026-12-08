"use client";

import { useState, useTransition } from "react";
import { deleteHabit, setArchived } from "@/app/(app)/actions";
import { Button } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const m = t.manage;

export function ArchiveToggle({ habitId, archived }: { habitId: string; archived: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div>
      <Button
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            setError(null);
            const res = await setArchived(habitId, !archived);
            if (!res.ok) setError(res.error);
          })
        }
      >
        {archived ? m.unarchive : m.archive}
      </Button>
      {error && (
        <p role="alert" className="mt-1 text-label text-flame">
          {error}
        </p>
      )}
    </div>
  );
}

/** Two-step delete: the first tap asks, the second deletes for good. */
export function DeleteHabitButton({ habitId, name }: { habitId: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  if (!confirming) {
    return (
      <Button variant="ghost" size="sm" className="text-flame" onClick={() => setConfirming(true)}>
        {m.delete}
      </Button>
    );
  }

  return (
    <div role="alertdialog" aria-label={m.deleteAria(name)} className="flex flex-col gap-3 rounded-lg border-2 border-ink bg-pink-soft p-4">
      <p className="text-body-m">
        {m.deleteConfirmBefore}
        <strong>{name}</strong>
        {m.deleteConfirmAfter}
      </p>
      <div className="flex flex-wrap gap-2">
        <Button variant="secondary" size="sm" onClick={() => setConfirming(false)} disabled={pending} autoFocus>
          {m.keep}
        </Button>
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              setError(null);
              const res = await deleteHabit(habitId);
              if (res && !res.ok) setError(res.error);
            })
          }
          className="pop-press inline-flex min-h-12 items-center rounded-pill border-2 border-ink bg-flame px-4 text-label text-white shadow-pop-md disabled:opacity-50"
        >
          {pending ? m.deleting : m.deleteForever}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-label text-flame">
          {error}
        </p>
      )}
    </div>
  );
}

/** Trash button on a habit card: a small popover asks before deleting for good. */
export function DeleteHabitMenu({ habitId, name }: { habitId: string; name: string }) {
  const [confirming, setConfirming] = useState(false);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="relative z-10 shrink-0">
      <button
        type="button"
        onClick={() => setConfirming((v) => !v)}
        aria-expanded={confirming}
        aria-label={m.deleteOpen(name)}
        className="inline-flex size-12 items-center justify-center rounded-pill text-h3 hover:bg-pink-soft"
      >
        <span aria-hidden>🗑️</span>
      </button>
      {confirming && (
        <div
          role="alertdialog"
          aria-label={m.deleteAria(name)}
          className="absolute top-13 right-0 flex w-64 flex-col gap-3 rounded-md border-2 border-ink bg-pink-soft p-3 shadow-pop-md"
          onKeyDown={(e) => e.key === "Escape" && setConfirming(false)}
        >
          <p className="text-label font-normal">
            {m.deleteConfirmBefore}
            <strong>{name}</strong>
            {m.deleteConfirmAfter}
          </p>
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="secondary" disabled={pending} autoFocus onClick={() => setConfirming(false)}>
              {m.keep}
            </Button>
            <button
              type="button"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  setError(null);
                  // On success the action redirects to /habits and the card is gone.
                  const res = await deleteHabit(habitId);
                  if (res && !res.ok) setError(res.error);
                })
              }
              className="pop-press inline-flex min-h-12 items-center rounded-pill border-2 border-ink bg-flame px-4 text-label text-white shadow-pop-md disabled:opacity-50"
            >
              {pending ? m.deleting : m.deleteYes}
            </button>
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
