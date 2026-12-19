import { getTranslations } from "next-intl/server";
import { studioThemes, philosophyFigures } from "@/content/studio";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Design philosophy — six themes drawn from the studio's published
 * project work, with project drawings as figure studies.
 */
export async function StudioPhilosophy() {
  const t = await getTranslations("studio.philosophy");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="studio-philosophy-heading"
      className="section-backdrop-scrim py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <SectionHeading
              eyebrow={t("eyebrow")}
              title={<span id="studio-philosophy-heading">{t("title")}</span>}
            />
            <p
              data-reveal
              data-reveal-delay="2"
              className="mt-8 max-w-xl font-display text-2xl font-medium leading-snug text-charcoal md:text-[1.7rem]"
            >
              {t("body")}
            </p>
            <p
              data-reveal
              data-reveal-delay="3"
              className="mt-6 max-w-xl text-base leading-relaxed text-charcoal/70"
            >
              {t("bodySecondary")}
            </p>

            <ol
              data-reveal
              data-reveal-delay="3"
              className="mt-12 grid max-w-xl gap-x-10 gap-y-8 border-t border-charcoal/15 pt-8 sm:grid-cols-2"
            >
              {studioThemes.map((key, i) => (
                <li key={key} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="font-display text-lg leading-none text-charcoal/40"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-charcoal">
                      {t(`themes.${key}.title`)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-charcoal/70">
                      {t(`themes.${key}.text`)}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div data-reveal data-reveal-delay="1" className="relative lg:col-span-6">
            <div className="flex flex-col gap-8">
              {philosophyFigures.map((fig, i) => {
                const item = media[fig.media];
                return (
                  <div key={item.src} className={i === 1 ? "sm:ml-12 md:ml-16 lg:ml-20" : ""}>
                    <MediaFigure
                      media={item}
                      alt={tMedia(item.altKey)}
                      sizes="(max-width: 1024px) 85vw, 40vw"
                      imgClassName={`${fig.ratio} w-full lg:w-3/4 border border-charcoal/15 bg-surface-elevated`}
                      caption={t(`figures.${fig.captionKey}`)}
                      objectPosition="center"
                    />
                  </div>
                );
              })}
            </div>
            <p className="mt-4 text-[0.7rem] uppercase tracking-[0.18em] text-charcoal/50 sm:mt-24">
              {t("figNote")}
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
