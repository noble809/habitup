/** Decorative confetti burst from an element. Skipped for reduced motion. */
export async function burstFrom(el: HTMLElement) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { default: confetti } = await import("canvas-confetti");
  const rect = el.getBoundingClientRect();
  const styles = getComputedStyle(document.documentElement);
  const colors = ["--color-lime", "--color-violet", "--color-flame", "--color-pink", "--color-sky", "--color-sun"]
    .map((v) => styles.getPropertyValue(v).trim())
    .filter(Boolean);
  void confetti({
    particleCount: 40,
    spread: 70,
    startVelocity: 28,
    scalar: 0.8,
    ticks: 120,
    colors,
    disableForReducedMotion: true,
    origin: {
      x: (rect.left + rect.width / 2) / window.innerWidth,
      y: (rect.top + rect.height / 2) / window.innerHeight,
    },
  });
}
