import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { WhatsappButton } from "@/components/atdb/WhatsappButton";

/**
 * Dev fixture for visually regressing the icon-only WhatsApp CTA variants.
 * Renders hero, drawer, cta, and ctaDark side-by-side on both light and
 * dark surfaces so dimensions, halo, shimmer sweep, and focus/active
 * states can be inspected without hunting across real pages.
 */
export const Route = createFileRoute("/_dev/whatsapp-fixture")({
  component: WhatsappFixture,
});

const HREF = "https://wa.me/8801712106242";

function Cell({ label, surface, children }: { label: string; surface: "light" | "dark"; children: React.ReactNode }) {
  return (
    <div
      className={`flex flex-col items-center gap-3 rounded-md p-6 ${
        surface === "dark" ? "bg-iron-deep text-white" : "bg-white text-iron-deep"
      } border border-black/10`}
    >
      <span className="text-xs font-mono uppercase tracking-wider opacity-70">{label}</span>
      {children}
    </div>
  );
}

function WhatsappFixture() {
  return (
    <div className="mx-auto max-w-5xl space-y-8 p-8">
      <header>
        <h1 className="text-2xl font-bold">WhatsApp CTA — Visual Regression Fixture</h1>
        <p className="text-sm text-muted-foreground">
          Hover any button to see halo + shimmer. Tab through to verify the focus ring. Click to confirm tap compress.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Cell label="hero (56)" surface="light">
          <WhatsappButton href={HREF} variant="hero" ariaLabel="Hero" />
        </Cell>
        <Cell label="cta (48)" surface="light">
          <WhatsappButton href={HREF} variant="cta" ariaLabel="CTA" />
        </Cell>
        <Cell label="drawer (48)" surface="light">
          <WhatsappButton href={HREF} variant="drawer" ariaLabel="Drawer" />
        </Cell>
        <Cell label="ctaDark (48)" surface="dark">
          <WhatsappButton href={HREF} variant="ctaDark" ariaLabel="CTA Dark" />
        </Cell>
      </section>

      <section className="rounded-md border border-dashed p-4 text-xs font-mono text-muted-foreground">
        <p>Expected dimensions: hero 56×56 px · cta/drawer/ctaDark 48×48 px</p>
        <p>Hover: y -2, scale 1.05, halo opacity 0.8, glyph rotate 8°, shimmer sweeps L→R</p>
        <p>Tap: scale 0.94 (framer) + active:scale-95 active:brightness-95</p>
        <p>Focus-visible: ring-2 ring-whatsapp ring-offset-2</p>
      </section>
    </div>
  );
}
