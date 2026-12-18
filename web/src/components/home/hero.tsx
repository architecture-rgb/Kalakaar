import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button-classes";
import { MediaFigure } from "@/components/media-figure";

/**
 * Image-led opening — oversized grotesk headline as the graphic element,
 * a meta row stating the studio's scope, and an editorial image
 * composition: a wide architectural photograph with a smaller interior
 * plate overlapping its lower corner. Mobile stacks headline, copy,
 * then edge-to-edge imagery. Entrance motion is CSS only and disabled
 * under prefers-reduced-motion.
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const tMedia = await getTranslations("home.media");

  return (
    <section aria-labelledby="hero-heading" className="border-b border-border">
      <Container className="pb-16 pt-10 md:pb-24 md:pt-14 lg:pt-16">
        <div className="enter flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 border-b border-border pb-4">
          <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-foreground-muted">
            {t("eyebrow")}
          </p>
          <p className="text-[0.7rem] font-medium uppercase tracking-[0.18em] text-foreground-muted">
            {t("scope")}
          </p>
        </div>

        <h1
          id="hero-heading"
          className="enter-title enter-d1 mt-8 max-w-[14ch] font-display text-[clamp(2.9rem,9vw,7.25rem)] font-medium leading-[0.96] tracking-[-0.02em] text-foreground md:mt-10"
        >
          {t("heading")}
        </h1>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-4 lg:pt-2">
            <p className="enter enter-d2 max-w-md text-base leading-relaxed text-foreground-secondary md:text-lg">
              {t("subheading")}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/consultation"
                className={`${buttonClasses("primary")} enter enter-d3`}
              >
                {t("ctaConsultation")}
              </Link>
              <Link
                href="/projects"
                className={`${buttonClasses("secondary")} enter enter-d4`}
              >
                {t("ctaProjects")}
              </Link>
            </div>
          </div>

          <div className="relative lg:col-span-8">
            <MediaFigure
              media={media.hero}
              alt={tMedia(media.hero.altKey)}
              sizes="(max-width: 1024px) 100vw, 58vw"
              priority
              imageReveal
              imageRevealDelay={1}
              imgClassName="aspect-[16/10] w-full max-sm:-ml-6 max-sm:w-[calc(100%+3rem)]"
              caption={t("imageCaption")}
            />
            <div className="mt-6 hidden w-[36%] min-w-44 border border-border bg-background p-1.5 shadow-[0_18px_40px_-24px_rgb(41_41_35/0.45)] sm:block lg:absolute lg:-bottom-10 lg:left-0 lg:mt-0">
              <MediaFigure
                media={media.aranyaInt2}
                alt={tMedia(media.aranyaInt2.altKey)}
                sizes="(max-width: 640px) 0px, (max-width: 1024px) 36vw, 20vw"
                imgClassName="w-full"
                fit="natural"
                imageReveal
                imageRevealDelay={3}
              />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
