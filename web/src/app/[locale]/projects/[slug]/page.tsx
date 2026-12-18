import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/seo";
import { getProjectBySlug, projects } from "@/content/projects";
import { media } from "@/content/media";
import { ProjectHero } from "@/components/project/project-hero";
import { ProjectNarrative } from "@/components/project/project-narrative";
import { ProjectGallery } from "@/components/project/project-gallery";
import { ProjectDrawings } from "@/components/project/project-drawings";
import { ProjectClosing } from "@/components/project/project-closing";

// Every section depends on the slug — there is no meaningful static
// shell to prefetch, so this route opts out of instant-navigation
// validation (Next.js 16 `instant` segment config).
export const instant = false;

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/projects/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProjectBySlug(slug);
  if (!project) return {};
  const t = await getTranslations({ locale, namespace: `projects.${project.id}` });
  return {
    title: t("name"),
    description: t("description"),
    alternates: localeAlternates(locale, `/projects/${slug}`),
  };
}

export default async function ProjectDetailPage({
  params,
}: PageProps<"/[locale]/projects/[slug]">) {
  const { locale, slug } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const project = getProjectBySlug(slug);
  if (!project) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("projects.detail.sections");
  const td = await getTranslations("projects.detail");

  // The hero already shows the project's lead image — never repeat it
  // as the first gallery frame.
  const heroSrc = media[project.hero].src;
  const exteriors = project.exteriors.filter(
    (item) => item.media.src !== heroSrc,
  );
  const interiors = project.interiors.filter(
    (item) => item.media.src !== heroSrc,
  );
  // Sections made up entirely of visualisations get an explicit note so
  // renders are never mistaken for photographs of completed work.
  const vizNoteFor = (items: typeof project.exteriors) =>
    items.length > 0 &&
    items.every((item) => item.media.mediaKind === "render")
      ? td("vizGalleryNote")
      : undefined;

  return (
    <>
      <ProjectHero project={project} />
      <ProjectNarrative project={project} />
      <ProjectGallery
        eyebrow={t("exteriorEyebrow")}
        title={t("exterior")}
        description={vizNoteFor(exteriors)}
        items={exteriors}
      />
      <ProjectGallery
        eyebrow={t("interiorEyebrow")}
        title={t("interior")}
        description={vizNoteFor(interiors)}
        items={interiors}
      />
      {project.sitePhotos.length > 0 && (
        <ProjectGallery
          eyebrow={t("siteEyebrow")}
          title={t("site")}
          description={t("siteNote")}
          items={project.sitePhotos}
          dark
        />
      )}
      {project.drawings.length > 0 && <ProjectDrawings project={project} />}
      <ProjectClosing project={project} />
    </>
  );
}
