/**
 * Services page content structure — image/layout picks for the
 * /services sections. Copy lives in messages/{en,hi}.json under
 * `services.*`; media references point into the central `media`
 * manifest. Only client-supplied project media is used — every image
 * keeps its mediaKind classification chip.
 */

import { media, type MediaKey, type MediaItem } from "./media";

const m = (key: MediaKey): MediaItem => media[key];

export interface ServiceFigure {
  media: MediaKey;
  /** Tailwind aspect class for the figure crop. */
  ratio: string;
  /** Grid span/offset classes for the asymmetric composition. */
  span: string;
  offset?: string;
  /** Key under `services.<section>.captions` in messages/*.json. */
  captionKey: string;
}

/** Services hero image — Meera Mansion exterior photograph. */
export const servicesHeroImage: MediaKey = "meeraExt2";

/** Flagship (Turnkey) figures — documentary site photography only;
 *  no renders are presented as built work. */
export const flagshipFigures: {
  media: MediaKey;
  ratio: string;
  offset: string;
  captionKey: string;
}[] = [
  { media: "meeraSite8", ratio: "aspect-[4/5]", offset: "", captionKey: "site1" },
  {
    media: "mithilaSiteInt2",
    ratio: "aspect-[4/3]",
    offset: "translate-y-10 sm:translate-y-16",
    captionKey: "site2",
  },
];

/** Architecture section — exterior photographs/renders alongside
 *  real project drawings (floor plan, elevation). */
export const architectureFigures: ServiceFigure[] = [
  { media: "mithilaExt4", ratio: "aspect-[4/3]", span: "lg:col-span-7", captionKey: "archViz" },
  { media: "aranyaExt5", ratio: "aspect-[4/5]", span: "lg:col-span-5", offset: "lg:mt-14", captionKey: "aranyaExt" },
  { media: "meeraExt7", ratio: "aspect-[4/3]", span: "lg:col-span-4", captionKey: "meeraExt" },
  { media: "meeraElevation", ratio: "aspect-[4/5]", span: "lg:col-span-4", offset: "lg:mt-8", captionKey: "meeraElevation" },
  { media: "mithilaPlan", ratio: "aspect-[4/3]", span: "lg:col-span-4", captionKey: "mithilaPlan" },
];

/** Interior Design section — a deliberate mix of interior
 *  photographs and interior visualisations, each labelled. */
export const interiorFigures: ServiceFigure[] = [
  { media: "mithilaInt1", ratio: "aspect-[4/3]", span: "lg:col-span-7", captionKey: "intViz" },
  { media: "aranyaInt5", ratio: "aspect-[4/5]", span: "lg:col-span-5", offset: "lg:mt-14", captionKey: "aranyaInt" },
  { media: "meeraInt3", ratio: "aspect-[4/3]", span: "lg:col-span-5", captionKey: "meeraInt" },
  { media: "mithilaInt4", ratio: "aspect-[4/5]", span: "lg:col-span-7", offset: "lg:mt-8", captionKey: "intViz2" },
];

/** Supporting services — small figure per service. `media` is stored
 *  resolved so components can read `mediaKind` for drawing styling. */
export const supportingServices: {
  /** Key under `services.supporting.items` in messages/*.json. */
  key: string;
  media: MediaItem;
  ratio: string;
  captionKey: string;
}[] = [
  { key: "visualization", media: m("mithilaExt5"), ratio: "aspect-[4/3]", captionKey: "viz" },
  { key: "renovation", media: m("meeraSite3"), ratio: "aspect-[4/3]", captionKey: "reno" },
  { key: "consultancy", media: m("meeraSitePlan"), ratio: "aspect-[4/3]", captionKey: "consult" },
];
