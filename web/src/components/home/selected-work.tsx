import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media } from "@/content/media";
import { workIds } from "@/content/home";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Selected projects — editorial asymmetric layout with varied image
 * dimensions. Entries are sample placeholders (see docs/CLIENT-DATA.md);
 * the portfolio page will replace them with verified Kalakaar projects.
 */
export async function SelectedWork() {
  const t = await getTranslations("home.work");
  const tMedia = await getTranslations("home.media");

  const items = [
    { id: workIds[0], media: media.workKerala, ratio: "aspect-[4/3]", span: "lg:col-span-7" },
    { id: workIds[1], media: media.workBaithurahma, ratio: "aspect-[4/5]", span: "lg:col-span-5 lg:mt-20" },
    { id: workIds[2], media: media.workKeralaVillage, ratio: "aspect-[3/2]", span: "lg:col-span-5 lg:-mt-10" },
    { id: workIds[3], media: media.workHillside, ratio: "aspect-[4/3]", span: "lg:col-span-7 lg:mt-14" },
  ];

  return (
    <section aria-labelledby="work-heading" className="py-20 md:py-28">
      <Container>
        <div className="mb-14 flex flex-col gap-6 md:mb-20 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={<span id="work-heading">{t("title")}</span>}
          />
          <p className="max-w-sm text-sm leading-relaxed text-charcoal/65">
            {t("note")}
          </p>
        </div>

        <ul className="grid gap-x-8 gap-y-14 md:gap-y-20 lg:grid-cols-12">
          {items.map((item, i) => (
            <li key={item.id} className={item.span}>
              <Link
                href="/projects"
                className="group block"
                aria-label={t(`items.${item.id}.title`)}
              >
                <MediaFigure
                  media={item.media}
                  alt={tMedia(item.media.altKey)}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  imgClassName={`${item.ratio} w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]`}
                />
                <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-charcoal/15 pt-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-display text-sm italic text-charcoal/50">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-display text-2xl font-medium text-charcoal transition-colors group-hover:text-accent-ink">
                      {t(`items.${item.id}.title`)}
                    </h3>
                    <span className="rounded-full border border-charcoal/25 px-2 py-0.5 text-[0.6rem] font-semibold uppercase tracking-[0.16em] text-charcoal/60">
                      {t("sampleBadge")}
                    </span>
                  </div>
                  <span className="shrink-0 text-xs uppercase tracking-[0.18em] text-charcoal/55">
                    {t(`items.${item.id}.category`)}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-14 md:mt-20">
          <Link
            href="/projects"
            className="inline-flex items-center gap-2 text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
          >
            {t("viewAll")}
            <span aria-hidden="true">→</span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
