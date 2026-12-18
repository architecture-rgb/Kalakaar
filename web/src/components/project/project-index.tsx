import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media } from "@/content/media";
import { projects } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";

/** Projects index — editorial list linking to each case study. */
export async function ProjectIndex() {
  const t = await getTranslations("projects.index");
  const tAranya = await getTranslations("projects.aranya");
  const tMeera = await getTranslations("projects.meera");
  const tMithila = await getTranslations("projects.mithila");
  const tMedia = await getTranslations("home.media");
  const projectT = {
    aranya: tAranya,
    meera: tMeera,
    mithila: tMithila,
  } as const;

  return (
    <section className="py-16 md:py-24">
      <Container>
        <div className="mb-14 md:mb-20">
          <SectionHeading
            eyebrow={t("eyebrow")}
            title={<span>{t("title")}</span>}
            description={t("description")}
            level={1}
          />
        </div>
        <ul className="flex flex-col">
          {projects.map((project, i) => {
            const hero = media[project.hero];
            const reverse = i % 2 === 1;
            return (
              <li
                key={project.id}
                data-reveal
                data-reveal-delay={String((i % 4) + 1)}
                className="border-t border-charcoal/15"
              >
                <Link
                  href={`/projects/${project.slug}`}
                  className="group grid items-center gap-8 py-10 md:py-14 lg:grid-cols-12 lg:gap-12"
                >
                  <div
                    className={`lg:col-span-4 ${reverse ? "lg:order-2" : ""}`}
                  >
                    <p className="font-display text-lg font-medium text-accent-ink">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h2
                      data-reveal
                      data-reveal-delay="1"
                      className="editorial-reveal mt-3 font-display text-3xl font-medium leading-tight text-charcoal transition-colors group-hover:text-terracotta md:text-4xl"
                    >
                      {projectT[project.id]("name")}
                    </h2>
                    <p className="mt-4 max-w-sm text-sm leading-relaxed text-charcoal/70">
                      {projectT[project.id]("description")}
                    </p>
                    <dl className="mt-6 flex flex-col gap-2 text-sm">
                      <div className="flex justify-between gap-4 border-t border-charcoal/10 pt-3">
                        <dt className="uppercase tracking-[0.14em] text-charcoal/50">
                          {t("categoryLabel")}
                        </dt>
                        <dd className="text-right text-charcoal/80">
                          {projectT[project.id]("category")}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="uppercase tracking-[0.14em] text-charcoal/50">
                          {t("locationLabel")}
                        </dt>
                        <dd className="text-right text-charcoal/80">
                          {projectT[project.id]("location")}
                        </dd>
                      </div>
                    </dl>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors group-hover:decoration-charcoal">
                      {t("viewProject")}
                      <span
                        aria-hidden="true"
                        className="motion-safe:transition-transform duration-200 motion-safe:group-hover:translate-x-1"
                      >
                        →
                      </span>
                    </span>
                  </div>
                  <div className={`lg:col-span-8 ${reverse ? "lg:order-1" : ""}`}>
                    <MediaFigure
                      media={hero}
                      alt={tMedia(hero.altKey)}
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      imgClassName="aspect-[16/10] w-full"
                      priority={i === 0}
                      imageReveal
                      hoverScale
                    />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
