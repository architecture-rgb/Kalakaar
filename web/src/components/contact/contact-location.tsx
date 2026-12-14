import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";

/**
 * Location — restrained editorial block. Only approved facts:
 * Darbhanga, Bihar and serving clients across India. No invented
 * street address or map.
 */
export async function ContactLocation() {
  const t = await getTranslations("contact.location");

  return (
    <section
      aria-labelledby="contact-location-heading"
      className="border-y border-charcoal/10 bg-background-secondary py-20 md:py-28"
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
          </div>
          <div
            data-reveal
            data-reveal-delay="1"
            className="flex flex-col justify-center lg:col-span-6 lg:col-start-7"
          >
            <p className="font-display text-2xl font-medium leading-snug text-charcoal md:text-3xl">
              {t("place")}
            </p>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-charcoal/75">
              {t("body")}
            </p>
            <dl className="mt-8 max-w-lg border-t border-charcoal/15 pt-6">
              <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                {t("studioLabel")}
              </dt>
              <dd className="mt-1.5 text-sm leading-relaxed text-charcoal/80">
                {t("studioAddress")}
              </dd>
            </dl>
          </div>
        </div>
      </Container>
    </section>
  );
}
