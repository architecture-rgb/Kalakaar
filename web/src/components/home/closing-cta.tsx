import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/ui/container";
import { buttonClasses } from "@/components/ui/button-classes";
import { WhatsAppButton } from "@/components/whatsapp-button";

/** Closing call to action. */
export async function ClosingCta() {
  const t = await getTranslations("home.closing");

  return (
    <section aria-labelledby="closing-heading" className="py-24 md:py-36">
      <Container>
        <div className="max-w-3xl">
          <h2
            id="closing-heading"
            data-reveal
            className="font-display text-4xl font-medium leading-[1.08] tracking-tight text-charcoal md:text-6xl"
          >
            {t("title")}
          </h2>
          <div
            data-reveal
            data-reveal-delay="2"
            className="mt-10 flex flex-wrap items-center gap-4"
          >
            <WhatsAppButton variant="primary" label={t("ctaWhatsApp")} />
            <Link href="/services" className={buttonClasses("secondary")}>
              {t("ctaServices")}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
