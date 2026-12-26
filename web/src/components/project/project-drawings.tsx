import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import type { ProjectDefinition } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";
import { DrawingLightbox } from "./drawing-lightbox";

/** Architectural drawings — floor plans, elevations, sections, site plans. */
export async function ProjectDrawings({
  project,
}: {
  project: ProjectDefinition;
}) {
  const t = await getTranslations("projects.detail");
  const tMedia = await getTranslations("home.media");
  const tLabels = await getTranslations("home.labels");
  const count = project.drawings.length;
  // Sheets share a ~1.4 aspect ratio; cap the column width so plans stay
  // readable without dominating the viewport. A lone sheet is centred.
  const listClass =
    count === 1
      ? "mx-auto grid max-w-2xl gap-6"
      : "mx-auto grid max-w-4xl gap-6 sm:grid-cols-2";
  const sizes =
    count === 1
      ? "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 47vw"
      : "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 31vw";

  return (
    <section aria-labelledby="drawings-heading" className="section-glass-scrim bg-paper py-12 md:py-16">
      <Container>
        <div className="mb-8 md:mb-10">
          <SectionHeading
            eyebrow={t("sections.drawingsEyebrow")}
            title={<span id="drawings-heading">{t("sections.drawings")}</span>}
            description={t("drawingsNote")}
          />
        </div>
        <ul className={listClass}>
          {project.drawings.map((key, i) => {
            const item = media[key];
            const alt = tMedia(item.altKey);
            return (
              <li
                key={key}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
              >
                <DrawingLightbox
                  src={item.src}
                  alt={alt}
                  label={t("viewDrawing")}
                  closeLabel={t("closeDrawing")}
                >
                  <MediaFigure
                    media={item}
                    alt={alt}
                    sizes={sizes}
                    imgClassName="w-full border border-charcoal/10 bg-surface-elevated"
                    fit="natural"
                    caption={tLabels(item.visualClass ?? "drawing")}
                  />
                </DrawingLightbox>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
