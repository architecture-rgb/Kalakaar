import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { projects } from "@/content/projects";
import type { ProjectDefinition } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/whatsapp-button";

/** Closing block — concluding note, prev/next project nav and CTA. */
export async function ProjectClosing({
  project,
}: {
  project: ProjectDefinition;
}) {
  const t = await getTranslations("projects.detail");
  const index = projects.findIndex((p) => p.id === project.id);
  const prev = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const tPrev = await getTranslations(`projects.${prev.id}`);
  const tNext = await getTranslations(`projects.${next.id}`);
  const tProject = await getTranslations(`projects.${project.id}`);

  return (
    <section className="bg-inverse-surface py-20 text-inverse-foreground md:py-28">
      <Container>
        <div className="grid gap-12 lg:grid-cols-12">
          <div data-reveal className="lg:col-span-7">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
              {t("closingEyebrow")}
            </p>
            <h2 className="mt-4 font-display text-4xl font-medium leading-tight md:text-5xl">
              {t("closingTitle")}
            </h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-inverse-foreground/75">
              {t("closingBody")}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <ButtonLink href="/consultation" variant="inverse">
                {t("closingCta")}
              </ButtonLink>
              <WhatsAppButton
                variant="inverse"
                cta="project"
                detail={tProject("name")}
                projectSlug={project.slug}
              />
            </div>
          </div>
          <nav
            data-reveal
            data-reveal-delay="1"
            aria-label={t("projectNav")}
            className="flex flex-col justify-end gap-6 lg:col-span-5 lg:items-end"
          >
            <Link
              href={`/projects/${prev.slug}`}
              className="group flex flex-col items-start gap-1 text-left lg:items-end"
            >
              <span className="text-xs font-medium uppercase tracking-[0.22em] text-inverse-foreground/50 transition-colors group-hover:text-inverse-foreground/80">
                ← {t("previous")}
              </span>
              <span className="font-display text-2xl font-medium text-inverse-foreground transition-colors group-hover:text-terracotta">
                {tPrev("name")}
              </span>
            </Link>
            <Link
              href={`/projects/${next.slug}`}
              className="group flex flex-col items-start gap-1 text-left lg:items-end"
            >
              <span className="text-xs font-medium uppercase tracking-[0.22em] text-inverse-foreground/50 transition-colors group-hover:text-inverse-foreground/80">
                {t("next")} →
              </span>
              <span className="font-display text-2xl font-medium text-inverse-foreground transition-colors group-hover:text-terracotta">
                {tNext("name")}
              </span>
            </Link>
          </nav>
        </div>
      </Container>
    </section>
  );
}
