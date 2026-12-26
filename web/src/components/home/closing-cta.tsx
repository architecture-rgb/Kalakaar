import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button-classes";
import { WhatsAppButton } from "@/components/whatsapp-button";

/**
 * Final enquiry — the charcoal button-up. Headline, one-line
 * invitation, and three clear routes: start a project, WhatsApp, or
 * browse services. Contact is never buried in the footer.
 */
export async function ClosingCta() {
  const t = await getTranslations("home.closing");

  return (
    <section
      aria-labelledby="closing-heading"
      className="bg-inverse-surface py-16 text-inverse-foreground md:py-24"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-16">
          <div className="lg:col-span-8" data-reveal>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-inverse-foreground-secondary">
              {t("eyebrow")}
            </p>
            <h2
              id="closing-heading"
              className="mt-5 font-display text-[clamp(2.4rem,6vw,5.25rem)] font-medium leading-[1.02] tracking-tight"
            >
              {t("title")}
            </h2>
            <p className="mt-7 max-w-xl text-base leading-relaxed text-inverse-foreground-secondary">
              {t("body")}
            </p>
          </div>

          <div
            data-reveal
            data-reveal-delay="2"
            className="flex flex-col items-start gap-4 lg:col-span-4"
          >
            <Link href="/consultation" className={buttonClasses("primary")}>
              {t("ctaConsultation")}
            </Link>
            <WhatsAppButton variant="inverse" label={t("ctaWhatsApp")} />
            <Link
              href="/services"
              className="text-sm font-medium text-inverse-foreground/75 underline decoration-inverse-foreground/30 underline-offset-4 transition-colors hover:text-inverse-foreground hover:decoration-inverse-foreground"
            >
              {t("ctaServices")}
            </Link>
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="break-all text-sm font-medium text-inverse-foreground/75 underline decoration-inverse-foreground/30 underline-offset-4 transition-colors hover:text-inverse-foreground hover:decoration-inverse-foreground"
            >
              {siteConfig.contact.emailDisplay}
            </a>
          </div>
        </div>
      </Container>
    </section>
  );
}
