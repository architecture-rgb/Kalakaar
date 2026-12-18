import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media, type MediaItem } from "@/content/media";
import { projectIds } from "@/content/home";
import { projects as projectDefs } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

interface ProjectEntry {
  id: (typeof projectIds)[number];
  images: [MediaItem, MediaItem];
  reverse?: boolean;
}

const projects: ProjectEntry[] = [
  { id: "aranya", images: [media.aranyaExt2, media.aranyaExt3] },
  { id: "meera", images: [media.meeraExt2, media.meeraExt1], reverse: true },
  { id: "mithila", images: [media.mithilaExt1, media.mithilaExt5] },
];

/**
 * Selected projects — three verified client projects in an editorial
 * alternating composition. Names, categories, locations and statuses
 * come from the client-supplied project documents (docs/CLIENT-DATA.md);
 * nothing is invented. Each card links to its case-study page.
 */
export async function SelectedWork() {
  const t = await getTranslations("home.work");
  const tMedia = await getTranslations("home.media");

  return (
    <section aria-labelledby="work-heading" className="py-20 md:py-28">
      <Container>
        <div className="mb-14 md:mb-20">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={<span id="work-heading">{t("title")}</span>}
            description={t("description")}
          />
        </div>

        <div className="flex flex-col gap-20 md:gap-28">
          {projects.map((project, i) => (
            <article
              key={project.id}
              data-reveal
              data-reveal-delay={String((i % 4) + 1)}
              className="grid gap-8 lg:grid-cols-12 lg:gap-12"
            >
              {/* Meta column */}
              <div
                className={`flex flex-col justify-center lg:col-span-3 ${
                  project.reverse ? "lg:order-2" : ""
                }`}
              >
                <p className="font-display text-lg italic text-charcoal/50">
                  {String(i + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3 font-display text-3xl font-medium leading-tight text-charcoal md:text-4xl">
                  {t(`items.${project.id}.name`)}
                </h3>
                <dl className="mt-6 flex flex-col gap-2 border-t border-charcoal/15 pt-5 text-sm">
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.14em] text-charcoal/55">
                      {t("categoryLabel")}
                    </dt>
                    <dd className="text-right text-charcoal/80">
                      {t(`items.${project.id}.category`)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.14em] text-charcoal/55">
                      {t("locationLabel")}
                    </dt>
                    <dd className="text-right text-charcoal/80">
                      {t(`items.${project.id}.location`)}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="uppercase tracking-[0.14em] text-charcoal/55">
                      {t("statusLabel")}
                    </dt>
                    <dd className="text-right text-charcoal/80">
                      {t(`items.${project.id}.status`)}
                    </dd>
                  </div>
                </dl>
                <Link
                  href={`/projects/${projectDefs.find((p) => p.id === project.id)?.slug}`}
                  className="mt-7 inline-flex w-fit items-center gap-2 text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors hover:decoration-charcoal"
                >
                  {t("viewProject")}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>

              {/* Image pair */}
              <div
                className={`grid gap-6 sm:grid-cols-2 lg:col-span-9 ${
                  project.reverse ? "lg:order-1" : ""
                }`}
              >
                <MediaFigure
                  media={project.images[0]}
                  alt={tMedia(project.images[0].altKey)}
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  imgClassName="w-full"
                  fit="natural"
                  imageReveal
                  imageRevealDelay={1}
                />
                <MediaFigure
                  media={project.images[1]}
                  alt={tMedia(project.images[1].altKey)}
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  imgClassName="w-full translate-y-0 sm:translate-y-10 lg:translate-y-16"
                  fit="natural"
                  objectPosition="center 30%"
                  imageReveal
                  imageRevealDelay={2}
                />
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
