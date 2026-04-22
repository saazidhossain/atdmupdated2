import { useEffect, useState } from "react";
import { Sparkles, ZapOff, Cog } from "lucide-react";
import { getMotionPref, setMotionPref, type MotionPref } from "@/hooks/use-reduced-motion";

/**
 * Floating motion-preview toggle.
 *
 * Three states cycle on click:
 *   System  — defer to OS prefers-reduced-motion (default)
 *   Full    — force decorative motion ON
 *   Reduced — force decorative motion OFF
 *
 * Mounting policy:
 *   - Renders only on lovable.app preview/dev hosts and localhost.
 *   - Production custom domains never see it (zero shipped surface area).
 *   - Anyone who wants to keep it on prod can add ?motion=show to bypass the host gate.
 *
 * Persists via the same `atdb:motion` localStorage key the useReducedMotion
 * hook reads, so toggling here propagates to every motion utility instantly.
 */
function shouldRender(): boolean {
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  const params = new URLSearchParams(window.location.search);
  if (params.get("motion") === "show") return true;
  return (
    host === "localhost" ||
    host === "127.0.0.1" ||
    host.endsWith(".lovable.app") ||
    host.endsWith(".lovableproject.com")
  );
}

const ORDER: MotionPref[] = ["system", "full", "reduced"];
const META: Record<
  MotionPref,
  { label: string; hint: string; icon: typeof Cog; ring: string }
> = {
  system:  { label: "System",  hint: "Follow OS",        icon: Cog,      ring: "ring-iron/30"   },
  full:    { label: "Full",    hint: "All motion on",    icon: Sparkles, ring: "ring-safety/60" },
  reduced: { label: "Reduced", hint: "Decor disabled",   icon: ZapOff,   ring: "ring-bronze-glow/60" },
};

export function MotionToggle() {
  const [mounted, setMounted] = useState(false);
  const [pref, setPref] = useState<MotionPref>("system");

  useEffect(() => {
    if (!shouldRender()) return;
    setMounted(true);
    setPref(getMotionPref());
  }, []);

  if (!mounted) return null;

  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
    setMotionPref(next);
    setPref(next);
  };

  const m = META[pref];
  const Icon = m.icon;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Motion preference: ${m.label}. Click to cycle.`}
      title={`Motion: ${m.label} — ${m.hint} (click to cycle)`}
      className={`atdb-motion-toggle fixed bottom-4 left-4 z-[60] inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/80 px-3 py-2 text-xs font-semibold text-iron shadow-card backdrop-blur-md backdrop-saturate-150 ring-2 ring-offset-2 ring-offset-background transition-all hover:-translate-y-0.5 hover:bg-white ${m.ring}`}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
      <span className="font-display uppercase tracking-[0.14em]">{m.label}</span>
    </button>
  );
}
