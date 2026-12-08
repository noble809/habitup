import type { Metadata } from "next";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Logo } from "@/components/ui/Logo";
import { t } from "@/lib/i18n";

export const metadata: Metadata = { title: t.reminders.unsubscribed.title, robots: { index: false } };

const u = t.reminders.unsubscribed;

/** Landing page for the "stop reminders" link in emails. Works signed out. */
export default async function UnsubscribePage({ searchParams }: PageProps<"/unsubscribe">) {
  const { u: userId, t: token, status } = await searchParams;
  const done = status === "done";
  const valid = typeof userId === "string" && typeof token === "string";
  const action = valid
    ? `/api/reminders/unsubscribe?u=${encodeURIComponent(userId)}&t=${encodeURIComponent(token)}`
    : null;

  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center gap-6 p-6 text-center">
      <Logo />
      <div className="w-full rounded-card border-2 border-ink bg-white p-6 shadow-pop-md md:p-8">
        <p aria-hidden className="text-display-l">
          {done ? "🔕" : "⏰"}
        </p>
        <h1 className="mt-2 font-display text-h2">{done ? u.title : t.reminderEmail.unsubscribe}</h1>
        {done ? (
          <p className="mt-2 text-body-m text-ink-soft">{u.body}</p>
        ) : action && status !== "invalid" ? (
          <form method="post" action={action} className="mt-5">
            <Button type="submit" variant="primary" className="w-full">
              {t.reminderEmail.unsubscribe}
            </Button>
          </form>
        ) : (
          <p className="mt-2 text-body-m text-ink-soft">{u.invalid}</p>
        )}
        <ButtonLink href="/reminders" variant="ghost" className="mt-3 w-full">
          {u.back}
        </ButtonLink>
      </div>
    </main>
  );
}
