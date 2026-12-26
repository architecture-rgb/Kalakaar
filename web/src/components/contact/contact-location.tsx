import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { mapsPlaceUrl } from "@/lib/maps";
import { Container } from "@/components/ui/container";
import { StudioMap } from "@/components/studio-map";
import { DirectionsButton } from "@/components/directions-button";
import { WhatsAppButton } from "@/components/whatsapp-button";

/**
 * Location — the approved full studio address with an interactive
 * Google Map (Embed API), a click-gated Get Directions action and the
 * studio's phone / email / WhatsApp contact paths. Street View is
 * omitted: coverage at this address returned ZERO_RESULTS.
 */
export async function ContactLocation() {
  const t = await getTranslations("contact.location");

  return (
    <section
      aria-labelledby="contact-location-heading"
      className="section-glass-scrim border-y border-charcoal/10 bg-background-secondary py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-charcoal/60">
              {t("eyebrow")}
            </p>
            <h2
              id="contact-location-heading"
              className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight text-charcoal md:text-5xl"
            >
              {t("title")}
            </h2>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-charcoal/75">
              {t("body")}
            </p>
            <address className="mt-8 max-w-lg border-t border-charcoal/15 pt-6 text-sm not-italic leading-relaxed text-charcoal/80 max-lg:pl-16">
              {siteConfig.studio.addressLines.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </address>
          </div>

          <div
            data-reveal
            data-reveal-delay="1"
            className="flex flex-col justify-start gap-6 lg:col-span-6 lg:col-start-7"
          >
            <div className="max-lg:pl-16">
              <StudioMap
                title={t("mapTitle")}
                frameClassName="aspect-[4/3] w-full border border-charcoal/15 lg:aspect-[5/4]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <DirectionsButton
                label={t("directions")}
                variant="primary"
              />
              <a
                href={mapsPlaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
              >
                {t("viewMap")}
              </a>
            </div>

            <ul className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-charcoal/15 pt-5 text-sm">
              <li>
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  className="font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
                >
                  {siteConfig.contact.emailDisplay}
                </a>
              </li>
              <li>
                <WhatsAppButton
                  variant="secondary"
                  label={t("whatsappCta")}
                  cta="contact"
                  className="px-4 py-2 text-xs"
                />
              </li>
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
