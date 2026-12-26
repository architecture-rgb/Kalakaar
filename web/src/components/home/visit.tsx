import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { mapsPlaceUrl } from "@/lib/maps";
import { Container } from "@/components/ui/container";
import { StudioMap } from "@/components/studio-map";
import { DirectionsButton } from "@/components/directions-button";

/**
 * Studio visit — compact location preview before the closing CTA.
 * Address text, a small lazy-loaded map embed (same Embed API as the
 * contact page — no second iframe dependency) and the directions /
 * contact routes. Kept deliberately short so it does not lengthen the
 * homepage.
 */
export async function Visit() {
  const t = await getTranslations("home.visit");

  return (
    <section
      aria-labelledby="visit-heading"
      className="section-glass-scrim border-b border-border bg-surface py-14 md:py-20"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:col-span-5">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-foreground-muted">
              {t("eyebrow")}
            </p>
            <h2
              id="visit-heading"
              className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight text-foreground md:text-4xl"
            >
              {t("title")}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-foreground-muted">
              {t("body")}
            </p>
            <address className="mt-6 max-w-md text-sm not-italic leading-relaxed text-foreground/80">
              {siteConfig.studio.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
            <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
              <DirectionsButton label={t("directions")} variant="primary" />
              <a
                href={mapsPlaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                {t("viewMap")}
              </a>
            </div>
          </div>

          <div data-reveal data-reveal-delay="1" className="lg:col-span-7">
            <StudioMap
              title={t("mapTitle")}
              frameClassName="aspect-[4/3] w-full border border-charcoal/15 lg:aspect-[16/10]"
            />
            <p className="mt-4 text-sm">
              <Link
                href="/contact"
                className="font-medium text-foreground underline decoration-foreground/30 underline-offset-4 transition-colors hover:decoration-foreground"
              >
                {t("ctaContact")}
              </Link>
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
