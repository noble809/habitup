/**
 * Palette as hex, for the few places CSS variables can't reach (generated
 * images rendered by `next/og`). Keep in sync with the `@theme` block in
 * src/styles/globals.css; everywhere else, use the Tailwind tokens.
 */
export const brand = {
  ink: "#17132b",
  inkSoft: "#6b6585",
  cream: "#fff7ec",
  white: "#ffffff",
  violet: "#7b4dff",
  violetSoft: "#e9e1ff",
  lime: "#c8f55a",
  flame: "#ff6a2b",
  sky: "#4cc9ff",
  lineSoft: "#e8e1d6",
} as const;
