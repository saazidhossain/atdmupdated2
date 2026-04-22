#!/usr/bin/env node
/**
 * CI guard: hero CTAs + trust badge strip responsive contract.
 *
 * The hero was visually QA'd in browser at 320, 375, 768, 1024, and 1536px.
 * Approved behaviour:
 *   - Primary CTA (Browse Equipment) and WhatsApp icon button stay
 *     side-by-side at every breakpoint via `flex-wrap`.
 *   - Trust badge strip uses `flex-wrap` with dot separators so it
 *     collapses to two lines on ≤375px and a single line from sm+.
 *   - Vertical rhythm is title (mt-4) → sub (mt-5) → CTAs (mt-8) →
 *     trust strip (mt-6).
 *
 * Why source assertions instead of headless screenshots:
 *   - matches the existing verify-whatsapp-cta.mjs pattern
 *   - zero new dependencies (no playwright/puppeteer in build)
 *   - runs in milliseconds, fails the build the moment a class is dropped
 *
 * Run:    node scripts/verify-hero-responsive.mjs
 * Wired:  bun run build:static (last step)
 */

import { readFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, "..");

const failures = [];
const checks = [];

function check(label, ok, detail = "") {
  checks.push({ label, ok, detail });
  if (!ok) failures.push(`✗ ${label}${detail ? ` — ${detail}` : ""}`);
}

const indexPath = resolve(root, "src/routes/index.tsx");
if (!existsSync(indexPath)) {
  console.error("✗ src/routes/index.tsx missing — hero route gone");
  process.exit(1);
}
const src = readFileSync(indexPath, "utf8");

// ── 1. CTA row contract ────────────────────────────────────────────────
// The wrapper around the two hero CTAs must use flex with flex-wrap so
// both buttons remain on one row at md+ and stack gracefully on the
// narrowest phones without overflowing the viewport.
const ctaRow = src.match(
  /<div className=`?["']?[^"'`]*\bflex\b[^"'`]*\bflex-wrap\b[^"'`]*\bgap-3\b[^"'`]*["'][^>]*>\s*<Link\s+to="\/equipment"/,
);
check(
  "Hero CTA row uses flex flex-wrap gap-3",
  Boolean(ctaRow),
  "expected `flex flex-wrap gap-3` wrapper directly preceding the Browse Equipment Link",
);

// Primary CTA must keep the amber gradient + pulse animation utility.
check(
  "Primary CTA keeps atdb-cta-pulse + bg-gradient-safety",
  /atdb-cta-pulse[^"'`]*bg-gradient-safety/.test(src) ||
    /bg-gradient-safety[^"'`]*atdb-cta-pulse/.test(src),
  "primary 'Browse Equipment' CTA must use the amber pulse + gradient classes",
);

// WhatsApp button must use the cta variant (icon-square, shrink-0)
check(
  "Hero secondary CTA renders <WhatsappButton variant=\"cta\">",
  /<WhatsappButton[\s\S]{0,200}variant="cta"/.test(src),
  "hero must keep the icon-square WhatsApp CTA variant",
);

// ── 2. Trust badge strip contract ──────────────────────────────────────
// Strip must use flex-wrap with the three approved labels and dot
// separators so it collapses cleanly on phones.
const trustStrip = src.match(
  /<ul[^>]*className=\{?[`"'][^`"']*\bflex-wrap\b[^`"']*[`"']\}?[^>]*aria-label="Trust signals">([\s\S]*?)<\/ul>/,
);
check(
  "Trust strip is a <ul> with flex-wrap and aria-label=\"Trust signals\"",
  Boolean(trustStrip),
  "expected the trust badge <ul> to keep flex-wrap and the aria-label",
);

if (trustStrip) {
  const inner = trustStrip[1];
  for (const label of ["City Inspection Certified", "Govt. Compliant", "Since 2000"]) {
    check(
      `Trust strip contains "${label}"`,
      inner.includes(label),
      "approved copy must not regress",
    );
  }
  // Two dot separators between three items.
  const dotCount = (inner.match(/h-1 w-1 rounded-full bg-white\/30/g) ?? []).length;
  check(
    "Trust strip has exactly 2 dot separators",
    dotCount === 2,
    `found ${dotCount}; expected 2 between the three badges`,
  );
}

// ── 3. Vertical rhythm contract ────────────────────────────────────────
// Title mt-4, sub mt-5, CTA row mt-8, trust strip mt-6 — verified visually
// at 320/375/768/1024/1536. Drift here is a rhythm regression.
check(
  "Hero h1 keeps mt-4 (title rhythm)",
  /<h1\s+className=\{?[`"'][^`"']*\bmt-4\b/.test(src),
  "title spacing changed",
);
check(
  "Hero subtitle keeps mt-5 (sub rhythm)",
  /<p\s+className=\{?[`"'][^`"']*\bmt-5\b[^`"']*\bmax-w-xl\b/.test(src),
  "subtitle spacing changed",
);
check(
  "CTA row keeps mt-8 (cta rhythm)",
  /<div\s+className=\{?[`"'][^`"']*\bmt-8\b[^`"']*\bflex-wrap\b/.test(src),
  "CTA row spacing changed",
);
check(
  "Trust strip keeps mt-6 (badge rhythm)",
  /<ul\s+className=\{?[`"'][^`"']*\bmt-6\b/.test(src),
  "trust strip spacing changed",
);

// ── Report ─────────────────────────────────────────────────────────────
console.log("\nHero responsive contract:");
for (const c of checks) console.log(`  ${c.ok ? "✓" : "✗"} ${c.label}`);

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed:\n${failures.join("\n")}`);
  process.exit(1);
}
console.log(`\n✓ ${checks.length} hero responsive checks passed.`);
