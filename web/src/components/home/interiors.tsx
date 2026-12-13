import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

interface InteriorItem {
  media: (typeof media)[keyof typeof media];
  ratio: string;
  span: string;
  offset?: string;
}

const items: InteriorItem[] = [
  { media: media.aranyaInt1, ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "" },
  { media: media.meeraInt1, ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-16" },
  { media: media.mithilaInt1, ratio: "aspect-[4/3]", span: "lg:col-span-3", offset: "lg:mt-8" },
  { media: media.mithilaInt2, ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-10" },
  { media: media.meeraInt2, ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
  { media: media.aranyaInt2, ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
];

/**
 * Interiors — image-led section showing the studio's interior design
 * vocabulary across the three client projects. Minimal text; the
 * classification chips distinguish visualisations from photographs.
 */
export async function Interiors() {
  const t = await getTranslations("home.interiors");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="interiors-heading"
      className="border-y border-charcoal/10 bg-background-secondary py-20 md:py-28"
    >
      <Container>
        <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={<span id="interiors-heading">{t("title")}</span>}
          />
          <p className="max-w-sm text-sm leading-relaxed text-charcoal/65">
            {t("note")}
          </p>
        </div>

        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {items.map((item, i) => (
            <li
              key={item.media.src}
              data-reveal
              data-reveal-delay={String((i % 4) + 1)}
              className={`${item.span} ${item.offset}`}
            >
              <MediaFigure
                media={item.media}
                alt={tMedia(item.media.altKey)}
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                imgClassName={`${item.ratio} w-full border border-charcoal/10`}
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
