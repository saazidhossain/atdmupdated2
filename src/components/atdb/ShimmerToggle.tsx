import { useEffect, useState } from "react";
import { Waves, WavesLadder, Activity } from "lucide-react";
import {
  getShimmerPref,
  setShimmerPref,
  useShimmerEnabled,
  type ShimmerPref,
} from "@/hooks/use-reduced-motion";

/**
 * User-facing shimmer toggle.
 *
 * Three states cycle on click:
 *   Auto — defer to OS prefers-reduced-motion (default)
 *   On   — force shimmer ON, even under prefers-reduced-motion (explicit opt-in)
 *   Off  — force shimmer OFF
 *
 * Why it's separate from MotionToggle:
 *   MotionToggle is a dev/preview-only diagnostic. Shimmer, by contrast, is a
 *   genuine accessibility preference that some users may want to override
 *   permanently (e.g. they have OS reduced-motion on for app animations but
 *   actively prefer the shimmer placeholder over a static block).
 *
 * Side-effect: this component also mounts the global `body[data-shimmer]`
 * attribute that pure-CSS skeletons read from, by calling useShimmerEnabled().
 */
const ORDER: ShimmerPref[] = ["auto", "on", "off"];
const META: Record<
  ShimmerPref,
  { label: string; hint: string; icon: typeof Waves; ring: string }
> = {
  auto: { label: "Auto", hint: "Follow accessibility preference", icon: Activity,    ring: "ring-iron/30" },
  on:   { label: "On",   hint: "Always show shimmer placeholders", icon: Waves,       ring: "ring-safety/60" },
  off:  { label: "Off",  hint: "Disable shimmer placeholders",     icon: WavesLadder, ring: "ring-bronze-glow/60" },
};

export function ShimmerToggle() {
  // Side effect only — this component owns the body[data-shimmer] mirror.
  useShimmerEnabled();

  const [mounted, setMounted] = useState(false);
  const [pref, setPref] = useState<ShimmerPref>("auto");

  useEffect(() => {
    setMounted(true);
    setPref(getShimmerPref());
  }, []);

  if (!mounted) return null;

  const cycle = () => {
    const next = ORDER[(ORDER.indexOf(pref) + 1) % ORDER.length];
    setShimmerPref(next);
    setPref(next);
  };

  const m = META[pref];
  const Icon = m.icon;

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Skeleton shimmer: ${m.label}. Click to cycle.`}
      title={`Shimmer: ${m.label} — ${m.hint}`}
      className={`atdb-shimmer-toggle fixed bottom-4 right-[5.5rem] z-[60] hidden items-center gap-2 rounded-full border border-white/40 bg-white/80 px-3 py-2 text-xs font-semibold text-iron shadow-card backdrop-blur-md backdrop-saturate-150 ring-2 ring-offset-2 ring-offset-background transition-all hover:-translate-y-0.5 hover:bg-white sm:inline-flex ${m.ring}`}
    >
      <Icon className="h-3.5 w-3.5" strokeWidth={2.4} />
      <span className="font-display uppercase tracking-[0.14em]">Shimmer · {m.label}</span>
    </button>
  );
}
