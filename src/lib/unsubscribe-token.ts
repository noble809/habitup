/**
 * Signed one-click unsubscribe links for reminder emails: the token is an
 * HMAC of the user id, so a link only ever works for that one user and can't
 * be guessed. Server-only in practice (needs REMINDERS_SECRET); pure so it
 * can be unit tested.
 */
import { createHmac, timingSafeEqual } from "node:crypto";

export function unsubscribeToken(userId: string, secret: string): string {
  return createHmac("sha256", secret).update(`unsubscribe:${userId}`).digest("base64url");
}

export function verifyUnsubscribeToken(userId: string, token: string, secret: string): boolean {
  const expected = Buffer.from(unsubscribeToken(userId, secret));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}
