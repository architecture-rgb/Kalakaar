import { getTranslations } from "next-intl/server";
import { executionExamples } from "@/content/studio";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/**
 * Design and execution — charcoal band showing one example of each
 * media classification (architectural visualisation, interior
 * visualisation, site photograph, drawing) so the labels' meaning is
 * explicit. No unverified capability claims.
 */
export async function StudioExecution() {
  const t = await getTranslations("studio.execution");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="studio-execution-heading"
      className="bg-inverse-surface py-20 text-inverse-foreground md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={t("eyebrow")}
              title={<span id="studio-execution-heading">{t("title")}</span>}
              description={t("body")}
              dark
            />
            <p
              data-reveal
              data-reveal-delay="3"
              className="mt-6 max-w-md text-sm leading-relaxed text-inverse-foreground/60"
            >
              {t("note")}
            </p>
            <ul
              data-reveal
              data-reveal-delay="3"
              className="mt-10 flex max-w-md flex-col gap-4 border-t border-inverse-foreground/15 pt-6"
            >
              {(["archViz", "intViz", "sitePhoto", "drawing"] as const).map(
                (key) => (
                  <li
                    key={key}
                    className="flex gap-4 text-sm leading-relaxed text-inverse-foreground/75"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] h-px w-6 shrink-0 bg-terracotta"
                    />
                    <span>
                      <span className="font-semibold text-inverse-foreground">
                        {t(`legend.${key}.label`)}
                      </span>{" "}
                      — {t(`legend.${key}.text`)}
                    </span>
                  </li>
                ),
              )}
            </ul>
          </div>

          <ul className="grid content-start gap-5 sm:grid-cols-2 sm:gap-6 lg:col-span-7 lg:gap-6">
            {executionExamples.map((item, i) => {
              const isDrawing = item.media.mediaKind === "drawing";
              return (
                <li
                  key={item.media.src}
                  data-reveal
                  data-reveal-delay={String((i % 4) + 1)}
                >
                  <MediaFigure
                    media={item.media}
                    alt={tMedia(item.media.altKey)}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 26vw"
                    imgClassName={`aspect-[4/3] w-full ${
                      isDrawing ? "bg-surface-elevated" : ""
                    }`}
                    fit={isDrawing ? "contain" : "cover"}
                    caption={t(`captions.${item.key}`)}
                    dark
                  />
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
