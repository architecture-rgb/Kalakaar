import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

/** Restrained closing invitation — links to Consultation and Projects. */
export async function ContactClosing() {
  const t = await getTranslations("contact.closing");

  return (
    <section
      aria-labelledby="contact-closing-heading"
      className="section-backdrop-scrim py-24 md:py-32"
    >
      <Container>
        <div data-reveal className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-charcoal/60">
            {t("eyebrow")}
          </p>
          <h2
            id="contact-closing-heading"
            className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight text-charcoal md:text-6xl"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-charcoal/75">
            {t("body")}
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <ButtonLink href="/consultation" variant="primary">
              {t("ctaConsultation")}
            </ButtonLink>
            <ButtonLink href="/projects" variant="secondary">
              {t("ctaProjects")}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
