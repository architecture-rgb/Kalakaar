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

  return (
    <section aria-labelledby="drawings-heading" className="section-glass-scrim bg-paper py-20 md:py-28">
      <Container>
        <div className="mb-12 md:mb-16">
          <SectionHeading
            eyebrow={t("sections.drawingsEyebrow")}
            title={<span id="drawings-heading">{t("sections.drawings")}</span>}
            description={t("drawingsNote")}
          />
        </div>
        <ul className="grid gap-8 sm:grid-cols-2">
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
                    sizes="(max-width: 640px) 100vw, 50vw"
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
