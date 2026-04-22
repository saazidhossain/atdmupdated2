/**
 * SEO helpers — centralises the small but easy-to-forget per-route metadata
 * bits: canonical URLs, Twitter card text, and JSON-LD breadcrumb builders.
 *
 * Why a helper:
 *   - Keeps the canonical origin (https://atdbtrade.com) in one place so a
 *     domain change is one edit.
 *   - Forces every route to include matching twitter:title /
 *     twitter:description so social previews render correctly across X /
 *     LinkedIn / Slack — these are easy to forget when copy/pasting head().
 *   - Standardises BreadcrumbList JSON-LD shape so search engines can show
 *     site-section breadcrumbs in result snippets.
 *
 * Note on root og:image: the root route intentionally OMITS og:image so that
 * leaf-route og:image values win. See src/routes/__root.tsx for the rationale.
 */

export const SITE_ORIGIN = "https://atdbtrade.com" as const;

/** Build a fully-qualified canonical URL for the given path. */
export function canonical(pathname: string): string {
  // Normalise: strip query/hash, trim trailing slash (root stays "/").
  const clean = pathname.replace(/[?#].*$/, "");
  if (clean === "/" || clean === "") return `${SITE_ORIGIN}/`;
  return `${SITE_ORIGIN}${clean.replace(/\/$/, "")}`;
}

/**
 * Twitter Card meta tags. Pass title + description; image is optional and
 * should match the route's og:image when set.
 */
export function twitterMeta(opts: { title: string; description: string; image?: string }) {
  const meta = [
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: opts.title },
    { name: "twitter:description", content: opts.description },
  ];
  if (opts.image) meta.push({ name: "twitter:image", content: opts.image });
  return meta;
}

/**
 * BreadcrumbList JSON-LD payload (schema.org). Items must already be in
 * navigation order: Home → Section → Page.
 */
export function breadcrumbLd(items: Array<{ name: string; path: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: canonical(item.path),
    })),
  };
}
