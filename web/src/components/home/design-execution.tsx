import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

const siteImages = [
  { media: media.meeraSite5, ratio: "aspect-[16/10]", offset: "" },
  { media: media.meeraSite7, ratio: "aspect-[16/10]", offset: "lg:mt-14" },
  { media: media.mithilaSiteExt2, ratio: "aspect-[16/10]", offset: "lg:mt-4" },
  { media: media.mithilaSiteInt3, ratio: "aspect-[16/10]", offset: "" },
];

/**
 * Design to execution — genuine site photographs from Meera Mansion and
 * Mithila Torana (both ongoing projects). Copy deliberately avoids
 * implying renders were built exactly as visualised.
 */
export async function DesignExecution() {
  const t = await getTranslations("home.execution");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="execution-heading"
      className="bg-inverse-surface py-20 text-inverse-foreground md:py-28"
    >
      <Container>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
              {t("eyebrow")}
            </p>
            <h2
              id="execution-heading"
              className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl"
            >
              {t("title")}
            </h2>
            <p className="mt-6 max-w-md text-base leading-relaxed text-inverse-foreground/80">
              {t("body")}
            </p>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-inverse-foreground/60">
              {t("note")}
            </p>
          </div>

          <ul className="grid content-start gap-6 sm:grid-cols-2 lg:col-span-7">
            {siteImages.map((item, i) => (
              <li
                key={item.media.src}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className={item.offset}
              >
                <MediaFigure
                  media={item.media}
                  alt={tMedia(item.media.altKey)}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 35vw"
                  imgClassName={`${item.ratio} w-full`}
                  dark
                />
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
