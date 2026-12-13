import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { serviceIds, featuredServiceId } from "@/content/home";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { WhatsAppButton } from "@/components/whatsapp-button";

/**
 * Services — six confirmed services in an editorial index; Turnkey
 * Solutions is pulled out as a full-width charcoal feature panel.
 */
export async function Services() {
  const t = await getTranslations("home.services");
  const tTurnkey = await getTranslations("home.services.items.turnkey");

  const standard = serviceIds.filter((id) => id !== featuredServiceId);

  return (
    <section aria-labelledby="services-heading" className="py-20 md:py-28">
      <Container>
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={<span id="services-heading">{t("title")}</span>}
          description={t("description")}
        />

        {/* Turnkey — signature emphasis */}
        <div
          data-reveal
          className="mt-14 overflow-hidden bg-inverse-surface text-inverse-foreground md:mt-20"
        >
          <div className="grid gap-8 p-8 md:grid-cols-[1.2fr_1fr] md:gap-14 md:p-14">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
                {t("featuredLabel")}
              </p>
              <h3 className="mt-4 font-display text-4xl font-medium leading-tight md:text-5xl">
                {t(`items.${featuredServiceId}.name`)}
              </h3>
              <p className="mt-5 max-w-lg text-base leading-relaxed text-inverse-foreground/80">
                {t(`items.${featuredServiceId}.description`)}
              </p>
            </div>
            <div className="flex flex-col justify-end gap-6">
              <ul className="flex flex-col gap-3 text-sm text-inverse-foreground/75">
                {(["oneTeam", "accountability", "coordination"] as const).map(
                  (key) => (
                    <li key={key} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-[0.55em] h-px w-5 shrink-0 bg-terracotta"
                      />
                      {t(`turnkeyPoints.${key}`)}
                    </li>
                  ),
                )}
              </ul>
              <div className="flex flex-wrap gap-4 pt-2">
                <WhatsAppButton
                  variant="inverse"
                  label={t("turnkeyCta")}
                  cta="service"
                  detail={tTurnkey("name")}
                  serviceId="turnkey"
                />
                <Link
                  href="/services"
                  className="inline-flex items-center gap-2 border border-inverse-foreground/40 px-6 py-3 text-sm font-medium text-inverse-foreground transition-colors duration-200 hover:border-inverse-foreground hover:bg-inverse-foreground/10"
                >
                  {t("servicesLink")}
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Remaining services — editorial index rows */}
        <ul className="mt-4">
          {standard.map((id, i) => (
            <li
              key={id}
              data-reveal
              data-reveal-delay={String((i % 4) + 1)}
              className="grid gap-3 border-b border-charcoal/12 py-7 md:grid-cols-12 md:items-baseline md:gap-8 md:py-9"
            >
              <span className="font-display text-lg italic text-charcoal/45 md:col-span-1">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-3xl font-medium text-charcoal md:col-span-4">
                {t(`items.${id}.name`)}
              </h3>
              <p className="max-w-md text-sm leading-relaxed text-charcoal/70 md:col-span-7 md:col-start-6">
                {t(`items.${id}.description`)}
              </p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
