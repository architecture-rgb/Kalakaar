import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media, type MediaItem } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

interface NeedItem {
  key: "newHome" | "renovation" | "commercial";
  /** Verified project image — omitted for commercial work, for which no
   *  client-supplied commercial photography exists yet. */
  image?: MediaItem;
  /** Grid placement for the image column on desktop. */
  imageSpan?: string;
  imageOffset?: string;
  /** Text column placement when the image leads on desktop. */
  textSpan?: string;
  /** `natural` keeps the source aspect; `cover` crops into `imageFrame`. */
  imageFit?: "natural" | "cover";
  /** Aspect-ratio utility for the frame when `imageFit` is "cover". */
  imageFrame?: string;
  /** Focal point for cover crops. */
  imagePosition?: string;
}

const items: NeedItem[] = [
  {
    key: "newHome",
    image: media.aranyaExt4,
    imageSpan: "lg:col-span-5",
    imageOffset: "lg:mt-6",
    textSpan: "lg:col-span-6",
  },
  {
    key: "renovation",
    image: media.meeraSite9,
    imageSpan: "lg:col-span-4 lg:col-start-1",
    imageOffset: "lg:mt-10",
    textSpan: "lg:col-span-6 lg:col-start-7",
    // Portrait site photo (~9:16) — natural sizing made the row
    // dominate the page, so it is cropped into an editorial frame.
    imageFit: "cover",
    imageFrame: "aspect-[4/3]",
    imagePosition: "center",
  },
  {
    key: "commercial",
    textSpan: "lg:col-span-7",
  },
];

/**
 * Customer needs — three clearly distinct pathways so a visitor can
 * recognise their own project type within seconds. Editorial ledger
 * rows (number, title, one-line explanation, route to consultation)
 * instead of identical cards. Commercial work has no verified project
 * photography yet, so its row is a typographic panel — honest, and it
 * breaks the image rhythm deliberately.
 */
export async function Needs() {
  const t = await getTranslations("home.needs");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="needs-heading"
      className="border-b border-border bg-surface py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-6 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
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
              className="editorial-reveal mt-4 font-display text-4xl font-medium leading-[1.05] tracking-tight text-foreground md:text-6xl"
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

        <ol className="mt-14 border-t border-border md:mt-20">
          {items.map((item, i) => {
            if (!item.image) {
              return (
                <li
                  key={item.key}
                  data-reveal
                  data-reveal-delay={String((i % 4) + 1)}
                  className="border-b border-border py-10 lg:py-14"
                >
                  <div className="border border-border bg-olive/10 p-8 md:p-12">
                    <div className="grid gap-8 md:grid-cols-12 md:gap-10">
                      <span className="font-display text-7xl font-medium leading-none text-olive md:col-span-3 md:text-8xl">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <div className="flex flex-col gap-4 md:col-span-9">
                        <h3 className="font-display text-3xl font-medium leading-tight tracking-tight text-foreground md:text-4xl">
                          {t(`items.${item.key}.title`)}
                        </h3>
                        <p className="max-w-md text-sm leading-relaxed text-foreground-secondary md:text-base">
                          {t(`items.${item.key}.text`)}
                        </p>
                        <Link
                          href="/consultation"
                          className="mt-2 inline-flex w-fit items-center gap-2 text-sm font-semibold text-foreground underline decoration-accent-ink/50 underline-offset-4 transition-colors hover:decoration-accent-ink"
                        >
                          {t("cta")}
                          <span aria-hidden="true">→</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                </li>
              );
            }

            return (
              <li
                key={item.key}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="grid gap-8 border-b border-border py-10 lg:grid-cols-12 lg:items-center lg:gap-10 lg:py-14"
              >
                <div className={`flex flex-col gap-4 ${item.textSpan}`}>
                  <span className="font-display text-5xl font-medium leading-none text-accent md:text-6xl">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="font-display text-3xl font-medium leading-tight tracking-tight text-foreground md:text-4xl">
                    {t(`items.${item.key}.title`)}
                  </h3>
                  <p className="max-w-md text-sm leading-relaxed text-foreground-secondary md:text-base">
                    {t(`items.${item.key}.text`)}
                  </p>
                  <Link
                    href="/consultation"
                    className="mt-2 inline-flex w-fit items-center gap-2 text-sm font-semibold text-foreground underline decoration-accent-ink/50 underline-offset-4 transition-colors hover:decoration-accent-ink"
                  >
                    {t("cta")}
                    <span aria-hidden="true">→</span>
                  </Link>
                </div>

                {item.image && (
                  <div className={`${item.imageSpan} ${item.imageOffset ?? ""}`}>
                    <MediaFigure
                      media={item.image}
                      alt={tMedia(item.image.altKey)}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 60vw, 40vw"
                      imgClassName={`w-full ${item.imageFrame ?? ""}`}
                      fit={item.imageFit ?? "natural"}
                      objectPosition={item.imagePosition ?? "center"}
                      imageReveal
                      imageRevealDelay={2}
                      hoverScale
                    />
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
