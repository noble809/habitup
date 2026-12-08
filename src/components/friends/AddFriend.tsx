"use client";

import { useActionState, useRef, useState } from "react";
import { sendFriendRequest, type FriendRequestState } from "@/app/(app)/friends/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";

const f = t.friends;
const idle: FriendRequestState = { status: "idle" };

/**
 * "Ajouter quelqu'un" + "Inviter". Always shown on desktop; on mobile it sits
 * behind the round "+" button from M05.
 */
export function AddFriend() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const [state, formAction, pending] = useActionState(async (prev: FriendRequestState, data: FormData) => {
    const next = await sendFriendRequest(prev, data);
    if (next.status === "ok") setValue("");
    return next;
  }, idle);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setOpen((o) => !o);
          if (!open) setTimeout(() => inputRef.current?.focus(), 0);
        }}
        aria-expanded={open}
        aria-controls="add-friend"
        aria-label={open ? f.closeAdd : f.openAdd}
        className="pop-press inline-flex size-12 shrink-0 items-center justify-center rounded-pill border-2 border-ink bg-violet font-display text-h2 text-white shadow-pop-sm md:hidden"
      >
        <span aria-hidden className={cn("transition-transform motion-reduce:transition-none", open && "rotate-45")}>
          +
        </span>
      </button>

      <form
        id="add-friend"
        action={formAction}
        className={cn("w-full flex-col gap-2 md:flex md:w-auto", open ? "flex" : "hidden")}
      >
        <div className="flex items-start gap-3">
          <Input
            ref={inputRef}
            name="handle"
            label={f.addLabel}
            placeholder={f.addPlaceholder}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            value={value}
            onChange={(e) => setValue(e.target.value)}
            error={state.status === "error" ? state.error : undefined}
            hint={state.status === "error" || state.status === "ok" ? undefined : f.addHint}
            className="min-w-0 flex-1 md:w-70"
          />
          <Button type="submit" disabled={pending} className="mt-[26px] shrink-0">
            {pending ? f.inviting : f.invite}
          </Button>
        </div>
        <p role="status" className={cn("text-label text-ink", state.status !== "ok" && "sr-only")}>
          {state.status === "ok" ? state.message : ""}
        </p>
      </form>
    </>
  );
}
