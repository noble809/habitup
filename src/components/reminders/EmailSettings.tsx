"use client";

import { useOptimistic, useState, useTransition } from "react";
import { sendTestEmail, setEmailReminders } from "@/app/(app)/reminders/actions";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Toggle } from "@/components/ui/Toggle";
import { t } from "@/lib/i18n";

const m = t.reminders.email;

/** Master email switch + "send me a test". Optimistic, rolls back on error. */
export function EmailSettings({
  email,
  enabled,
  configured,
}: {
  email: string | null;
  enabled: boolean;
  configured: boolean;
}) {
  const [on, setOn] = useOptimistic(enabled);
  const [, startToggle] = useTransition();
  const [testing, startTest] = useTransition();
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);

  return (
    <Card>
      <div className="flex items-start gap-3">
        <span aria-hidden className="text-h2">
          ✉️
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="font-display text-h3">{m.title}</h2>
          <p className="truncate text-label font-normal text-ink-soft">
            {email ? m.sentTo(email) : null}
          </p>
          <p className="mt-1 text-body-m">{on ? m.on : m.off}</p>
        </div>
        <Toggle
          label={m.toggle}
          checked={on}
          onChange={(e) => {
            const next = e.target.checked;
            setStatus(null);
            startToggle(async () => {
              setOn(next);
              const res = await setEmailReminders({ on: next });
              if (!res.ok) setStatus({ kind: "error", text: res.error });
            });
          }}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t-2 border-line-soft pt-4">
        {configured ? (
          <Button
            variant="secondary"
            size="sm"
            className="min-h-12"
            disabled={testing}
            onClick={() =>
              startTest(async () => {
                setStatus(null);
                const res = await sendTestEmail();
                setStatus(res.ok ? { kind: "ok", text: m.testSent } : { kind: "error", text: res.error });
              })
            }
          >
            {testing ? m.testSending : m.test}
          </Button>
        ) : (
          <p className="text-label font-normal text-ink-soft">{m.notConfigured}</p>
        )}
        <p role="status" className={status?.kind === "error" ? "text-label text-flame" : "text-label"}>
          {status?.text}
        </p>
      </div>
    </Card>
  );
}
