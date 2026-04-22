/**
 * Glass / clay loading skeletons.
 *
 * Visual language matches the .atdb-fluid-glass + .atdb-clay motion system:
 *   - Frosted card surface with the same meniscus highlight + soft clay shadow
 *   - Diagonal bronze-tinted shimmer (uses the existing atdb-shimmer keyframe)
 *   - Honors prefers-reduced-motion: shimmer collapses to a static tint, no pulse
 *
 * Three building blocks:
 *   <SkeletonGlass>      generic frosted block (for arbitrary lines/avatars)
 *   <EquipmentCardSkeleton />  drop-in placeholder matching <EquipmentCard>
 *   <LeadershipCardSkeleton /> drop-in placeholder for About leadership cards
 *
 * Plus a grid wrapper for the equipment listing initial render.
 */
import { cn } from "@/lib/utils";

interface SkeletonGlassProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Shimmer sweep on top of the frosted surface. Default true. */
  shimmer?: boolean;
}

/**
 * Frosted glass skeleton block. Uses CSS variables that the shimmer pseudo
 * picks up so we can disable the sweep via prefers-reduced-motion in one place.
 */
export function SkeletonGlass({
  className,
  shimmer = true,
  children,
  ...rest
}: SkeletonGlassProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "atdb-skeleton-glass relative overflow-hidden rounded-md",
        shimmer && "atdb-skeleton-shimmer",
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  );
}

/**
 * Skeleton matching the EquipmentCard layout — same proportions, border,
 * top safety stripe, image aspect, and footer rhythm — so the swap-in is
 * visually quiet rather than a layout jump.
 */
export function EquipmentCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      role="presentation"
      className="atdb-clay group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card border-safety-top shadow-card"
    >
      {/* Image area — matches EquipmentCard's aspect-[4/3] */}
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <SkeletonGlass className="absolute inset-0 rounded-none" />
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col gap-3 p-5">
        {/* Eyebrow chip */}
        <SkeletonGlass className="h-3 w-20 rounded-full" />
        {/* Title (2 lines) */}
        <div className="space-y-2">
          <SkeletonGlass className="h-5 w-[88%]" />
          <SkeletonGlass className="h-5 w-[62%]" />
        </div>
        {/* Spec strip */}
        <div className="mt-auto flex items-center gap-2 pt-2">
          <SkeletonGlass className="h-4 w-16 rounded-full" />
          <SkeletonGlass className="h-4 w-20 rounded-full" />
        </div>
        {/* CTA row */}
        <div className="flex items-center justify-between border-t border-border pt-4">
          <SkeletonGlass className="h-4 w-24" />
          <SkeletonGlass className="h-8 w-8 rounded-full" />
        </div>
      </div>
    </div>
  );
}

/**
 * Wraps N EquipmentCardSkeletons in the same responsive grid the live page uses.
 */
export function EquipmentGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading equipment"
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: count }).map((_, i) => (
        <EquipmentCardSkeleton key={i} />
      ))}
      <span className="sr-only">Loading equipment fleet…</span>
    </div>
  );
}

/**
 * Skeleton matching the About → Leadership card layout (gradient icon chip,
 * uppercase role line, large name line). Uses the same Values-style clay
 * card frame so the swap is seamless.
 */
export function LeadershipCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      role="presentation"
      className="atdb-clay group relative overflow-hidden rounded-md border border-border bg-card p-6 shadow-card"
    >
      {/* Icon chip — mirrors the gradient orange chip dimensions */}
      <div className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-sm border border-iron/15 bg-white/40 backdrop-blur-md">
        <SkeletonGlass className="h-7 w-7 rounded-full" shimmer={false} />
      </div>
      {/* Role */}
      <SkeletonGlass className="mt-4 h-3 w-24 rounded-full" />
      {/* Name */}
      <SkeletonGlass className="mt-2 h-6 w-[70%]" />
    </div>
  );
}

export function LeadershipGridSkeleton({ count = 2 }: { count?: number }) {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      aria-label="Loading leadership"
      className="mt-8 grid flex-1 gap-6 sm:grid-cols-2"
    >
      {Array.from({ length: count }).map((_, i) => (
        <LeadershipCardSkeleton key={i} />
      ))}
      <span className="sr-only">Loading leadership…</span>
    </div>
  );
}
