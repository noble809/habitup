/** Validation for the "Ajouter un·e ami·e" input (pure, unit tested). */
import { z } from "zod";
import { t } from "./i18n";

/** Same rule as the `profiles.username` check constraint. */
const USERNAME = /^[a-z0-9_]{3,20}$/;

export const friendHandleSchema = z
  .string()
  .trim()
  // People often paste "@maya" or type "Maya".
  .transform((v) => v.replace(/^@+/, "").toLowerCase())
  .refine((v) => v.length > 0, t.friends.errors.empty)
  .refine((v) => USERNAME.test(v), t.friends.errors.format);

export type FriendHandleResult = { ok: true; username: string } | { ok: false; error: string };

export function parseFriendHandle(value: unknown): FriendHandleResult {
  const parsed = friendHandleSchema.safeParse(typeof value === "string" ? value : "");
  return parsed.success
    ? { ok: true, username: parsed.data }
    : { ok: false, error: parsed.error.issues[0]?.message ?? t.friends.errors.format };
}
