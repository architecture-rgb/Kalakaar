import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";

const stepKeys = ["one", "two", "three", "four", "five"] as const;

/**
 * How working with Kalakaar happens — five plain-language steps from
 * first conversation to approval. A numbered ledger with hairline
 * dividers; deliberately not a flowchart.
 */
export async function Journey() {
  const t = await getTranslations("home.journey");

  return (
    <section
      aria-labelledby="journey-heading"
      className="border-b border-border bg-surface py-20 md:py-28"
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
              id="journey-heading"
              data-reveal
              data-reveal-delay="1"
              className="editorial-reveal mt-4 font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-5xl"
            >
              {t("title")}
            </h2>
          </div>
        </div>

        <ol className="mt-12 grid gap-8 border-t border-border pt-10 sm:grid-cols-2 sm:gap-x-10 lg:mt-16 lg:grid-cols-5 lg:gap-0 lg:pt-12">
          {stepKeys.map((key, i) => (
            <li
              key={key}
              data-reveal
              data-reveal-delay={String((i % 4) + 1)}
              className="flex flex-col gap-3 lg:border-l lg:border-border lg:pl-6 lg:first:border-l-0 lg:first:pl-0"
            >
              <span className="font-display text-4xl font-medium leading-none text-accent">
                {String(i + 1).padStart(2, "0")}
              </span>
              <p className="max-w-[16rem] text-sm leading-relaxed text-foreground-secondary">
                {t(`steps.${key}`)}
              </p>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
