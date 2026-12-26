import { getTranslations } from "next-intl/server";
import { studioStages } from "@/content/studio";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * From idea to space — the studio's working sequence as an editorial
 * numbered list. Stages without a verified same-project asset stay
 * text-only; figures are labelled by their media classification.
 */
export async function StudioProcess() {
  const t = await getTranslations("studio.process");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="studio-process-heading"
      className="section-glass-scrim border-y border-charcoal/10 bg-background-secondary py-20 md:py-28"
    >
      <Container>
        <div className="mb-14 max-w-2xl md:mb-20">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={<span id="studio-process-heading">{t("title")}</span>}
            description={t("description")}
          />
        </div>

        <ol className="border-t border-charcoal/15">
          {studioStages.map((stage, i) => {
            const figure = stage.image ? media[stage.image] : null;
            // Portrait site photos (aspect < 0.85) would dominate the
            // ledger row at full column width — constrain them to a
            // centred plate at natural aspect so nothing is cropped.
            const portrait = figure !== null && figure.aspect < 0.85;
            // Drawings (aspect ~1.4) and portraits render taller than the
            // ~16:9 reference photo at the same column width — cap their
            // width so every stage figure keeps a comparable footprint.
            const framed = portrait
              ? "mx-auto w-4/5 sm:w-1/2 lg:w-1/2"
              : figure !== null && figure.aspect < 1.55
                ? "w-full sm:w-4/5 lg:w-4/5"
                : "w-full";
            const textSpan = figure
              ? stage.side === "left"
                ? "lg:col-span-5 lg:col-start-8"
                : "lg:col-span-5"
              : "lg:col-span-7";
            const imgSpan =
              stage.side === "left"
                ? "lg:col-span-6 lg:order-first"
                : "lg:col-span-6 lg:col-start-7";
            return (
              <li
                key={stage.key}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="grid gap-6 border-b border-charcoal/15 py-10 lg:grid-cols-12 lg:gap-10 lg:py-14"
              >
                <div className={`${textSpan} flex gap-5`}>
                  <span
                    aria-hidden="true"
                    className="font-display text-2xl leading-none text-charcoal/40"
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div>
                    <h3 className="font-display text-2xl font-medium leading-snug text-charcoal md:text-3xl">
                      {t(`stages.${stage.key}.title`)}
                    </h3>
                    <p className="mt-3 max-w-md text-base leading-relaxed text-charcoal/70">
                      {t(`stages.${stage.key}.text`)}
                    </p>
                  </div>
                </div>

                {figure && stage.key === "execution" ? (
                  <div className={imgSpan}>
                    {/* Three-image editorial collage: the coordination
                        photograph stays prominent on the left; the two
                        newer site photographs stack in a narrow column
                        on the right at natural aspect. */}
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,0.41fr)] sm:gap-5">
                      <MediaFigure
                        media={figure}
                        alt={tMedia(figure.altKey)}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 30vw"
                        imgClassName="w-full border border-charcoal/15"
                        fit="natural"
                        caption={t(`stageCaptions.${stage.key}`)}
                        className="col-span-2 sm:col-span-1 sm:row-span-2"
                      />
                      <MediaFigure
                        media={media.studioSiteDiscussion}
                        alt={tMedia(media.studioSiteDiscussion.altKey)}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 45vw, 16vw"
                        imgClassName="w-full border border-charcoal/15"
                        fit="natural"
                        className="min-h-0"
                      />
                      <MediaFigure
                        media={media.studioSiteRoof}
                        alt={tMedia(media.studioSiteRoof.altKey)}
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 45vw, 16vw"
                        imgClassName="w-full border border-charcoal/15"
                        fit="natural"
                        className="min-h-0"
                      />
                    </div>
                  </div>
                ) : (
                  figure && (
                    <div className={imgSpan}>
                      <MediaFigure
                        media={figure}
                        alt={tMedia(figure.altKey)}
                        sizes={
                          portrait
                            ? "(max-width: 1024px) 80vw, 30vw"
                            : "(max-width: 1024px) 100vw, 45vw"
                        }
                        imgClassName={`border border-charcoal/15 ${
                          figure.mediaKind === "drawing" ? "bg-surface-elevated" : ""
                        } ${framed}`}
                        fit="natural"
                        caption={t(`stageCaptions.${stage.key}`)}
                      />
                    </div>
                  )
                )}
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
