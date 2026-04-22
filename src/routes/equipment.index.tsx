import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ArrowRight, Search, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Layout } from "@/components/atdb/Layout";
import { EquipmentCard, equipmentGridVariants } from "@/components/atdb/EquipmentCard";
import { EquipmentGridSkeleton } from "@/components/atdb/Skeletons";
import { CATEGORIES, FLEET, type EquipmentCategory } from "@/lib/atdb-data";
import { useI18n } from "@/lib/i18n";
import { canonical, twitterMeta, SITE_ORIGIN, breadcrumbLd } from "@/lib/seo";

const EQUIPMENT_TITLE = "Equipment Fleet — ATDB Trade International";
const EQUIPMENT_DESC = "Browse ATDB's complete heavy equipment fleet: 7 mobile cranes, 9 road rollers, 6 excavators, plus support equipment. Liebherr, Kato, Sakai, CAT, Komatsu, JCB, CASE.";

// ItemList JSON-LD over the entire fleet — gives search engines a structured
// inventory of every machine on a single page so equipment-detail listings
// can show as rich results without crawling each detail page.
const equipmentItemListLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "ATDB Trade International — Heavy Equipment Fleet",
  description: EQUIPMENT_DESC,
  numberOfItems: FLEET.length,
  itemListElement: FLEET.map((eq, idx) => ({
    "@type": "ListItem",
    position: idx + 1,
    url: `${SITE_ORIGIN}/equipment/${eq.category}/${eq.id.toLowerCase()}`,
    name: eq.name,
  })),
};

const equipmentBreadcrumbLd = breadcrumbLd([
  { name: "Home", path: "/" },
  { name: "Equipment", path: "/equipment" },
]);

type SortKey = "capacity" | "newest" | "brand";
type CatFilter = "all" | EquipmentCategory;

// Pull leading numeric tonnage out of strings like "120 Tons", "4/6 Ton", "Backhoe Loader".
function capacityToTons(c: string): number {
  const m = c.match(/([0-9]+(?:\.[0-9]+)?)/);
  return m ? parseFloat(m[1]) : 0;
}

export const Route = createFileRoute("/equipment/")({
  head: () => ({
    meta: [
      { title: EQUIPMENT_TITLE },
      { name: "description", content: EQUIPMENT_DESC },
      { property: "og:title", content: "Equipment Fleet | ATDB Trade International" },
      { property: "og:description", content: "30+ certified heavy machines across cranes, rollers, excavators and support equipment." },
      ...twitterMeta({
        title: "Equipment Fleet | ATDB Trade International",
        description: "30+ certified heavy machines across cranes, rollers, excavators and support equipment.",
      }),
    ],
    links: [{ rel: "canonical", href: canonical("/equipment") }],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(equipmentItemListLd) },
      { type: "application/ld+json", children: JSON.stringify(equipmentBreadcrumbLd) },
    ],
  }),
  /**
   * Loader returns the static fleet manifest. It's synchronous today, but
   * routing it through `loader` gives us a real TanStack lifecycle hook —
   * if/when this is swapped for an async source (CMS, DB), the
   * `pendingComponent` below will already wire up correctly with no
   * downstream changes.
   */
  loader: () => ({ fleet: FLEET }),
  /**
   * Route-level loading state. Replaces the previous setTimeout-based
   * "hydrating" flag in the component. `pendingMs: 0` shows the skeleton
   * immediately; `pendingMinMs: 320` keeps it on screen long enough to
   * avoid a flash if the loader resolves on the next tick.
   */
  pendingMs: 0,
  pendingMinMs: 320,
  pendingComponent: () => (
    <Layout>
      <section className="bg-iron-deep py-20 text-white">
        <div className="container-page">
          <div className="h-3 w-24 rounded-full bg-white/10" />
          <div className="mt-4 h-10 w-2/3 max-w-3xl rounded-md bg-white/10" />
          <div className="mt-3 h-4 w-1/2 max-w-2xl rounded-md bg-white/10" />
        </div>
      </section>
      <section className="bg-muted/40 py-16 md:py-20">
        <div className="container-page">
          <EquipmentGridSkeleton count={6} />
        </div>
      </section>
    </Layout>
  ),
  errorComponent: ({ error }) => (
    <Layout>
      <section className="container-page py-20">
        <h1 className="font-display text-2xl font-bold text-iron">Could not load fleet</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
      </section>
    </Layout>
  ),
  component: EquipmentIndex,
});

