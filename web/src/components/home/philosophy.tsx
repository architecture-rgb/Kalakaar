import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Design philosophy — elegant light background, editorial text with
 * restrained drawing annotations.
 */
export async function Philosophy() {
  const t = await getTranslations("home.philosophy");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="philosophy-heading"
      className="border-y border-charcoal/10 bg-[#e6dcc9] py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading eyebrow={t("eyebrow")} title={<span id="philosophy-heading">{t("title")}</span>} />
            <p className="mt-8 max-w-xl font-display text-2xl font-medium leading-snug text-charcoal md:text-[1.7rem]">
              {t("body")}
            </p>
            <dl className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-charcoal/15 pt-6">
              {(["idea", "drawing", "space"] as const).map((key) => (
                <div key={key}>
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/55">
                    {t(`steps.${key}.label`)}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-charcoal/75">
                    {t(`steps.${key}.text`)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative lg:col-span-6">
            <div className="grid gap-8 sm:grid-cols-[1fr_1.2fr]">
              <MediaFigure
                media={media.philosophySeagram}
                alt={tMedia(media.philosophySeagram.altKey)}
                sizes="(max-width: 640px) 80vw, 25vw"
                imgClassName="aspect-[3/4] w-full border border-charcoal/15"
                caption={t("figPlan")}
              />
              <MediaFigure
                media={media.philosophyToowoomba}
                alt={tMedia(media.philosophyToowoomba.altKey)}
                sizes="(max-width: 640px) 90vw, 30vw"
                imgClassName="aspect-[4/3] w-full translate-y-10 border border-charcoal/15 sm:translate-y-16"
                caption={t("figDrawing")}
              />
            </div>
            <p className="mt-4 text-[0.7rem] uppercase tracking-[0.18em] text-charcoal/50 sm:mt-24">
              {t("figNote")}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
