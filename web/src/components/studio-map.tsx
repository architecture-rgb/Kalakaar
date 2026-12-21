import { siteConfig } from "@/config/site";
import { mapsEmbedUrl, mapsPlaceUrl } from "@/lib/maps";

/**
 * Interactive Google Map (Embed API, place mode) for the approved
 * studio address. Reads NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY at
 * request time — the key is never hard-coded.
 *
 * When the key is missing the component fails gracefully: it renders a
 * labelled link to the place on Google Maps instead of a broken iframe,
 * and logs a development warning. The iframe is lazy-loaded inside a
 * fixed-ratio frame to avoid CLS.
 */
export function StudioMap({
  title,
  className = "",
  frameClassName = "aspect-[4/3] w-full border border-charcoal/15",
}: {
  /** Accessible iframe title, e.g. "Map showing the Kalakaar studio address". */
  title: string;
  /** Classes for the iframe itself. */
  className?: string;
  /** Classes for the fixed-ratio wrapper (sizing lives here to prevent CLS). */
  frameClassName?: string;
}) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY;

  if (!apiKey) {
    if (process.env.NODE_ENV !== "production") {
      console.warn(
        "[Kalakaar] NEXT_PUBLIC_GOOGLE_MAPS_EMBED_API_KEY is not set — " +
          "rendering the Google Maps link fallback instead of an embed.",
      );
    }
    return (
      <div
        className={`${frameClassName} flex flex-col items-center justify-center gap-3 bg-background-secondary p-6 text-center`}
      >
        <p className="max-w-sm text-sm leading-relaxed text-charcoal/70">
          {siteConfig.studio.address}
        </p>
        <a
          href={mapsPlaceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
        >
          {title}
        </a>
      </div>
    );
  }

  return (
    <div className={frameClassName}>
      <iframe
        title={title}
        src={mapsEmbedUrl(apiKey)}
        loading="lazy"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        className={`h-full w-full border-0 ${className}`}
      />
    </div>
  );
}
