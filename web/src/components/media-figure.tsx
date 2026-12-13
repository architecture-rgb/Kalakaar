import Image from "next/image";
import { getTranslations } from "next-intl/server";
import type { MediaItem } from "@/content/media";

/**
 * Renders a manifest media item with next/image.
 *
 * When `media.placeholder` is true a restrained disclosure chip
 * ("TEMPORARY REFERENCE — NOT KALAKAAR WORK") is overlaid on the image
 * so temporary/reference imagery is never mistaken for studio work.
 * Remove `placeholder` from the manifest entry when real client media
 * replaces the file.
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
}) {
  const tMedia = media.placeholder
    ? await getTranslations("home.media")
    : null;

  return (
    <figure className={className}>
      <div className={`relative overflow-hidden bg-stone/25 ${imgClassName}`}>
        <Image
          src={media.src}
          alt={alt}
          fill
          sizes={sizes}
          preload={priority}
          className="object-cover"
        />
        {media.placeholder && tMedia && (
          <span
            className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] bg-charcoal/85 px-2 py-1 text-[0.65rem] font-semibold uppercase leading-tight tracking-[0.12em] text-paper"
            role="note"
          >
            {tMedia("disclosure")}
          </span>
        )}
      </div>
      {caption && (
        <figcaption
          className={`mt-2 text-[0.7rem] uppercase tracking-[0.18em] ${
            dark ? "text-paper/55" : "text-charcoal/55"
          }`}
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
