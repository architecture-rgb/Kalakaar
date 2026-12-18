import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button-classes";
import { MediaFigure } from "@/components/media-figure";

/**
 * Image-led opening — oversized display headline as the graphic element,
 * supporting copy and actions in a narrow column beside a large
 * architectural photograph (Aranya Courtyard House). Mobile stacks
 * text-then-image with the photo running edge-to-edge; desktop sits the
 * copy column against a wide cinematic crop. Entrance motion is CSS
 * only and disabled under prefers-reduced-motion.
 */
export async function Hero() {
  const t = await getTranslations("home.hero");
  const tMedia = await getTranslations("home.media");

  return (
    <section aria-labelledby="hero-heading" className="border-b border-charcoal/10">
      <Container className="pb-14 pt-10 md:pb-20 md:pt-16 lg:pb-24 lg:pt-20">
        <p className="enter text-xs font-medium uppercase tracking-[0.28em] text-charcoal/60">
          {t("eyebrow")}
        </p>
        <h1
          id="hero-heading"
          className="enter-title enter-d1 mt-6 font-display text-[clamp(3rem,10vw,6.75rem)] font-medium leading-[0.98] tracking-tight text-charcoal"
        >
          {t("heading")}
        </h1>

        <div className="mt-10 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:items-end lg:gap-12">
          <div className="flex flex-col gap-6 lg:col-span-5">
            <p className="enter enter-d2 max-w-md text-base leading-relaxed text-charcoal/75 md:text-lg">
              {t("subheading")}
            </p>
            <div className="flex flex-wrap items-center gap-4">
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
              imgClassName="aspect-[16/10] -mx-[clamp(1.5rem,4vw,5rem)] lg:mx-0 lg:aspect-[2/1]"
              caption={t("imageCaption")}
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
