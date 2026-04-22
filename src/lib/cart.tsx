import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Equipment } from "./atdb-data";
import { buildWhatsappCartLink, buildWhatsappRentLink, type CartItem, type CartProject } from "./atdb-data";
import { useI18n } from "./i18n";

const STORAGE_KEY = "atdb_quote_cart";
const LEGACY_STORAGE_KEY = "atdb_quote_cart_v1";

interface PersistedCart {
  items: CartItem[];
  project: CartProject;
}

interface CartCtx {
  items: CartItem[];
  project: CartProject;
  count: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (eq: Equipment) => void;
  remove: (id: string) => void;
  clear: () => void;
  setProject: (p: Partial<CartProject>) => void;
  whatsappUrl: string;
}

const Ctx = createContext<CartCtx | null>(null);

function toCartItem(eq: Equipment, lang: "en" | "bn"): CartItem {
  return {
    id: eq.id,
    name: eq.name,
    capacity: eq.capacity,
    qty: 1,
    category: eq.category,
    waLink: buildWhatsappRentLink(eq, lang),
  };
}

function normalizeItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const value = item as Partial<CartItem> & { qty?: number };
      if (!value.id || !value.name || !value.capacity) return null;
      return {
        id: value.id,
        name: value.name,
        capacity: value.capacity,
        qty: typeof value.qty === "number" && value.qty > 0 ? value.qty : 1,
        category: value.category,
        waLink: value.waLink,
      } satisfies CartItem;
    })
    .filter((item): item is CartItem => item !== null);
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { lang } = useI18n();
  const [items, setItems] = useState<CartItem[]>([]);
  const [project, setProjectState] = useState<CartProject>({});
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<PersistedCart>;
      setItems(normalizeItems(parsed.items));
      if (parsed.project && typeof parsed.project === "object") {
        setProjectState(parsed.project);
      }
      if (localStorage.getItem(LEGACY_STORAGE_KEY)) {
        localStorage.removeItem(LEGACY_STORAGE_KEY);
      }
    } catch {
      /* noop */
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, project }));
    } catch {
      /* noop */
    }
  }, [items, project]);

  const add = (eq: Equipment) => {
    setItems((prev) => {
      if (prev.some((item) => item.id === eq.id)) {
        return prev.filter((item) => item.id !== eq.id);
      }
      return [...prev, toCartItem(eq, lang)];
    });
    setIsOpen(true);
  };

  const remove = (id: string) => setItems((prev) => prev.filter((item) => item.id !== id));
  const clear = () => {
    setItems([]);
    setProjectState({});
  };
  const setProject = (next: Partial<CartProject>) => setProjectState((prev) => ({ ...prev, ...next }));

  const count = items.length;
  const whatsappUrl = useMemo(() => buildWhatsappCartLink(items, project, lang), [items, project, lang]);

  return (
    <Ctx.Provider
      value={{
        items,
        project,
        count,
        isOpen,
        open: () => setIsOpen(true),
        close: () => setIsOpen(false),
        add,
        remove,
        clear,
        setProject,
        whatsappUrl,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useCart() {
  const value = useContext(Ctx);
  if (!value) throw new Error("useCart must be used inside <CartProvider>");
  return value;
}
