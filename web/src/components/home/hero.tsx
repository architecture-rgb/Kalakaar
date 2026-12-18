import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button-classes";
import { MediaFigure } from "@/components/media-figure";

/**
 * Cinematic opening — Aranya Courtyard House exterior, editorial
 * headline, restrained entrance reveal (CSS only, disabled under
 * prefers-reduced-motion).
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const tMedia = await getTranslations("home.media");

  return (
    <section aria-labelledby="hero-heading" className="border-b border-charcoal/10">
      <Container className="grid gap-10 pt-10 pb-12 md:pt-16 lg:grid-cols-12 lg:gap-12 lg:pt-20 lg:pb-16">
        <div className="flex flex-col justify-center lg:col-span-5">
          <p className="enter mb-6 text-xs font-medium uppercase tracking-[0.28em] text-charcoal/60">
            {t("eyebrow")}
          </p>
          <h1
            id="hero-heading"
            className="enter-title enter-d1 font-display text-5xl font-medium leading-[1.02] tracking-tight text-charcoal md:text-6xl lg:text-[4.25rem]"
          >
            {t("heading")}
          </h1>
          <p className="enter enter-d2 mt-6 max-w-md text-base leading-relaxed text-charcoal/75 md:text-lg">
            {t("subheading")}
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-4">
            <Link
              href="/projects"
              className={`${buttonClasses("primary")} enter enter-d3`}
            >
              {t("ctaProjects")}
            </Link>
            <Link
              href="/consultation"
              className={`${buttonClasses("secondary")} enter enter-d4`}
            >
              {t("ctaConsultation")}
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7">
          <MediaFigure
            media={media.hero}
            alt={tMedia(media.hero.altKey)}
            sizes="(max-width: 1024px) 100vw, 58vw"
            priority
            imageReveal
            imageRevealDelay={1}
            imgClassName="w-full"
            fit="natural"
            caption={t("imageCaption")}
          />
        </div>
      </Container>
    </section>
  );
}
