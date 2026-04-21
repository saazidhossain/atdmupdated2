import { Outlet, Link, createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { Construction, ArrowRight, MessageCircle } from "lucide-react";

import appCss from "../styles.css?url";
import { I18nProvider } from "@/lib/i18n";
import { CartProvider } from "@/lib/cart";
import { COMPANY, buildWhatsappGenericLink } from "@/lib/atdb-data";

function NotFoundComponent() {
  const waUrl = buildWhatsappGenericLink(undefined, "en");
  return (
    <div className="flex min-h-screen items-center justify-center bg-iron-deep px-4 text-white">
      <div className="max-w-lg text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full border border-bronze-glow/40 bg-white/5 backdrop-blur-md">
          <Construction className="h-10 w-10 text-bronze-glow" strokeWidth={1.6} />
        </div>
        <p className="mt-6 font-display text-7xl font-bold tracking-tight text-white">404</p>
        <h1 className="mt-2 font-display text-2xl font-bold text-white">Off the blueprint.</h1>
        <p className="mt-3 text-sm text-white/70">
          This page isn't on our site map. Head back to the equipment fleet or message us on WhatsApp — we'll point you the right way.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link
            to="/equipment"
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-gradient-safety px-6 py-3 text-sm font-semibold uppercase tracking-wider text-iron-deep shadow-cta transition-transform hover:-translate-y-0.5"
          >
            Back to Equipment <ArrowRight className="h-4 w-4" />
          </Link>
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-sm border border-white/20 bg-white/5 px-6 py-3 text-sm font-semibold uppercase tracking-wider text-white backdrop-blur-md transition-colors hover:border-bronze-glow hover:text-bronze-glow"
          >
            <MessageCircle className="h-4 w-4" /> WhatsApp Us
          </a>
        </div>
        <p className="mt-8 text-[11px] uppercase tracking-[0.18em] text-white/40">
          {COMPANY.short} · {COMPANY.tagline}
        </p>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "ATDB Trade International — Heavy Equipment Rental in Bangladesh" },
      { name: "description", content: "Bangladesh's premier heavy equipment rental partner since 2000. Cranes, road rollers, excavators. Instant WhatsApp quotation." },
      { name: "author", content: "ATDB Trade International" },
      { name: "creator", content: "Sazid Hossain — A SAZID HOSSAIN ARCHITECTURE" },
      { name: "designer", content: "Sazid Hossain (behance.net/saazidhossain)" },
      { name: "robots", content: "index,follow,max-image-preview:large,max-snippet:-1" },
      { name: "theme-color", content: "#1a1a1a" },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "ATDB Trade International" },
      { property: "og:locale", content: "en_US" },
      { property: "og:locale:alternate", content: "bn_BD" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:title", content: "ATDB Trade International — Heavy Equipment Rental in Bangladesh" },
      { name: "twitter:title", content: "ATDB Trade International — Heavy Equipment Rental in Bangladesh" },
      { property: "og:description", content: "Bangladesh's premier heavy equipment rental partner since 2000. Cranes, road rollers, excavators. Instant WhatsApp quotation." },
      { name: "twitter:description", content: "Bangladesh's premier heavy equipment rental partner since 2000. Cranes, road rollers, excavators. Instant WhatsApp quotation." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/db3f8008-3bf2-4ae9-8444-f372cae1c22c" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/db3f8008-3bf2-4ae9-8444-f372cae1c22c" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "author", href: "https://behance.net/saazidhossain" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": "#org",
              name: "ATDB Trade International",
              alternateName: "M/S ATDB Trade International",
              foundingDate: "2000",
              description:
                "Bangladesh's premier heavy equipment rental partner — cranes, road rollers, excavators, support equipment.",
              areaServed: { "@type": "Country", name: "Bangladesh" },
              address: [
                { "@type": "PostalAddress", addressLocality: "Dhaka", addressCountry: "BD" },
                { "@type": "PostalAddress", addressLocality: "Tangail", addressCountry: "BD" },
              ],
              creator: {
                "@type": "Person",
                "@id": "https://behance.net/saazidhossain#person",
                name: "Sazid Hossain",
                alternateName: "সাজিদ হোসেন",
                jobTitle: "Architect & Digital Designer",
                url: "https://behance.net/saazidhossain",
                sameAs: ["https://behance.net/saazidhossain"],
                brand: { "@type": "Brand", name: "A SAZID HOSSAIN ARCHITECTURE" },
              },
            },
            {
              "@type": "WebSite",
              "@id": "#website",
              name: "ATDB Trade International",
              publisher: { "@id": "#org" },
              creator: { "@id": "https://behance.net/saazidhossain#person" },
              inLanguage: ["en", "bn"],
            },
          ],
        }),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <I18nProvider>
      <CartProvider>
        <Outlet />
      </CartProvider>
    </I18nProvider>
  );
}
