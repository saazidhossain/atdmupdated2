#!/usr/bin/env node
/**
 * Postbuild: emit a single SPA shell index.html into dist/client/, mirror
 * the result into dist/static/ for upload, then run a verification + SEO
 * audit on the output. Fails the build (exit 1) on any missing requirement.
 *
 * RELATIVE PATHS: index.html uses "./assets/..." rather than "/assets/...",
 * so the build can be deployed under any subdirectory (e.g. /site/) without
 * rewriting URLs. The .htaccess SPA fallback works regardless of mount point
 * because RewriteBase / is the default for fresh hosts; users hosting under a
 * subdir should change RewriteBase in .htaccess accordingly.
 */
import { readdir, readFile, writeFile, cp, rm, mkdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CLIENT = path.join(ROOT, "dist", "client");
const SERVER_ASSETS = path.join(ROOT, "dist", "server", "assets");
const OUT = path.join(ROOT, "dist", "static");

const fail = (msg) => { console.error(`\u001b[31m[build-static] ${msg}\u001b[0m`); process.exit(1); };
const ok   = (msg) => console.log(`\u001b[32m[build-static] \u2713\u001b[0m ${msg}`);
const warn = (msg) => console.warn(`\u001b[33m[build-static] \u26a0\u001b[0m ${msg}`);

if (!existsSync(CLIENT)) fail("dist/client not found — run `vite build` first.");

// 1. Discover client entry via TanStack Start manifest.
const manifestFile = (await readdir(SERVER_ASSETS)).find((f) =>
  f.startsWith("_tanstack-start-manifest_v-")
);
if (!manifestFile) fail("Could not locate TanStack Start manifest.");
const manifestSrc = await readFile(path.join(SERVER_ASSETS, manifestFile), "utf8");
const entryMatch = manifestSrc.match(/clientEntry:\s*"\/?([^"]+)"/);
if (!entryMatch) fail("Could not parse clientEntry from manifest.");
const clientEntryRel = entryMatch[1]; // e.g. "assets/index-XXXX.js"

// 2. Discover the CSS bundle.
const assetFiles = await readdir(path.join(CLIENT, "assets"));
const cssFile = assetFiles.find((f) => f.endsWith(".css"));
if (!cssFile) fail("No CSS bundle found in dist/client/assets.");

// 3. Hand-crafted index.html — full SEO meta + SPA bootstrap with RELATIVE paths.
const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>ATDB Trade International — Heavy Equipment Rental in Bangladesh</title>
    <meta name="description" content="Bangladesh's premier heavy equipment rental partner since 2000. Cranes, road rollers, excavators. Instant WhatsApp quotation." />
    <meta name="author" content="ATDB Trade International" />
    <meta name="creator" content="Sazid Hossain — A SAZID HOSSAIN ARCHITECTURE" />
    <meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1" />
    <meta name="theme-color" content="#0A1628" />
    <link rel="icon" href="./favicon.ico" />
    <link rel="canonical" href="https://atdbtrade.com/" />

    <!-- Open Graph -->
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="ATDB Trade International" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:locale:alternate" content="bn_BD" />
    <meta property="og:title" content="ATDB Trade International — Heavy Equipment Rental in Bangladesh" />
    <meta property="og:description" content="Bangladesh's premier heavy equipment rental partner since 2000. Cranes, road rollers, excavators. Instant WhatsApp quotation." />
    <meta property="og:image" content="https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/ecfb4d6d-d5c3-4c14-84f1-820645e39b84" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="ATDB Trade International — Heavy Equipment Rental in Bangladesh" />
    <meta name="twitter:description" content="Bangladesh's premier heavy equipment rental partner since 2000. Cranes, road rollers, excavators. Instant WhatsApp quotation." />
    <meta name="twitter:image" content="https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/ecfb4d6d-d5c3-4c14-84f1-820645e39b84" />

    <!-- Styles + module preload (relative paths so /site/ subdirs work) -->
    <link rel="stylesheet" href="./assets/${cssFile}" />
    <link rel="modulepreload" href="./${clientEntryRel}" />

    <!-- JSON-LD -->
    <script type="application/ld+json">
      {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "ATDB Trade International",
        "alternateName": "M/S ATDB Trade International",
        "foundingDate": "2000",
        "description": "Bangladesh's premier heavy equipment rental partner — cranes, road rollers, excavators, support equipment.",
        "areaServed": { "@type": "Country", "name": "Bangladesh" }
      }
    </script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="./${clientEntryRel}"></script>
  </body>
