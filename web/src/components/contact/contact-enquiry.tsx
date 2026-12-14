import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

/**
 * Project enquiry direction — routes structured enquiries to the
 * existing /consultation page. Does not duplicate its form.
 */
export async function ContactEnquiry() {
  const t = await getTranslations("contact.enquiry");

  return (
    <section
      aria-labelledby="contact-enquiry-heading"
      className="bg-inverse-surface py-20 text-inverse-foreground md:py-28"
    >
      <Container>
        <div data-reveal className="max-w-3xl">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
            {t("eyebrow")}
          </p>
          <h2
            id="contact-enquiry-heading"
            className="mt-4 font-display text-4xl font-medium leading-[1.08] tracking-tight md:text-5xl"
          >
            {t("title")}
          </h2>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-inverse-foreground/80">
            {t("body")}
          </p>
          <div className="mt-10">
            <ButtonLink href="/consultation" variant="inverse">
              {t("cta")}
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
