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


type Report = {
  label: string;
  buttonW: number;
  buttonH: number;
  glyphCx: number;
  glyphCy: number;
  buttonCx: number;
  buttonCy: number;
  dx: number;
  dy: number;
  ok: boolean;
};

function MeasureCell({
  label,
  surface,
  children,
  onReport,
}: {
  label: string;
  surface: "light" | "dark";
  children: React.ReactNode;
  onReport: (r: Report) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const button = root.querySelector("a") as HTMLElement | null;
    const glyph = root.querySelector("svg") as SVGElement | null;
    if (!button || !glyph) return;
    const b = button.getBoundingClientRect();
    const g = glyph.getBoundingClientRect();
    const buttonCx = b.left + b.width / 2;
    const buttonCy = b.top + b.height / 2;
    const glyphCx = g.left + g.width / 2;
    const glyphCy = g.top + g.height / 2;
    const dx = +(glyphCx - buttonCx).toFixed(2);
    const dy = +(glyphCy - buttonCy).toFixed(2);
    onReport({
      label,
      buttonW: Math.round(b.width),
      buttonH: Math.round(b.height),
      glyphCx: +glyphCx.toFixed(1),
      glyphCy: +glyphCy.toFixed(1),
      buttonCx: +buttonCx.toFixed(1),
      buttonCy: +buttonCy.toFixed(1),
      dx,
      dy,
      ok: Math.abs(dx) < 1 && Math.abs(dy) < 1,
    });
  }, [label, onReport]);

  return (
    <div
      ref={ref}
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
  const [reports, setReports] = useState<Report[]>([]);
  const push = (r: Report) =>
    setReports((prev) => (prev.find((p) => p.label === r.label) ? prev : [...prev, r]));

  return (
    <div className="mx-auto max-w-5xl space-y-8 p-8">
      <header>
        <h1 className="text-2xl font-bold">WhatsApp CTA — Visual Regression Fixture</h1>
        <p className="text-sm text-muted-foreground">
          Hover any button to see halo + shimmer. Tab through to verify the focus ring. Click to confirm tap compress.
        </p>
      </header>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <MeasureCell label="hero (56)" surface="light" onReport={push}>
          <WhatsappButton href={HREF} variant="hero" ariaLabel="Hero" />
        </MeasureCell>
        <MeasureCell label="cta (48)" surface="light" onReport={push}>
          <WhatsappButton href={HREF} variant="cta" ariaLabel="CTA" />
        </MeasureCell>
        <MeasureCell label="drawer (48)" surface="light" onReport={push}>
          <WhatsappButton href={HREF} variant="drawer" ariaLabel="Drawer" />
        </MeasureCell>
        <MeasureCell label="ctaDark (48)" surface="dark" onReport={push}>
          <WhatsappButton href={HREF} variant="ctaDark" ariaLabel="CTA Dark" />
        </MeasureCell>
      </section>

      <h2 className="text-lg font-semibold">In-context layout stress tests</h2>
      <p className="text-xs text-muted-foreground -mt-6">
        Each row embeds the icon button inside the same flex/grid pattern used on its real page,
        with deliberately long sibling content. The measured size must remain 56×56 / 48×48 — any
        other value means a flex parent has compressed the button (missing <code>shrink-0</code>).
      </p>

      <section className="space-y-4">
        {/* Hero row — narrow column with long heading + button */}
        <MeasureCell label="hero in tight flex row" surface="dark" onReport={push}>
          <div className="flex w-full max-w-xs items-center gap-3">
            <p className="flex-1 text-sm leading-tight">
              Bangladesh's premier heavy equipment rental partner with the longest service record.
            </p>
            <WhatsappButton href={HREF} variant="hero" ariaLabel="Hero in flex" />
          </div>
        </MeasureCell>

        {/* Drawer footer — full-width row with growing label + button */}
        <MeasureCell label="drawer in footer flex" surface="light" onReport={push}>
          <div className="flex w-full items-center justify-between gap-3 rounded-sm border border-black/10 p-3">
            <span className="flex-1 truncate text-sm font-semibold">
              Subtotal · 12 items selected for quotation request
            </span>
            <WhatsappButton href={HREF} variant="drawer" ariaLabel="Drawer in footer" />
          </div>
        </MeasureCell>

        {/* Header pill row — many siblings competing for space */}
        <MeasureCell label="cta in dense header flex" surface="light" onReport={push}>
          <div className="flex w-full items-center gap-2 overflow-hidden">
            <span className="rounded-sm border border-black/10 px-3 py-2 text-xs">Cart</span>
            <span className="rounded-sm border border-black/10 px-3 py-2 text-xs">EN / বাং</span>
            <span className="rounded-sm border border-black/10 px-3 py-2 text-xs">Facebook</span>
            <span className="rounded-sm border border-black/10 px-3 py-2 text-xs">Phone</span>
            <span className="rounded-sm border border-black/10 px-3 py-2 text-xs">Email</span>
            <WhatsappButton href={HREF} variant="cta" ariaLabel="CTA in header" />
          </div>
        </MeasureCell>

        {/* CTA dark in narrow grid cell */}
        <MeasureCell label="ctaDark in narrow grid cell" surface="dark" onReport={push}>
          <div className="grid w-full grid-cols-[1fr_auto] items-center gap-2">
            <p className="truncate text-sm">A very long contact line that should not squeeze the button</p>
            <WhatsappButton href={HREF} variant="ctaDark" ariaLabel="CTA Dark in grid" />
          </div>
        </MeasureCell>
      </section>

      <section
        data-testid="centering-report"
        className="rounded-md border border-dashed p-4 text-xs font-mono"
      >
        <p className="mb-2 font-semibold">
          Centering report (PASS = |dx| &lt; 1px and |dy| &lt; 1px)
        </p>
        <table className="w-full text-left">
          <thead className="text-muted-foreground">
            <tr>
              <th className="py-1 pr-3">variant</th>
              <th className="py-1 pr-3">size</th>
              <th className="py-1 pr-3">dx</th>
              <th className="py-1 pr-3">dy</th>
              <th className="py-1">status</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.label}>
                <td className="py-1 pr-3">{r.label}</td>
                <td className="py-1 pr-3">
                  {r.buttonW}×{r.buttonH}
                </td>
                <td className="py-1 pr-3">{r.dx}</td>
                <td className="py-1 pr-3">{r.dy}</td>
                <td className={`py-1 ${r.ok ? "text-emerald-600" : "text-red-600"}`}>
                  {r.ok ? "PASS" : "FAIL"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
