"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, signIn, signUp, updatePassword, type AuthFormState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

function Status({ state }: { state: AuthFormState }) {
  if (state?.error)
    return (
      <p role="alert" className="rounded-md border-2 border-ink bg-pink-soft px-4 py-2 text-label">
        {state.error}
      </p>
    );
  if (state?.message)
    return (
      <p role="status" className="rounded-md border-2 border-ink bg-lime-soft px-4 py-2 text-label">
        {state.message}
      </p>
    );
  return null;
}

export function SignInForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(signIn, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <input type="hidden" name="next" value={next ?? "/"} />
      <Input label="Email" name="email" type="email" autoComplete="email" placeholder="you@school.edu" required />
      <Input label="Password" name="password" type="password" autoComplete="current-password" required />
      <Link href="/forgot-password" className="-mt-1 w-fit text-label text-violet hover:underline">
        Forgot password?
      </Link>
      <Status state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Signing in…" : "Sign in →"}
      </Button>
    </form>
  );
}

export function SignUpForm() {
  const [state, action, pending] = useActionState(signUp, undefined);
  return (
    <form
      action={(formData) => {
        // "Today" is worked out in the user's timezone, so save it at sign-up.
        formData.set("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone);
        action(formData);
      }}
      className="flex flex-col gap-4"
    >
      <Input label="Your name" name="displayName" autoComplete="given-name" placeholder="Billy" maxLength={40} required />
      <Input
        label="Username"
        name="username"
        autoComplete="username"
        placeholder="billy"
        pattern="[a-zA-Z0-9_]{3,20}"
        hint="Friends find you with this. 3–20 letters, numbers or _"
        required
      />
      <Input label="Email" name="email" type="email" autoComplete="email" placeholder="you@school.edu" required />
      <Input
        label="Password"
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint="At least 8 characters"
        required
      />
      <Status state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Creating…" : "Create account 🚀"}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <Input label="Email" name="email" type="email" autoComplete="email" required />
      <Status state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Sending…" : "Send reset link"}
      </Button>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <Input label="New password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Status state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? "Saving…" : "Save password"}
      </Button>
    </form>
  );
}
