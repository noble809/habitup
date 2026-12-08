"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { safeTimezone } from "@/lib/dates";
import { t } from "@/lib/i18n";
import { createClient } from "@/lib/supabase/server";

const e = t.auth.errors;

export type AuthFormState = { error?: string; message?: string } | undefined;

async function origin() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

/** Only allow same-site relative redirects after sign-in. */
function safeNext(next: FormDataEntryValue | null): string {
  const value = typeof next === "string" ? next : "";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

const signInSchema = z.object({
  email: z.email(e.email),
  password: z.string().min(1, e.password),
});

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error?.code === "email_not_confirmed") {
    // Their confirmation link may have expired: send a fresh one. Rate limits are fine to ignore.
    await supabase.auth.resend({
      type: "signup",
      email: parsed.data.email,
      options: { emailRedirectTo: `${await origin()}/auth/callback?flow=signup` },
    });
    return { error: e.emailNotConfirmed };
  }
  if (error) return { error: e.wrongCredentials };
  redirect(safeNext(formData.get("next")));
}

const signUpSchema = z.object({
  displayName: z.string().trim().min(1, e.name).max(40),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, e.username),
  email: z.email(e.email),
  password: z.string().min(8, e.passwordLength),
  timezone: z.string().max(64).optional(),
});

export async function signUp(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    username: formData.get("username"),
    email: formData.get("email"),
    password: formData.get("password"),
    timezone: formData.get("timezone") || undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const { displayName, username, email, password, timezone } = parsed.data;
  const supabase = await createClient();

  const { data: taken } = await supabase.rpc("username_available", { name: username });
  if (taken === false) return { error: e.usernameTaken(username) };

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await origin()}/auth/callback?flow=signup`,
      data: { username, display_name: displayName, timezone: safeTimezone(timezone) },
    },
  });
  if (error) {
    if (error.code === "user_already_exists") return { error: e.alreadyRegistered };
    if (error.code === "weak_password") return { error: e.weakPassword };
    return { error: e.signUpFailed };
  }
  if (!data.session) return { message: t.auth.checkInbox };
  redirect("/");
}

export async function signInWithGoogle(formData: FormData) {
  const supabase = await createClient();
  const next = safeNext(formData.get("next"));
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${await origin()}/auth/callback?next=${encodeURIComponent(next)}` },
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function requestPasswordReset(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const email = z.email().safeParse(formData.get("email"));
  if (!email.success) return { error: e.email };
  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(email.data, {
    redirectTo: `${await origin()}/auth/callback?flow=recovery`,
  });
  // Same message either way so we don't reveal who has an account.
  return { message: t.auth.resetSent };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function updatePassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const password = z.string().min(8, e.passwordLength).safeParse(formData.get("password"));
  if (!password.success) return { error: password.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password: password.data });
  if (error) return { error: e.updatePassword };
  return { message: t.auth.passwordUpdated };
}
