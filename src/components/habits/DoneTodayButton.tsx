"use client";

import { useOptimistic, useState, useTransition } from "react";
import { setCheckIn } from "@/app/(app)/actions";
import { burstFrom } from "@/lib/confetti";
import { buttonClasses } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

/** Lime "✓ Done today" toggle with optimistic update + rollback. */
export function DoneTodayButton({ habitId, done, className }: { habitId: string; done: boolean; className?: string }) {
  const [optimisticDone, setOptimisticDone] = useOptimistic(done);
  const [, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className={cn("flex flex-col items-stretch gap-1", className)}>
      <button
        type="button"
        aria-pressed={optimisticDone}
        onClick={(e) => {
          const next = !optimisticDone;
          setError(null);
          if (next) void burstFrom(e.currentTarget);
          startTransition(async () => {
            setOptimisticDone(next);
            const res = await setCheckIn({ habitId, done: next });
            if (!res.ok) setError(res.error);
          });
        }}
        className={buttonClasses(optimisticDone ? "secondary" : "lime", "md", "w-full md:w-auto")}
      >
        {optimisticDone ? t.detail.doneUndo : t.detail.doneToday}
      </button>
      {error && (
        <p role="alert" className="text-label text-flame">
          {error}
        </p>
      )}
    </div>
  );
}
