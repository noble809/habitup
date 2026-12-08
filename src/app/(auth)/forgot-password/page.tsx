import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.auth.forgotMeta };

export default async function ForgotPasswordPage({ searchParams }: PageProps<"/forgot-password">) {
  const { error } = await searchParams;
  return (
    <>
      <h2 className="font-display text-h1">
        {t.auth.forgotTitle} <span aria-hidden>🔑</span>
      </h2>
      <p className="mt-2 mb-6 text-body-m text-ink-soft">{t.auth.forgotSubtitle}</p>
      {error === "link" && (
        <p role="alert" className="mb-4 rounded-md border-2 border-ink bg-pink-soft px-4 py-2 text-label">
          {t.auth.resetLinkBad}
        </p>
      )}
      <ForgotPasswordForm />
      <p className="mt-6 text-body-m text-ink-soft">
        <Link href="/login" className="font-bold text-violet hover:underline">
          {t.auth.backToSignIn}
        </Link>
      </p>
    </>
  );
}
