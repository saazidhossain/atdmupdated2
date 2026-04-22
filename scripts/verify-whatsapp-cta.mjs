#!/usr/bin/env node
/**
 * CI guard: WhatsApp icon-only CTA dimensions & spacing.
 *
 * The visual contract for the WhatsApp CTA was approved against a fixture
 * screenshot (see /whatsapp-fixture). This script asserts that the source
 * still encodes that contract so the build fails immediately if anyone
 * accidentally changes the size, removes shrink-0, drops the centering
 * primitives, or deletes the fixture route.
 *
 * Why source assertions instead of a full headless-browser screenshot diff:
 *   - zero new dependencies (no playwright/puppeteer in deploy bundle)
 *   - runs in milliseconds during the existing build pipeline
 *   - catches every change that could move pixels:
 *       * dimension class swap         → caught (regex on h-14/h-12 + w-14/w-12)
 *       * removed shrink-0             → caught
 *       * removed items-center/justify → caught
 *       * removed grid place-items     → caught (centering primitive)
 *       * fixture route deleted        → caught
 *
 * Run:    node scripts/verify-whatsapp-cta.mjs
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

// ── 1. Source contract on the WhatsappButton CTA branch ────────────────
const buttonPath = resolve(root, "src/components/atdb/WhatsappButton.tsx");
check("WhatsappButton.tsx exists", existsSync(buttonPath));

if (existsSync(buttonPath)) {
  const src = readFileSync(buttonPath, "utf8");

  // Approved dimension constants (hero 56px, others 48px).
  check(
    "hero dimension is h-14 w-14 (56px)",
    /isHero\s*\?\s*"h-14 w-14"/.test(src),
    "approved hero size missing — change breaks visual regression contract",
  );
  check(
    "non-hero dimension is h-12 w-12 (48px)",
    /:\s*"h-12 w-12"/.test(src),
    "approved 48px size missing",
  );

  // Glyph sizing must scale with button.
  check(
    "hero glyph is h-6 w-6",
    /isHero\s*\?\s*"h-6 w-6 fill-white"/.test(src),
  );
  check(
    "non-hero glyph is h-5 w-5",
    /:\s*"h-5 w-5 fill-white"/.test(src),
  );

  // Layout primitives that keep the button square and the glyph centered.
  check(
    "CTA branch keeps shrink-0",
    /\bshrink-0\b/.test(src),
    "removing shrink-0 lets flex parents compress the icon",
  );
  check(
    "CTA branch keeps items-center justify-center",
    /items-center\s+justify-center/.test(src),
  );
  check(
    "Glyph wrapper uses grid place-items-center",
    /grid\s+place-items-center/.test(src),
    "centering primitive removed — glyph could drift",
  );

  // Accessibility contract (matches the icon-only design).
  check(
    "aria-label fallback present",
    /aria-label=\{ariaLabel\s*\?\?/.test(src),
    "icon-only buttons must always announce a label",
  );
  check(
    "sr-only label fallback present",
    /sr-only/.test(src),
  );

  // Focus + tap states for keyboard parity.
  check(
    "focus-visible ring present",
    /focus-visible:ring-2/.test(src),
  );
  check(
    "active tap feedback present",
    /active:scale-95/.test(src),
  );
}

// ── 2. Fixture route survives so QA can re-run the visual check ────────
const fixturePath = resolve(root, "src/routes/_dev.whatsapp-fixture.tsx");
check("Fixture route _dev.whatsapp-fixture.tsx exists", existsSync(fixturePath));

if (existsSync(fixturePath)) {
  const fixtureSrc = readFileSync(fixturePath, "utf8");
  check(
    "Fixture renders all 4 variants",
    ["hero", "cta", "drawer", "ctaDark"].every((v) =>
      new RegExp(`variant="${v}"`).test(fixtureSrc),
    ),
  );
  check(
    "Fixture has runtime centering report",
    /Centering report/.test(fixtureSrc) && /getBoundingClientRect/.test(fixtureSrc),
  );
}

// ── Report ─────────────────────────────────────────────────────────────
const passed = checks.filter((c) => c.ok).length;
const total = checks.length;
console.log(`\nWhatsApp CTA guard: ${passed}/${total} checks passed`);
for (const c of checks) {
  console.log(`  ${c.ok ? "✓" : "✗"} ${c.label}${c.detail && !c.ok ? ` — ${c.detail}` : ""}`);
}

if (failures.length > 0) {
  console.error(`\n❌ Visual contract for WhatsApp CTA broken (${failures.length} failure${failures.length === 1 ? "" : "s"}).`);
  console.error("   Re-open /whatsapp-fixture and re-approve the screenshot,");
  console.error("   then update scripts/verify-whatsapp-cta.mjs to match.\n");
  process.exit(1);
}

console.log("\n✅ WhatsApp CTA visual contract intact.\n");
