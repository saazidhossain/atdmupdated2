#!/usr/bin/env node
/**
 * Postbuild: emit a single SPA shell index.html into dist/client/
 * and copy the result into dist/static/ for upload to Apache hosting.
 *
 * Reads the TanStack Start manifest from dist/server/assets/ to discover
 * the hashed client entry, then writes a hand-crafted index.html that
 * bootstraps the SPA. .htaccess (already in dist/client/) handles
 * deep-link routing on Apache via the SPA fallback.
 */
import { readdir, readFile, writeFile, cp, rm, mkdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CLIENT = path.join(ROOT, "dist", "client");
const SERVER_ASSETS = path.join(ROOT, "dist", "server", "assets");
const OUT = path.join(ROOT, "dist", "static");

if (!existsSync(CLIENT)) {
  console.error("[build-static] dist/client not found — run `vite build` first.");
  process.exit(1);
}

// 1. Discover client entry via TanStack Start manifest.
const manifestFile = (await readdir(SERVER_ASSETS)).find((f) =>
  f.startsWith("_tanstack-start-manifest_v-")
);
if (!manifestFile) {
  console.error("[build-static] Could not locate TanStack Start manifest.");
  process.exit(1);
}
const manifestSrc = await readFile(path.join(SERVER_ASSETS, manifestFile), "utf8");
const entryMatch = manifestSrc.match(/clientEntry:\s*"([^"]+)"/);
if (!entryMatch) {
  console.error("[build-static] Could not parse clientEntry from manifest.");
  process.exit(1);
}
const clientEntry = entryMatch[1]; // e.g. "/assets/index-BOYHmOMT.js"

// 2. Discover the CSS bundle.
const assetFiles = await readdir(path.join(CLIENT, "assets"));
const cssFile = assetFiles.find((f) => f.endsWith(".css"));
if (!cssFile) {
  console.error("[build-static] No CSS bundle found in dist/client/assets.");
  process.exit(1);
}

// 3. Hand-crafted index.html — full SEO meta + SPA bootstrap.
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
    <link rel="icon" href="/favicon.ico" />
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

    <!-- Styles + module preload -->
    <link rel="stylesheet" href="/assets/${cssFile}" />
    <link rel="modulepreload" href="${clientEntry}" />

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
    <script type="module" src="${clientEntry}"></script>
  </body>
</html>
`;

await writeFile(path.join(CLIENT, "index.html"), html, "utf8");
console.log(`[build-static] Wrote dist/client/index.html (entry=${clientEntry}, css=${cssFile})`);

// 4. Mirror dist/client into dist/static/ as the deployable folder.
if (existsSync(OUT)) await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
await cp(CLIENT, OUT, { recursive: true });

// Strip the .assetsignore (Cloudflare-only marker) from the upload bundle.
const assetsIgnore = path.join(OUT, ".assetsignore");
if (existsSync(assetsIgnore)) await rm(assetsIgnore);

const stats = await stat(path.join(OUT, "index.html"));
console.log(`[build-static] dist/static/ is ready (${stats.size} bytes index.html). Upload its contents to public_html/.`);