</html>
`;

await writeFile(path.join(CLIENT, "index.html"), html, "utf8");
ok(`Wrote dist/client/index.html (entry=${clientEntryRel}, css=${cssFile})`);

// 4. Mirror dist/client into dist/static/ as the deployable folder.
if (existsSync(OUT)) await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(CLIENT, OUT, { recursive: true });
const assetsIgnore = path.join(OUT, ".assetsignore");
if (existsSync(assetsIgnore)) await rm(assetsIgnore);

// =============================================================
// 5. BUILD VERIFIER — fail loudly on missing critical artifacts.
// =============================================================
const required = [
  "index.html",
  ".htaccess",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
  `assets/${cssFile}`,
  clientEntryRel, // already starts with assets/
];
for (const rel of required) {
  const p = path.join(OUT, rel);
  if (!existsSync(p)) fail(`Missing required file in dist/static/: ${rel}`);
}
ok(`Verified ${required.length} required files exist in dist/static/`);

const indexHtml = await readFile(path.join(OUT, "index.html"), "utf8");
if (!indexHtml.includes(`./${clientEntryRel}`)) {
  fail(`index.html does not reference the hashed client entry: ${clientEntryRel}`);
}
ok(`index.html references hashed client entry (./${clientEntryRel})`);

const htaccess = await readFile(path.join(OUT, ".htaccess"), "utf8");
if (!/RewriteRule\s+\^\s+index\.html\s+\[L\]/i.test(htaccess)) {
  fail(".htaccess is missing the SPA fallback RewriteRule.");
}
ok(".htaccess SPA fallback rule is present");

// =============================================================
// 5b. APACHE LOCAL SIMULATION — confirm deep links rewrite to index.html.
// =============================================================
// We don't spin up a real httpd. We faithfully emulate the *fallback rule*
// from the generated .htaccess:
//
//   RewriteCond %{REQUEST_FILENAME} -f [OR]
//   RewriteCond %{REQUEST_FILENAME} -d
//   RewriteRule ^ - [L]
//   RewriteRule ^ index.html [L]
//
// Algorithm: for each requested URL path, strip the leading "/" and resolve
// it against dist/static/. If the result is an existing file, that file is
// "served". If it's an existing directory, serve <dir>/index.html if present.
// Otherwise the SPA fallback rewrites the request to dist/static/index.html.
//
// We then assert:
//   (a) deep-link routes (/about, /equipment/cranes/x, /not-real, etc.)
//       all rewrite to dist/static/index.html
//   (b) real static assets (/favicon.ico, /robots.txt, /sitemap.xml,
//       /assets/<hashed>.js, /assets/<hashed>.css) are served as-is and
//       do NOT fall through to index.html.
//
// Validates the actual generated .htaccess actually contains the conditions
// we're emulating, so a regression in either file fails the build.

const SPA_BLOCK = htaccess.match(
  /RewriteCond\s+%\{REQUEST_FILENAME\}\s+-f\s+\[OR\][\s\S]{0,200}?RewriteCond\s+%\{REQUEST_FILENAME\}\s+-d[\s\S]{0,200}?RewriteRule\s+\^\s+index\.html\s+\[L\]/i
);
if (!SPA_BLOCK) {
  fail(".htaccess SPA fallback block (RewriteCond -f [OR] / -d  →  RewriteRule ^ index.html [L]) is malformed.");
}
ok(".htaccess SPA fallback block is well-formed (-f [OR] -d → index.html)");

/** Emulate one Apache request against dist/static/ using the parsed rules. */
async function simulateRequest(urlPath) {
  // Normalise: strip query/fragment, strip leading slash.
  const clean = urlPath.replace(/[?#].*$/, "").replace(/^\/+/, "");
  const candidate = path.join(OUT, clean || ".");

  // Guard against path traversal escaping dist/static/.
  if (!candidate.startsWith(OUT)) return { served: null, rewritten: false };

  let st = null;
  try { st = await stat(candidate); } catch { /* not found */ }

  if (st?.isFile()) {
    return { served: path.relative(OUT, candidate).replaceAll("\\", "/"), rewritten: false };
  }
  if (st?.isDirectory()) {
    const dirIndex = path.join(candidate, "index.html");
    if (existsSync(dirIndex)) {
      return { served: path.relative(OUT, dirIndex).replaceAll("\\", "/"), rewritten: false };
    }
  }
  // SPA fallback — RewriteRule ^ index.html [L]
  return { served: "index.html", rewritten: true };
}

// Pick up the actual hashed bundles from the build for the asset assertions.
const hashedJs  = (await readdir(path.join(OUT, "assets"))).find((f) => f.endsWith(".js"));
const hashedCss = (await readdir(path.join(OUT, "assets"))).find((f) => f.endsWith(".css"));
if (!hashedJs || !hashedCss) fail("Could not locate hashed JS/CSS in dist/static/assets/ for simulation.");

const deepLinks = [
  "/",
  "/about",
  "/equipment",
  "/equipment/cranes",
  "/equipment/cranes/atdb-cr-001",
  "/equipment/rollers",
  "/projects",
  "/contact",
  "/this-page-does-not-exist",
  "/equipment/cranes/atdb-cr-001?ref=qr#specs",
];
/**
 * Trailing-slash, directory-style deep links. These specifically exercise the
 * Apache behaviour where the URL looks like a directory request but no
 * physical `<dir>/index.html` exists in dist/static/. The .htaccess rewrite
 * rule must catch these and serve the SPA shell so the client router can
 * render the listing page (e.g. EquipmentIndex / CategoryIndex).
 *
 * If a future build accidentally emits `dist/static/equipment/index.html`
 * (e.g. someone enables prerendering), this assertion will still pass — the
 * dir-index would also be a valid SPA shell. What we are guarding against is
 * the broken state where neither a dir-index nor the rewrite resolves.
 */
const dirStyleDeepLinks = [
  "/equipment/",
  "/equipment/cranes/",
  "/equipment/rollers/",
];
const staticAssets = [
  "/favicon.ico",
  "/robots.txt",
  "/sitemap.xml",
  "/.htaccess",
  `/assets/${hashedJs}`,
  `/assets/${hashedCss}`,
];

const simFailures = [];
for (const url of deepLinks) {
  const r = await simulateRequest(url);
  // "/" naturally resolves to the literal index.html (directory index), not a
  // rewrite — accept either path that lands on the SPA shell.
  const isShell = r.served === "index.html";
  if (!isShell) simFailures.push(`deep-link ${url}  →  served "${r.served}" (expected index.html)`);
}
for (const url of dirStyleDeepLinks) {
  const r = await simulateRequest(url);
  // For trailing-slash dir-style URLs we additionally assert the SPA
  // fallback was actually triggered (rewritten=true) — proving that no
  // stray physical `<dir>/index.html` is masking the rewrite. If a future
  // change adds a real dir-index for one of these paths, drop it from this
  // list; do NOT relax the rewritten-flag check.
  const isShell = r.served === "index.html";
  if (!isShell) {
    simFailures.push(`dir-style ${url}  →  served "${r.served}" (expected index.html via rewrite)`);
  } else if (!r.rewritten) {
    simFailures.push(`dir-style ${url}  →  resolved to a physical dir-index, not the .htaccess rewrite (a stray ${url}index.html exists in dist/static/)`);
  }
}
for (const url of staticAssets) {
  const r = await simulateRequest(url);
  const expected = url.replace(/^\//, "");
  if (r.rewritten || r.served !== expected) {
    simFailures.push(`static asset ${url}  →  served "${r.served}" rewritten=${r.rewritten} (expected "${expected}", no rewrite)`);
  }
}
if (simFailures.length) {
  console.error("");
  for (const line of simFailures) console.error(`  - ${line}`);
  fail(`Apache simulation failed for ${simFailures.length} URL(s).`);
}
ok(`Apache simulation passed — ${deepLinks.length} deep-link + ${dirStyleDeepLinks.length} dir-style URL(s) rewrite to index.html, ${staticAssets.length} static asset(s) served as-is`);

// =============================================================
// 6. SEO META AUDIT — flag missing OG / Twitter / canonical tags.
// =============================================================
const seoChecks = [
  { name: "title",                  re: /<title>[^<]+<\/title>/i },
  { name: "meta description",       re: /<meta\s+name="description"\s+content="[^"]+"/i },
  { name: "viewport",               re: /<meta\s+name="viewport"/i },
  { name: "theme-color",            re: /<meta\s+name="theme-color"/i },
  { name: "robots",                 re: /<meta\s+name="robots"/i },
  { name: "canonical",              re: /<link\s+rel="canonical"\s+href="https?:\/\/[^"]+"/i },
  { name: "favicon",                re: /<link\s+rel="icon"\s+href="[^"]+"/i },
  { name: "og:type",                re: /<meta\s+property="og:type"/i },
  { name: "og:title",               re: /<meta\s+property="og:title"/i },
  { name: "og:description",         re: /<meta\s+property="og:description"/i },
  { name: "og:image",               re: /<meta\s+property="og:image"/i },
  { name: "og:site_name",           re: /<meta\s+property="og:site_name"/i },
  { name: "og:locale",              re: /<meta\s+property="og:locale"\s+content="[^"]+"/i },
  { name: "og:locale:alternate",    re: /<meta\s+property="og:locale:alternate"/i },
  { name: "twitter:card",           re: /<meta\s+name="twitter:card"\s+content="summary_large_image"/i },
  { name: "twitter:title",          re: /<meta\s+name="twitter:title"/i },
  { name: "twitter:description",    re: /<meta\s+name="twitter:description"/i },
  { name: "twitter:image",          re: /<meta\s+name="twitter:image"/i },
  { name: "JSON-LD Organization",   re: /"@type":\s*"Organization"/ },
];
const seoMissing = seoChecks.filter((c) => !c.re.test(indexHtml));
if (seoMissing.length) {
  console.error("");
  fail(`SEO audit failed — missing tags: ${seoMissing.map((m) => m.name).join(", ")}`);
} else {
  ok(`SEO audit passed — all ${seoChecks.length} tags present (OG, Twitter, canonical, JSON-LD)`);
}

// =============================================================
// 7. RELATIVE-PATH AUDIT — parse every generated .html under dist/static/
// =============================================================
// Walks all *.html files, extracts every URL from these attributes:
//   <link href>, <script src>, <img src|srcset>, <source src|srcset>,
//   <video src|poster>, <audio src>, <iframe src>, <use href|xlink:href>,
//   <meta property="og:image"|"twitter:image" content>
//
// Each URL must be one of:
//   - relative ("./assets/foo.js", "assets/foo.js", "../foo.js")
//   - data: / blob: URI
//   - in-page fragment ("#anchor")
//   - mailto: / tel: / sms: / whatsapp:
//   - absolute http(s):// (allowed for OG/Twitter share images on a CDN)
//
// Root-relative paths ("/assets/...", "/favicon.ico") are rejected because
// they break deployments under a subdirectory (e.g. example.com/site/).
const HTML_ATTR_PATTERNS = [
  // generic href / src / poster
  { tag: /<(link|script|img|source|video|audio|iframe|use)\b[^>]*?\s(?:href|src|poster|xlink:href)\s*=\s*"([^"]+)"/gi, group: 2 },
  // srcset — comma-separated URL [descriptor] list
  { tag: /<(?:img|source)\b[^>]*?\ssrcset\s*=\s*"([^"]+)"/gi, group: 1, isSrcset: true },
  // OG / Twitter image meta tags
  { tag: /<meta\b[^>]*?\s(?:property|name)\s*=\s*"(?:og:image|twitter:image)"[^>]*?\scontent\s*=\s*"([^"]+)"/gi, group: 1 },
];
const ALLOWED_PROTOCOLS = /^(?:https?:|data:|blob:|mailto:|tel:|sms:|whatsapp:|#)/i;
const RELATIVE_OK = /^(?:\.\.?\/|[A-Za-z0-9_\-]+(?:\/|$))/; // ./x, ../x, x/y, foo.js

/** Recursively walk a directory and return every file path. */
async function walkAll(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { out.push(...await walkAll(full)); continue; }
    out.push(full);
  }
  return out;
}

const htmlFiles = (await walkAll(OUT)).filter((f) => f.toLowerCase().endsWith(".html"));
if (!htmlFiles.length) fail("No .html files found in dist/static/.");

const pathOffenders = []; // { file, attr, url, reason }
for (const file of htmlFiles) {
  const rel = path.relative(OUT, file).replaceAll("\\", "/");
  const html = await readFile(file, "utf8");

  for (const { tag, group, isSrcset } of HTML_ATTR_PATTERNS) {
    tag.lastIndex = 0;
    let m;
    while ((m = tag.exec(html)) !== null) {
      const raw = m[group];
      const urls = isSrcset
        ? raw.split(",").map((s) => s.trim().split(/\s+/)[0]).filter(Boolean)
        : [raw];
      for (const url of urls) {
        if (!url) continue;
        if (ALLOWED_PROTOCOLS.test(url)) continue;       // absolute / data / fragment / mailto-ish
        if (url.startsWith("//")) {                       // protocol-relative
          pathOffenders.push({ file: rel, url, reason: "protocol-relative (//) — use https:// or ./" });
          continue;
        }
        if (url.startsWith("/")) {                        // root-relative — the bug we're guarding against
          pathOffenders.push({ file: rel, url, reason: "root-relative — breaks subdirectory deploys" });
          continue;
        }
        if (!RELATIVE_OK.test(url)) {
          pathOffenders.push({ file: rel, url, reason: "unrecognised URL shape" });
        }
      }
    }
  }
}

if (pathOffenders.length) {
  console.error("");
  for (const o of pathOffenders.slice(0, 25)) {
    console.error(`  - ${o.file}  →  ${o.url}   (${o.reason})`);
  }
  if (pathOffenders.length > 25) console.error(`  …and ${pathOffenders.length - 25} more`);
  fail(`Relative-path audit failed in ${pathOffenders.length} place(s) across ${htmlFiles.length} HTML file(s).`);
}
ok(`Relative-path audit passed — ${htmlFiles.length} HTML file(s) scanned, all asset URLs are relative or absolute http(s)`);

// =============================================================
// 8. SOURCE-LEVEL GUARDS — footer credit + TIN/VAT placement.
// =============================================================
const footerSrc = await readFile(path.join(ROOT, "src/components/atdb/SiteFooter.tsx"), "utf8");

// Required frozen credit strings (left-side © template + right-side credit).
const REQUIRED_FOOTER = [
  "A SAZID HOSSAIN ARCHITECTURE",
  "একটি সাজিদ হোসেন স্থাপত্য",
  "© ${year} M/S ATDB Trade International. All rights reserved.",
];
for (const needle of REQUIRED_FOOTER) {
  if (!footerSrc.includes(needle)) {
    fail(`Footer is missing locked string: \`${needle}\``);
  }
}
ok("Footer copyright + designer credit strings are intact");

