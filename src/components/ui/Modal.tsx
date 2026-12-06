"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * Route modal: centred card on desktop, bottom sheet on mobile.
 * Uses <dialog> for focus trapping and Esc-to-close.
 */
export function Modal({ children, label }: { children: ReactNode; label: string }) {
  const router = useRouter();
  const ref = useRef<HTMLDialogElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        router.back();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) router.back();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-ink/55 p-0 backdrop:bg-transparent md:flex md:items-center md:justify-center"
    >
      <motion.div
        initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", bounce: 0.25, duration: 0.4 }}
        className="absolute inset-x-0 bottom-0 max-h-[92dvh] overflow-y-auto rounded-t-[32px] border-[2.5px] border-ink bg-cream px-4 pt-3 pb-8 md:static md:w-[620px] md:max-w-[calc(100vw-32px)] md:rounded-xl md:bg-white md:p-8 md:shadow-pop-lg"
      >
        <div aria-hidden className="mx-auto mb-4 h-1.5 w-12 rounded-pill bg-ink/20 md:hidden" />
        {children}
      </motion.div>
    </dialog>
  );
}
