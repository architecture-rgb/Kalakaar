import Image from "next/image";
import type { MediaItem } from "@/content/media";

/**
 * Renders a manifest media item with next/image. All current assets are
 * placeholders — when real client media replaces them the `placeholder`
 * flag and caption handling stay correct automatically.
 */
export function MediaFigure({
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
