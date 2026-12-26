import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

/**
 * Studio introduction — editorial opening for /studio. Uses a
 * client-supplied project photograph (Aranya Courtyard House exterior).
 */
export async function StudioHero() {
  const t = await getTranslations("studio.intro");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="studio-intro-heading"
      className="section-backdrop-scrim border-b border-charcoal/10"
    >
      <Container className="grid gap-10 pt-12 pb-14 md:pt-16 lg:grid-cols-12 lg:gap-14 lg:pt-24 lg:pb-20">
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="enter mb-6 text-xs font-medium uppercase tracking-[0.28em] text-charcoal/60">
            {t("eyebrow")}
          </p>
          <h1
            id="studio-intro-heading"
            className="enter-title enter-d1 font-display text-5xl font-medium leading-[1.03] tracking-tight text-charcoal md:text-6xl lg:text-[4.1rem]"
          >
            {t("title")}
          </h1>
          <p className="enter enter-d2 mt-7 max-w-lg text-base leading-relaxed text-charcoal/75 md:text-lg">
            {t("body")}
          </p>
          <p className="enter enter-d3 mt-8 max-w-lg max-lg:pl-16 text-sm leading-relaxed text-charcoal/60">
            {t("bodySecondary")}
          </p>
          <dl className="enter enter-d4 mt-10 flex max-w-lg flex-wrap gap-x-8 gap-y-3 border-t border-charcoal/15 pt-6">
            {(["practice", "focus", "delivery"] as const).map((key) => (
              <div key={key}>
                <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                  {t(`facts.${key}.label`)}
                </dt>
                <dd className="mt-1 text-sm text-charcoal/80">
                  {key === "practice"
                    ? siteConfig.studio.address
                    : t(`facts.${key}.value`)}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="lg:col-span-7">
          <MediaFigure
            media={media.aranyaExt3}
            alt={tMedia(media.aranyaExt3.altKey)}
            sizes="(max-width: 1024px) 100vw, 58vw"
            imageReveal
            imgClassName="w-full"
            fit="natural"
            caption={t("imageCaption")}
          />
        </div>
      </Container>
    </section>
  );
}
