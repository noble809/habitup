"use client";

import { useState } from "react";
import { Button, type ButtonVariant } from "@/components/ui/Button";
import { t } from "@/lib/i18n";

const w = t.wrap;

/**
 * Builds the wrap PNG (/wrap/image) and opens the share sheet where files can
 * be shared (phones), otherwise downloads it (desktop).
 */
export function ShareWrapButton({
  week,
  variant = "primary",
  short = false,
  full = false,
}: {
  week: string;
  variant?: ButtonVariant;
  short?: boolean;
  /** Stretch to fill a row (mobile story actions). */
  full?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  async function share() {
    setBusy(true);
    setStatus(null);
    try {
      const res = await fetch(`/wrap/image?week=${week}`);
      if (!res.ok) throw new Error(String(res.status));
      const blob = await res.blob();
      const file = new File([blob], `habitup-bilan-${week}.png`, { type: "image/png" });

      if (navigator.canShare?.({ files: [file] })) {
        try {
          await navigator.share({ files: [file], title: w.shareText });
        } catch (e) {
          // Closing the share sheet isn't an error.
          if (!(e instanceof DOMException && e.name === "AbortError")) throw e;
        }
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = file.name;
        a.click();
        URL.revokeObjectURL(url);
        setStatus(w.downloaded);
      }
    } catch {
      setStatus(w.shareFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={full ? "flex flex-1 flex-col gap-1" : "flex flex-col items-end gap-1"}>
      <Button variant={variant} onClick={share} disabled={busy} aria-busy={busy} className={full ? "w-full" : undefined}>
        {busy ? w.sharing : short ? w.shareShort : w.share} <span aria-hidden>↗</span>
      </Button>
      <p role="status" className="text-label font-normal">
        {status}
      </p>
    </div>
  );
}
