import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { WhatsappButton } from "@/components/atdb/WhatsappButton";

/**
 * Dev fixture for visually regressing the icon-only WhatsApp CTA variants.
 * Renders hero, drawer, cta, and ctaDark side-by-side on both light and
 * dark surfaces so dimensions, halo, shimmer sweep, and focus/active
 * states can be inspected without hunting across real pages.
 *
 * Reduced-motion mode (toggle at the top of the page):
 *   Adds `data-reduced-motion="true"` to the fixture root. A scoped CSS
 *   rule freezes any keyframe animation inside the subtree (matching the
 *   global `prefers-reduced-motion: reduce` behaviour) without flipping
 *   the user's OS setting. Each MeasureCell then re-samples the button
 *   over multiple animation frames and asserts:
 *     • bounds remain exactly 56×56 (hero) / 48×48 across frames
 *     • |dx| < 1px and |dy| < 1px across frames (no centering drift)
 *   This proves the spinning halo + ripple ring don't push the glyph
 *   off-center or leak into layout, with motion on or off.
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
  /** Max |dx|/|dy| observed across sampled frames. */
  maxDx: number;
  maxDy: number;
  /** Min/max button width across frames — must equal expected for PASS. */
  minW: number;
  maxW: number;
  minH: number;
  maxH: number;
  frames: number;
  /** Expected fixed dimension (56 or 48). */
  expected: number;
  ok: boolean;
};

/** How many animation frames to sample. ~16 frames ≈ 250ms covers ripple
 * expansion (2.4s/8 ≈ 300ms of progress) and halo rotation enough to
 * detect any subpixel drift introduced by transform animations. */
const SAMPLE_FRAMES = 16;

