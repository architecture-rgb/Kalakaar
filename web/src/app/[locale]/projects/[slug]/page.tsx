import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/seo";
import { getProjectBySlug, projects } from "@/content/projects";
import { media } from "@/content/media";
import { siteConfig } from "@/config/site";
import { ProjectHero } from "@/components/project/project-hero";
import { DesignStudy } from "@/components/ui/design-study";
import { ProjectNarrative } from "@/components/project/project-narrative";
import { ProjectGallery } from "@/components/project/project-gallery";
import { ProjectDrawings } from "@/components/project/project-drawings";
import { ProjectClosing } from "@/components/project/project-closing";
import { Container } from "@/components/ui/container";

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
  const tMedia = await getTranslations({ locale, namespace: "home.media" });
  const alternates = localeAlternates(locale, `/projects/${slug}`);
  const hero = media[project.hero];
  return {
    title: t("name"),
    description: t("description"),
    alternates,
    openGraph: {
      // A page-level openGraph replaces the layout's wholesale, so the
      // shared fields are restated here.
      siteName: siteConfig.name,
      type: "website",
      locale: "en_IN",
      url:
        typeof alternates?.canonical === "string"
          ? alternates.canonical
          : undefined,
      images: [
        {
          url: hero.src,
          alt: tMedia(hero.altKey),
        },
      ],
    },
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
  const tStudy = await getTranslations("home.work.study");
  const tMedia = await getTranslations("home.media");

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

  const study = project.study
    ? {
        base: media[project.study.base],
        reveal: media[project.study.reveal],
      }
    : undefined;
  const studyHasRender =
    study !== undefined &&
    [study.base, study.reveal].some((m) => m.mediaKind === "render");

  return (
    <>
      <ProjectHero project={project} />
      {study && (
        <section
          aria-labelledby="study-heading"
          className="section-backdrop-scrim border-b border-charcoal/10 py-8"
        >
          <Container>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-charcoal/55">
                {td("studyEyebrow")}
              </p>
              <h2
                id="study-heading"
                className="font-display text-2xl font-medium tracking-tight text-charcoal md:text-3xl"
              >
                {td("studyTitle")}
              </h2>
            </div>
            <div className="lg:w-1/3">
              <DesignStudy
                base={study.base}
                reveal={study.reveal}
                baseAlt={tMedia(study.base.altKey)}
                revealAlt={tMedia(study.reveal.altKey)}
                sizes="(max-width: 1024px) 100vw, 36vw"
                compareLabel={
                  project.id === "mithila"
                    ? undefined
                    : tStudy("comparePhotos")
                }
              />
            </div>
            <p className="mt-2 max-w-2xl text-xs leading-relaxed text-charcoal/60">
              {studyHasRender ? td("studyVizNote") : td("studyPhotoNote")}
            </p>
          </Container>
        </section>
      )}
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
          layout="masonry"
        />
      )}
      {project.drawings.length > 0 && <ProjectDrawings project={project} />}
      <ProjectClosing project={project} />
    </>
  );
}
