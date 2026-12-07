import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/AuthForms";
import { GoogleButton, OrDivider } from "@/components/auth/GoogleButton";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.auth.signupMeta };

export default function SignUpPage() {
  return (
    <>
      <h2 className="font-display text-h1">
        {t.auth.signupTitle} <span aria-hidden>🚀</span>
      </h2>
      <p className="mt-2 mb-6 text-body-m text-ink-soft">{t.auth.signupSubtitle}</p>
      <GoogleButton />
      <OrDivider />
      <SignUpForm />
      <p className="mt-6 text-body-m text-ink-soft">
        {t.auth.haveAccount}{" "}
        <Link href="/login" className="font-bold text-violet hover:underline">
          {t.auth.signInLink}
        </Link>
      </p>
    </>
  );
}
