import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

/**
 * Studio introduction — editorial opening for /studio. The figure
 * column is a staggered trio of client-supplied studio interior
 * photographs (left–right–left) at a shared width.
 */
const introImages = [
  media.studioInterior1,
  media.studioInterior2,
  media.studioInterior3,
] as const;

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
            className="enter-title enter-d1 font-display text-5xl font-medium leading-[1.03] tracking-tight text-charcoal max-[430px]:text-4xl md:text-6xl lg:text-[4.1rem]"
          >
            {t("title")}
          </h1>
          <p className="enter enter-d2 mt-7 max-w-lg text-base leading-relaxed text-charcoal/75 md:text-lg">
            {t("body")}
          </p>
          <p className="enter enter-d3 mt-8 max-w-lg text-sm leading-relaxed text-charcoal/60">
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
          <div className="flex flex-col gap-5 sm:gap-6 lg:gap-7">
            {introImages.map((img, i) => (
              <div
                key={img.src}
                className={
                  i === 1
                    ? "w-full sm:ml-auto sm:w-[66%]"
                    : "w-full sm:w-[66%]"
                }
              >
                <MediaFigure
                  media={img}
                  alt={tMedia(img.altKey)}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  imageReveal={i === 0}
                  imgClassName="w-full"
                  fit="natural"
                  caption={i === introImages.length - 1 ? t("imageCaption") : undefined}
                />
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
