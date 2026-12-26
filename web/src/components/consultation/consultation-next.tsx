import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";

const STEP_KEYS = ["requirements", "discussion", "nextSteps"] as const;

/**
 * What happens next — three restrained editorial steps. No timelines
 * or process promises beyond what the studio has described.
 */
export async function ConsultationNext() {
  const t = await getTranslations("consultation.next");

  return (
    <section
      aria-labelledby="consultation-next-heading"
      className="section-glass-scrim border-y border-charcoal/10 bg-background-secondary py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={t("eyebrow")}
              title={<span id="consultation-next-heading">{t("title")}</span>}
            />
          </div>
          <ol className="flex flex-col gap-10 lg:col-span-6 lg:col-start-7">
            {STEP_KEYS.map((key, i) => (
              <li
                key={key}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="flex gap-5"
              >
                <span
                  aria-hidden="true"
                  className="font-display text-2xl leading-none text-charcoal/40"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-charcoal">
                    {t(`points.${key}.title`)}
                  </h3>
                  <p className="mt-2 max-w-md text-base leading-relaxed text-charcoal/70">
                    {t(`points.${key}.text`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
