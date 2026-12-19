import { getTranslations } from "next-intl/server";
import { supportingServices } from "@/content/services";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Supporting services — 3D visualisation, renovation and consultancy
 * as an editorial index with one labelled figure each. Descriptions
 * stay within what the client has documented; no invented scope.
 */
export async function ServicesSupporting() {
  const t = await getTranslations("services.supporting");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="services-supporting-heading"
      className="section-backdrop-scrim py-20 md:py-28"
    >
      <Container>
        <div className="mb-12 max-w-2xl md:mb-16">
          <SectionHeading
            eyebrow={`${t("index")} — ${t("eyebrow")}`}
            title={
              <span id="services-supporting-heading">{t("title")}</span>
            }
            description={t("body")}
          />
        </div>

        <ul className="border-t border-charcoal/15">
          {supportingServices.map((item, i) => (
            <li
              key={item.key}
              data-reveal
              data-reveal-delay={String((i % 4) + 1)}
              className="grid gap-6 border-b border-charcoal/15 py-10 md:grid-cols-12 md:items-center md:gap-10 md:py-12"
            >
              <div className="flex gap-5 md:col-span-6">
                <span
                  aria-hidden="true"
                  className="font-display text-2xl leading-none text-charcoal/40"
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="font-display text-3xl font-medium leading-snug text-charcoal md:text-4xl">
                    {t(`items.${item.key}.name`)}
                  </h3>
                  <p className="mt-3 max-w-xl text-base leading-relaxed text-charcoal/70">
                    {t(`items.${item.key}.description`)}
                  </p>
                </div>
              </div>

              <div className={`md:col-span-5 md:col-start-8 ${i === 2 ? "md:translate-x-12" : ""}`}>
                {/* Portrait site photos crop into an editorial frame so a
                    single figure cannot dominate the row (see needs rows). */}
                <MediaFigure
                  media={item.media}
                  alt={tMedia(item.media.altKey)}
                  sizes="(max-width: 768px) 100vw, 42vw"
                  imgClassName={`w-full ${
                    item.media.mediaKind === "drawing"
                      ? "border border-charcoal/15 bg-surface-elevated"
                      : ""
                  } ${item.media.aspect < 0.85 ? "aspect-[4/3]" : ""}`}
                  fit={item.media.aspect < 0.85 ? "cover" : "natural"}
                  caption={t(`captions.${item.captionKey}`)}
                />
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