// =============================================================
// 8b. TIN / VAT BUNDLE GREP — fail if literals leak into dist/static/.
// =============================================================
// The marketing site no longer renders TIN/VAT anywhere. If either literal
// appears in any built file under dist/static/, fail the build.
// EXCEPTION: should the team ever reintroduce these on /about, the matching
// hashed chunk filename starts with "about-" (TanStack code-splitter naming)
// and is the ONLY allowed location. Any other hit is a regression.
const TIN = "138463501804";
const VAT = "5021075252";

/** Recursively walk dist/static/ collecting text-readable file paths. */
const TEXT_EXT = new Set([".html", ".js", ".mjs", ".css", ".json", ".txt", ".xml", ".svg", ".map", ".webmanifest", ".htaccess"]);
async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { out.push(...await walk(full)); continue; }
    const ext = path.extname(entry.name).toLowerCase();
    if (TEXT_EXT.has(ext) || entry.name === ".htaccess") out.push(full);
  }
  return out;
}

const isAllowedAboutChunk = (rel) => /(^|\/)assets\/about-[A-Za-z0-9_-]+\.js$/.test(rel);
const offenderHits = [];
for (const file of await walk(OUT)) {
  const rel = path.relative(OUT, file).replaceAll("\\", "/");
  const text = await readFile(file, "utf8").catch(() => "");
  const hasTin = text.includes(TIN);
  const hasVat = text.includes(VAT);
  if (!hasTin && !hasVat) continue;
  if (isAllowedAboutChunk(rel)) {
    warn(`TIN/VAT present in About chunk (${rel}) — allowed by exception list.`);
    continue;
  }
  offenderHits.push(`${rel}${hasTin ? " [TIN]" : ""}${hasVat ? " [VAT]" : ""}`);
}
if (offenderHits.length) {
  fail(
    `TIN/VAT leaked into dist/static/ (${offenderHits.length} file(s)):\n  - ` +
    offenderHits.join("\n  - ")
  );
}
ok("TIN / VAT not present in dist/static/ (allowed only inside the About chunk if reintroduced)");

