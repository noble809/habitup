import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth/AuthForms";
import { GoogleButton, OrDivider } from "@/components/auth/GoogleButton";

export const metadata: Metadata = { title: "Create an account" };

export default function SignUpPage() {
  return (
    <>
      <h2 className="font-display text-h1">
        Let&apos;s get going <span aria-hidden>🚀</span>
      </h2>
      <p className="mt-2 mb-6 text-body-m text-ink-soft">Your first streak starts today.</p>
      <GoogleButton />
      <OrDivider />
      <SignUpForm />
      <p className="mt-6 text-body-m text-ink-soft">
        Already have an account?{" "}
        <Link href="/login" className="font-bold text-violet hover:underline">
          Sign in
        </Link>
      </p>
    </>
  );
}
