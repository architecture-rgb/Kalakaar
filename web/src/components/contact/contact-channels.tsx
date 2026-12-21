import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { buttonClasses } from "@/components/ui/button-classes";

/**
 * Contact channels — WhatsApp, studio email (mailto:) and the studio
 * phone (tel:). Editorial rows, not cards.
 */
export async function ContactChannels() {
  const t = await getTranslations("contact.channels");

  return (
    <section
      aria-labelledby="contact-channels-heading"
      className="section-backdrop-scrim py-20 md:py-28"
    >
      <Container>
        <div className="mb-12 max-w-2xl md:mb-16">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={<span id="contact-channels-heading">{t("title")}</span>}
            description={t("body")}
          />
        </div>

        <ul className="border-t border-charcoal/15">
          {/* WhatsApp — demo until the business number is confirmed */}
          <li
            data-reveal
            className="grid gap-5 border-b border-charcoal/15 py-10 md:grid-cols-12 md:items-center md:gap-10 md:py-12"
          >
            <div className="md:col-span-7">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-charcoal/50">
                {t("whatsapp.label")}
              </p>
              <h3 className="mt-3 font-display text-3xl font-medium leading-snug text-charcoal md:text-4xl">
                {t("whatsapp.title")}
              </h3>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-charcoal/70">
                {t("whatsapp.body")}
              </p>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-charcoal/55">
                {t("whatsapp.note")}
              </p>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <WhatsAppButton
                variant="primary"
                label={t("whatsapp.cta")}
                cta="contact"
              />
            </div>
          </li>

          {/* Email — client-approved studio address */}
          <li
            data-reveal
            data-reveal-delay="1"
            className="grid gap-5 border-b border-charcoal/15 py-10 md:grid-cols-12 md:items-center md:gap-10 md:py-12"
          >
            <div className="md:col-span-7">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-charcoal/50">
                {t("email.label")}
              </p>
              <h3 className="mt-3 break-all font-display text-2xl font-medium leading-snug text-charcoal md:text-4xl">
                {siteConfig.contact.emailDisplay}
              </h3>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-charcoal/70">
                {t("email.body")}
              </p>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className={buttonClasses("secondary")}
              >
                {t("email.cta")}
              </a>
            </div>
          </li>

          {/* Phone — verified number from the client document */}
          <li
            data-reveal
            data-reveal-delay="2"
            className="grid gap-5 border-b border-charcoal/15 py-10 md:grid-cols-12 md:items-center md:gap-10 md:py-12"
          >
            <div className="md:col-span-7">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-charcoal/50">
                {t("phone.label")}
              </p>
              <h3 className="mt-3 font-display text-3xl font-medium leading-snug text-charcoal md:text-4xl">
                {siteConfig.contact.phoneDisplay}
              </h3>
              <p className="mt-3 max-w-lg text-base leading-relaxed text-charcoal/70">
                {t("phone.body")}
              </p>
            </div>
            <div className="md:col-span-4 md:col-start-9">
              <a
                href={`tel:${siteConfig.contact.phone}`}
                className={buttonClasses("secondary")}
              >
                {t("phone.cta")}
              </a>
            </div>
          </li>
        </ul>
      </Container>
    </section>
  );
}
