import { useState, type ImgHTMLAttributes } from "react";

/**
 * Image with shimmering skeleton placeholder.
 * Replaces the skeleton instantly on `load`. SSR-safe (img is always rendered).
 */
export function SmartImage({
  className = "",
  wrapperClassName = "",
  alt,
  onLoad,
  ...rest
}: ImgHTMLAttributes<HTMLImageElement> & { wrapperClassName?: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span className={`relative block h-full w-full overflow-hidden ${wrapperClassName}`}>
      {!loaded && (
        <span
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(110deg,oklch(0.92_0.005_255)_8%,oklch(0.97_0.005_255)_18%,oklch(0.92_0.005_255)_33%)] bg-[length:200%_100%] animate-[atdb-shimmer_1.4s_linear_infinite]"
        />
      )}
      <img
        {...rest}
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