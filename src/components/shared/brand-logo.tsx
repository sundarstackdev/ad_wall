/**
 * Town Port logo images (public/brand/logo-full.webp and logo-icon.webp, trimmed from the supplied artwork at full resolution).
 * Light theme: the white of the picture is multiplied away so it sits straight on the page.
 * Dark theme (or glass=true): a soft white plate sits behind it so the navy letters read.
 */
const RATIO = 1435 / 460;

export function BrandLogo({ className = "h-[40px]", priority = false, alt = "Town Port", glass = false }: { className?: string; priority?: boolean; alt?: string; glass?: boolean}) {
  const plate = "rounded-2xl bg-white px-2.5 py-1 ring-1 ring-white/30";
  return (
    <span className={`inline-flex shrink-0 items-center ${glass ? plate : "dark:rounded-2xl dark:bg-white dark:px-2.5 dark:py-1 dark:ring-1 dark:ring-white/30"}`}>
      <img src="/brand/logo-full.webp" alt={alt} width={1435} height={460} decoding="async" fetchPriority={priority ? "high" : undefined} style={{ aspectRatio: RATIO }} className={`${className} w-auto ${glass ? "" : "mix-blend-multiply dark:mix-blend-normal"}`} />
    </span>
  );
}

/** The TP mark with its location pin, for tight spaces. */
export function BrandIcon({ className = "h-10 w-10" }: { className?: string }) {
  return <img src="/brand/logo-icon.webp" alt="Town Port" width={551} height={461} decoding="async" className={`${className} object-contain mix-blend-multiply dark:mix-blend-normal`} />;
}
