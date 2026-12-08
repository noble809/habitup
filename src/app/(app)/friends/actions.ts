"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentProfile } from "@/lib/auth";
import { parseFriendHandle } from "@/lib/friend-form";
import { createClient } from "@/lib/supabase/server";
import { t } from "@/lib/i18n";

const msg = t.friends;

export type FriendRequestState =
  | { status: "idle" }
  | { status: "ok"; message: string }
  | { status: "error"; error: string; value: string };

export type FriendActionResult = { ok: true } | { ok: false; error: string };

/** Postgres unique_violation: a request for this pair already exists. */
const UNIQUE_VIOLATION = "23505";

/**
 * Send a friend request by username (form action, for useActionState).
 * If they already asked you, this accepts their request instead.
 */
export async function sendFriendRequest(
  _prev: FriendRequestState,
  formData: FormData,
): Promise<FriendRequestState> {
  const raw = formData.get("handle");
  const value = typeof raw === "string" ? raw : "";
  const parsed = parseFriendHandle(value);
  if (!parsed.ok) return { status: "error", error: parsed.error, value };

  const profile = await getCurrentProfile();
  const supabase = await createClient();

  const { data: other } = await supabase
    .from("profiles")
    .select("id, username, display_name")
    .eq("username", parsed.username)
    .maybeSingle();
  if (!other) return { status: "error", error: msg.errors.notFound, value };
  if (other.id === profile.id) return { status: "error", error: msg.errors.self, value };
  const name = other.display_name ?? other.username;

  // RLS only returns rows the user is part of, so this finds the pair either way round.
  const { data: existing } = await supabase
    .from("friendships")
    .select("id, requester_id, status")
    .or(`requester_id.eq.${other.id},addressee_id.eq.${other.id}`)
    .maybeSingle();

  if (existing?.status === "accepted") return { status: "error", error: msg.errors.alreadyFriends(name), value };
  if (existing?.status === "pending" && existing.requester_id === profile.id) {
    return { status: "error", error: msg.errors.alreadySent(name), value };
  }
  if (existing?.status === "pending") {
    // They already asked: accepting is what the user wants.
    const { error } = await supabase
      .from("friendships")
      .update({ status: "accepted" })
      .eq("id", existing.id)
      .eq("addressee_id", profile.id);
    if (error) return { status: "error", error: msg.errors.sendFailed, value };
    revalidatePath("/", "layout");
    return { status: "ok", message: msg.nowFriends(name) };
  }
  if (existing) {
    // An old "declined" row (from before decline deleted the row) would block
    // the pair forever, so clear it and start fresh.
    await supabase.from("friendships").delete().eq("id", existing.id);
  }

  const { error } = await supabase
    .from("friendships")
    .insert({ requester_id: profile.id, addressee_id: other.id, status: "pending" });
  if (error?.code === UNIQUE_VIOLATION) return { status: "error", error: msg.errors.alreadySent(name), value };
  if (error) return { status: "error", error: msg.errors.sendFailed, value };

  revalidatePath("/", "layout");
  return { status: "ok", message: msg.requestSent(name) };
}

const respondSchema = z.object({ id: z.uuid(), accept: z.boolean() });

/**
 * Accept or decline a request sent to the user. Declining deletes the row, so
 * the sender just sees it disappear and either person can ask again later.
 */
export async function respondToRequest(input: z.input<typeof respondSchema>): Promise<FriendActionResult> {
  const parsed = respondSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.actions.invalidShort };
  const profile = await getCurrentProfile();
  const supabase = await createClient();
  const { id, accept } = parsed.data;

  const query = accept
    ? supabase.from("friendships").update({ status: "accepted" })
    : supabase.from("friendships").delete();
  const { data, error } = await query
    .eq("id", id)
    .eq("addressee_id", profile.id)
    .eq("status", "pending")
    .select("id");
  if (error || !data?.length) return { ok: false, error: msg.errors.respondFailed };

  revalidatePath("/", "layout");
  return { ok: true };
}

const removeSchema = z.object({ id: z.uuid() });

/** Cancel a request the user sent, or remove a friend. Either side may do this (RLS). */
export async function removeFriendship(input: z.input<typeof removeSchema>): Promise<FriendActionResult> {
  const parsed = removeSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: t.actions.invalidShort };
  await getCurrentProfile();
  const supabase = await createClient();

  const { data, error } = await supabase.from("friendships").delete().eq("id", parsed.data.id).select("id");
  if (error || !data?.length) return { ok: false, error: msg.errors.removeFailed };

  revalidatePath("/", "layout");
  return { ok: true };
}
