import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <h2 className="font-display text-h1">
        Forgot it? No stress <span aria-hidden>🔑</span>
      </h2>
      <p className="mt-2 mb-6 text-body-m text-ink-soft">We&apos;ll email you a link to pick a new password.</p>
      <ForgotPasswordForm />
      <p className="mt-6 text-body-m text-ink-soft">
        <Link href="/login" className="font-bold text-violet hover:underline">
          ← Back to sign in
        </Link>
      </p>
    </>
  );
}
