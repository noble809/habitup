"use client";

import { useRef, useState, useTransition } from "react";
import { setReminder } from "@/app/(app)/reminders/actions";
import type { ReminderRowData } from "@/lib/reminders-data";
import { Toggle } from "@/components/ui/Toggle";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const l = t.reminders.list;
const DEFAULT_TIME = "18:30";

/**
 * One habit: switch + time. Saves as soon as it changes (optimistic), and
 * goes back to the saved value if the server says no.
 */
export function ReminderRow({ habit }: { habit: ReminderRowData }) {
  const [saved, setSaved] = useState({ on: habit.time !== null, time: habit.time ?? DEFAULT_TIME });
  const [on, setOn] = useState(saved.on);
  const [time, setTime] = useState(saved.time);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function save(nextOn: boolean, nextTime: string) {
    if (timer.current) clearTimeout(timer.current);
    // Small delay so typing "18:45" in the time field saves once, not per digit.
    timer.current = setTimeout(() => {
      startTransition(async () => {
        setStatus(null);
        const res = await setReminder({ habitId: habit.id, time: nextOn ? nextTime : null });
        if (res.ok) {
          setSaved({ on: nextOn, time: nextTime });
          setStatus({ kind: "ok", text: l.saved });
        } else {
          setOn(saved.on);
          setTime(saved.time);
          setStatus({ kind: "error", text: res.error });
        }
      });
    }, 500);
  }

  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 py-3">
      <span aria-hidden className={cn("flex size-12 shrink-0 items-center justify-center rounded-md border-2 border-ink text-h3", habit.tile)}>
        {habit.emoji}
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-body-m font-bold">{habit.name}</p>
        <p className="text-label font-normal text-ink-soft">
          {habit.frequencyLabel}
          <span role="status" className={cn("ml-2", status?.kind === "error" ? "text-flame" : "text-ink")}>
            {status && (status.kind === "ok" ? `✓ ${status.text}` : status.text)}
          </span>
        </p>
      </div>
      <div className="flex items-center gap-2 max-sm:w-full max-sm:justify-end">
        <input
          type="time"
          value={time}
          disabled={!on}
          aria-label={l.timeLabel(habit.name)}
          aria-busy={pending}
          onChange={(e) => {
            if (!e.target.value) return;
            setTime(e.target.value);
            save(true, e.target.value);
          }}
          className="min-h-12 rounded-md border-2 border-ink bg-white px-3 text-body-m tabular-nums disabled:border-line-soft disabled:text-ink-soft"
        />
        <Toggle
          label={l.toggle(habit.name)}
          checked={on}
          onChange={(e) => {
            setOn(e.target.checked);
            save(e.target.checked, time);
          }}
        />
      </div>
    </li>
  );
}
