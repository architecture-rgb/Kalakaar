import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/seo";
import { getProjectBySlug, projects } from "@/content/projects";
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

  return (
    <>
      <ProjectHero project={project} />
      <ProjectNarrative project={project} />
      <ProjectGallery
        eyebrow={t("exteriorEyebrow")}
        title={t("exterior")}
        items={project.exteriors}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
      <ProjectGallery
        eyebrow={t("interiorEyebrow")}
        title={t("interior")}
        items={project.interiors}
        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      />
      {project.sitePhotos.length > 0 && (
        <ProjectGallery
          eyebrow={t("siteEyebrow")}
          title={t("site")}
          description={t("siteNote")}
          items={project.sitePhotos}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          dark
        />
      )}
      {project.drawings.length > 0 && <ProjectDrawings project={project} />}
      <ProjectClosing project={project} />
    </>
  );
}