function EquipmentIndex() {
  const { t, lang } = useI18n();
  const fontClass = lang === "bn" ? "font-bn" : "font-display";
  const { fleet } = Route.useLoaderData();

  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<CatFilter>("all");
  const [sort, setSort] = useState<SortKey>("capacity");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = fleet.filter((eq) => {
      if (cat !== "all" && eq.category !== cat) return false;
      if (!q) return true;
      return (
        eq.name.toLowerCase().includes(q) ||
        eq.brand.toLowerCase().includes(q) ||
        eq.model.toLowerCase().includes(q) ||
        eq.capacity.toLowerCase().includes(q) ||
        eq.id.toLowerCase().includes(q)
      );
    });
    list = [...list].sort((a, b) => {
      if (sort === "brand") return a.brand.localeCompare(b.brand);
      if (sort === "newest") return (b.year ?? 0) - (a.year ?? 0);
      return capacityToTons(b.capacity) - capacityToTons(a.capacity);
    });
    return list;
  }, [query, cat, sort, fleet]);

  const reset = () => {
    setQuery("");
    setCat("all");
    setSort("capacity");
  };

  return (
    <Layout>
      <section className="bg-iron-deep py-20 text-white">
        <div className="container-page">
          <p className={`eyebrow !text-bronze-glow ${lang === "bn" ? "font-bn" : ""}`}>{t("eq.eyebrow")}</p>
          <h1 className={`mt-2 max-w-3xl text-4xl font-bold text-white md:text-5xl ${fontClass}`}>
            {t("eq.title")}
          </h1>
          <p className={`mt-4 max-w-2xl text-white/80 ${fontClass}`}>
            {t("eq.sub")}
          </p>
        </div>
      </section>

      {/* Filter / search bar */}
      <section className="border-b border-border bg-card">
        <div className="container-page py-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative flex-1 lg:max-w-md">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("eq.search.ph")}
                aria-label={t("eq.search.ph")}
                className={`w-full rounded-sm border border-border bg-background py-2.5 pl-10 pr-10 text-sm text-iron focus:border-safety focus:outline-none ${fontClass}`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-sm text-muted-foreground hover:bg-muted hover:text-iron"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              <label className={`text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground ${fontClass}`}>
                {t("eq.sort.label")}
              </label>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                aria-label={t("eq.sort.label")}
                className={`rounded-sm border border-border bg-background px-3 py-2 text-sm text-iron focus:border-safety focus:outline-none ${fontClass}`}
              >
                <option value="capacity">{t("eq.sort.capacity")}</option>
                <option value="newest">{t("eq.sort.newest")}</option>
                <option value="brand">{t("eq.sort.brand")}</option>
              </select>
            </div>
          </div>

          {/* Category tabs */}
          <div className="mt-4 flex flex-wrap gap-2">
            {(["all", ...Object.keys(CATEGORIES)] as CatFilter[]).map((slug) => {
              const active = cat === slug;
              const label = slug === "all" ? t("eq.filter.all") : t(`cat.${slug}.label` as Parameters<typeof t>[0]);
              const count = slug === "all" ? FLEET.length : FLEET.filter((f) => f.category === slug).length;
              return (
                <button
                  key={slug}
                  type="button"
                  onClick={() => setCat(slug)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] transition-colors ${
                    active
                      ? "border-safety bg-safety text-iron-deep"
                      : "border-border bg-background text-iron hover:border-safety hover:text-safety"
                  } ${fontClass}`}
                >
                  {label}
                  <span className={`text-[10px] font-bold ${active ? "text-iron-deep/70" : "text-muted-foreground"}`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <p className={`mt-4 text-xs text-muted-foreground ${fontClass}`}>
            {t("eq.results.count")} <span className="font-semibold text-iron">{filtered.length}</span>{" "}
            {t("eq.results.of")} <span className="font-semibold text-iron">{fleet.length}</span> {t("eq.results.units")}
          </p>
        </div>
      </section>

      <section className="bg-muted/40 py-16 md:py-20">
        <div className="container-page">
          {filtered.length === 0 ? (
            <div className="rounded-md border border-dashed border-border bg-card py-20 text-center">
              <p className={`text-base font-semibold text-iron ${fontClass}`}>{t("eq.results.empty")}</p>
              <button
                type="button"
                onClick={reset}
                className={`mt-4 inline-flex items-center gap-1 text-sm font-semibold text-safety hover:underline ${fontClass}`}
              >
                {t("eq.results.reset")} <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <motion.div
              key={`${cat}-${sort}-${query}`}
              initial="hidden"
              animate="visible"
              variants={equipmentGridVariants}
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {filtered.map((eq) => (
                  <EquipmentCard key={eq.id} eq={eq} />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>

        {/* Quick category links — preserved as a secondary nav under results */}
        <div className="container-page mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Object.values(CATEGORIES).map((c) => (
            <Link
              key={c.slug}
              to="/equipment/$category"
              params={{ category: c.slug }}
              className={`group inline-flex items-center justify-between rounded-sm border border-border bg-card px-4 py-3 text-sm font-semibold text-iron transition-colors hover:border-safety hover:text-safety ${fontClass}`}
            >
              <span>{t(`cat.${c.slug}.label` as Parameters<typeof t>[0])}</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          ))}
        </div>
      </section>
    </Layout>
  );
}
