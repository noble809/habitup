import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.auth.forgotMeta };

export default function ForgotPasswordPage() {
  return (
    <>
      <h2 className="font-display text-h1">
        {t.auth.forgotTitle} <span aria-hidden>🔑</span>
      </h2>
      <p className="mt-2 mb-6 text-body-m text-ink-soft">{t.auth.forgotSubtitle}</p>
      <ForgotPasswordForm />
      <p className="mt-6 text-body-m text-ink-soft">
        <Link href="/login" className="font-bold text-violet hover:underline">
          {t.auth.backToSignIn}
        </Link>
      </p>
    </>
  );
}
