import { getTranslations } from "next-intl/server";
import { interiorFigures } from "@/content/services";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Interior Design — primary discipline. Interior photographs and
 * interior visualisations shown side by side, each labelled so
 * renders are never mistaken for built interiors.
 */
export async function ServicesInteriors() {
  const t = await getTranslations("services.interiors");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="services-interiors-heading"
      className="section-glass-scrim border-y border-charcoal/10 bg-background-secondary py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={`${t("index")} — ${t("eyebrow")}`}
              title={
                <span id="services-interiors-heading">{t("title")}</span>
              }
              description={t("body")}
            />
            <p
              data-reveal
              data-reveal-delay="3"
              className="mt-6 max-w-md text-sm leading-relaxed text-charcoal/60"
            >
              {t("bodySecondary")}
            </p>
          </div>

          <ul className="grid content-start gap-6 sm:grid-cols-2 lg:col-span-7 lg:gap-8">
            {interiorFigures.map((fig, i) => {
              const item = media[fig.media];
              return (
                <li
                  key={item.src}
                  data-reveal
                  data-reveal-delay={String((i % 4) + 1)}
                  className={`${fig.span} ${fig.offset ?? ""}`}
                >
                  <MediaFigure
                    media={item}
                    alt={tMedia(item.altKey)}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 40vw"
                    imgClassName="w-full"
                    fit="natural"
                    caption={t(`captions.${fig.captionKey}`)}
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
