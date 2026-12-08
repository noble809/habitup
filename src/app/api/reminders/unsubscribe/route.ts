import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { verifyUnsubscribeToken } from "@/lib/unsubscribe-token";

const query = z.object({ u: z.uuid(), t: z.string().min(10).max(100) });

/**
 * Turns email reminders off for the user in a signed link. POST only, so
 * link scanners that open URLs in emails can't unsubscribe anyone. Handles
 * both mail apps' one-click unsubscribe (RFC 8058) and the confirm button on
 * /unsubscribe.
 */
export async function POST(request: NextRequest) {
  const parsed = query.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  const secret = process.env.REMINDERS_SECRET;
  const page = new URL("/unsubscribe", request.url);

  if (!parsed.success || !secret || !verifyUnsubscribeToken(parsed.data.u, parsed.data.t, secret)) {
    page.searchParams.set("status", "invalid");
    return NextResponse.redirect(page, 303);
  }

  const { error } = await createAdminClient()
    .from("profiles")
    .update({ email_reminders: false })
    .eq("id", parsed.data.u);
  page.searchParams.set("status", error ? "invalid" : "done");
  return NextResponse.redirect(page, 303);
}
