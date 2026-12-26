import { getTranslations } from "next-intl/server";
import { servicesHeroImage } from "@/content/services";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

/**
 * Services hero — editorial opening for /services with a strong
 * client-supplied project photograph (Meera Mansion exterior).
 */
export async function ServicesHero() {
  const t = await getTranslations("services.hero");
  const tMedia = await getTranslations("home.media");
  const hero = media[servicesHeroImage];

  return (
    <section
      aria-labelledby="services-hero-heading"
      className="hero-backdrop-scrim border-b border-charcoal/10"
    >
      <Container className="grid gap-10 pt-12 pb-14 md:pt-16 lg:grid-cols-12 lg:gap-14 lg:pt-24 lg:pb-20">
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="enter mb-6 text-xs font-medium uppercase tracking-[0.28em] text-charcoal/60">
            {t("eyebrow")}
          </p>
          <h1
            id="services-hero-heading"
            className="enter-title enter-d1 font-display text-5xl font-medium leading-[1.03] tracking-tight text-charcoal max-[430px]:text-4xl md:text-6xl lg:text-[4.1rem]"
          >
            {t("title")}
          </h1>
          <p className="enter enter-d2 mt-7 max-w-lg text-base leading-relaxed text-charcoal/75 md:text-lg">
            {t("body")}
          </p>
          <p className="enter enter-d3 mt-5 max-w-lg text-sm leading-relaxed text-charcoal/60">
            {t("bodySecondary")}
          </p>
        </div>

        <div className="lg:col-span-7">
          <MediaFigure
            media={hero}
            alt={tMedia(hero.altKey)}
            sizes="(max-width: 1024px) 100vw, 58vw"
            priority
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
