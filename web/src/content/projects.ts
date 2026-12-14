/**
 * Project detail content structure — keys into messages/{en,hi}.json.
 *
 * Media references point into the central `media` manifest; copy lives
 * in the message files under `projects.*`. All facts (names, categories,
 * locations, areas, statuses) come from the client-supplied project
 * PDFs — see docs/CLIENT-DATA.md. Nothing is invented.
 */

import { media, type MediaKey, type MediaItem } from "./media";

export type ProjectId = "aranya" | "meera" | "mithila";

export interface ProjectGalleryItem {
  media: MediaItem;
  /** Tailwind aspect class for the figure crop. */
  ratio: string;
  /** Grid span/offset classes for the asymmetric composition. */
  span: string;
  offset?: string;
}

export interface ProjectDefinition {
  id: ProjectId;
  /** URL slug under /projects/. */
  slug: string;
  /** Hero image (also used for the /projects index card). */
  hero: MediaKey;
  /** Ordered exterior set for the "Exterior architecture" section. */
  exteriors: ProjectGalleryItem[];
  /** Ordered interior set for the "Interior spaces" section. */
  interiors: ProjectGalleryItem[];
  /** Site photographs — empty when none exist (section skipped). */
  sitePhotos: ProjectGalleryItem[];
  /** Architectural drawings — empty when none exist (section skipped). */
  drawings: MediaKey[];
}

const p = (key: MediaKey): MediaItem => media[key];

export const projects: ProjectDefinition[] = [
  {
    id: "aranya",
    slug: "aranya-courtyard-house",
    hero: "aranyaExt2",
    exteriors: [
      { media: p("aranyaExt2"), ratio: "aspect-[16/10]", span: "lg:col-span-7", offset: "" },
      { media: p("aranyaExt1"), ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "lg:mt-16" },
      { media: p("aranyaExt4"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("aranyaExt3"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-12" },
      { media: p("aranyaExt5"), ratio: "aspect-[16/10]", span: "lg:col-span-4", offset: "" },
    ],
    interiors: [
      { media: p("aranyaInt2"), ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "" },
      { media: p("aranyaInt4"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-14" },
      { media: p("aranyaInt1"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("aranyaInt6"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("aranyaInt3"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "" },
      { media: p("aranyaInt7"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "lg:mt-8" },
      { media: p("aranyaInt5"), ratio: "aspect-[16/10]", span: "lg:col-span-12", offset: "" },
    ],
    sitePhotos: [],
    drawings: ["aranyaPlan"],
  },
  {
    id: "meera",
    slug: "meera-mansion",
    hero: "meeraExt1",
    exteriors: [
      { media: p("meeraExt1"), ratio: "aspect-[16/10]", span: "lg:col-span-7", offset: "" },
      { media: p("meeraExt3"), ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "lg:mt-14" },
      { media: p("meeraExt2"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("meeraExt5"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-12" },
      { media: p("meeraExt7"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("meeraExt4"), ratio: "aspect-[16/10]", span: "lg:col-span-12", offset: "" },
      { media: p("meeraExt6"), ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "" },
    ],
    interiors: [
      { media: p("meeraInt1"), ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "" },
      { media: p("meeraInt3"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-14" },
      { media: p("meeraInt2"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("meeraInt5"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("meeraInt4"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "" },
    ],
    sitePhotos: [
      { media: p("meeraSite5"), ratio: "aspect-[16/9]", span: "lg:col-span-7", offset: "" },
      { media: p("meeraSite7"), ratio: "aspect-[4/5]", span: "lg:col-span-5", offset: "lg:mt-12" },
      { media: p("meeraSite1"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "" },
      { media: p("meeraSite8"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-8" },
      { media: p("meeraSite3"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("meeraSite6"), ratio: "aspect-[16/10]", span: "lg:col-span-12", offset: "" },
      { media: p("meeraSite2"), ratio: "aspect-[4/5]", span: "lg:col-span-5", offset: "" },
      { media: p("meeraSite4"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("meeraSite9"), ratio: "aspect-[4/5]", span: "lg:col-span-3", offset: "" },
    ],
    drawings: ["meeraPlan", "meeraElevation", "meeraSection", "meeraSitePlan"],
  },
  {
    id: "mithila",
    slug: "mithila-torana",
    hero: "mithilaExt1",
    exteriors: [
      { media: p("mithilaExt1"), ratio: "aspect-[16/10]", span: "lg:col-span-7", offset: "" },
      { media: p("mithilaExt3"), ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "lg:mt-14" },
      { media: p("mithilaExt5"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("mithilaExt2"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-12" },
      { media: p("mithilaExt6"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("mithilaExt4"), ratio: "aspect-[16/10]", span: "lg:col-span-12", offset: "" },
    ],
    interiors: [
      { media: p("mithilaInt4"), ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "" },
      { media: p("mithilaInt1"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-14" },
      { media: p("mithilaInt5"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("mithilaInt2"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("mithilaInt3"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "" },
    ],
    sitePhotos: [
      { media: p("mithilaSiteExt2"), ratio: "aspect-[16/9]", span: "lg:col-span-7", offset: "" },
      { media: p("mithilaSiteInt3"), ratio: "aspect-[4/5]", span: "lg:col-span-5", offset: "lg:mt-12" },
      { media: p("mithilaSiteExt1"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "" },
      { media: p("mithilaSiteInt1"), ratio: "aspect-[4/3]", span: "lg:col-span-4", offset: "lg:mt-8" },
      { media: p("mithilaSiteExt4"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "" },
      { media: p("mithilaSiteExt5"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("mithilaSiteInt2"), ratio: "aspect-[16/10]", span: "lg:col-span-12", offset: "" },
      { media: p("mithilaSiteExt3"), ratio: "aspect-[4/3]", span: "lg:col-span-5", offset: "" },
      { media: p("mithilaSiteInt4"), ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-8" },
      { media: p("mithilaSiteExt6"), ratio: "aspect-[4/5]", span: "lg:col-span-3", offset: "" },
    ],
    drawings: ["mithilaPlan", "mithilaElevation"],
  },
];

export function getProjectBySlug(slug: string): ProjectDefinition | undefined {
  return projects.find((project) => project.slug === slug);
}
