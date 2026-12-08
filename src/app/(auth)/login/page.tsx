import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/auth/AuthForms";
import { GoogleButton, OrDivider } from "@/components/auth/GoogleButton";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.auth.loginMeta };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const failed = typeof params.error === "string";
  const badLink = params.error === "link";
  const confirmed = params.notice === "confirmed";
  return (
    <>
      <h2 className="font-display text-h1">
        {t.auth.loginTitle} <span aria-hidden>👋</span>
      </h2>
      <p className="mt-2 mb-6 text-body-m text-ink-soft">{t.auth.loginSubtitle}</p>
      {confirmed && !failed && (
        <p role="status" className="mb-4 rounded-md border-2 border-ink bg-lime-soft px-4 py-2 text-label">
          {t.auth.emailConfirmed}
        </p>
      )}
      {failed && (
        <p role="alert" className="mb-4 rounded-md border-2 border-ink bg-pink-soft px-4 py-2 text-label">
          {badLink ? t.auth.badLink : t.auth.signInFailed}
        </p>
      )}
      <GoogleButton next={next} />
      <OrDivider />
      <SignInForm next={next} />
      <p className="mt-6 text-body-m text-ink-soft">
        {t.auth.newHere}{" "}
        <Link href="/signup" className="font-bold text-violet hover:underline">
          {t.auth.createAccountLink}
        </Link>
      </p>
    </>
  );
}
