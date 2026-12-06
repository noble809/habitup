"use client";

import { MotionConfig as FramerMotionConfig } from "framer-motion";
import type { ReactNode } from "react";

/** Makes every Framer Motion animation respect prefers-reduced-motion. */
export function MotionConfig({ children }: { children: ReactNode }) {
  return <FramerMotionConfig reducedMotion="user">{children}</FramerMotionConfig>;
}
