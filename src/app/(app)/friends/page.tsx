import type { Metadata } from "next";
import { getCurrentProfile } from "@/lib/auth";
import { getFriendsPageData } from "@/lib/friends";
import { t } from "@/lib/i18n";
import { AddFriend } from "@/components/friends/AddFriend";
import { ActivityFeed } from "@/components/friends/ActivityFeed";
import { FriendCard } from "@/components/friends/FriendCard";
import { FriendRequest } from "@/components/friends/FriendRequest";
import { OutgoingRequests } from "@/components/friends/OutgoingRequests";

export const metadata: Metadata = { title: t.friends.title };

const f = t.friends;

export default async function FriendsPage() {
  const profile = await getCurrentProfile();
  const now = new Date();
  const data = await getFriendsPageData(profile, now);

  return (
    <>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-x-6 gap-y-4 md:mb-7">
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-h1 md:text-display-l">
            {f.title} <span aria-hidden>👯</span>
          </h1>
          <p className="mt-1 text-body-m text-ink-soft md:text-body-l">
            <span className="md:hidden">{f.subtitleShort}</span>
            <span className="max-md:hidden">{f.subtitle}</span>
          </p>
        </div>
        <AddFriend />
      </header>

      <div className="flex flex-col gap-4 md:gap-6">
        {data.incoming.map((r) => (
          <FriendRequest key={r.id} request={r} />
        ))}
        <OutgoingRequests requests={data.outgoing} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-7">
          <section aria-label={f.title} className="@container">
            {data.friends.length === 0 ? (
              <div className="rounded-card border-2 border-dashed border-ink bg-white p-6 text-center md:p-10">
                <p aria-hidden className="text-display-l">
                  👯
                </p>
                <h2 className="mt-2 font-display text-h3">{f.empty.title}</h2>
                <p className="mt-1 text-body-m text-ink-soft">{f.empty.blurb}</p>
              </div>
            ) : (
              <ul className="grid grid-cols-1 gap-4 @2xl:grid-cols-2 md:gap-5">
                {data.friends.map((friend, i) => (
                  <li
                    key={friend.id}
                    className="motion-safe:animate-stagger-in"
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <FriendCard friend={friend} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          <ActivityFeed events={data.activity} now={now} />
        </div>
      </div>
    </>
  );
}
