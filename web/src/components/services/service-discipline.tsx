import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import type { ServiceFigure } from "@/content/services";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Primary-discipline service section — shared layout for Architecture
 * and Interior Design so both read as one design system: heading column
 * beside a featured figure, remaining figures in a uniform grid below.
 * The first figure is the feature; the rest keep their manifest order.
 */
export async function ServiceDiscipline({
  sectionId,
  eyebrow,
  title,
  body,
  bodySecondary,
  figures,
  captions,
  sectionClassName,
}: {
  sectionId: string;
  eyebrow: string;
  title: string;
  body: string;
  bodySecondary: string;
  figures: ServiceFigure[];
  /** captionKey → resolved caption string. */
  captions: Record<string, string>;
  sectionClassName: string;
}) {
  const tMedia = await getTranslations("home.media");
  const [feature, ...rest] = figures;

  return (
    <section aria-labelledby={sectionId} className={sectionClassName}>
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={eyebrow}
              title={<span id={sectionId}>{title}</span>}
              description={body}
            />
            <p
              data-reveal
              data-reveal-delay="3"
              className="mt-6 max-w-md text-sm leading-relaxed text-charcoal/60"
            >
              {bodySecondary}
            </p>
          </div>

          <div data-reveal data-reveal-delay="1" className="lg:col-span-7">
            <MediaFigure
              media={media[feature.media]}
              alt={tMedia(media[feature.media].altKey)}
              sizes="(max-width: 1024px) 100vw, 58vw"
              imgClassName="w-full"
              fit="natural"
              caption={captions[feature.captionKey]}
            />
          </div>
        </div>

        <ul className="mt-12 grid gap-5 sm:grid-cols-2 sm:gap-6 lg:mt-16 lg:grid-cols-3 lg:gap-6">
          {rest.map((fig, i) => {
            const item = media[fig.media];
            const isDrawing = item.mediaKind === "drawing";
            return (
              <li
                key={item.src}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className={fig.offset ?? ""}
              >
                <MediaFigure
                  media={item}
                  alt={tMedia(item.altKey)}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 30vw"
                  imgClassName={`aspect-[4/3] w-full ${
                    isDrawing
                      ? "border border-charcoal/15 bg-surface-elevated"
                      : ""
                  }`}
                  fit={isDrawing ? "contain" : "cover"}
                  caption={captions[fig.captionKey]}
                />
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
