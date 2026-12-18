import { getTranslations } from "next-intl/server";
import type { ProjectGalleryItem } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Asymmetric editorial gallery used for the Exterior, Interior and Site
 * sections of a project page. Layout classes come from the content
 * layer; only sections with real assets are rendered.
 */
export async function ProjectGallery({
  eyebrow,
  title,
  description,
  items,
  sizes = "(max-width: 1024px) 100vw, 50vw",
  dark = false,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  items: ProjectGalleryItem[];
  sizes?: string;
  dark?: boolean;
}) {
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-label={title}
      className={dark ? "bg-inverse-surface py-20 text-inverse-foreground md:py-28" : "py-20 md:py-28"}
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
          {items.map((item, i) => (
            <li
              key={item.media.src}
              data-reveal
              data-reveal-delay={String((i % 4) + 1)}
              className={`${item.span} ${item.offset ?? ""}`}
            >
              <MediaFigure
                media={item.media}
                alt={tMedia(item.media.altKey)}
                sizes={sizes}
                imgClassName="w-full"
                fit="natural"
                dark={dark}
                imageReveal={i === 0}
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
