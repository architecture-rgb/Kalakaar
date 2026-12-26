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
  fit = "cover",
  revealDelay,
  imageReveal = false,
  imageRevealDelay,
  maskReveal = false,
  maskRevealDelay,
  hoverScale = false,
  showBadge = true,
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
  /**
   * `cover` (default) crops the source into the frame sized by
   * `imgClassName`'s aspect utilities — use only for deliberate crops.
   * `natural` sizes the frame to the source's intrinsic aspect ratio
   * (`media.aspect`) so the image is never cropped or distorted.
   * `contain` keeps the `imgClassName` frame but letterboxes the source
   * inside it — use for drawings that must stay complete.
   */
  fit?: "cover" | "natural" | "contain";
  /** When set (1–4), the figure gets a scroll-reveal with this stagger step. */
  revealDelay?: number;
  /** Opts the image into the shared, clipped architectural reveal. */
  imageReveal?: boolean;
  /** Stagger step (1–4) for a coordinated image group. */
  imageRevealDelay?: number;
  /** Opts the image into the horizontal mask-wipe reveal. */
  maskReveal?: boolean;
  /** Stagger step (1–4) for a coordinated mask-reveal group. */
  maskRevealDelay?: number;
  /** Adds restrained image feedback when this figure is inside an interactive card. */
  hoverScale?: boolean;
  /** Shows the visualClass classification chip (default true). */
  showBadge?: boolean;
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
      data-image-reveal={imageReveal ? "" : undefined}
      data-image-reveal-delay={
        imageReveal && imageRevealDelay
          ? String(imageRevealDelay)
          : undefined
      }
      data-image-mask-reveal={maskReveal ? "" : undefined}
      data-image-mask-reveal-delay={
        maskReveal && maskRevealDelay ? String(maskRevealDelay) : undefined
      }
    >
      <div
        data-image-hover={hoverScale ? "" : undefined}
        className={`media-figure-image relative overflow-hidden bg-stone/25 ${imgClassName}`}
        style={
          fit === "natural" ? { aspectRatio: media.aspect } : undefined
        }
      >
        <Image
          src={media.src}
          alt={alt}
          fill
          sizes={sizes}
          preload={priority}
          className={`object-cover${isProjectImagery ? " project-imagery" : ""}`}
          style={{
            objectFit: fit === "contain" ? "contain" : "cover",
            objectPosition,
          }}
        />
        {showBadge && media.visualClass && tLabels && (
          <span className="absolute right-2.5 top-2.5 bg-media-chip px-2 py-1 text-[0.6rem] font-semibold uppercase leading-tight tracking-[0.14em] text-charcoal">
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
          <span className="media-caption-scrim">{caption}</span>
        </figcaption>
      )}
    </figure>
  );
}
