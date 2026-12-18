/**
 * Studio page content structure — image/layout picks for the /studio
 * sections. Copy lives in messages/{en,hi}.json under `studio.*`;
 * media references point into the central `media` manifest.
 *
 * Only client-supplied project media and the approved architect
 * portrait are used. Architect facts are limited to what the client
 * supplied (see docs/CLIENT-DATA.md) — nothing is invented.
 */

import { media, type MediaKey, type MediaItem } from "./media";

const m = (key: MediaKey): MediaItem => media[key];

/** Process stages ("From idea to space") — `image` is optional so the
 *  sequence stays editorial rather than a uniform card grid. */
export interface StudioStage {
  /** Key under `studio.process.stages` in messages/*.json. */
  key: string;
  image?: MediaKey;
  /** Which side the figure sits on at lg; alternates for rhythm. */
  side: "left" | "right";
}

export const studioStages: StudioStage[] = [
  { key: "understanding", side: "right" },
  { key: "concept", image: "mithilaElevation", side: "left" },
  { key: "planning", image: "meeraPlan", side: "right" },
  { key: "visualisation", image: "mithilaExt2", side: "left" },
  { key: "execution", image: "meeraSite4", side: "right" },
  { key: "handover", side: "left" },
];

/** Design philosophy themes — keys under `studio.philosophy.themes`. */
export const studioThemes = [
  "people",
  "planning",
  "material",
  "context",
  "aesthetics",
  "longevity",
] as const;

/** Figures shown beside the philosophy copy (project drawings).
 *  `captionKey` is a key under `studio.philosophy.figures`. */
export const philosophyFigures: {
  media: MediaKey;
  ratio: string;
  captionKey: string;
}[] = [
  { media: "meeraSitePlan", ratio: "aspect-[4/3]", captionKey: "meeraSitePlan" },
  { media: "meeraSection", ratio: "aspect-[4/3]", captionKey: "meeraSection" },
];

/** Design + execution evidence — one example per media classification. */
export const executionExamples: {
  /** Key under `studio.execution.legend`. */
  key: string;
  media: MediaItem;
  span: string;
  offset?: string;
}[] = [
  {
    key: "archViz",
    media: m("mithilaExt3"),
    span: "lg:col-span-7",
    offset: "",
  },
  {
    key: "intViz",
    media: m("mithilaInt3"),
    span: "lg:col-span-5",
    offset: "lg:mt-16",
  },
  {
    key: "sitePhoto",
    media: m("meeraSite6"),
    span: "lg:col-span-5",
    offset: "lg:mt-10",
  },
  {
    key: "drawing",
    media: m("meeraElevation"),
    span: "lg:col-span-4",
    offset: "lg:col-start-9 lg:mt-24",
  },
];
