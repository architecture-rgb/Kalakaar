import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { serviceIds, featuredServiceId } from "@/content/home";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppButton } from "@/components/whatsapp-button";

/**
 * Services — an editorial index rather than a card grid. Six numbered
 * rows with hairline rules; Turnkey keeps its featured emphasis inside
 * the list (tag + accountability points) instead of a separate panel.
 * Every row routes to the services page; the closing row routes to a
 * project conversation.
 */
export async function Services() {
  const t = await getTranslations("home.services");
  const tTurnkey = await getTranslations("home.services.items.turnkey");

  return (
    <section
      aria-labelledby="services-heading"
      className="section-backdrop-scrim border-b border-border py-20 md:py-28"
    >
      <Container>
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={<span id="services-heading">{t("title")}</span>}
          description={t("description")}
        />

        <ol className="mt-12 border-t border-border md:mt-16">
          {serviceIds.map((id, i) => {
            const featured = id === featuredServiceId;
            return (
              <li
                key={id}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="border-b border-border"
              >
                <Link
                  href="/services"
                  className="group grid gap-2 py-7 md:grid-cols-12 md:items-baseline md:gap-8 md:py-8"
                >
                  <span className="font-display text-xl font-medium leading-none text-accent md:col-span-1">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="flex flex-wrap items-baseline gap-x-3 font-display text-2xl font-medium leading-tight tracking-tight text-foreground transition-colors duration-200 group-hover:text-accent-ink md:col-span-4 md:text-3xl">
                    {t(`items.${id}.name`)}
                    {featured && (
                      <span className="bg-olive/15 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-foreground-secondary">
                        {t("featuredLabel")}
                      </span>
                    )}
                  </span>
                  <span className="max-w-md text-sm leading-relaxed text-foreground-secondary md:col-span-6">
                    {t(`items.${id}.description`)}
                    {featured && (
                      <span className="mt-3 flex flex-col gap-1.5">
                        {(["oneTeam", "accountability", "coordination"] as const).map(
                          (key) => (
                            <span key={key} className="flex gap-2.5">
                              <span
                                aria-hidden="true"
                                className="mt-[0.6em] h-px w-4 shrink-0 bg-accent"
                              />
                              {t(`turnkeyPoints.${key}`)}
                            </span>
                          ),
                        )}
                      </span>
                    )}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden text-lg text-foreground-muted transition-all duration-200 group-hover:translate-x-1.5 group-hover:text-foreground md:col-span-1 md:block md:text-right"
                  >
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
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
