import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { I18nProvider, useI18n, type Lang } from "@/lib/i18n";
import { SiteFooter, FOOTER_LEFT, FOOTER_RIGHT } from "@/components/atdb/SiteFooter";

/**
 * DEV-ONLY FIXTURE — /_dev/footer-fixture
 *
 * Renders <SiteFooter /> twice — once in English, once in Bengali — stacked
 * on the same page so any UI change can be eyeballed against both locales
 * without manually toggling the language. Used to confirm:
 *   • The frozen © line (FOOTER_LEFT) is identical across locales.
 *   • The right-side credit chip swaps script (Latin ↔ Bengali) correctly.
 *   • Office labels, contact column, and social icons all translate.
 *
 * Each panel has its OWN <I18nProvider>, so the two footers can hold two
 * independent `lang` values at the same time without polluting the global
 * app context (or each other).
 *
 * Route filename starts with `_dev.` so it's clearly partitioned from
 * customer-facing routes — no nav surface links to it.
 */
export const Route = createFileRoute("/_dev/footer-fixture")({
  head: () => ({
    meta: [
      { title: "Footer Fixture (dev) — ATDB" },
      // Belt-and-braces: keep this fixture out of any search index even
      // though it's only mounted on preview/local hosts in practice.
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: FooterFixturePage,
});

function FooterFixturePage() {
  const year = Math.max(2026, new Date().getFullYear());

  // The two panels each call setLang() on mount, which writes to
  // localStorage["atdb_lang"] and to <html lang="…">. Without protection,
  // visiting this fixture would silently overwrite the user's saved
  // language preference. Snapshot both values on mount and restore them on
  // unmount so the fixture leaves no trace.
  useEffect(() => {
    const STORAGE_KEY = "atdb_lang";
    const savedLang = (() => {
      try { return localStorage.getItem(STORAGE_KEY); } catch { return null; }
    })();
    const savedHtmlLang = document.documentElement.lang;
    return () => {
      try {
        if (savedLang === null) localStorage.removeItem(STORAGE_KEY);
        else localStorage.setItem(STORAGE_KEY, savedLang);
      } catch { /* ignore */ }
      document.documentElement.lang = savedHtmlLang;
    };
  }, []);

  return (
    <div className="min-h-screen bg-muted/30 py-10">
      <div className="container-page mb-8 space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-bronze-glow">
          Dev fixture
        </p>
        <h1 className="font-display text-3xl font-bold text-iron">
          Footer · bilingual smoke check
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Each panel below mounts its own <code>I18nProvider</code> at a fixed
          locale so you can confirm the language toggle plumbing without
          flipping the global app language. The frozen © line should read
          identically in both panels; the designer credit chip should swap
          between Latin and Bengali script.
        </p>
        <dl className="mt-4 grid gap-2 rounded-md border border-border bg-card p-4 text-xs text-muted-foreground sm:grid-cols-2">
          <div>
            <dt className="font-semibold text-iron">Expected © (both panels)</dt>
            <dd className="mt-1 font-mono">{FOOTER_LEFT(year)}</dd>
          </div>
          <div>
            <dt className="font-semibold text-iron">Expected credit chip</dt>
            <dd className="mt-1 font-mono">
              EN: {FOOTER_RIGHT.en} · BN: {FOOTER_RIGHT.bn}
            </dd>
          </div>
        </dl>
      </div>

      <FixturePanel lang="en" label="English (en)" />
      <div className="h-10" />
      <FixturePanel lang="bn" label="Bengali (bn)" />
    </div>
  );
}

/** One pane: an isolated provider + a banner + the real <SiteFooter />. */
function FixturePanel({ lang, label }: { lang: Lang; label: string }) {
  return (
    <section aria-label={`Footer preview — ${label}`} className="border-y border-border">
      <div className="container-page py-3 text-xs font-semibold uppercase tracking-[0.18em] text-iron/70">
        {label}
      </div>
      <I18nProvider>
        <ForceLang lang={lang} />
        <SiteFooter />
      </I18nProvider>
    </section>
  );
}

/**
 * Imperatively pin the surrounding <I18nProvider> to a specific locale.
 * The provider always boots in `en` and then hydrates from localStorage,
 * which is the wrong shape here (we need TWO independent locales at once),
 * so we override with setLang on mount.
 */
function ForceLang({ lang }: { lang: Lang }) {
  const { setLang } = useI18n();
  useEffect(() => {
    setLang(lang);
    // We intentionally only run on mount — the parent panel hard-codes lang.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
