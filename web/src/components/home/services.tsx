import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { serviceIds, featuredServiceId } from "@/content/home";
import { Container } from "@/components/ui/container";
import { WhatsAppButton } from "@/components/whatsapp-button";

/**
 * Services — a compact 2×3 editorial index. Six numbered entries with
 * hairline rules link through to the full /services page; Turnkey keeps
 * its featured tag inside the list. Descriptions stay to one line so
 * the section reads as an index, not a catalogue.
 */
export async function Services() {
  const t = await getTranslations("home.services");
  const tTurnkey = await getTranslations("home.services.items.turnkey");

  return (
    <section
      aria-labelledby="services-heading"
      className="section-backdrop-scrim border-b border-border py-14 md:py-20"
    >
      <Container>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-foreground-muted">
              {t("eyebrow")}
            </p>
            <h2
              id="services-heading"
              className="mt-4 font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl"
            >
              {t("title")}
            </h2>
          </div>
          <Link
            href="/services"
            className="w-fit text-sm font-semibold text-foreground underline decoration-accent-ink/50 underline-offset-4 transition-colors hover:decoration-accent-ink"
          >
            {t("servicesLink")}
          </Link>
        </div>

        <ol className="mt-8 grid gap-x-10 border-t border-border sm:grid-cols-2 lg:mt-12">
          {serviceIds.map((id, i) => {
            const featured = id === featuredServiceId;
            return (
              <li
                key={id}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="border-b border-border py-5 sm:border-l sm:border-border sm:pl-8 sm:first:border-l-0 sm:first:pl-0 lg:py-6"
              >
                <Link href="/services" className="group flex flex-col gap-2">
                  <span className="flex flex-wrap items-baseline gap-x-3">
                    <span className="font-display text-lg font-medium leading-none text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className="font-display text-xl font-medium leading-tight tracking-tight text-foreground transition-colors duration-200 group-hover:text-accent-ink md:text-2xl">
                      {t(`items.${id}.name`)}
                    </span>
                    {featured && (
                      <span className="bg-olive/15 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-foreground-secondary">
                        {t("featuredLabel")}
                      </span>
                    )}
                  </span>
                  <span className="text-sm leading-relaxed text-foreground-secondary">
                    {t(`items.${id}.description`)}
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
          <Link
            href="/consultation"
            className="text-sm font-semibold text-foreground underline decoration-accent-ink/50 underline-offset-4 transition-colors hover:decoration-accent-ink"
          >
            {t("ctaStart")}
          </Link>
          <WhatsAppButton
            variant="secondary"
            label={t("turnkeyCta")}
            cta="service"
            detail={tTurnkey("name")}
            serviceId="turnkey"
          />
        </div>
      </Container>
    </section>
  );
}
