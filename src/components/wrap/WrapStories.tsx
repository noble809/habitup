"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import type { WrapPageData } from "@/lib/weekly-wrap";
import { formatWeekRange } from "@/lib/dates";
import { Button } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { t } from "@/lib/i18n";
import { CountUp } from "./CountUp";
import { DayChart } from "./DayChart";
import { Leaderboard } from "./Leaderboard";
import { NeedsLove } from "./NeedsLove";
import { ShareWrapButton } from "./ShareWrapButton";

const w = t.wrap;
const s = w.story;

const MOBILE = "(max-width: 767px)";

function subscribeMobile(onChange: () => void) {
  const mq = window.matchMedia(MOBILE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
/** True on phones. False on the server and on first hydration, so markup matches. */
function useIsMobile() {
  return useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia(MOBILE).matches,
    () => false,
  );
}

/** A sticker that drops in with a slight rotation (design.md §5 "Wrap story"). */
function Sticker({ children, rotate, className }: { children: ReactNode; rotate: number; className?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -24, rotate: rotate * 2 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.25 }}
      className={cn("rounded-lg border-2 border-ink shadow-pop-md", className)}
    >
      {children}
    </motion.div>
  );
}

/**
 * Full-screen story version of the wrap for phones (Figma M06). Opens by
 * itself on small screens; closing it shows the regular page underneath.
 * Moves with Next/Previous, arrow keys or a horizontal swipe — no auto-advance,
 * so everyone reads at their own pace.
 */
