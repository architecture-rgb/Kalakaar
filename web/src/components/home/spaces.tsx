import { getTranslations } from "next-intl/server";
import { media, type MediaItem } from "@/content/media";
import { projectIds } from "@/content/home";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

interface SpaceItem {
  media: MediaItem;
  span: string;
  offset?: string;
}

const items: SpaceItem[] = [
  { media: media.aranyaExt1, span: "lg:col-span-7", offset: "" },
  { media: media.aranyaInt2, span: "lg:col-span-5", offset: "lg:mt-14" },
  { media: media.mithilaExt2, span: "lg:col-span-4", offset: "" },
  { media: media.meeraExt3, span: "lg:col-span-4", offset: "lg:mt-12" },
  { media: media.mithilaInt4, span: "lg:col-span-4", offset: "" },
];

/**
 * Architecture & interiors — a visual answer to "what kind of spaces
 * can you create?" Exterior photographs sit beside interior
 * photographs and clearly labelled 3D visualisations in an asymmetric
 * editorial collage. Captions carry the project name and location;
 * classification chips keep renders distinct from built work.
 */
export async function Spaces() {
  const t = await getTranslations("home.spaces");
  const tWork = await getTranslations("home.work");
  const tMedia = await getTranslations("home.media");

  const captionFor = (item: MediaItem) => {
    const id = projectIds.find((pid) => pid === item.project);
    if (!id) return undefined;
    return `${tWork(`items.${id}.name`)} — ${tWork(`items.${id}.location`)}`;
  };

  return (
    <section
      aria-labelledby="spaces-heading"
      className="section-backdrop-scrim border-b border-border py-20 md:py-28"
    >
      <Container>
        <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={<span id="spaces-heading">{t("title")}</span>}
          />
          <p className="max-w-sm text-sm leading-relaxed text-foreground-secondary">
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
                imgClassName="w-full"
                fit="natural"
                caption={captionFor(item.media)}
                imageReveal
                imageRevealDelay={(i % 4) + 1}
                hoverScale
              />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
