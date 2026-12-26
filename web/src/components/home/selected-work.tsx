import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media, type MediaItem } from "@/content/media";
import { projectIds } from "@/content/home";
import { projects as projectDefs } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";
import { DesignStudy } from "@/components/ui/design-study";

interface ProjectEntry {
  id: (typeof projectIds)[number];
  /** Large lead image. */
  primary: MediaItem;
  /** Secondary accent image — top of the two-image stack. */
  secondary: MediaItem;
  /** Second accent image — same rendered size as `secondary`, stacked below it. */
  secondaryExtra: MediaItem;
  /** Meta column side on desktop. */
  metaSide: "left" | "right";
  /**
   * Optional two-image comparison that replaces the primary image —
   * `base` fills the frame, `reveal` wipes in from the left.
   */
  study?: { base: MediaItem; reveal: MediaItem };
}

const projects: ProjectEntry[] = [
  {
    id: "meera",
    primary: media.meeraExt1,
    secondary: media.meeraExt3,
    secondaryExtra: media.meeraInt1,
    metaSide: "right",
    study: {
      base: media.meeraStudyRight,
      reveal: media.meeraStudyLeft,
    },
  },
  {
    id: "mithila",
    primary: media.mithilaExt1,
    secondary: media.mithilaExt3,
    secondaryExtra: media.mithilaInt3,
    metaSide: "left",
    // Verified pair: the Mithila exterior visualisation (supplied as
    // assets/CL.jpeg) compares against a site photograph of the same
    // project (assets/CR.jpeg).
    study: {
      base: media.mithilaStudyPhoto,
      reveal: media.mithilaStudyRender,
    },
  },
  {
    id: "aranya",
    primary: media.aranyaExt2,
    secondary: media.aranyaInt2,
    secondaryExtra: media.aranyaInt5,
    metaSide: "right",
    study: {
      base: media.aranyaStudyRight,
      reveal: media.aranyaStudyLeft,
    },
  },
];

/**
 * Selected projects — evidence of capability, not the point of the
 * site. Each project is a single large link: a wide lead photograph
 * with a smaller offset accent image, beside a quiet meta column
 * (index numeral, name, location, status, one-line description).
 * Desktop alternates the meta side; mobile stacks image-then-info.
 * All facts come from the client-supplied project documents; media
 * classification chips keep renders distinct from photographs.
 */
export async function SelectedWork() {
  const t = await getTranslations("home.work");
  const tProjects = await getTranslations("projects");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="work-heading"
      className="section-glass-scrim border-b border-border bg-background-secondary py-14 md:py-20"
    >
      <Container>
        <div className="mb-10 md:mb-14">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={
              <span id="work-heading" className="block scroll-mt-24">
                {t("title")}
              </span>
            }
            description={t("description")}
            descriptionClassName=""
          />
        </div>

        <div className="flex flex-col gap-12 md:gap-16 lg:gap-20">
          {projects.map((project, i) => {
            const slug = projectDefs.find((p) => p.id === project.id)?.slug;
            const name = t(`items.${project.id}.name`);
            const metaLeft = project.metaSide === "left";
            return (
              <article
                key={project.id}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="border-t border-border pt-8 lg:pt-10"
              >
                <Link
                  href={`/projects/${slug}`}
                  aria-label={`${t("viewProject")}: ${name}`}
                  className="group grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-10"
                >
                  {/* Image group — lead comparison with a two-image
                      accent stack. On desktop the stack is sized to the
                      comparison frame's exact height (62% × 16:10 vs
                      32% width → aspect 0.8258) and split into two equal
                      rows with the gap inside that height, so the stack's
                      top and bottom edges match the comparison image.
                      On mobile the pair sits in a 2-up row beneath it. */}
                  <div
                    className={`flex flex-col gap-6 sm:flex-row sm:justify-between sm:gap-8 lg:col-span-8 lg:row-start-1 ${
                      metaLeft ? "lg:col-start-5" : "lg:col-start-1"
                    }`}
                  >
                    {project.study ? (
                      <DesignStudy
                        base={project.study.base}
                        reveal={project.study.reveal}
                        baseAlt={tMedia(project.study.base.altKey)}
                        revealAlt={tMedia(project.study.reveal.altKey)}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 62vw, 55vw"
                        className="sm:w-[62%]"
                        compareLabel={
                          project.id === "mithila"
                            ? undefined
                            : t("study.comparePhotos")
                        }
                      />
                    ) : (
                      <MediaFigure
                        media={project.primary}
                        alt={tMedia(project.primary.altKey)}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 62vw, 55vw"
                        imgClassName="w-full border border-border"
                        fit="natural"
                        imageReveal
                        imageRevealDelay={1}
                        hoverScale
                        className="sm:w-[62%]"
                      />
                    )}
                    <div
                      className={`grid grid-cols-2 gap-4 sm:grid-cols-1 sm:grid-rows-2 sm:w-[32%] sm:self-start sm:aspect-[0.8258] ${
                        metaLeft ? "" : "sm:order-first"
                      }`}
                    >
                      {[project.secondary, project.secondaryExtra].map(
                        (accent, accentIndex) => (
                          <MediaFigure
                            key={accent.src}
                            media={accent}
                            alt={tMedia(accent.altKey)}
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 30vw, 24vw"
                            imgClassName="aspect-[4/3] w-full border border-border sm:aspect-auto sm:h-full"
                            fit="cover"
                            imageReveal
                            imageRevealDelay={accentIndex + 2}
                            hoverScale
                            showBadge={false}
                            className="min-h-0"
                          />
                        )
                      )}
                    </div>
                  </div>

                  {/* Meta column */}
                  <div
                    className={`flex flex-col gap-3 lg:col-span-4 ${
                      metaLeft ? "lg:col-start-1 lg:row-start-1" : "lg:col-start-9 lg:row-start-1"
                    }`}
                  >
                    <p className="font-display text-xl font-medium leading-none text-accent">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="font-display text-3xl font-medium leading-tight tracking-tight text-foreground transition-colors duration-200 group-hover:text-accent-ink md:text-4xl">
                      {name}
                    </h3>
                    <p className="text-sm text-foreground-secondary">
                      {t(`items.${project.id}.location`)} ·{" "}
                      {t(`items.${project.id}.status`)}
                    </p>
                    <p className="max-w-md text-sm leading-relaxed text-foreground-secondary">
                      {tProjects(`${project.id}.description`)}
                    </p>
                    <p className="mt-3 inline-flex w-fit items-center gap-2 text-sm font-semibold text-foreground">
                      {t("viewProject")}
                      <span
                        aria-hidden="true"
                        className="transition-transform duration-200 group-hover:translate-x-1"
                      >
                        →
                      </span>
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
