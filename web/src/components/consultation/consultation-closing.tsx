import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/whatsapp-button";

/** Restrained editorial closing — Services, Projects and the
 *  existing WhatsApp demo CTA. */
export async function ConsultationClosing() {
  const t = await getTranslations("consultation.closing");

  return (
    <section
      aria-labelledby="consultation-closing-heading"
      className="section-backdrop-scrim border-t border-charcoal/10 py-24 md:py-32"
    >
      <Container>
        <div data-reveal className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-charcoal/60">
            {t("eyebrow")}
          </p>
          <h2
            id="consultation-closing-heading"
            className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-charcoal md:text-6xl"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-charcoal/75">
            {t("body")}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href="/services" variant="secondary">
              {t("ctaServices")}
            </ButtonLink>
            <ButtonLink href="/projects" variant="secondary">
              {t("ctaProjects")}
            </ButtonLink>
            <WhatsAppButton
              variant="secondary"
              label={t("ctaWhatsApp")}
              cta="consultation"
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
