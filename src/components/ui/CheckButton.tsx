"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "./cn";

type CheckButtonProps = {
  done: boolean;
  label: string;
  onCheck: (el: HTMLButtonElement) => void;
  className?: string;
};

/** 48px main check-in target. To do = white circle, Done = lime + ✓. */
export function CheckButton({ done, label, onCheck, className }: CheckButtonProps) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      role="checkbox"
      aria-checked={done}
      aria-label={label}
      onClick={(e) => onCheck(e.currentTarget)}
      animate={done && !reduce ? { scale: [0.85, 1.15, 1] } : { scale: 1 }}
      transition={{ type: "spring", duration: 0.45, bounce: 0.5 }}
      whileTap={reduce ? undefined : { scale: 0.9 }}
      className={cn(
        "inline-flex size-12 shrink-0 cursor-pointer items-center justify-center rounded-pill border-[2.5px] border-ink transition-colors",
        done ? "bg-lime shadow-pop-sm" : "bg-white hover:bg-lime-soft",
        className,
      )}
    >
      <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden className={done ? "" : "opacity-0"}>
        <path d="M4.5 10.5l3.5 3.5 7.5-8" stroke="var(--color-ink)" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </motion.button>
  );
}
