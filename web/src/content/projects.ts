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
  /**
   * Optional two-image comparison shown near the top of the case study —
   * `base` fills the frame, `reveal` wipes in from the left.
   */
  study?: { base: MediaKey; reveal: MediaKey };
}

const p = (key: MediaKey): MediaItem => media[key];

export const projects: ProjectDefinition[] = [
  {
    id: "aranya",
    slug: "aranya-courtyard-house",
    hero: "aranyaExt2",
    exteriors: [
      { media: p("aranyaExt2"), span: "lg:col-span-7", offset: "" },
      { media: p("aranyaExt1"), span: "lg:col-span-5", offset: "lg:mt-16" },
      { media: p("aranyaExt4"), span: "lg:col-span-4", offset: "" },
      { media: p("aranyaExt3"), span: "lg:col-span-4", offset: "lg:mt-12" },
      { media: p("aranyaExt5"), span: "lg:col-span-4", offset: "" },
    ],
    interiors: [
      { media: p("aranyaInt2"), span: "lg:col-span-5", offset: "" },
      { media: p("aranyaInt4"), span: "lg:col-span-4", offset: "lg:mt-14" },
      { media: p("aranyaInt1"), span: "lg:col-span-4", offset: "" },
      { media: p("aranyaInt6"), span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("aranyaInt3"), span: "lg:col-span-4", offset: "" },
      { media: p("aranyaInt7"), span: "lg:col-span-4", offset: "lg:mt-8" },
      { media: p("aranyaInt5"), span: "lg:col-span-12", offset: "" },
    ],
    sitePhotos: [],
    drawings: ["aranyaPlan"],
    study: { base: "aranyaStudyRight", reveal: "aranyaStudyLeft" },
  },
  {
    id: "meera",
    slug: "meera-mansion",
    hero: "meeraExt1",
    exteriors: [
      { media: p("meeraExt1"), span: "lg:col-span-7", offset: "" },
      { media: p("meeraExt3"), span: "lg:col-span-5", offset: "lg:mt-14" },
      { media: p("meeraExt2"), span: "lg:col-span-4", offset: "" },
      { media: p("meeraExt5"), span: "lg:col-span-4", offset: "lg:mt-12" },
      { media: p("meeraExt7"), span: "lg:col-span-4", offset: "" },
      { media: p("meeraExt4"), span: "lg:col-span-12", offset: "" },
      { media: p("meeraExt6"), span: "lg:col-span-5", offset: "" },
    ],
    interiors: [
      { media: p("meeraInt1"), span: "lg:col-span-5", offset: "" },
      { media: p("meeraInt3"), span: "lg:col-span-4", offset: "lg:mt-14" },
      { media: p("meeraInt2"), span: "lg:col-span-4", offset: "" },
      { media: p("meeraInt5"), span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("meeraInt4"), span: "lg:col-span-4", offset: "" },
    ],
    sitePhotos: [
      { media: p("meeraSite5"), span: "lg:col-span-7", offset: "" },
      { media: p("meeraSite7"), span: "lg:col-span-5", offset: "lg:mt-12" },
      { media: p("meeraSite1"), span: "lg:col-span-4", offset: "" },
      { media: p("meeraSite8"), span: "lg:col-span-4", offset: "lg:mt-8" },
      { media: p("meeraSite3"), span: "lg:col-span-4", offset: "" },
      { media: p("meeraSite6"), span: "lg:col-span-12", offset: "" },
      { media: p("meeraSite2"), span: "lg:col-span-5", offset: "" },
      { media: p("meeraSite4"), span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("meeraSite9"), span: "lg:col-span-3", offset: "" },
    ],
    drawings: ["meeraPlan", "meeraElevation", "meeraSection", "meeraSitePlan"],
    study: { base: "meeraStudyRight", reveal: "meeraStudyLeft" },
  },
  {
    id: "mithila",
    slug: "mithila-torana",
    hero: "mithilaExt1",
    exteriors: [
      { media: p("mithilaExt1"), span: "lg:col-span-7", offset: "" },
      { media: p("mithilaExt3"), span: "lg:col-span-5", offset: "lg:mt-14" },
      { media: p("mithilaExt5"), span: "lg:col-span-4", offset: "" },
      { media: p("mithilaExt2"), span: "lg:col-span-4", offset: "lg:mt-12" },
      { media: p("mithilaExt6"), span: "lg:col-span-4", offset: "" },
      { media: p("mithilaExt4"), span: "lg:col-span-12", offset: "" },
    ],
    interiors: [
      { media: p("mithilaInt4"), span: "lg:col-span-5", offset: "" },
      { media: p("mithilaInt1"), span: "lg:col-span-4", offset: "lg:mt-14" },
      { media: p("mithilaInt5"), span: "lg:col-span-4", offset: "" },
      { media: p("mithilaInt2"), span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("mithilaInt3"), span: "lg:col-span-4", offset: "" },
    ],
    sitePhotos: [
      { media: p("mithilaSiteExt2"), span: "lg:col-span-7", offset: "" },
      { media: p("mithilaSiteInt3"), span: "lg:col-span-5", offset: "lg:mt-12" },
      { media: p("mithilaSiteExt1"), span: "lg:col-span-4", offset: "" },
      { media: p("mithilaSiteInt1"), span: "lg:col-span-4", offset: "lg:mt-8" },
      { media: p("mithilaSiteExt4"), span: "lg:col-span-4", offset: "" },
      { media: p("mithilaSiteExt5"), span: "lg:col-span-4", offset: "lg:mt-10" },
      { media: p("mithilaSiteInt2"), span: "lg:col-span-12", offset: "" },
      { media: p("mithilaSiteExt3"), span: "lg:col-span-5", offset: "" },
      { media: p("mithilaSiteInt4"), span: "lg:col-span-4", offset: "lg:mt-8" },
      { media: p("mithilaSiteExt6"), span: "lg:col-span-3", offset: "" },
    ],
    drawings: ["mithilaPlan", "mithilaElevation"],
    study: { base: "mithilaStudyPhoto", reveal: "mithilaStudyRender" },
  },
];

export function getProjectBySlug(slug: string): ProjectDefinition | undefined {
  return projects.find((project) => project.slug === slug);
}
