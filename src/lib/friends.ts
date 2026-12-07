import "server-only";
import { cache } from "react";
import { createClient } from "./supabase/server";

/** Ids of the user's accepted friends. Cached per request. */
export const getFriendIds = cache(async (userId: string): Promise<string[]> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("friendships")
    .select("requester_id, addressee_id")
    .eq("status", "accepted");
  return (data ?? []).map((f) => (f.requester_id === userId ? f.addressee_id : f.requester_id));
});
