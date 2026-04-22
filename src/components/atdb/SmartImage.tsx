import { useEffect, useRef, useState, type ImgHTMLAttributes } from "react";

/**
 * Image with shimmering skeleton placeholder.
 *
 *  • Per-image: each card shows its own skeleton until *its* image decodes.
 *  • Cache-safe: if the browser serves the image from cache, `load` may fire
 *    before React subscribes — we check `imgRef.current.complete` in a layout
 *    effect and flip `loaded` immediately so cached cards don't get a stuck
 *    shimmer.
 *  • Decode-aware: we prefer `img.decode()` when available so the image is
 *    fully ready to paint before we crossfade — eliminates the brief
 *    half-decoded flash seen on slower devices.
 *  • Brand-styled shimmer: bronze-tinted diagonal sweep matching the
 *    .atdb-skeleton-* surfaces, so the placeholder reads as part of the
 *    same visual system as the route-level skeletons.
 *  • Honors body[data-shimmer="off"]: when the user disables shimmer (or
 *    OS prefers-reduced-motion is reduce and they didn't opt in) the
 *    shimmer collapses to a static frosted tint via CSS, no React update.
 */
export function SmartImage({
  className = "",
  wrapperClassName = "",
  alt,
  onLoad,
  ...rest
}: ImgHTMLAttributes<HTMLImageElement> & { wrapperClassName?: string }) {
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  // Catch images that loaded from cache before React attached the onLoad
  // handler. Without this, the shimmer could remain visible forever for any
  // image already in the HTTP cache.
  useEffect(() => {
    const node = imgRef.current;
    if (!node) return;
    if (node.complete && node.naturalWidth > 0) {
      setLoaded(true);
      return;
    }
    // decode() resolves once the image is fully rasterized — preferred so
    // the crossfade reveals a complete frame, not a half-rendered one.
    if (typeof node.decode === "function") {
      node.decode().then(() => setLoaded(true)).catch(() => {/* fall through to load event */});
    }
  }, []);

  return (
    <span className={`relative block h-full w-full overflow-hidden ${wrapperClassName}`}>
      {!loaded && (
        <span
          aria-hidden="true"
          className="atdb-img-skeleton absolute inset-0"
        />
      )}
      <img
        {...rest}
        ref={imgRef}
        alt={alt}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        className={`${className} ${loaded ? "opacity-100" : "opacity-0"} transition-opacity duration-500`}
      />
    </span>
  );
}
