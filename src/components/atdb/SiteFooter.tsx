import { Link } from "@tanstack/react-router";
import { MapPin, Phone, Mail, Facebook, MessageCircle } from "lucide-react";
import { useState } from "react";
import logo from "@/assets/brand/atdb-logo-dark.webp";
import { COMPANY, buildWhatsappGenericLink } from "@/lib/atdb-data";
import { useI18n } from "@/lib/i18n";

/**
 * FOOTER CREDIT — frozen brand strings.
 * These strings are LOCKED — never reword or translate per locale.
 * They are pinned by tests in scripts/build-static.mjs and the brand brief.
 * The © year auto-rolls forward via new Date().getFullYear() (min 2026).
 *
 * IMPORTANT: TIN/VAT must NOT appear in the footer.
 * They live only on /about under the "Legal & Compliance" subsection.
 */
const CREDIT_EN = "A SAZID HOSSAIN ARCHITECTURE" as const;
const CREDIT_BN = "একটি সাজিদ হোসেন স্থাপত্য" as const;
const CREDIT_YEAR_BASE = 2026 as const;

/**
 * Composed copyright lines — exposed so the build verifier
 * (scripts/build-static.mjs) can checksum the literal output.
 * Format: "© <year> <company name>. All rights reserved."
 * The right-side credit alternates per locale via the language toggle.
 */
export const FOOTER_LEFT = (year: number) =>
  `© ${year} M/S ATDB Trade International. All rights reserved.` as const;
export const FOOTER_RIGHT = { en: CREDIT_EN, bn: CREDIT_BN } as const;

