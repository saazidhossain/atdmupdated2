import type { ReactNode } from "react";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WhatsappFab } from "./WhatsappFab";
import { CartDrawer } from "./CartDrawer";
import { BackToTop } from "./BackToTop";
import { MotionToggle } from "./MotionToggle";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsappFab />
      <BackToTop />
      <CartDrawer />
      {/* Dev/preview-only motion preview toggle. Self-gates by hostname. */}
      <MotionToggle />
    </div>
  );
}
