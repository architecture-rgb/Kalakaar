/**
 * Central media manifest — the single place image references live.
 *
 * All imagery comes from client-supplied originals in `assets/` (see
 * docs/CLIENT-DATA.md for the source-file mapping). Optimised
 * derivatives live under `web/public/images/` — filenames match the
 * source numbering (exterior-03.jpg = the project's third exterior
 * file). Replacing an image means updating the file and this entry.
 *
 * `visualClass` drives the classification label shown on the image
 * ("Architectural Visualisation", "Site Photograph", …) so 3D renders
 * are never mistaken for photographs of completed work.
 */

export type MediaKind = "photo" | "render" | "sketch" | "drawing";

/** Classification label key under `home.labels` in messages/*.json. */
export type VisualClass =
  | "archViz"
  | "intViz"
  | "projectPhoto"
  | "sitePhoto"
  | "drawing"
  | "portrait";

export interface MediaItem {
  /** Path under /public — served by Next.js image optimization. */
  src: string;
  mediaKind: MediaKind;
  /**
   * Intrinsic width/height ratio of the source file. `MediaFigure`'s
   * `fit="natural"` mode sizes the frame from this so the image keeps
   * its source proportions with no crop.
   */
  aspect: number;
  /** Key under `home.media` in messages/*.json holding alt text (en + hi). */
  altKey: string;
  /** Classification badge shown on the image; omit for none. */
  visualClass?: VisualClass;
  /** Project slug this asset belongs to, for provenance. */
  project?: "aranya" | "meera" | "mithila" | "studio";
  /** Provenance: original client file this derivative came from. */
  source: string;
  /** Client-supplied project asset — rights remain with the client/studio. */
  license: string;
  /** Creator/photographer where known. */
  credit: string;
  /** True only for non-client placeholder imagery (currently none). */
  placeholder: boolean;
  /** AI-generated assets must carry the blueprint §5 disclosure. */
  aiGenerated: boolean;
}

const CLIENT = "Client-supplied project asset";
const CREDIT = "Kalakaar Design Studios";

type Entry = Omit<
  MediaItem,
  "license" | "credit" | "placeholder" | "aiGenerated" | "aspect"
>;

/**
 * Intrinsic aspect ratios (width / height) for sources that differ
 * from the ~16:9 default used by project photography and renders.
 * Measured from the files in `web/public/images/`.
 */
const ASPECT_OVERRIDES: Record<string, number> = {
  // Architectural drawings exported from PDF — slightly wider than 4:3.
  "/images/projects/aranya-courtyard/floor-plan.png": 1.416,
  "/images/projects/meera-mansion/drawings/elevation.png": 1.416,
  "/images/projects/meera-mansion/drawings/floor-plan.png": 1.416,
  "/images/projects/meera-mansion/drawings/section.png": 1.416,
  "/images/projects/meera-mansion/drawings/site-plan.png": 1.416,
  "/images/projects/mithila-torana/drawings/elevation.png": 1.416,
  "/images/projects/mithila-torana/floor-plan.png": 1.416,
  // Portrait phone photographs from site documentation.
  "/images/projects/meera-mansion/site-03.jpg": 0.45,
  "/images/projects/meera-mansion/site-04.jpg": 0.562,
  "/images/projects/meera-mansion/site-08.jpg": 0.562,
  "/images/projects/meera-mansion/site-09.jpg": 0.562,
  "/images/projects/mithila-torana/site-ext-05.jpg": 0.562,
  "/images/projects/mithila-torana/site-ext-06.jpg": 0.562,
  "/images/projects/mithila-torana/study-site-photo.jpg": 0.5625,
  // Selected Work study pair — render (16:9) vs site photo (9:16).
  "/images/projects/mithila-torana/study-render.jpg": 1.779,
  // Comparison pairs — aranya 16:9 both; meera left 16:9, right 4:3-ish.
  "/images/projects/aranya-courtyard/study-left.jpg": 1.778,
  "/images/projects/aranya-courtyard/interior-03.jpg": 1.778,
  "/images/projects/meera-mansion/study-left.jpg": 1.778,
  "/images/projects/meera-mansion/study-right.jpg": 1.353,
  // Architect portrait.
  "/images/studio/anurag-aman.jpg": 0.5625,
  // Studio page — interior photographs and coordination photo.
  "/images/studio/studio-interior-01.jpg": 1.333,
  "/images/studio/studio-interior-02.jpg": 1.778,
  "/images/studio/studio-interior-03.jpg": 1.778,
  "/images/studio/studio-coordination.jpg": 0.75,
  "/images/studio/studio-site-discussion.jpg": 0.75,
  "/images/studio/studio-site-roof.jpg": 0.5625,
};

