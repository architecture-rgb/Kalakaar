import { getTranslations } from "next-intl/server";
import type { ProjectGalleryItem } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Approximate rendered width (vw) of a gallery cell at `lg`, derived
 * from its `lg:col-span-N` class. The container is ~92vw of the
 * viewport; gaps shave a few percent, so values err slightly wide —
 * better a marginally larger candidate than a soft image.
 */
function itemSizes(span: string): string {
  const match = /lg:col-span-(\d+)/.exec(span);
  const vw = match
    ? Math.max(22, Math.round((Number(match[1]) / 12) * 92))
    : 46;
  return `(max-width: 640px) 100vw, (max-width: 1024px) 50vw, ${vw}vw`;
}

/**
 * Asymmetric editorial gallery used for the Exterior, Interior and Site
 * sections of a project page. Layout classes come from the content
 * layer; only sections with real assets are rendered.
 *
 * Portrait documentation photos (aspect < 0.85) are width-constrained
 * below `lg` so they read as intentional plates instead of dominating
 * the page as extreme vertical strips. Nothing is cropped — the frame
 * always matches the source's natural aspect ratio.
 */
export async function ProjectGallery({
  eyebrow,
  title,
  description,
  items,
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  items: ProjectGalleryItem[];
  dark?: boolean;
}) {
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-label={title}
      className={dark ? "bg-inverse-surface py-20 text-inverse-foreground md:py-28" : "section-backdrop-scrim py-20 md:py-28"}
    >
      <Container>
        <div className="mb-12 md:mb-16">
          <SectionHeading
            eyebrow={eyebrow}
            title={<span>{title}</span>}
            description={description}
            dark={dark}
          />
        </div>
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {items.map((item, i) => {
            const portrait = item.media.aspect < 0.85;
            return (
              <li
                key={item.media.src}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className={`${item.span} ${item.offset ?? ""}`}
              >
                <MediaFigure
                  media={item.media}
                  alt={tMedia(item.media.altKey)}
                  sizes={itemSizes(item.span)}
                  imgClassName="w-full"
                  fit="natural"
                  dark={dark}
                  imageReveal={i === 0}
                  className={
                    portrait
                      ? "mx-auto w-[80%] sm:w-[72%] lg:w-full"
                      : undefined
                  }
                />
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
