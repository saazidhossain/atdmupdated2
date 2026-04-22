import { useEffect, useRef } from "react";
import { useReducedMotion } from "./use-reduced-motion";

/**
 * Lightweight scroll-parallax hook.
 *
 * Why not framer-motion's useScroll/useTransform here?
 *   - framer-motion is fine for a one-off hero, but for multiple sections
 *     it's overkill: each instance subscribes its own scroll listener and
 *     re-renders React on every frame.
 *   - This hook uses a single passive scroll listener per consumer, drives
 *     transforms via a CSS variable (no React re-render), is rAF-throttled,
 *     and pauses entirely when the section is off-screen via
 *     IntersectionObserver.
 *
 * Usage:
 *   const ref = useParallax<HTMLDivElement>({ speed: 0.18 });
 *   <div ref={ref} style={{ transform: "translate3d(0, var(--atdb-parallax-y, 0), 0)" }} />
 *
 * Speed semantics:
 *   y = (sectionTop - scrollY) * speed
 *   - positive speed → element moves opposite to scroll (classic parallax)
 *   - 0.1–0.25 reads as "subtle"; >0.4 starts to feel gimmicky
 *
 * Reduced-motion:
 *   When useReducedMotion() is true, the hook clears the CSS variable and
 *   disconnects all listeners — there is zero ongoing cost.
 */
export function useParallax<T extends HTMLElement>(opts: {
  speed?: number;
  /** Maximum absolute translation in pixels (clamps wild values on long pages). */
  max?: number;
} = {}) {
  const { speed = 0.18, max = 120 } = opts;
  const ref = useRef<T | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      el.style.setProperty("--atdb-parallax-y", "0px");
      return;
    }

    let inView = false;
    let frame = 0;
    let baseTop = 0;

    const measure = () => {
      const rect = el.getBoundingClientRect();
      baseTop = rect.top + window.scrollY;
    };

    const update = () => {
      frame = 0;
      // Anchor the parallax around the section's center hitting the viewport
      // center. This keeps the offset near 0 when the user is reading the
      // section and grows as they scroll past it.
      const center = baseTop + el.offsetHeight / 2;
      const viewportCenter = window.scrollY + window.innerHeight / 2;
      const raw = (viewportCenter - center) * speed;
      const clamped = Math.max(-max, Math.min(max, raw));
      el.style.setProperty("--atdb-parallax-y", `${clamped.toFixed(2)}px`);
    };

    const onScroll = () => {
      if (!inView || frame) return;
      frame = requestAnimationFrame(update);
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.isIntersecting;
          if (inView) {
            measure();
            update();
          }
        }
      },
      { rootMargin: "200px 0px" },
    );

    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    update();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      if (frame) cancelAnimationFrame(frame);
      el.style.removeProperty("--atdb-parallax-y");
    };
  }, [speed, max, reduced]);

  return ref;
}
