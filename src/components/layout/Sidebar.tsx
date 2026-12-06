import Link from "next/link";
import { signOut } from "@/app/(auth)/actions";
import type { CurrentProfile } from "@/lib/auth";
import { Avatar } from "@/components/ui/Avatar";
import { Logo } from "@/components/ui/Logo";
import { NAV } from "./nav";
import { NavItem } from "./NavItem";

export function Sidebar({ profile, topStreak }: { profile: CurrentProfile; topStreak: number }) {
  const name = profile.display_name ?? profile.username;
  return (
    <aside className="sticky top-0 hidden h-dvh w-[264px] shrink-0 flex-col border-r-2 border-ink bg-white px-6 pt-8 pb-6 md:flex">
      <Link href="/" aria-label="HabitUp home" className="w-fit">
        <Logo />
      </Link>

      <nav aria-label="Main" className="mt-8">
        <ul className="flex flex-col gap-1.5">
          {NAV.map((item) => (
            <li key={item.href}>
              <NavItem item={item} />
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto flex flex-col gap-6">
        <div className="rounded-lg border-2 border-ink bg-flame p-4 text-white shadow-pop-md">
          <p className="font-display text-h2">
            <span aria-hidden className={topStreak > 0 ? "inline-block motion-safe:animate-flicker" : "inline-block"}>
              🔥
            </span>{" "}
            {topStreak} {topStreak === 1 ? "day" : "days"}
          </p>
          <p className="mt-1 text-label">
            {topStreak > 0 ? "Your longest streak right now. Keep the chain going!" : "Check in today to light your first flame."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Avatar name={name} color={profile.avatar_color} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body-m font-bold">{name}</p>
            <p className="truncate text-label font-normal text-ink-soft">@{profile.username}</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="min-h-11 rounded-pill px-3 text-label text-ink-soft hover:bg-cream hover:text-ink"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
