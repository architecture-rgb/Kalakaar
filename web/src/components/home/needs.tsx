import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/ui/container";

const stepKeys = ["understand", "design", "deliver"] as const;

/**
 * Who we design for — compact editorial ledger of the three primary
 * audiences (new homes, renovation, commercial), closed by a compact
 * three-step row covering the design-to-handover process (formerly the
 * standalone Journey section). No imagery: the Selected Work section
 * directly above already carries the project's visual evidence, so this
 * section stays typographic and quick to scan. Each category routes to
 * the consultation page.
 */
export async function Needs() {
  const t = await getTranslations("home.needs");

  const items = ["newHome", "renovation", "commercial"] as const;

  return (
    <section
      aria-labelledby="needs-heading"
      className="section-glass-scrim border-b border-border bg-surface py-14 md:py-20"
    >
      <Container>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <p
              data-reveal
              className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-foreground-muted"
            >
              {t("eyebrow")}
            </p>
            <h2
              id="needs-heading"
              data-reveal
              data-reveal-delay="1"
              className="editorial-reveal mt-4 font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl"
            >
              {t("title")}
            </h2>
          </div>
          <p
            data-reveal
            data-reveal-delay="2"
            className="max-w-md text-sm leading-relaxed text-foreground-secondary lg:col-span-4 lg:col-start-9"
          >
            {t("note")}
          </p>
        </div>

        <ol className="mt-8 grid gap-x-10 border-t border-border sm:grid-cols-3 lg:mt-12">
          {items.map((key, i) => (
            <li
              key={key}
              data-reveal
              data-reveal-delay={String((i % 4) + 1)}
              className="flex flex-col gap-3 border-b border-border py-6 sm:border-b-0 sm:py-7 lg:border-l lg:border-border lg:pl-8 lg:first:border-l-0 lg:first:pl-0"
            >
              <span className="font-display text-4xl font-medium leading-none text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3 className="font-display text-2xl font-medium leading-tight tracking-tight text-foreground md:text-3xl">
                {t(`items.${key}.title`)}
              </h3>
              <p className="text-sm leading-relaxed text-foreground-secondary">
                {t(`items.${key}.text`)}
              </p>
              <Link
                href="/consultation"
                className="mt-auto inline-flex w-fit items-center gap-2 pt-2 text-sm font-semibold text-foreground underline decoration-accent-ink/50 underline-offset-4 transition-colors hover:decoration-accent-ink"
              >
                {t("cta")}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ol>

        <div className="mt-10 border-t border-border pt-8 lg:mt-14">
          <p
            data-reveal
            className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-foreground-muted"
          >
            {t("stepsLabel")}
          </p>
          <ol className="mt-6 grid gap-x-10 gap-y-5 sm:grid-cols-3">
            {stepKeys.map((key, i) => (
              <li
                key={key}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="flex gap-4"
              >
                <span className="pt-0.5 font-display text-sm font-medium leading-none text-accent">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="text-sm font-semibold text-foreground">
                    {t(`steps.${key}.label`)}
                  </p>
                  <p className="mt-1 text-sm leading-relaxed text-foreground-secondary">
                    {t(`steps.${key}.text`)}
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
