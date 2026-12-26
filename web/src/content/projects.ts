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
    id: "meera",
    slug: "meera-mansion",
    hero: "meeraExt1",
    exteriors: [
      { media: p("meeraExt3"), span: "lg:col-span-7" },
      { media: p("meeraExt2"), span: "lg:col-span-5" },
      { media: p("meeraExt5"), span: "lg:col-span-4" },
      { media: p("meeraExt4"), span: "lg:col-span-4" },
      { media: p("meeraExt6"), span: "lg:col-span-4" },
    ],
    interiors: [
      { media: p("meeraInt1"), span: "lg:col-span-7" },
      { media: p("meeraInt3"), span: "lg:col-span-5" },
      { media: p("meeraInt2"), span: "lg:col-span-5" },
      { media: p("meeraInt5"), span: "lg:col-span-7" },
    ],
    sitePhotos: [
      { media: p("meeraSite5"), span: "lg:col-span-4" },
      { media: p("meeraSite6"), span: "lg:col-span-4" },
      { media: p("meeraSite7"), span: "lg:col-span-4" },
      { media: p("meeraSite8"), span: "lg:col-span-4" },
      { media: p("meeraSite3"), span: "lg:col-span-4" },
      { media: p("meeraSite9"), span: "lg:col-span-4" },
    ],
    drawings: ["meeraPlan", "meeraElevation", "meeraSection", "meeraSitePlan"],
    study: { base: "meeraStudyRight", reveal: "meeraStudyLeft" },
  },
  {
    id: "mithila",
    slug: "mithila-torana",
    hero: "mithilaExt1",
    exteriors: [
      { media: p("mithilaExt5"), span: "lg:col-span-4" },
      { media: p("mithilaExt6"), span: "lg:col-span-4" },
      { media: p("mithilaExt4"), span: "lg:col-span-4" },
    ],
    interiors: [
      { media: p("mithilaInt4"), span: "lg:col-span-4" },
      { media: p("mithilaInt3"), span: "lg:col-span-4" },
      { media: p("mithilaInt5"), span: "lg:col-span-4" },
    ],
    sitePhotos: [
      { media: p("mithilaSiteExt2"), span: "lg:col-span-7" },
      { media: p("mithilaSiteInt3"), span: "lg:col-span-5" },
      { media: p("mithilaSiteExt1"), span: "lg:col-span-3" },
      { media: p("mithilaSiteInt1"), span: "lg:col-span-3" },
      { media: p("mithilaSiteExt4"), span: "lg:col-span-3" },
      { media: p("mithilaSiteExt5"), span: "lg:col-span-3" },
      { media: p("mithilaSiteInt2"), span: "lg:col-span-3" },
      { media: p("mithilaSiteExt3"), span: "lg:col-span-3" },
      { media: p("mithilaSiteInt4"), span: "lg:col-span-3" },
      { media: p("mithilaSiteExt6"), span: "lg:col-span-3" },
    ],
    drawings: ["mithilaPlan", "mithilaElevation"],
    study: { base: "mithilaStudyPhoto", reveal: "mithilaStudyRender" },
  },
  {
    id: "aranya",
    slug: "aranya-courtyard-house",
    hero: "aranyaExt2",
    exteriors: [
      { media: p("aranyaExt1"), span: "lg:col-span-7" },
      { media: p("aranyaExt4"), span: "lg:col-span-5" },
    ],
    interiors: [
      { media: p("aranyaInt2"), span: "lg:col-span-7" },
      { media: p("aranyaInt6"), span: "lg:col-span-5" },
      { media: p("aranyaInt3"), span: "lg:col-span-5" },
      { media: p("aranyaInt7"), span: "lg:col-span-4" },
      { media: p("aranyaInt5"), span: "lg:col-span-3" },
    ],
    sitePhotos: [],
    drawings: ["aranyaPlan"],
    study: { base: "aranyaStudyRight", reveal: "aranyaStudyLeft" },
  },
];

export function getProjectBySlug(slug: string): ProjectDefinition | undefined {
  return projects.find((project) => project.slug === slug);
}
