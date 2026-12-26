import { getTranslations } from "next-intl/server";
import { contactHeroImage } from "@/content/contact";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

/**
 * Contact hero — editorial opening for /contact with the approved
 * architect portrait.
 */
export async function ContactHero() {
  const t = await getTranslations("contact.hero");
  const tMedia = await getTranslations("home.media");
  const portrait = media[contactHeroImage];

  return (
    <section
      aria-labelledby="contact-hero-heading"
      className="section-backdrop-scrim border-b border-charcoal/10"
    >
      <Container className="grid gap-10 pt-12 pb-14 md:pt-16 lg:grid-cols-12 lg:gap-14 lg:pt-24 lg:pb-20">
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="enter mb-6 text-xs font-medium uppercase tracking-[0.28em] text-charcoal/60">
            {t("eyebrow")}
          </p>
          <h1
            id="contact-hero-heading"
            className="enter-title enter-d1 font-display text-5xl font-medium leading-[1.03] tracking-tight text-charcoal md:text-6xl lg:text-[4.1rem]"
          >
            {t("title")}
          </h1>
          <p className="enter enter-d2 mt-7 max-w-lg text-base leading-relaxed text-charcoal/75 md:text-lg">
            {t("body")}
          </p>
        </div>

        <div className="lg:col-span-7 lg:max-w-[78%]">
          <MediaFigure
            media={portrait}
            alt={tMedia(portrait.altKey)}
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
