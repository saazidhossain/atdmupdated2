import { createFileRoute } from "@tanstack/react-router";
import { Layout } from "@/components/atdb/Layout";
import { COMPANY } from "@/lib/atdb-data";
import { ShieldCheck, FileCheck, Building2, Leaf, Scale, BadgeCheck, MapPin, Users } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { LeadershipGridSkeleton } from "@/components/atdb/Skeletons";
import { canonical, twitterMeta } from "@/lib/seo";

const ABOUT_TITLE = "About ATDB — 26 Years of Heavy Equipment Excellence in Bangladesh";
const ABOUT_DESC = "Founded in 2000, ATDB Trade International is a 1st Class government-approved contractor and heavy equipment supplier with offices in Dhaka and Tangail.";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: ABOUT_TITLE },
      { name: "description", content: ABOUT_DESC },
      { property: "og:title", content: "About Us | ATDB Trade International — Since 2000" },
      { property: "og:description", content: "26 years building Bangladesh — certified fleet, 25 staff, 2 offices, government-compliant." },
      ...twitterMeta({ title: "About Us | ATDB Trade International — Since 2000", description: "26 years building Bangladesh — certified fleet, 25 staff, 2 offices, government-compliant." }),
    ],
    links: [{ rel: "canonical", href: canonical("/about") }],
  }),
  /**
   * Static-data loader. Same rationale as /equipment — gives us a real
   * pending state hook today (with synchronous resolution it never fires)
   * and a clean place to swap in async leadership/CMS data later.
   */
  loader: () => ({ proprietor: COMPANY.proprietor, ceo: COMPANY.ceo }),
  pendingMs: 0,
  pendingMinMs: 280,
  pendingComponent: () => (
    <Layout>
      <section className="bg-iron-deep py-24 text-white">
        <div className="container-page">
          <div className="h-3 w-24 rounded-full bg-white/10" />
          <div className="mt-3 h-10 w-2/3 rounded-md bg-white/10" />
          <div className="mt-5 h-4 w-1/2 rounded-md bg-white/10" />
        </div>
      </section>
      <section className="bg-background py-20">
        <div className="container-page grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          <LeadershipGridSkeleton count={2} />
          <LeadershipGridSkeleton count={2} />
        </div>
      </section>
    </Layout>
  ),
  component: AboutPage,
});

