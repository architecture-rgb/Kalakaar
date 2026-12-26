import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import type { ProjectDefinition } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

/** Project hero — editorial opening with the primary project image. */
export async function ProjectHero({
  project,
}: {
  project: ProjectDefinition;
}) {
  const t = await getTranslations(`projects.${project.id}`);
  const td = await getTranslations("projects.detail");
  const tMedia = await getTranslations("home.media");
  const hero = media[project.hero];

  return (
    <section className="section-backdrop-scrim border-b border-charcoal/10">
      <Container className="pt-8">
        <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <p className="enter text-xs font-medium uppercase tracking-[0.25em] text-charcoal/55">
              {t("category")}
            </p>
            <h1 className="enter-title enter-d1 mt-4 max-w-4xl font-display text-5xl font-medium leading-[1.05] tracking-tight text-charcoal md:text-7xl">
              {t("name")}
            </h1>
            <p className="enter enter-d2 mt-6 max-w-2xl text-base leading-relaxed text-charcoal/75 md:text-lg">
              {t("description")}
            </p>
            <div className="enter enter-d3 mt-8 border-t border-charcoal/15 pt-6">
              <p className="text-xs font-medium uppercase tracking-[0.22em] text-charcoal/55">
                {td("atAGlance")}
              </p>
              <dl className="mt-4 flex flex-wrap gap-x-10 gap-y-3 text-sm">
                <div>
                  <dt className="uppercase tracking-[0.14em] text-charcoal/50">
                    {td("locationLabel")}
                  </dt>
                  <dd className="mt-1 text-charcoal/85">{t("location")}</dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.14em] text-charcoal/50">
                    {td("statusLabel")}
                  </dt>
                  <dd className="mt-1 text-charcoal/85">{t("status")}</dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.14em] text-charcoal/50">
                    {td("areaLabel")}
                  </dt>
                  <dd className="mt-1 text-charcoal/85">{t("area")}</dd>
                </div>
              </dl>
            </div>
          </div>
          <div className="lg:col-span-5">
            <MediaFigure
              media={hero}
              alt={tMedia(hero.altKey)}
              sizes="(max-width: 1024px) 100vw, 40vw"
              priority
              imageReveal
              imgClassName="aspect-[16/10] lg:aspect-[16/9] w-full"
            />
            {hero.mediaKind === "render" && (
              <p className="mt-4 max-w-2xl text-xs leading-relaxed text-charcoal/60">
                {td("heroVizNote")}
              </p>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
