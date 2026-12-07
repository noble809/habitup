"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, signIn, signUp, updatePassword, type AuthFormState } from "@/app/(auth)/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { t } from "@/lib/i18n";

const a = t.auth;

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
      <Input label={a.email} name="email" type="email" autoComplete="email" placeholder={a.emailPlaceholder} required />
      <Input label={a.password} name="password" type="password" autoComplete="current-password" required />
      <Link href="/forgot-password" className="-mt-1 w-fit text-label text-violet hover:underline">
        {a.forgotPassword}
      </Link>
      <Status state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? a.signingIn : a.signIn}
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
      <Input label={a.yourName} name="displayName" autoComplete="given-name" placeholder="Billy" maxLength={40} required />
      <Input
        label={a.username}
        name="username"
        autoComplete="username"
        placeholder="billy"
        pattern="[a-zA-Z0-9_]{3,20}"
        hint={a.usernameHint}
        required
      />
      <Input label={a.email} name="email" type="email" autoComplete="email" placeholder={a.emailPlaceholder} required />
      <Input
        label={a.password}
        name="password"
        type="password"
        autoComplete="new-password"
        minLength={8}
        hint={a.passwordHint}
        required
      />
      <Status state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? a.creating : a.createAccount}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(requestPasswordReset, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <Input label={a.email} name="email" type="email" autoComplete="email" required />
      <Status state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? a.sending : a.sendReset}
      </Button>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState(updatePassword, undefined);
  return (
    <form action={action} className="flex flex-col gap-4">
      <Input label={a.newPassword} name="password" type="password" autoComplete="new-password" minLength={8} required />
      <Status state={state} />
      <Button type="submit" disabled={pending} className="w-full">
        {pending ? t.common.saving : a.savePassword}
      </Button>
    </form>
  );
}
