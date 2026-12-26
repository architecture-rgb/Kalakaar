import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button-classes";
import { HeroVideo } from "@/components/home/hero-video";

/**
 * Image-led opening — oversized grotesk headline as the graphic element,
 * a meta row stating the studio's scope, and an editorial media block:
 * the Mithila Torana architectural assembly animation (plays once on
 * view, holds the dusk frame; poster-only under reduced motion).
 * Mobile stacks headline, copy, then edge-to-edge imagery. Entrance
 * motion is CSS only and disabled under prefers-reduced-motion.
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="hero-heading"
      className="hero-backdrop-scrim border-b border-border"
    >
      <Container className="pb-16 pt-8 md:pb-24 md:pt-12 lg:pt-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 pb-2">
          <p className="home-enter home-enter-eyebrow text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-foreground-muted">
            {t("eyebrow")}
          </p>
          <p className="home-enter home-enter-scope text-[0.7rem] font-medium uppercase tracking-[0.18em] text-foreground-muted">
            {t("scope")}
          </p>
        </div>
        <div
          aria-hidden="true"
          className="home-enter home-enter-divider h-px w-full bg-border"
        />

        <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,13fr)] lg:max-xl:grid-cols-[minmax(0,8fr)_minmax(0,12fr)] lg:gap-12">
          <h1
            id="hero-heading"
            className="home-enter home-enter-headline font-display text-[clamp(2.9rem,7.2vw,6.5rem)] font-semibold leading-[0.98] tracking-[-0.02em] text-foreground lg:text-[clamp(2.75rem,6.4vw,5.6rem)] lg:max-xl:text-[clamp(2.5rem,5vw,4.8rem)] lg:col-start-1 lg:row-start-1"
          >
            {t.rich("heading", { br: () => <br /> })}
          </h1>

          <div className="relative lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:self-center">
            <figure className="home-enter-photo">
              <HeroVideo
                alt={tMedia("mithilaHeroVideo")}
                sizes="(max-width: 1024px) 100vw, 62vw"
              />
              <figcaption className="mt-2 text-[0.7rem] uppercase tracking-[0.18em] text-charcoal/55">
                {t("imageCaption")}
              </figcaption>
            </figure>
          </div>

          <div className="flex flex-col gap-6 lg:col-start-1 lg:row-start-2 lg:pt-2">
            <p className="home-enter home-enter-copy max-w-md max-lg:pl-16 text-base leading-relaxed text-foreground-secondary md:text-lg">
              {t("subheading")}
            </p>
            <div className="home-enter home-enter-cta flex flex-wrap items-center gap-4">
              <Link
                href="/consultation"
                className={buttonClasses("primary")}
              >
                {t("ctaConsultation")}
              </Link>
              <Link
                href="/projects"
                className={buttonClasses("secondary")}
              >
                {t("ctaProjects")}
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
