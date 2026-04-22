import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

type Variant = "header" | "fab" | "cta" | "ctaDark" | "drawer" | "hero";

interface WhatsappButtonProps {
  href: string;
  children?: ReactNode;
  variant?: Variant;
  className?: string;
  ariaLabel?: string;
  fullWidth?: boolean;
}

function WaGlyph({ className = "h-4 w-4 fill-white" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M19.11 17.32c-.27-.13-1.59-.78-1.84-.87-.25-.09-.43-.13-.61.13-.18.27-.7.87-.85 1.05-.16.18-.31.2-.58.07-.27-.13-1.13-.42-2.16-1.34-.8-.71-1.34-1.6-1.49-1.86-.16-.27-.02-.41.12-.55.12-.12.27-.31.4-.46.13-.16.18-.27.27-.45.09-.18.04-.34-.02-.47-.07-.13-.61-1.46-.83-2-.22-.53-.45-.46-.62-.47l-.53-.01a1.02 1.02 0 0 0-.74.34c-.25.27-.96.94-.96 2.29 0 1.35.99 2.66 1.13 2.84.13.18 1.95 2.98 4.72 4.18.66.28 1.18.45 1.58.58.66.21 1.27.18 1.74.11.53-.08 1.59-.65 1.81-1.27.22-.62.22-1.16.16-1.27-.07-.11-.25-.18-.52-.31zM16.06 5.33c-5.91 0-10.71 4.8-10.71 10.7 0 1.89.5 3.74 1.45 5.36L5 27l5.78-1.51a10.7 10.7 0 0 0 5.28 1.36h.01c5.9 0 10.7-4.8 10.7-10.71 0-2.86-1.11-5.55-3.13-7.57a10.65 10.65 0 0 0-7.58-3.24z" />
    </svg>
  );
}

export function WhatsappButton({
  href,
  children,
  variant = "cta",
  className = "",
  ariaLabel,
  fullWidth = false,
}: WhatsappButtonProps) {
  const { lang } = useI18n();
  const fontClass = lang === "bn" ? "font-bn" : "font-body";
  const label = children ?? ariaLabel ?? "WhatsApp";

  if (variant === "header") {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel ?? "Chat on WhatsApp"}
        whileHover={{ y: -2, scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        className={`group inline-flex h-11 items-center gap-2 rounded-full border border-white/15 bg-glass-bg px-4 text-sm font-medium text-text-primary transition-colors hover:border-glass-border-hover hover:text-text-amber ${fontClass} ${className}`}
      >
        <WaGlyph className="h-4 w-4 fill-current" />
        <span>{label}</span>
      </motion.a>
    );
  }

  if (variant === "fab") {
    return (
      <motion.a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={ariaLabel ?? "Chat on WhatsApp"}
        initial={{ opacity: 0, scale: 0.9, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        whileHover={{ y: -3, scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className={`group fixed bottom-6 right-6 z-50 inline-flex h-14 items-center gap-2 rounded-full bg-whatsapp px-4 text-sm font-semibold text-white shadow-[0_14px_36px_-10px_rgba(37,211,102,0.6)] md:bottom-8 md:right-8 ${fontClass} ${className}`}
      >
        <span className="grid h-7 w-7 place-items-center rounded-full bg-white/15 ring-1 ring-white/25">
          <WaGlyph className="h-4 w-4 fill-white" />
        </span>
        <span className="hidden sm:inline">{label}</span>
      </motion.a>
    );
  }

  const isHero = variant === "hero";
  const isDark = variant === "ctaDark";
  const isDrawer = variant === "drawer";

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel ?? "Chat on WhatsApp"}
      whileHover={{ y: -2, scale: 1.01 }}
      whileTap={{ scale: 0.98 }}
      className={`group inline-flex ${fullWidth || isDrawer ? "w-full" : ""} items-center justify-center gap-3 rounded-md border px-5 text-sm font-semibold transition-all ${fontClass} ${
        isDark
          ? "border-white/15 bg-atdb-navy text-text-primary hover:border-glass-border-hover hover:bg-atdb-navy-mid"
          : "border-glass-border-hover bg-gradient-gold-cta text-atdb-navy hover:shadow-cta"
      } ${isHero ? "h-14 px-7 text-base" : "h-12"} ${className}`}
    >
      <span className={`grid place-items-center rounded-full ${isDark ? "bg-white/10" : "bg-atdb-navy/10"} ${isHero ? "h-8 w-8" : "h-7 w-7"}`}>
        <WaGlyph className={`${isHero ? "h-5 w-5" : "h-4 w-4"} ${isDark ? "fill-white" : "fill-atdb-navy"}`} />
      </span>
      <span>{label}</span>
    </motion.a>
  );
}

export { WaGlyph };