export function SiteFooter() {
  const { t, lang } = useI18n();
  const fontClass = lang === "bn" ? "font-bn" : "font-display";

  // Auto-updating © year — clamps to ≥ CREDIT_YEAR_BASE so SSR + client agree.
  const [year] = useState<number>(() => Math.max(CREDIT_YEAR_BASE, new Date().getFullYear()));

  const links = [
    { to: "/equipment" as const, l: t("nav.equipment") },
    { to: "/projects" as const, l: t("nav.projects") },
    { to: "/about" as const, l: t("nav.about") },
    { to: "/contact" as const, l: t("nav.contact") },
  ];

  const officeFor = (city: string) => {
    if (city === "Dhaka") return { label: t("office.corporate"), city: t("office.dhaka"), addr: t("office.dhaka.address") };
    return { label: t("office.branch"), city: t("office.tangail"), addr: t("office.tangail.address") };
  };

  return (
    <footer className="bg-gradient-iron text-white/85">
      <div className="container-page grid gap-12 py-16 md:grid-cols-4">
        <div className="md:col-span-1">
          <img src={logo} alt="ATDB Trade International" width={220} height={64} className="h-14 w-auto object-contain" />
          <p className={`mt-5 max-w-xs text-sm leading-relaxed text-white/65 ${fontClass}`}>
            {t("footer.tagline")}
          </p>
        </div>

        <div>
          <h4 className="eyebrow !text-bronze-glow">{t("footer.contact")}</h4>
          <ul className={`mt-4 space-y-2.5 text-sm text-white/75 ${fontClass}`}>
            <li>
              <a href={`tel:${COMPANY.phones[0].number}`} className="inline-flex items-center gap-2.5 transition-colors hover:text-safety">
                <Phone className="h-3.5 w-3.5 text-bronze-glow" strokeWidth={2} />
                <span>{COMPANY.phones[0].number}</span>
              </a>
            </li>
            <li>
              <a href={`mailto:${COMPANY.email}`} className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-safety">
                <Mail className="h-3.5 w-3.5 text-bronze-glow" strokeWidth={2} />
                <span>{COMPANY.email}</span>
              </a>
            </li>
          </ul>

          <div className="mt-5 flex items-center gap-1">
            <a
              href={buildWhatsappGenericLink(undefined, lang)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="grid h-9 w-9 place-items-center rounded-sm text-white/65 transition-colors hover:bg-white/5 hover:text-safety"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={1.75} />
            </a>
            <a
              href={COMPANY.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Visit ATDB on Facebook"
              className="grid h-9 w-9 place-items-center rounded-sm text-white/65 transition-colors hover:bg-white/5 hover:text-safety"
            >
              <Facebook className="h-4 w-4" strokeWidth={1.75} />
            </a>
          </div>
        </div>

        <div>
          <h4 className="eyebrow !text-bronze-glow">{t("footer.offices")}</h4>
          <ul className="mt-4 space-y-4 text-sm text-white/75">
            {COMPANY.offices.map((o) => {
              const loc = officeFor(o.city);
              return (
                <li key={o.city} className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-bronze-glow" />
                  <div>
                    <p className={`text-sm font-semibold text-white ${fontClass}`}>{loc.label}</p>
                    <p className={`text-xs leading-relaxed ${fontClass}`}>{loc.addr}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div>
          <h4 className="eyebrow !text-bronze-glow">{t("footer.explore")}</h4>
          <ul className="mt-4 space-y-2 text-sm">
            {links.map((i) => (
              <li key={i.to}>
                <Link to={i.to} className={`text-white/75 transition-colors hover:text-safety ${fontClass}`}>
                  {i.l}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/*
        The fixed WhatsApp FAB sits at bottom-right (~h-14 + 1rem inset on
        mobile). Without bottom padding here, it visually overlaps the
        designer credit chip on small screens. We add `pb-20 md:pb-0` to
        reserve clearance on mobile, and constrain the chip to the start
        on mobile so the right edge stays clear of the FAB.
      */}
      <div className="relative border-t border-white/10 pb-32 md:pb-0">
        {/* Subtle bronze underglow to anchor the credit strip */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-bronze-glow/40 to-transparent"
        />
        <div className="container-page grid justify-items-center gap-4 py-5 text-xs text-white/50 md:grid-cols-[1fr_auto_1fr] md:items-center">
          {/* LEFT — frozen © line. Identical text across all locales. */}
          <p className="justify-self-center text-center font-display md:justify-self-start md:text-left">{FOOTER_LEFT(year)}</p>

          {/* Designer credit — centered for all breakpoints to avoid FAB overlap */}
          <a
            href="https://www.behance.net/saazidhossain"
            target="_blank"
            rel="noopener noreferrer author"
            title="Sazid Hossain — Architect & Designer · Behance portfolio"
            aria-label="Designed by Sazid Hossain — opens Behance portfolio in a new tab"
            className="atdb-credit-chip group relative row-start-2 justify-self-center overflow-hidden rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 backdrop-blur-md transition-all duration-500 hover:border-bronze-glow/40 hover:bg-white/[0.07] hover:shadow-[0_6px_22px_-10px_oklch(0.78_0.13_65/0.38)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-bronze-glow/70 focus-visible:ring-offset-2 focus-visible:ring-offset-iron-deep md:row-start-auto"
          >
            {/* Sheen sweep on hover — RTL-safe */}
            <span
              aria-hidden="true"
              className="atdb-credit-sheen pointer-events-none absolute inset-0 bg-gradient-to-r from-transparent via-white/12 to-transparent"
            />
            {/* Inner top highlight — glass meniscus */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
            />

            <span
              aria-hidden="true"
              className="atdb-credit-dot h-1.5 w-1.5 shrink-0 rounded-full bg-bronze-glow transition-transform duration-500 group-hover:scale-125"
            />
            {/* RIGHT — credit follows the active locale via the language toggle. */}
            {lang === "bn" ? (
              <span
                key="bn"
                lang="bn"
                className="atdb-credit-name font-bn text-[12px] font-semibold tracking-wide bg-gradient-to-r from-bronze-glow via-safety to-bronze-glow bg-clip-text text-center text-transparent sm:text-[13px]"
              >
                {CREDIT_BN}
              </span>
            ) : (
              <span
                key="en"
                lang="en"
                className="atdb-credit-name font-display text-center text-[11px] font-bold uppercase text-transparent sm:text-[12px]"
              >
                <span className="text-white/70">A </span>
                <span className="atdb-credit-name-strong">SAZID HOSSAIN</span>
                <span className="text-white/70"> ARCHITECTURE</span>
              </span>
            )}
            {/* Always render the alternate locale for accessibility / SEO. */}
            <span className="sr-only">
              {lang === "bn" ? CREDIT_EN : CREDIT_BN}
            </span>
          </a>
          <div className="hidden md:block md:justify-self-end" aria-hidden="true" />
        </div>
      </div>
    </footer>
  );
}
