import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { MediaItem, VisualClass } from "@/content/media";

/** visualClass values that get a visible classification chip. */
const BADGE_CLASSES = new Set<VisualClass>([
  "archViz",
  "intViz",
  "projectPhoto",
  "sitePhoto",
  "drawing",
]);

/**
 * Renders a manifest media item with next/image.
 *
 * - `visualClass` shows a small classification chip so renders are never
 *   mistaken for photographs of completed work.
 * - `placeholder` items additionally show the "TEMPORARY REFERENCE —
 *   NOT KALAKAAR WORK" disclosure (none currently — all imagery is
 *   client-supplied).
 */
export async function MediaFigure({
  media,
  alt,
  sizes,
  className = "",
  imgClassName = "",
  priority = false,
  caption,
  dark = false,
  objectPosition = "center",
  revealDelay,
}: {
  media: MediaItem;
  alt: string;
  sizes: string;
  className?: string;
  imgClassName?: string;
  /** Maps to next/image `preload` in Next 16 — use only for the LCP hero. */
  priority?: boolean;
  caption?: string;
  /** Caption legibility on charcoal backgrounds. */
  dark?: boolean;
  /** CSS object-position for deliberate crops. */
  objectPosition?: string;
  /** When set (1–4), the figure gets a scroll-reveal with this stagger step. */
  revealDelay?: number;
}) {
  const needsLabels =
    media.placeholder ||
    (media.visualClass !== undefined && BADGE_CLASSES.has(media.visualClass));
  // Night Courtyard treatment: architectural photos and renders only —
  // never drawings, sketches, portraits or UI artwork.
  const isProjectImagery =
    (media.mediaKind === "photo" || media.mediaKind === "render") &&
    media.visualClass !== "portrait";
  const tMedia = needsLabels ? await getTranslations("home.media") : null;
  const tLabels =
    media.visualClass && BADGE_CLASSES.has(media.visualClass)
      ? await getTranslations("home.labels")
      : null;

  return (
    <figure
      className={className}
      data-reveal={revealDelay ? "" : undefined}
      data-reveal-delay={revealDelay ? String(revealDelay) : undefined}
    >
      <div className={`relative overflow-hidden bg-stone/25 ${imgClassName}`}>
        <Image
          src={media.src}
          alt={alt}
          fill
          sizes={sizes}
          preload={priority}
          className={`object-cover${isProjectImagery ? " project-imagery" : ""}`}
          style={{ objectPosition }}
        />
        {media.visualClass && tLabels && (
          <span className="absolute right-2.5 top-2.5 bg-paper/85 px-2 py-1 text-[0.6rem] font-semibold uppercase leading-tight tracking-[0.14em] text-charcoal">
            {tLabels(media.visualClass)}
          </span>
        )}
        {media.placeholder && tMedia && (
          <span
            className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] bg-inverse-surface/85 px-2 py-1 text-[0.65rem] font-semibold uppercase leading-tight tracking-[0.12em] text-inverse-foreground"
            role="note"
          >
            {tMedia("disclosure")}
          </span>
        )}
      </div>
      {caption && (
        <figcaption
          className={`mt-2 text-[0.7rem] uppercase tracking-[0.18em] ${
            dark ? "text-inverse-foreground/55" : "text-charcoal/55"
          }`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
