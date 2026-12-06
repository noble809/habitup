import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./supabase/server";
import { safeTimezone } from "./dates";

/**
 * The signed-in user's profile, or a redirect to /login.
 * Cached per request so layouts and pages can both call it.
 */
export const getCurrentProfile = cache(async () => {
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("*").eq("id", userId).single();
  if (!profile) redirect("/login");

  return { ...profile, timezone: safeTimezone(profile.timezone) };
});

export type CurrentProfile = Awaited<ReturnType<typeof getCurrentProfile>>;
