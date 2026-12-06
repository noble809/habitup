import type { Metadata } from "next";
import Link from "next/link";
import { SignInForm } from "@/components/auth/AuthForms";
import { GoogleButton, OrDivider } from "@/components/auth/GoogleButton";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = await searchParams;
  const next = typeof params.next === "string" ? params.next : undefined;
  const failed = typeof params.error === "string";
  return (
    <>
      <h2 className="font-display text-h1">
        Welcome back <span aria-hidden>👋</span>
      </h2>
      <p className="mt-2 mb-6 text-body-m text-ink-soft">Your streaks missed you.</p>
      {failed && (
        <p role="alert" className="mb-4 rounded-md border-2 border-ink bg-pink-soft px-4 py-2 text-label">
          That sign-in didn&apos;t go through. Give it another go?
        </p>
      )}
      <GoogleButton next={next} />
      <OrDivider />
      <SignInForm next={next} />
      <p className="mt-6 text-body-m text-ink-soft">
        New here?{" "}
        <Link href="/signup" className="font-bold text-violet hover:underline">
          Create an account
        </Link>
      </p>
    </>
  );
}
