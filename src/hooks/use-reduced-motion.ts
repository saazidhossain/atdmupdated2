import { useEffect, useState } from "react";

/**
 * Reduced-motion source of truth.
 *
 * Combines:
 *   1. The OS / browser `prefers-reduced-motion: reduce` media query
 *   2. A user-controllable override stored in `localStorage`:
 *        atdb:motion = "system" | "reduced" | "full"
 *
 * The override exists so the in-app MotionToggle can preview the reduced
 * experience without forcing the user to flip an OS setting. When the
 * override is "system", we defer to the media query.
 *
 * Consumers should call `useReducedMotion()` and short-circuit any
 * decorative animation when it returns `true`.
 */

const STORAGE_KEY = "atdb:motion";
type MotionPref = "system" | "reduced" | "full";
const MOTION_EVT = "atdb:motion-change";

function readPref(): MotionPref {
  if (typeof window === "undefined") return "system";
  const v = window.localStorage.getItem(STORAGE_KEY);
  if (v === "reduced" || v === "full") return v;
  return "system";
}

function resolve(pref: MotionPref): boolean {
  if (typeof window === "undefined") return false;
  if (pref === "reduced") return true;
  if (pref === "full") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => resolve(readPref()));

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const recompute = () => setReduced(resolve(readPref()));

    mql.addEventListener("change", recompute);
    // Same-tab updates from MotionToggle dispatch a CustomEvent.
    window.addEventListener(MOTION_EVT, recompute);
    // Cross-tab updates fire the native storage event.
    window.addEventListener("storage", (e) => {
      if (e.key === STORAGE_KEY) recompute();
    });

    return () => {
      mql.removeEventListener("change", recompute);
      window.removeEventListener(MOTION_EVT, recompute);
    };
  }, []);

  return reduced;
}

/** Read/write helpers for the MotionToggle UI. */
export function getMotionPref(): MotionPref {
  return readPref();
}
export function setMotionPref(next: MotionPref): void {
  if (typeof window === "undefined") return;
  if (next === "system") window.localStorage.removeItem(STORAGE_KEY);
  else window.localStorage.setItem(STORAGE_KEY, next);
  window.dispatchEvent(new CustomEvent(MOTION_EVT));
}
export type { MotionPref };