function AboutPage() {
  const { t, lang } = useI18n();
  const fontClass = lang === "bn" ? "font-bn" : "font-display";

  const VALUES = [
    { icon: ShieldCheck, t: t("about.value.safety.t"), d: t("about.value.safety.d") },
    { icon: FileCheck, t: t("about.value.compliance.t"), d: t("about.value.compliance.d") },
    { icon: Building2, t: t("about.value.reliability.t"), d: t("about.value.reliability.d") },
    { icon: Leaf, t: t("about.value.responsibility.t"), d: t("about.value.responsibility.d") },
  ];

  /**
   * LEGAL & COMPLIANCE — public-facing certifications only.
   * Tax/bank identifiers (TIN, VAT) are intentionally NOT rendered on the
   * marketing site and must never be reintroduced. The build verifier
   * (scripts/build-static.mjs) greps dist/static/ for those literals and
   * fails the build if they leak in.
   */
  const LEGAL: Array<{ icon: typeof BadgeCheck; label: string; value: string }> = [
    { icon: BadgeCheck, label: t("about.cred.inspection"), value: t("spec.val.cis") },
    { icon: Scale,      label: t("about.cred.class"),      value: t("about.cred.classV") },
  ];

  const STATS = [
    { icon: Building2, value: COMPANY.yearsOperating, label: t("about.stat.years") },
    { icon: Users,     value: COMPANY.staff,           label: t("about.stat.staff") },
    { icon: MapPin,    value: COMPANY.offices.length,  label: t("about.stat.offices") },
  ];

  return (
    <Layout>
      <section className="bg-iron-deep py-24 text-white">
        <div className="container-page">
          <div className="max-w-3xl">
            <p className={`eyebrow !text-bronze-glow ${lang === "bn" ? "font-bn" : ""}`}>{t("about.eyebrow")}</p>
            <h1 className={`mt-3 text-4xl font-bold leading-tight text-white md:text-5xl ${fontClass}`}>
              {t("about.title")}
            </h1>
            <p className={`mt-5 max-w-2xl text-lg leading-relaxed text-white/80 ${fontClass}`}>
              {t("about.lede")}
            </p>
          </div>

          {/* Stat strip — anchors the hero, mirrors the column rhythm below */}
          <dl className="mt-12 grid gap-4 sm:grid-cols-3">
            {STATS.map((s) => (
              <div
                key={s.label}
                className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/[0.04] p-5 backdrop-blur-md transition-all duration-500 hover:border-bronze-glow/40 hover:bg-white/[0.07]"
              >
                <span aria-hidden className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-bronze-glow/60 to-transparent" />
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 place-items-center rounded-md border border-white/10 bg-white/[0.06] text-bronze-glow">
                    <s.icon className="h-4 w-4" strokeWidth={2.2} />
                  </span>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-display text-2xl font-bold text-white tabular-nums">{s.value}</span>
                    <span className={`text-xs uppercase tracking-[0.18em] text-white/60 ${fontClass}`}>{s.label}</span>
                  </div>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="bg-background py-20">
        <div className="container-page grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          {/* Leadership — mirrors the Values card aesthetic:
              conic bronze halo, diagonal white sweep, gradient orange icon chip. */}
          <div className="flex h-full flex-col">
            <p className={`eyebrow ${lang === "bn" ? "font-bn" : ""}`}>{t("about.leadership")}</p>
            <h2 className={`mt-2 text-3xl font-bold text-iron md:text-4xl ${fontClass}`}>{t("about.leadership.title")}</h2>
            <div className="mt-8 grid flex-1 gap-6 sm:grid-cols-2">
              {[
                { role: t("about.role.proprietor"), name: COMPANY.proprietor, icon: Users },
                { role: t("about.role.ceo"),         name: COMPANY.ceo,        icon: BadgeCheck },
              ].map((p) => (
                <div
                  key={p.role}
                  className="group relative overflow-hidden rounded-md border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-safety/40 hover:shadow-cta"
                >
                  {/* Conic bronze halo — same recipe as Values cards */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -inset-px rounded-md opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-70"
                    style={{
                      background:
                        "conic-gradient(from 180deg at 50% 50%, rgba(245,124,0,0.45), rgba(212,162,77,0.35), rgba(245,124,0,0.45))",
                    }}
                  />
                  {/* Diagonal white sweep */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />
                  {/* Gradient-orange icon chip — matches Values */}
                  <div className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-sm border border-iron/15 bg-white/40 backdrop-blur-md backdrop-saturate-150 transition-colors group-hover:border-safety/50">
                    <span
                      className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[hsl(24,94%,53%)] to-[hsl(20,90%,42%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,124,0,0.45)] ring-1 ring-white/30 transition-transform duration-300 group-hover:rotate-[10deg]"
                    >
                      <p.icon className="h-4 w-4 text-white" strokeWidth={2.2} />
                    </span>
                  </div>
                  <p className={`relative mt-4 text-[11px] uppercase tracking-[0.2em] text-safety ${fontClass}`}>{p.role}</p>
                  <p className={`relative mt-1 font-display text-xl font-semibold leading-snug text-iron transition-colors group-hover:text-safety`}>{p.name}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Legal & Compliance — certifications only.
              Each row is now a Values-style card to match the aesthetic.
              No tax/bank identifiers are rendered. */}
          <aside className="flex h-full flex-col">
            <p className={`eyebrow ${lang === "bn" ? "font-bn" : ""}`}>{t("about.legal.eyebrow")}</p>
            <h2 className={`mt-2 text-3xl font-bold text-iron md:text-4xl ${fontClass}`}>{t("about.legal.title")}</h2>

            <div className="mt-8 grid flex-1 gap-6 sm:grid-cols-2">
              {LEGAL.map((row) => (
                <div
                  key={row.label}
                  className="group relative overflow-hidden rounded-md border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-safety/40 hover:shadow-cta"
                >
                  <span
                    aria-hidden
                    className="pointer-events-none absolute -inset-px rounded-md opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-70"
                    style={{
                      background:
                        "conic-gradient(from 180deg at 50% 50%, rgba(245,124,0,0.45), rgba(212,162,77,0.35), rgba(245,124,0,0.45))",
                    }}
                  />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                  />
                  <div className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-sm border border-iron/15 bg-white/40 backdrop-blur-md backdrop-saturate-150 transition-colors group-hover:border-safety/50">
                    <span
                      className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[hsl(24,94%,53%)] to-[hsl(20,90%,42%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,124,0,0.45)] ring-1 ring-white/30 transition-transform duration-300 group-hover:rotate-[10deg]"
                    >
                      <row.icon className="h-4 w-4 text-white" strokeWidth={2.2} />
                    </span>
                  </div>
                  <p className={`relative mt-4 text-[11px] uppercase tracking-[0.2em] text-muted-foreground ${fontClass}`}>{row.label}</p>
                  <p className={`relative mt-1 font-display text-lg font-semibold leading-snug text-iron transition-colors group-hover:text-safety ${fontClass}`}>
                    {row.value}
                  </p>
                </div>
              ))}
            </div>

            <p className={`mt-4 text-xs leading-relaxed text-muted-foreground ${fontClass}`}>
              {t("about.legal.note")}
            </p>
          </aside>
        </div>
      </section>

      <section className="bg-muted/40 py-20">
        <div className="container-page">
          <p className={`eyebrow ${lang === "bn" ? "font-bn" : ""}`}>{t("about.values")}</p>
          <h2 className={`mt-2 max-w-2xl text-3xl font-bold text-iron md:text-4xl ${fontClass}`}>
            {t("about.values.title")}
          </h2>
          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((v) => (
              <div
                key={v.t}
                className="group relative overflow-hidden rounded-md border border-border bg-card p-6 shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-safety/40 hover:shadow-cta"
              >
                <span
                  aria-hidden
                  className="pointer-events-none absolute -inset-px rounded-md opacity-0 blur-md transition-opacity duration-500 group-hover:opacity-70"
                  style={{
                    background:
                      "conic-gradient(from 180deg at 50% 50%, rgba(245,124,0,0.45), rgba(212,162,77,0.35), rgba(245,124,0,0.45))",
                  }}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
                />
                <div className="relative grid h-11 w-11 place-items-center overflow-hidden rounded-sm border border-iron/15 bg-white/40 backdrop-blur-md backdrop-saturate-150 transition-colors group-hover:border-safety/50">
                  <span
                    className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[hsl(24,94%,53%)] to-[hsl(20,90%,42%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_2px_8px_rgba(245,124,0,0.45)] ring-1 ring-white/30 transition-transform duration-300 group-hover:rotate-[10deg]"
                  >
                    <v.icon className="h-4 w-4 text-white" strokeWidth={2.2} />
                  </span>
                </div>
                <h3 className={`relative mt-4 text-lg font-semibold text-iron transition-colors group-hover:text-safety ${fontClass}`}>{v.t}</h3>
                <p className={`relative mt-2 text-sm text-muted-foreground ${fontClass}`}>{v.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </Layout>
  );
}
