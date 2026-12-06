"use client";

import { useEffect } from "react";
import { syncTimezone } from "@/app/(app)/actions";

/** Saves the browser's timezone to the profile if it changed (e.g. Google sign-up, travel). */
export function TimezoneSync({ current }: { current: string }) {
  useEffect(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && tz !== current) void syncTimezone(tz);
  }, [current]);
  return null;
}