function MeasureCell({
  label,
  surface,
  expected,
  children,
  onReport,
  /** Bumped whenever reduced-motion toggles, forcing a re-measure. */
  resampleKey,
}: {
  label: string;
  surface: "light" | "dark";
  expected: number;
  children: React.ReactNode;
  onReport: (r: Report) => void;
  resampleKey: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const button = root.querySelector("a") as HTMLElement | null;
    const glyph = root.querySelector("svg") as SVGElement | null;
    if (!button || !glyph) return;

    let cancelled = false;
    let frame = 0;
    let maxDx = 0;
    let maxDy = 0;
    let minW = Infinity;
    let maxW = 0;
    let minH = Infinity;
    let maxH = 0;
    let lastDx = 0;
    let lastDy = 0;
    let lastBcx = 0;
    let lastBcy = 0;
    let lastGcx = 0;
    let lastGcy = 0;
    let lastBw = 0;
    let lastBh = 0;

    const sample = () => {
      if (cancelled) return;
      const b = button.getBoundingClientRect();
      const g = glyph.getBoundingClientRect();
      const buttonCx = b.left + b.width / 2;
      const buttonCy = b.top + b.height / 2;
      const glyphCx = g.left + g.width / 2;
      const glyphCy = g.top + g.height / 2;
      const dx = +(glyphCx - buttonCx).toFixed(2);
      const dy = +(glyphCy - buttonCy).toFixed(2);
      maxDx = Math.max(maxDx, Math.abs(dx));
      maxDy = Math.max(maxDy, Math.abs(dy));
      minW = Math.min(minW, b.width);
      maxW = Math.max(maxW, b.width);
      minH = Math.min(minH, b.height);
      maxH = Math.max(maxH, b.height);
      lastDx = dx;
      lastDy = dy;
      lastBcx = buttonCx;
      lastBcy = buttonCy;
      lastGcx = glyphCx;
      lastGcy = glyphCy;
      lastBw = b.width;
      lastBh = b.height;
      frame += 1;
      if (frame < SAMPLE_FRAMES) {
        requestAnimationFrame(sample);
      } else {
        const roundedMinW = Math.round(minW);
        const roundedMaxW = Math.round(maxW);
        const roundedMinH = Math.round(minH);
        const roundedMaxH = Math.round(maxH);
        onReport({
          label,
          buttonW: Math.round(lastBw),
          buttonH: Math.round(lastBh),
          glyphCx: +lastGcx.toFixed(1),
          glyphCy: +lastGcy.toFixed(1),
          buttonCx: +lastBcx.toFixed(1),
          buttonCy: +lastBcy.toFixed(1),
          dx: lastDx,
          dy: lastDy,
          maxDx: +maxDx.toFixed(2),
          maxDy: +maxDy.toFixed(2),
          minW: roundedMinW,
          maxW: roundedMaxW,
          minH: roundedMinH,
          maxH: roundedMaxH,
          frames: frame,
          expected,
          ok:
            maxDx < 1 &&
            maxDy < 1 &&
            roundedMinW === expected &&
            roundedMaxW === expected &&
            roundedMinH === expected &&
            roundedMaxH === expected,
        });
      }
    };
    requestAnimationFrame(sample);
    return () => {
      cancelled = true;
    };
  }, [label, expected, onReport, resampleKey]);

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
  const [reduced, setReduced] = useState(false);
  // Bumping this key remounts MeasureCells so they re-sample whenever
  // reduced-motion is toggled on or off.
  const [resampleKey, setResampleKey] = useState(0);

  const push = (r: Report) =>
    setReports((prev) => {
      const next = prev.filter((p) => p.label !== r.label);
      next.push(r);
      return next;
    });

  const toggleReduced = () => {
    setReports([]);
    setReduced((v) => !v);
    setResampleKey((k) => k + 1);
  };

  return (
    <div
      className="mx-auto max-w-5xl space-y-8 p-8"
      data-reduced-motion={reduced ? "true" : "false"}
    >
      {/* Scoped reduced-motion: when the toggle is on, freeze every
          keyframe animation inside the fixture subtree. Mirrors the
          global `prefers-reduced-motion: reduce` rule but doesn't
          require flipping the OS setting. */}
      <style>{`
        [data-reduced-motion="true"] *,
        [data-reduced-motion="true"] *::before,
        [data-reduced-motion="true"] *::after {
          animation-duration: 0.01ms !important;
          animation-iteration-count: 1 !important;
          transition-duration: 0.01ms !important;
        }
      `}</style>

      <header className="space-y-3">
        <h1 className="text-2xl font-bold">WhatsApp CTA — Visual Regression Fixture</h1>
        <p className="text-sm text-muted-foreground">
          Hover any button to see halo + shimmer. Tab through to verify the focus ring. Click to confirm tap compress.
        </p>
        <div className="flex items-center gap-3 rounded-md border border-dashed p-3 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={reduced}
              onChange={toggleReduced}
              className="h-4 w-4"
            />
            <span className="font-semibold">Reduced-motion mode</span>
          </label>
          <span className="text-xs text-muted-foreground">
            {reduced
              ? "Animations frozen — hero halo + ripple should hold their start frame, dimensions stay 56×56 / 48×48, |dx/dy| stay 0."
              : "Animations running — measurements sample 16 animation frames to detect drift."}
          </span>
        </div>
      </header>

      <section className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <MeasureCell label="hero (56)" surface="light" expected={56} resampleKey={resampleKey} onReport={push}>
          <WhatsappButton href={HREF} variant="hero" ariaLabel="Hero" />
        </MeasureCell>
        <MeasureCell label="cta (48)" surface="light" expected={48} resampleKey={resampleKey} onReport={push}>
          <WhatsappButton href={HREF} variant="cta" ariaLabel="CTA" />
        </MeasureCell>
        <MeasureCell label="drawer (48)" surface="light" expected={48} resampleKey={resampleKey} onReport={push}>
          <WhatsappButton href={HREF} variant="drawer" ariaLabel="Drawer" />
        </MeasureCell>
        <MeasureCell label="ctaDark (48)" surface="dark" expected={48} resampleKey={resampleKey} onReport={push}>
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
        <MeasureCell label="hero in tight flex row" surface="dark" expected={56} resampleKey={resampleKey} onReport={push}>
          <div className="flex w-full max-w-xs items-center gap-3">
            <p className="flex-1 text-sm leading-tight">
              Bangladesh's premier heavy equipment rental partner with the longest service record.
            </p>
            <WhatsappButton href={HREF} variant="hero" ariaLabel="Hero in flex" />
          </div>
        </MeasureCell>

        {/* Drawer footer — full-width row with growing label + button */}
        <MeasureCell label="drawer in footer flex" surface="light" expected={48} resampleKey={resampleKey} onReport={push}>
          <div className="flex w-full items-center justify-between gap-3 rounded-sm border border-black/10 p-3">
            <span className="flex-1 truncate text-sm font-semibold">
              Subtotal · 12 items selected for quotation request
            </span>
            <WhatsappButton href={HREF} variant="drawer" ariaLabel="Drawer in footer" />
          </div>
        </MeasureCell>

        {/* Header pill row — many siblings competing for space */}
        <MeasureCell label="cta in dense header flex" surface="light" expected={48} resampleKey={resampleKey} onReport={push}>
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
        <MeasureCell label="ctaDark in narrow grid cell" surface="dark" expected={48} resampleKey={resampleKey} onReport={push}>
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
          Centering report — sampled across {SAMPLE_FRAMES} animation frames (PASS = max|dx|&lt;1, max|dy|&lt;1, w/h locked to expected){" "}
          <span className="ml-2 rounded bg-black/5 px-2 py-0.5 uppercase tracking-wider">
            motion: {reduced ? "reduced" : "full"}
          </span>
        </p>
        <table className="w-full text-left">
          <thead className="text-muted-foreground">
            <tr>
              <th className="py-1 pr-3">variant</th>
              <th className="py-1 pr-3">w×h (min→max)</th>
              <th className="py-1 pr-3">expected</th>
              <th className="py-1 pr-3">max|dx|</th>
              <th className="py-1 pr-3">max|dy|</th>
              <th className="py-1">status</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((r) => (
              <tr key={r.label}>
                <td className="py-1 pr-3">{r.label}</td>
                <td className="py-1 pr-3">
                  {r.minW === r.maxW && r.minH === r.maxH
                    ? `${r.maxW}×${r.maxH}`
                    : `${r.minW}–${r.maxW} × ${r.minH}–${r.maxH}`}
                </td>
                <td className="py-1 pr-3">{r.expected}×{r.expected}</td>
                <td className="py-1 pr-3">{r.maxDx}</td>
                <td className="py-1 pr-3">{r.maxDy}</td>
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