// =============================================================
// 9. FOOTER CHECKSUM — left + right strings must match per locale.
// =============================================================
// We compute a SHA-256 of the literal left line (with year baked in) and of
// each right-side credit, then compare against the values pinned in the
// brand brief. Any drift (typo, locale rewording, wrong year) fails the build.
import { createHash } from "node:crypto";
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex").slice(0, 16);

const YEAR = Math.max(2026, new Date().getFullYear());
const expected = {
  left:     `© ${YEAR} M/S ATDB Trade International. All rights reserved.`,
  right_en: "A SAZID HOSSAIN ARCHITECTURE",
  right_bn: "একটি সাজিদ হোসেন স্থাপত্য",
};
const expectedSums = {
  left:     sha(expected.left),
  right_en: sha(expected.right_en),
  right_bn: sha(expected.right_bn),
};

// Pull the literals out of the footer source (single source of truth).
const grab = (re, label) => {
  const m = footerSrc.match(re);
  if (!m) fail(`Footer checksum: could not locate ${label} in SiteFooter.tsx`);
  return m[1];
};
const leftTpl = grab(/FOOTER_LEFT\s*=\s*\(year:\s*number\)\s*=>\s*\n?\s*`([^`]+)`/, "FOOTER_LEFT template");
const enLit   = grab(/CREDIT_EN\s*=\s*"([^"]+)"/, "CREDIT_EN literal");
const bnLit   = grab(/CREDIT_BN\s*=\s*"([^"]+)"/, "CREDIT_BN literal");

const actualSums = {
  left:     sha(leftTpl.replace("${year}", String(YEAR))),
  right_en: sha(enLit),
  right_bn: sha(bnLit),
};

for (const k of /** @type {(keyof typeof expectedSums)[]} */ (["left", "right_en", "right_bn"])) {
  if (actualSums[k] !== expectedSums[k]) {
    fail(
      `Footer checksum mismatch for "${k}".\n` +
      `  expected sha256: ${expectedSums[k]}  ("${expected[k]}")\n` +
      `  actual   sha256: ${actualSums[k]}`
    );
  }
}
ok(`Footer checksum verified — left © ${YEAR} line + EN/BN credit strings match brand brief`);

// Cross-check that the rendered chip respects the language toggle.
if (!/lang\s*===\s*"bn"\s*\?\s*\(/.test(footerSrc)) {
  fail("Footer credit chip does not switch on the active locale (lang === \"bn\" branch missing).");
}
ok("Footer credit chip respects the language toggle (EN / BN branches present)");

const stats = await stat(path.join(OUT, "index.html"));
console.log("");
console.log(`\u001b[36m[build-static]\u001b[0m dist/static/ ready (${stats.size} bytes index.html). Upload contents to public_html/.`);