function item(e: Entry): MediaItem {
  return {
    ...e,
    aspect: ASPECT_OVERRIDES[e.src] ?? 16 / 9,
    license: CLIENT,
    credit: CREDIT,
    placeholder: false,
    aiGenerated: false,
  };
}

const A = "assets/ARANYA COURTYARD HOUSE";
const M = "assets/MEERA MANSION";
const T = "assets/MITHILA TORANA";

export const media = {
  // ——— Hero (Aranya exterior 2) ———
  hero: item({
    src: "/images/projects/aranya-courtyard/exterior-02.jpg",
    mediaKind: "photo",
    altKey: "hero",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_EXTERIOR 2.jpeg`,
  }),

  // ——— Aranya Courtyard House (all client photographs) ———
  aranyaExt1: item({
    src: "/images/projects/aranya-courtyard/exterior-01.jpg",
    mediaKind: "photo",
    altKey: "aranyaExt1",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_EXTERIOR 1.jpeg`,
  }),
  aranyaExt2: item({
    src: "/images/projects/aranya-courtyard/exterior-02.jpg",
    mediaKind: "photo",
    altKey: "aranyaExt2",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_EXTERIOR 2.jpeg`,
  }),
  aranyaExt3: item({
    src: "/images/projects/aranya-courtyard/exterior-03.jpg",
    mediaKind: "photo",
    altKey: "aranyaExt3",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_EXTERIOR 3.jpeg`,
  }),
  aranyaExt4: item({
    src: "/images/projects/aranya-courtyard/exterior-04.jpg",
    mediaKind: "photo",
    altKey: "aranyaExt4",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_EXTERIOR 4.jpeg`,
  }),
  aranyaExt5: item({
    src: "/images/projects/aranya-courtyard/exterior-05.jpg",
    mediaKind: "photo",
    altKey: "aranyaExt5",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_EXTERIOR 5.jpeg`,
  }),
  aranyaInt1: item({
    src: "/images/projects/aranya-courtyard/interior-01.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt1",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_INTERIOR 1.jpeg`,
  }),
  aranyaInt2: item({
    src: "/images/projects/aranya-courtyard/interior-02.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt2",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_INTERIOR 2.jpeg`,
  }),
  aranyaInt3: item({
    src: "/images/projects/aranya-courtyard/interior-03.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt3",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_INTERIOR 3.jpeg`,
  }),
  aranyaInt4: item({
    src: "/images/projects/aranya-courtyard/interior-04.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt4",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_INTERIOR 4.jpeg`,
  }),
  aranyaInt5: item({
    src: "/images/projects/aranya-courtyard/interior-05.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt5",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_INTERIOR 5.jpeg`,
  }),
  aranyaInt6: item({
    src: "/images/projects/aranya-courtyard/interior-06.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt6",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_INTERIOR 6.jpeg`,
  }),
  aranyaInt7: item({
    src: "/images/projects/aranya-courtyard/interior-07.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt7",
    visualClass: "projectPhoto",
    project: "aranya",
    source: `${A}/ARANYA COURTYARD_INTERIOR 7.jpeg`,
  }),
  aranyaPlan: item({
    src: "/images/projects/aranya-courtyard/floor-plan.png",
    mediaKind: "drawing",
    altKey: "aranyaPlan",
    visualClass: "drawing",
    project: "aranya",
    source: `${A}/ARANYA COURYARD_FLOOR PLAN.pdf`,
  }),

  // ——— Aranya comparison pair (client photographs, same project) ———
  aranyaStudyLeft: item({
    src: "/images/projects/aranya-courtyard/study-left.jpg",
    mediaKind: "photo",
    altKey: "aranyaStudyLeft",
    visualClass: "projectPhoto",
    project: "aranya",
    source: "assets/ARANYA COURTYARD_L.jpeg",
  }),
  aranyaStudyRight: item({
    src: "/images/projects/aranya-courtyard/interior-01.jpg",
    mediaKind: "photo",
    altKey: "aranyaStudyRight",
    visualClass: "projectPhoto",
    project: "aranya",
    source: "web/public/images/projects/aranya-courtyard/interior-01.jpg",
  }),

  // ——— Meera Mansion (photographs + site documentation) ———
  meeraExt1: item({
    src: "/images/projects/meera-mansion/exterior-01.jpg",
    mediaKind: "photo",
    altKey: "meeraExt1",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_EXTERIOR1.jpg`,
  }),
  meeraExt2: item({
    src: "/images/projects/meera-mansion/exterior-02.jpg",
    mediaKind: "photo",
    altKey: "meeraExt2",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_EXTERIOR2.jpg`,
  }),
  meeraExt3: item({
    src: "/images/projects/meera-mansion/exterior-03.jpg",
    mediaKind: "photo",
    altKey: "meeraExt3",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_EXTERIOR3.jpg`,
  }),
  meeraExt4: item({
    src: "/images/projects/meera-mansion/exterior-04.jpg",
    mediaKind: "photo",
    altKey: "meeraExt4",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_EXTERIOR4.jpg`,
  }),
  meeraExt5: item({
    src: "/images/projects/meera-mansion/exterior-05.jpg",
    mediaKind: "photo",
    altKey: "meeraExt5",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_EXTERIOR5.jpg`,
  }),
  meeraExt6: item({
    src: "/images/projects/meera-mansion/exterior-06.jpg",
    mediaKind: "photo",
    altKey: "meeraExt6",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_EXTERIOR6.jpg`,
  }),
  meeraExt7: item({
    src: "/images/projects/meera-mansion/exterior-07.jpg",
    mediaKind: "photo",
    altKey: "meeraExt7",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_EXTERIOR7.jpg`,
  }),
  meeraInt1: item({
    src: "/images/projects/meera-mansion/interior-01.jpg",
    mediaKind: "photo",
    altKey: "meeraInt1",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_INTERIOR1.jpg`,
  }),
  meeraInt2: item({
    src: "/images/projects/meera-mansion/interior-02.jpg",
    mediaKind: "photo",
    altKey: "meeraInt2",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_INTERIOR2.jpg`,
  }),
  meeraInt3: item({
    src: "/images/projects/meera-mansion/interior-03.jpg",
    mediaKind: "photo",
    altKey: "meeraInt3",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_INTERIOR3.jpg`,
  }),
  meeraInt4: item({
    src: "/images/projects/meera-mansion/interior-04.jpg",
    mediaKind: "photo",
    altKey: "meeraInt4",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_INTERIOR4.jpg`,
  }),
  meeraInt5: item({
    src: "/images/projects/meera-mansion/interior-05.jpg",
    mediaKind: "photo",
    altKey: "meeraInt5",
    visualClass: "projectPhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_INTERIOR5.jpg`,
  }),
  meeraSite1: item({
    src: "/images/projects/meera-mansion/site-01.jpg",
    mediaKind: "photo",
    altKey: "meeraSite1",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC1.jpg`,
  }),
  meeraSite2: item({
    src: "/images/projects/meera-mansion/site-02.jpg",
    mediaKind: "photo",
    altKey: "meeraSite2",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC2.jpg`,
  }),
  meeraSite3: item({
    src: "/images/projects/meera-mansion/site-03.jpg",
    mediaKind: "photo",
    altKey: "meeraSite3",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC3.jpg`,
  }),
  meeraSite4: item({
    src: "/images/projects/meera-mansion/site-04.jpg",
    mediaKind: "photo",
    altKey: "meeraSite4",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC4.jpeg`,
  }),
  meeraSite5: item({
    src: "/images/projects/meera-mansion/site-05.jpg",
    mediaKind: "photo",
    altKey: "meeraSite5",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC5.jpeg`,
  }),
  meeraSite6: item({
    src: "/images/projects/meera-mansion/site-06.jpg",
    mediaKind: "photo",
    altKey: "meeraSite6",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC6.jpeg`,
  }),
  meeraSite7: item({
    src: "/images/projects/meera-mansion/site-07.jpg",
    mediaKind: "photo",
    altKey: "meeraSite7",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC7.jpeg`,
  }),
  meeraSite8: item({
    src: "/images/projects/meera-mansion/site-08.jpg",
    mediaKind: "photo",
    altKey: "meeraSite8",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC8.jpeg`,
  }),
  meeraSite9: item({
    src: "/images/projects/meera-mansion/site-09.jpg",
    mediaKind: "photo",
    altKey: "meeraSite9",
    visualClass: "sitePhoto",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PIC9.jpeg`,
  }),
  meeraPlan: item({
    src: "/images/projects/meera-mansion/drawings/floor-plan.png",
    mediaKind: "drawing",
    altKey: "meeraPlan",
    visualClass: "drawing",
    project: "meera",
    source: `${M}/MEERA MANSION_FLOOR PLAN.pdf`,
  }),
  meeraElevation: item({
    src: "/images/projects/meera-mansion/drawings/elevation.png",
    mediaKind: "drawing",
    altKey: "meeraElevation",
    visualClass: "drawing",
    project: "meera",
    source: `${M}/MEERA MANSION_ELEVATION DRAWING.pdf`,
  }),
  meeraSection: item({
    src: "/images/projects/meera-mansion/drawings/section.png",
    mediaKind: "drawing",
    altKey: "meeraSection",
    visualClass: "drawing",
    project: "meera",
    source: `${M}/MEERA MANSION_SECTIONAL DRAWING.pdf`,
  }),
  meeraSitePlan: item({
    src: "/images/projects/meera-mansion/drawings/site-plan.png",
    mediaKind: "drawing",
    altKey: "meeraSitePlan",
    visualClass: "drawing",
    project: "meera",
    source: `${M}/MEERA MANSION_SITE PLAN.pdf`,
  }),

  // ——— Meera comparison pair (client photographs, same project) ———
  meeraStudyLeft: item({
    src: "/images/projects/meera-mansion/study-left.jpg",
    mediaKind: "photo",
    altKey: "meeraStudyLeft",
    visualClass: "projectPhoto",
    project: "meera",
    source: "assets/MEERA MANSION_L.jpg",
  }),
  meeraStudyRight: item({
    src: "/images/projects/meera-mansion/study-right.jpg",
    mediaKind: "photo",
    altKey: "meeraStudyRight",
    visualClass: "projectPhoto",
    project: "meera",
    source: "assets/MEERA MANSION_R.jpg",
  }),

  // ——— Mithila Torana (architectural visualisations + site photos) ———
  mithilaExt1: item({
    src: "/images/projects/mithila-torana/exterior-01.jpg",
    mediaKind: "render",
    altKey: "mithilaExt1",
    visualClass: "archViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_EXT RENDER1.jpg`,
  }),
  mithilaExt2: item({
    src: "/images/projects/mithila-torana/exterior-02.jpg",
    mediaKind: "render",
    altKey: "mithilaExt2",
    visualClass: "archViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_EXT RENDER2.jpg`,
  }),
  mithilaExt3: item({
    src: "/images/projects/mithila-torana/exterior-03.jpg",
    mediaKind: "render",
    altKey: "mithilaExt3",
    visualClass: "archViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_EXT RENDER3.jpg`,
  }),
  mithilaExt4: item({
    src: "/images/projects/mithila-torana/exterior-04.jpg",
    mediaKind: "render",
    altKey: "mithilaExt4",
    visualClass: "archViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_EXT RENDER4.jpg`,
  }),
  mithilaExt5: item({
    src: "/images/projects/mithila-torana/exterior-05.jpg",
    mediaKind: "render",
    altKey: "mithilaExt5",
    visualClass: "archViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_EXT RENDER5.jpg`,
  }),
  mithilaExt6: item({
    src: "/images/projects/mithila-torana/exterior-06.jpg",
    mediaKind: "render",
    altKey: "mithilaExt6",
    visualClass: "archViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_EXT RENDER6.jpg`,
  }),
  mithilaInt1: item({
    src: "/images/projects/mithila-torana/interior-01.jpg",
    mediaKind: "render",
    altKey: "mithilaInt1",
    visualClass: "intViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_INT RENDER1.jpg`,
  }),
  mithilaInt2: item({
    src: "/images/projects/mithila-torana/interior-02.jpg",
    mediaKind: "render",
    altKey: "mithilaInt2",
    visualClass: "intViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_INT RENDER2.jpg`,
  }),
  mithilaInt3: item({
    src: "/images/projects/mithila-torana/interior-03.jpg",
    mediaKind: "render",
    altKey: "mithilaInt3",
    visualClass: "intViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_INT RENDER3.jpg`,
  }),
  mithilaInt4: item({
    src: "/images/projects/mithila-torana/interior-04.jpg",
    mediaKind: "render",
    altKey: "mithilaInt4",
    visualClass: "intViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_INT RENDER4.jpg`,
  }),
  mithilaInt5: item({
    src: "/images/projects/mithila-torana/interior-05.jpg",
    mediaKind: "render",
    altKey: "mithilaInt5",
    visualClass: "intViz",
    project: "mithila",
    source: `${T}/MITHILA TORANA_INT RENDER5.jpg`,
  }),
  mithilaSiteExt1: item({
    src: "/images/projects/mithila-torana/site-ext-01.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteExt1",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE EXT 1.jpeg`,
  }),
  mithilaSiteExt2: item({
    src: "/images/projects/mithila-torana/site-ext-02.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteExt2",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE EXT 2.jpeg`,
  }),
  mithilaSiteExt3: item({
    src: "/images/projects/mithila-torana/site-ext-03.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteExt3",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE EXT 3.jpeg`,
  }),
  mithilaSiteExt4: item({
    src: "/images/projects/mithila-torana/site-ext-04.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteExt4",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE EXT 4.jpeg`,
  }),
  mithilaSiteExt5: item({
    src: "/images/projects/mithila-torana/site-ext-05.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteExt5",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE EXT 5.jpeg`,
  }),
  mithilaSiteExt6: item({
    src: "/images/projects/mithila-torana/site-ext-06.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteExt6",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE EXT 6.jpeg`,
  }),
  mithilaSiteInt1: item({
    src: "/images/projects/mithila-torana/site-int-01.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteInt1",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE INT 1.jpeg`,
  }),
  mithilaSiteInt2: item({
    src: "/images/projects/mithila-torana/site-int-02.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteInt2",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE INT 2.jpeg`,
  }),
  mithilaSiteInt3: item({
    src: "/images/projects/mithila-torana/site-int-03.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteInt3",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE INT 3.jpeg`,
  }),
  mithilaSiteInt4: item({
    src: "/images/projects/mithila-torana/site-int-04.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteInt4",
    visualClass: "sitePhoto",
    project: "mithila",
    source: `${T}/MITHILA TORANA_SITE INT 4.jpeg`,
  }),
  mithilaPlan: item({
    src: "/images/projects/mithila-torana/floor-plan.png",
    mediaKind: "drawing",
    altKey: "mithilaPlan",
    visualClass: "drawing",
    project: "mithila",
    source: `${T}/MITHILA TORANA_FLOOR PLAN.pdf`,
  }),
  mithilaElevation: item({
    src: "/images/projects/mithila-torana/drawings/elevation.png",
    mediaKind: "drawing",
    altKey: "mithilaElevation",
    visualClass: "drawing",
    project: "mithila",
    source: `${T}/MITHILA TORANA_ELEVATION DRAWING.pdf`,
  }),

  // ——— Selected Work study pair (render ↔ site photo, same project) ———
  mithilaStudyRender: item({
    src: "/images/projects/mithila-torana/study-render.jpg",
    mediaKind: "render",
    altKey: "mithilaExt3",
    visualClass: "archViz",
    project: "mithila",
    source: "assets/CL.jpeg",
  }),
  mithilaStudyPhoto: item({
    src: "/images/projects/mithila-torana/study-site-photo.jpg",
    mediaKind: "photo",
    altKey: "mithilaSiteExt1",
    visualClass: "sitePhoto",
    project: "mithila",
    source: "assets/CR.jpeg",
  }),

  // ——— Studio ———
  architectPortrait: item({
    src: "/images/studio/anurag-aman.jpg",
    mediaKind: "photo",
    altKey: "architectPortrait",
    visualClass: "portrait",
    project: "studio",
    source: "assets/KDP.jpeg",
  }),
  studioInterior1: item({
    src: "/images/studio/studio-interior-01.jpg",
    mediaKind: "photo",
    altKey: "studioInterior1",
    project: "studio",
    source: "assets/WhatsApp Image 2026-12-26 at 11.42.04.jpeg",
  }),
  studioInterior2: item({
    src: "/images/studio/studio-interior-02.jpg",
    mediaKind: "photo",
    altKey: "studioInterior2",
    project: "studio",
    source: "assets/WhatsApp Image 2026-12-26 at 11.42.04 (1).jpeg",
  }),
  studioInterior3: item({
    src: "/images/studio/studio-interior-03.jpg",
    mediaKind: "photo",
    altKey: "studioInterior3",
    project: "studio",
    source: "assets/WhatsApp Image 2026-12-26 at 11.42.04 (2).jpeg",
  }),
  studioCoordination: item({
    src: "/images/studio/studio-coordination.jpg",
    mediaKind: "photo",
    altKey: "studioCoordination",
    visualClass: "sitePhoto",
    project: "studio",
    source: "assets/WhatsApp Image 2026-12-26 at 11.49.05.jpeg",
  }),
  studioSiteDiscussion: item({
    src: "/images/studio/studio-site-discussion.jpg",
    mediaKind: "photo",
    altKey: "studioSiteDiscussion",
    visualClass: "sitePhoto",
    project: "studio",
    source: "assets/WhatsApp Image 2026-12-26 at 11.49.05 (2).jpeg",
  }),
  studioSiteRoof: item({
    src: "/images/studio/studio-site-roof.jpg",
    mediaKind: "photo",
    altKey: "studioSiteRoof",
    visualClass: "sitePhoto",
    project: "studio",
    source: "assets/WhatsApp Image 2026-12-26 at 11.47.25.jpeg",
  }),
} as const satisfies Record<string, MediaItem>;

export type MediaKey = keyof typeof media;
