import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Design philosophy — editorial text with genuine project floor plans
 * as figure studies (client-supplied drawings, media_kind: drawing).
 */
export async function Philosophy() {
  const t = await getTranslations("home.philosophy");
  const tMedia = await getTranslations("home.media");

  return (
    <section aria-labelledby="philosophy-heading" className="py-20 md:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading eyebrow={t("eyebrow")} title={<span id="philosophy-heading">{t("title")}</span>} />
            <p
              data-reveal
              data-reveal-delay="2"
              className="mt-8 max-w-xl font-display text-2xl font-medium leading-snug text-charcoal md:text-[1.7rem]"
            >
              {t("body")}
            </p>
            <dl
              data-reveal
              data-reveal-delay="3"
              className="mt-12 grid max-w-xl grid-cols-3 gap-6 border-t border-charcoal/15 pt-6"
            >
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

          <div data-reveal data-reveal-delay="1" className="relative lg:col-span-6">
            <div className="grid gap-8 sm:grid-cols-[1fr_1.2fr]">
              <MediaFigure
                media={media.aranyaPlan}
                alt={tMedia(media.aranyaPlan.altKey)}
                sizes="(max-width: 640px) 80vw, 25vw"
                imgClassName="aspect-[4/3] w-full border border-charcoal/15 bg-surface-elevated"
                caption={t("figAranya")}
                objectPosition="center"
              />
              <MediaFigure
                media={media.mithilaPlan}
                alt={tMedia(media.mithilaPlan.altKey)}
                sizes="(max-width: 640px) 90vw, 30vw"
                imgClassName="aspect-[4/3] w-full translate-y-10 border border-charcoal/15 bg-surface-elevated sm:translate-y-16"
                caption={t("figMithila")}
                objectPosition="center"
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
