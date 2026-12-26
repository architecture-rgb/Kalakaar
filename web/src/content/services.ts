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
  /** Optional grid placement classes (used for deliberate offsets). */
  span?: string;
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
  offset: string;
  captionKey: string;
}[] = [
  { media: "meeraSite8", offset: "", captionKey: "site1" },
  { media: "mithilaSiteInt2", offset: "", captionKey: "site2" },
];

/** Architecture section — first figure is the feature image; the
 *  rest flow into the uniform grid below (manifest order preserved).
 *  Four grid items in a three-column grid leave one centred orphan. */
export const architectureFigures: ServiceFigure[] = [
  { media: "aranyaExt5", captionKey: "aranyaExt" },
  { media: "meeraExt7", captionKey: "meeraExt" },
  { media: "meeraElevation", captionKey: "meeraElevation" },
  { media: "mithilaPlan", captionKey: "mithilaPlan" },
];

/** Interior Design section — a deliberate mix of interior
 *  photographs and interior visualisations, each labelled. */
export const interiorFigures: ServiceFigure[] = [
  { media: "mithilaInt1", captionKey: "intViz" },
  { media: "aranyaInt5", captionKey: "aranyaInt" },
  { media: "meeraInt3", captionKey: "meeraInt" },
  { media: "mithilaInt4", captionKey: "intViz2" },
];

/** Supporting services — small figure per service. `media` is stored
 *  resolved so components can read `mediaKind` for drawing styling. */
export const supportingServices: {
  /** Key under `services.supporting.items` in messages/*.json. */
  key: string;
  media: MediaItem;
  captionKey: string;
}[] = [
  { key: "visualization", media: m("mithilaExt5"), captionKey: "viz" },
  { key: "renovation", media: m("meeraSite3"), captionKey: "reno" },
  { key: "consultancy", media: m("meeraSitePlan"), captionKey: "consult" },
];
