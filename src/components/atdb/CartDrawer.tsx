import { useEffect } from "react";
import { Calendar, MapPin, ShoppingCart, Trash2, X } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useI18n } from "@/lib/i18n";
import { WhatsappButton } from "./WhatsappButton";

export function CartDrawer() {
  const { isOpen, close, items, project, setProject, remove, clear, whatsappUrl, count } = useCart();
  const { t, lang } = useI18n();
  const fontClass = lang === "bn" ? "font-bn" : "font-body";

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [close, isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label={t("cart.title")}>
      <button type="button" aria-label={t("cart.close")} onClick={close} className="absolute inset-0 bg-black/50 backdrop-blur-sm" />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-[380px] flex-col border-l border-glass-border bg-atdb-navy-card text-text-primary shadow-2xl">
        <div className="flex items-center justify-between border-b border-glass-border px-5 py-5">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-atdb-amber-mist text-text-amber">
              <ShoppingCart className="h-5 w-5" />
            </div>
            <div>
              <p className={`text-lg font-semibold ${fontClass}`}>{t("cart.title")}</p>
              <p className="text-[11px] uppercase tracking-[0.16em] text-text-muted">{count} {t("common.units")}</p>
            </div>
          </div>
          <button type="button" onClick={close} className="grid h-10 w-10 place-items-center rounded-full border border-glass-border bg-glass-bg text-text-primary">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="grid h-16 w-16 place-items-center rounded-full bg-glass-bg text-text-amber">
                <ShoppingCart className="h-7 w-7" />
              </div>
              <p className={`mt-5 text-base font-semibold ${fontClass}`}>{t("cart.empty.t")}</p>
              <p className={`mt-2 max-w-xs text-sm leading-6 text-text-secondary ${fontClass}`}>{t("cart.empty.d")}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <article key={item.id} className="brand-glass rounded-lg p-4 text-left">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] text-text-amber">{item.id}</p>
                      <p className={`mt-1 text-sm font-semibold text-text-primary ${fontClass}`}>{item.name}</p>
                      <p className="mt-1 text-xs text-text-secondary">{item.capacity}</p>
                      {item.category ? <p className="mt-2 text-[11px] uppercase tracking-[0.14em] text-text-muted">{item.category}</p> : null}
                    </div>
                    <button type="button" aria-label={t("cart.remove")} onClick={() => remove(item.id)} className="grid h-8 w-8 place-items-center rounded-full text-text-muted hover:bg-glass-bg hover:text-text-primary">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}

              <div className="brand-glass rounded-lg p-4">
                <p className="text-[11px] uppercase tracking-[0.16em] text-text-amber">{t("cart.project")}</p>
                <div className="mt-4 space-y-3">
                  <Field icon={<MapPin className="h-3.5 w-3.5" />} label={t("cart.location")} value={project.location ?? ""} onChange={(value) => setProject({ location: value })} placeholder={t("cart.location.ph")} fontClass={fontClass} />
                  <div className="grid grid-cols-2 gap-3">
                    <Field icon={<Calendar className="h-3.5 w-3.5" />} label={t("cart.start")} value={project.startDate ?? ""} onChange={(value) => setProject({ startDate: value })} type="date" fontClass={fontClass} />
                    <Field icon={<Calendar className="h-3.5 w-3.5" />} label={t("cart.end")} value={project.endDate ?? ""} onChange={(value) => setProject({ endDate: value })} type="date" fontClass={fontClass} />
                  </div>
                  <div>
                    <label className={`mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-text-muted ${fontClass}`}>{t("cart.notes")}</label>
                    <textarea value={project.notes ?? ""} onChange={(event) => setProject({ notes: event.target.value.slice(0, 500) })} maxLength={500} rows={3} placeholder={t("cart.notes.ph")} className={`w-full rounded-md border border-glass-border bg-glass-bg px-3 py-2 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-glass-border-hover ${fontClass}`} />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-glass-border px-5 py-5">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => { clear(); close(); }}>
              <WhatsappButton href={whatsappUrl} variant="drawer" fullWidth className="pointer-events-none">
                {t("cart.send")} ({count})
              </WhatsappButton>
            </a>
            <button type="button" onClick={clear} className={`mt-3 w-full text-center text-xs text-text-muted hover:text-text-primary ${fontClass}`}>{t("cart.clear")}</button>
          </div>
        ) : null}
      </aside>
    </div>
  );
}

function Field({
  icon,
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  fontClass,
}: {
  icon?: React.ReactNode;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  fontClass?: string;
}) {
  return (
    <div>
      <label className={`mb-1.5 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-text-muted ${fontClass ?? ""}`}>
        {icon}
        {label}
      </label>
      <input type={type} value={value} onChange={(event) => onChange(event.target.value.slice(0, 200))} placeholder={placeholder} className={`h-11 w-full rounded-md border border-glass-border bg-glass-bg px-3 text-sm text-text-primary outline-none placeholder:text-text-muted focus:border-glass-border-hover ${fontClass ?? ""}`} />
    </div>
  );
}