export function WrapStories({ data }: { data: WrapPageData }) {
  const { wrap, leaderboard } = data;
  const isMobile = useIsMobile();
  // "auto": opens by itself on phones the first time; then the user decides.
  const [mode, setMode] = useState<"auto" | "open" | "closed">("auto");
  const open = isMobile && wrap.habitCount > 0 && mode !== "closed";
  const [index, setIndex] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const swipeX = useRef<number | null>(null);
  const range = formatWeekRange(wrap.start, wrap.end);
  const delta = wrap.checkIns - wrap.lastWeek;

  const stories: { bg: string; body: ReactNode }[] = [
    {
      bg: "bg-violet text-white",
      body: (
        <>
          <p className="text-caps uppercase">{s.checkedIn}</p>
          <div className="flex items-center justify-between gap-4">
            <CountUp value={wrap.checkIns} className="font-display text-display-2xl tabular-nums" />
            {wrap.lastWeek > 0 && delta !== 0 && (
              <Sticker rotate={-6} className="bg-flame px-4 py-2 text-center text-white">
                <p className="font-display text-h1">{delta > 0 ? `+${delta}` : delta}</p>
                <p className="text-caps uppercase">{w.checkIns.vsLastWeek}</p>
              </Sticker>
            )}
          </div>
          <p className="mt-4 font-display text-h1">
            {s.times()}
            {wrap.bestWeekEver && <> {s.bestWeek}</>}
          </p>
          <Sticker rotate={-3} className="mt-10 w-60 bg-white p-3 text-ink">
            <DayChart days={wrap.days} size="sm" />
          </Sticker>
        </>
      ),
    },
    {
      bg: "bg-flame text-white",
      body: (
        <>
          <p className="text-caps uppercase">{w.streak.label}</p>
          <p aria-hidden className="mt-4 text-display-xl">
            🔥
          </p>
          {wrap.longestStreak ? (
            <>
              <p className="mt-4 font-display text-display-xl">
                {w.streak.value(wrap.longestStreak.count, wrap.longestStreak.weekly)}
              </p>
              <p className="mt-3 font-display text-h2">
                <span aria-hidden>{wrap.longestStreak.emoji}</span> {w.streak.text(wrap.longestStreak.name)}
              </p>
            </>
          ) : (
            <p className="mt-4 font-display text-h2">{w.streak.none}</p>
          )}
        </>
      ),
    },
    {
      bg: "bg-lime text-ink",
      body: (
        <>
          <p className="text-caps uppercase">{w.consistent.label}</p>
          <p aria-hidden className="mt-4 text-display-xl">
            {wrap.mostConsistent?.emoji ?? "🌱"}
          </p>
          {wrap.mostConsistent ? (
            <>
              <p className="mt-4 font-display text-display-xl tabular-nums">
                {wrap.mostConsistent.done} / {wrap.mostConsistent.due}
              </p>
              <p className="mt-3 font-display text-h2">
                {w.consistent.text(wrap.mostConsistent.name, wrap.mostConsistent.done, wrap.mostConsistent.due)}
              </p>
            </>
          ) : (
            <p className="mt-4 font-display text-h2">{w.consistent.none}</p>
          )}
        </>
      ),
    },
    {
      bg: "bg-sky-soft text-ink",
      body: (
        <div className="flex flex-col gap-5 text-ink">
          <div className="rounded-card border-2 border-ink bg-white p-4 shadow-pop-md">
            <h2 className="mb-3 font-display text-h3">{w.days.title}</h2>
            <DayChart days={wrap.days} />
          </div>
          <NeedsLove habit={wrap.needsLove} />
        </div>
      ),
    },
    {
      bg: "bg-sun text-ink",
      body: <Leaderboard entries={leaderboard} />,
    },
  ];
  const last = stories.length - 1;

  const close = useCallback(() => {
    setMode("closed");
    openerRef.current?.focus();
  }, []);
  const go = useCallback((d: number) => setIndex((i) => Math.min(last, Math.max(0, i + d))), [last]);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, go]);

  if (wrap.habitCount === 0) return null;

  const story = stories[index];

  return (
    <>
      <Button
        ref={openerRef}
        variant="lime"
        onClick={() => {
          setIndex(0);
          setMode("open");
        }}
        className="w-full md:hidden"
      >
        <span aria-hidden>▶</span> {s.open}
      </Button>

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${w.metaTitle} · ${range}`}
          className={cn(
            "fixed inset-0 z-50 flex flex-col overflow-hidden px-4 pt-[max(env(safe-area-inset-top),12px)] pb-[max(env(safe-area-inset-bottom),16px)] transition-colors md:hidden",
            story.bg,
          )}
          onPointerDown={(e) => (swipeX.current = e.clientX)}
          onPointerUp={(e) => {
            if (swipeX.current === null) return;
            const dx = e.clientX - swipeX.current;
            swipeX.current = null;
            if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1);
          }}
        >
          {/* Colour blobs (Figma M06). */}
          <span aria-hidden className="pointer-events-none absolute -top-16 -left-24 size-52 rounded-pill bg-pink opacity-80" />
          <span aria-hidden className="pointer-events-none absolute -right-24 -bottom-24 size-80 rounded-pill border-2 border-ink bg-lime" />

          <div className="relative flex gap-1.5" aria-hidden>
            {stories.map((_, i) => (
              <span
                key={i}
                className={cn("h-1.5 flex-1 rounded-pill", i <= index ? "bg-current" : "bg-current opacity-30")}
              />
            ))}
          </div>
          <div className="relative mt-2 flex items-center justify-between">
            <p className="text-label">
              <span aria-hidden>🎁</span> {s.kicker(range)}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label={s.close}
              className="-mr-2 flex size-12 items-center justify-center rounded-pill text-h2"
            >
              <span aria-hidden>✕</span>
            </button>
          </div>
          <p className="sr-only" aria-live="polite">
            {s.position(index + 1, stories.length)}
          </p>

          <AnimatePresence mode="wait">
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.2 }}
              className="relative mt-8 flex-1 overflow-y-auto"
            >
              {story.body}
            </motion.div>
          </AnimatePresence>

          {index === 0 && <p className="relative mb-3 text-center text-label">{s.hint}</p>}
          <div className="relative flex items-start gap-2.5">
            {index > 0 && (
              <Button variant="secondary" onClick={() => go(-1)} aria-label={s.prev} className="px-4">
                <span aria-hidden>←</span>
              </Button>
            )}
            <ShareWrapButton week={wrap.start} variant="secondary" short full />
            <Button
              variant="lime"
              onClick={() => (index === last ? close() : go(1))}
              className="flex-1"
            >
              {index === last ? s.done : s.next} <span aria-hidden>→</span>
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
