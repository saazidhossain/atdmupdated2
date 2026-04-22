import { useEffect, type ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WhatsappFab } from "./WhatsappFab";
import { CartDrawer } from "./CartDrawer";
import { BackToTop } from "./BackToTop";
import { useShimmerEnabled } from "@/hooks/use-reduced-motion";

/**
 * Mounts the global `body[data-shimmer]` mirror that pure-CSS skeleton
 * surfaces read from. Previously this side-effect was owned by the
 * ShimmerToggle UI; that chip has been removed, but the data attribute is
 * still required so we register it once at the layout level.
 */
function ShimmerMirror() {
  useShimmerEnabled();
  return null;
}

/**
 * Strip any stale shimmer/motion preferences from a previous build that
 * exposed the in-app toggles. Without this, users who explicitly forced
 * `atdb:shimmer="off"` or `atdb:motion="reduced"` would be locked into
 * those states with no UI to undo it. Falling back to "auto"/"system"
 * means the experience defers to OS prefers-reduced-motion as designed.
 */
function PurgeStalePrefs() {
  useEffect(() => {
    try {
      window.localStorage.removeItem("atdb:shimmer");
      window.localStorage.removeItem("atdb:motion");
      // Notify any subscribed hooks to recompute against the cleared state.
      window.dispatchEvent(new CustomEvent("atdb:shimmer-change"));
      window.dispatchEvent(new CustomEvent("atdb:motion-change"));
    } catch {
      /* localStorage unavailable — nothing to clean up. */
    }
  }, []);
  return null;
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsappFab />
      <BackToTop />
      <CartDrawer />
      <ShimmerMirror />
      <PurgeStalePrefs />
    </div>
  );
}
