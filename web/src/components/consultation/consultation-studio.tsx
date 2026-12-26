import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { consultationPortrait } from "@/content/consultation";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

/**
 * Studio contact block — verified facts only: principal architect
 * name/role, the approved studio address and email from siteConfig.
 * The enquiry form above remains the primary contact channel.
 */
export async function ConsultationStudio() {
  const t = await getTranslations("consultation.studio");
  const tMedia = await getTranslations("home.media");
  const portrait = media[consultationPortrait];

  return (
    <section
      aria-labelledby="consultation-studio-heading"
      className="section-backdrop-scrim py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div data-reveal className="lg:col-span-4">
            <MediaFigure
              media={portrait}
              alt={tMedia(portrait.altKey)}
              sizes="(max-width: 1024px) 100vw, 33vw"
              imgClassName="aspect-[4/5] w-full border border-charcoal/15"
              objectPosition="center 25%"
              caption={t("imageCaption")}
            />
          </div>

          <div
            data-reveal
            data-reveal-delay="1"
            className="flex flex-col justify-center lg:col-span-6 lg:col-start-7"
          >
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-charcoal/60">
              {t("eyebrow")}
            </p>
            <h2
              id="consultation-studio-heading"
              className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight text-charcoal md:text-5xl"
            >
              {t("name")}
            </h2>
            <p className="mt-2 text-sm font-medium uppercase tracking-[0.18em] text-charcoal/60">
              {t("role")}
            </p>

            <p className="mt-7 max-w-xl text-base leading-relaxed text-charcoal/75">
              {t("body")}
            </p>

            <dl className="mt-10 max-w-xl border-t border-charcoal/15 pt-6">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                {t("basedInLabel")}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-charcoal/80">
                {siteConfig.studio.address}
              </dd>
              <dt className="mt-5 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                {t("emailLabel")}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="break-all font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
                >
                  {siteConfig.contact.emailDisplay}
                </a>
              </dd>
            </dl>

            <div className="mt-8">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors duration-200 hover:decoration-charcoal"
              >
                {t("ctaStudio")}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
