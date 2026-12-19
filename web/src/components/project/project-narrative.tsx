import { getTranslations } from "next-intl/server";
import type { ProjectDefinition } from "@/content/projects";
import { Container } from "@/components/ui/container";

/** Design narrative — verified concept copy + key features from the client PDFs. */
export async function ProjectNarrative({
  project,
}: {
  project: ProjectDefinition;
}) {
  const t = await getTranslations(`projects.${project.id}`);
  const td = await getTranslations("projects.detail");
  const tSections = await getTranslations("projects.detail.sections");
  const features = t.raw("features") as string[];

  return (
    <section aria-labelledby="narrative-heading" className="section-backdrop-scrim py-16 md:py-24">
      <Container>
        <div className="grid gap-10 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-4">
            <h2
              id="narrative-heading"
              className="font-display text-3xl font-medium leading-tight text-charcoal md:text-4xl"
            >
              {tSections("concept")}
            </h2>
          </div>
          <div data-reveal data-reveal-delay="1" className="lg:col-span-8">
            <p className="max-w-2xl text-base leading-relaxed text-charcoal/80 md:text-lg">
              {t("concept")}
            </p>
            <div className="mt-10 grid gap-10 sm:grid-cols-2">
              <div>
                <h3 className="text-xs font-medium uppercase tracking-[0.22em] text-charcoal/55">
                  {td("featuresTitle")}
                </h3>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-3 text-sm leading-relaxed text-charcoal/80"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1 w-1 shrink-0 rounded-full bg-terracotta"
                      />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-xs font-medium uppercase tracking-[0.22em] text-charcoal/55">
                  {td("materialsTitle")}
                </h3>
                <p className="mt-4 text-sm leading-relaxed text-charcoal/80">
                  {t("materials")}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
