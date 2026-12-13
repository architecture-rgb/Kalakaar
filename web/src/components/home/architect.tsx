import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media } from "@/content/media";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

/**
 * Architect introduction — client-supplied profile photograph with the
 * studio bio. No invented credentials or experience claims.
 */
export async function Architect() {
  const t = await getTranslations("home.architect");
  const tMedia = await getTranslations("home.media");

  return (
    <section aria-labelledby="architect-heading" className="py-20 md:py-28">
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div data-reveal className="lg:col-span-5">
            <MediaFigure
              media={media.architectPortrait}
              alt={tMedia(media.architectPortrait.altKey)}
              sizes="(max-width: 1024px) 100vw, 40vw"
              imgClassName="aspect-[4/5] w-full border border-charcoal/15"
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
              id="architect-heading"
              className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight text-charcoal md:text-5xl"
            >
              {siteConfig.architect.name}
            </h2>
            <p className="mt-2 text-sm font-medium uppercase tracking-[0.18em] text-charcoal/60">
              {t("role")}
            </p>
            <p className="mt-6 font-display text-xl font-medium leading-snug text-charcoal md:text-2xl">
              {t("bio")}
            </p>
            <p className="mt-6 max-w-md text-base leading-relaxed text-charcoal/70">
              {t("education")}
            </p>
            <div className="mt-9">
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
              >
                {t("cta")}
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
