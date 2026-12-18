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
  /** Large lead image. */
  primary: MediaItem;
  /** Secondary accent image — desktop only, offset for editorial stagger. */
  secondary: MediaItem;
  /** Meta column side on desktop. */
  metaSide: "left" | "right";
  /** Secondary image offset distance (desktop). */
  secondaryOffset: string;
}

const projects: ProjectEntry[] = [
  {
    id: "aranya",
    primary: media.aranyaExt2,
    secondary: media.aranyaInt2,
    metaSide: "left",
    secondaryOffset: "lg:mt-16",
  },
  {
    id: "meera",
    primary: media.meeraExt1,
    secondary: media.meeraExt3,
    metaSide: "right",
    secondaryOffset: "lg:mt-20",
  },
  {
    id: "mithila",
    primary: media.mithilaExt1,
    secondary: media.mithilaExt3,
    metaSide: "left",
    secondaryOffset: "lg:mt-8",
  },
];

/**
 * Selected projects — an editorial showcase rather than a catalogue.
 * Each project is a single large link: a wide lead photograph with a
 * smaller offset accent image, beside a quiet meta column (name,
 * location, status, one-line description from the project pages).
 * Desktop alternates the meta side; mobile stacks image-then-info.
 * All facts come from the client-supplied project documents; media
 * classification chips keep renders distinct from photographs.
 */
export async function SelectedWork() {
  const t = await getTranslations("home.work");
  const tProjects = await getTranslations("projects");
  const tMedia = await getTranslations("home.media");

  return (
    <section aria-labelledby="work-heading" className="py-20 md:py-28">
      <Container>
        <div className="mb-14 md:mb-20">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={
              <span id="work-heading" className="block scroll-mt-24">
                {t("title")}
              </span>
            }
            description={t("description")}
          />
        </div>

        <div className="flex flex-col gap-16 md:gap-20 lg:gap-24">
          {projects.map((project, i) => {
            const slug = projectDefs.find((p) => p.id === project.id)?.slug;
            const name = t(`items.${project.id}.name`);
            const metaLeft = project.metaSide === "left";
            return (
              <article
                key={project.id}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="border-t border-charcoal/10 pt-10 lg:pt-14"
              >
                <Link
                  href={`/projects/${slug}`}
                  aria-label={`${t("viewProject")}: ${name}`}
                  className="group grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10"
                >
                  {/* Image group — lead photo with offset secondary accent */}
                  <div
                    className={`flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between sm:gap-8 lg:col-span-8 lg:row-start-1 ${
                      metaLeft ? "lg:col-start-5" : "lg:col-start-1"
                    }`}
                  >
                    <MediaFigure
                      media={project.primary}
                      alt={tMedia(project.primary.altKey)}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 62vw, 55vw"
                      imgClassName="w-full"
                      fit="natural"
                      imageReveal
                      imageRevealDelay={1}
                      hoverScale
                      className="sm:w-[62%]"
                    />
                    <MediaFigure
                      media={project.secondary}
                      alt={tMedia(project.secondary.altKey)}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 30vw, 24vw"
                      imgClassName="w-full"
                      fit="natural"
                      imageReveal
                      imageRevealDelay={2}
                      hoverScale
                      className={`hidden sm:block sm:w-[32%] ${project.secondaryOffset} ${
                        metaLeft ? "" : "sm:order-first"
                      }`}
                    />
                  </div>

                  {/* Meta column */}
                  <div
                    className={`flex flex-col gap-3 lg:col-span-4 ${
                      metaLeft ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-9 lg:row-start-1"
                    }`}
                  >
                    <p className="font-display text-lg italic text-charcoal/50">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="font-display text-3xl font-medium leading-tight text-charcoal md:text-4xl">
                      {name}
                    </h3>
                    <p className="text-sm text-charcoal/70">
                      {t(`items.${project.id}.location`)} ·{" "}
                      {t(`items.${project.id}.status`)}
                    </p>
                    <p className="max-w-md text-sm leading-relaxed text-charcoal/75">
                      {tProjects(`${project.id}.description`)}
                    </p>
                    <p className="mt-3 inline-flex w-fit items-center gap-2 text-sm font-medium text-charcoal">
                      {t("viewProject")}
                      <span aria-hidden="true">→</span>
                    </p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
