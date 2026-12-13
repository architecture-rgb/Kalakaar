/**
 * Central media manifest — the single place image references live.
 *
 * All homepage imagery now comes from client-supplied originals in
 * `assets/` (see docs/CLIENT-DATA.md for the source-file mapping).
 * Optimised derivatives live under `web/public/images/` — replacing an
 * image means updating the file and this entry only.
 *
 * `visualClass` drives the small classification label shown on the
 * image ("Architectural Visualisation", "Site Photograph", …) so 3D
 * renders are never mistaken for photographs of completed work.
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

export const media = {
  // ——— Hero ———
  hero: {
    src: "/images/projects/aranya-courtyard/exterior-01.jpg",
    mediaKind: "photo",
    altKey: "hero",
    visualClass: "projectPhoto",
    project: "aranya",
    source: "assets/ARANYA COURTYARD HOUSE/ARANYA COURTYARD_EXTERIOR 2.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },

  // ——— Aranya Courtyard House ———
  aranyaExt1: {
    src: "/images/projects/aranya-courtyard/exterior-01.jpg",
    mediaKind: "photo",
    altKey: "aranyaExt1",
    visualClass: "projectPhoto",
    project: "aranya",
    source: "assets/ARANYA COURTYARD HOUSE/ARANYA COURTYARD_EXTERIOR 2.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  aranyaExt2: {
    src: "/images/projects/aranya-courtyard/exterior-02.jpg",
    mediaKind: "photo",
    altKey: "aranyaExt2",
    visualClass: "projectPhoto",
    project: "aranya",
    source: "assets/ARANYA COURTYARD HOUSE/ARANYA COURTYARD_EXTERIOR 3.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  aranyaInt1: {
    src: "/images/projects/aranya-courtyard/interior-01.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt1",
    visualClass: "projectPhoto",
    project: "aranya",
    source: "assets/ARANYA COURTYARD HOUSE/ARANYA COURTYARD_INTERIOR 2.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  aranyaInt2: {
    src: "/images/projects/aranya-courtyard/interior-02.jpg",
    mediaKind: "photo",
    altKey: "aranyaInt2",
    visualClass: "projectPhoto",
    project: "aranya",
    source: "assets/ARANYA COURTYARD HOUSE/ARANYA COURTYARD_INTERIOR 4.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  aranyaPlan: {
    src: "/images/projects/aranya-courtyard/floor-plan.png",
    mediaKind: "drawing",
    altKey: "aranyaPlan",
    visualClass: "drawing",
    project: "aranya",
    source: "assets/ARANYA COURTYARD HOUSE/ARANYA COURYARD_FLOOR PLAN.pdf",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },

  // ——— Meera Mansion ———
  meeraExt1: {
    src: "/images/projects/meera-mansion/exterior-01.jpg",
    mediaKind: "photo",
    altKey: "meeraExt1",
    visualClass: "projectPhoto",
    project: "meera",
    source: "assets/MEERA MANSION/MEERA MANSION_EXTERIOR1.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  meeraExt2: {
    src: "/images/projects/meera-mansion/exterior-02.jpg",
    mediaKind: "photo",
    altKey: "meeraExt2",
    visualClass: "projectPhoto",
    project: "meera",
    source: "assets/MEERA MANSION/MEERA MANSION_EXTERIOR2.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  meeraInt1: {
    src: "/images/projects/meera-mansion/interior-01.jpg",
    mediaKind: "photo",
    altKey: "meeraInt1",
    visualClass: "projectPhoto",
    project: "meera",
    source: "assets/MEERA MANSION/MEERA MANSION_INTERIOR1.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  meeraInt2: {
    src: "/images/projects/meera-mansion/interior-02.jpg",
    mediaKind: "photo",
    altKey: "meeraInt2",
    visualClass: "projectPhoto",
    project: "meera",
    source: "assets/MEERA MANSION/MEERA MANSION_INTERIOR4.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  meeraSite1: {
    src: "/images/projects/meera-mansion/site-01.jpg",
    mediaKind: "photo",
    altKey: "meeraSite1",
    visualClass: "sitePhoto",
    project: "meera",
    source: "assets/MEERA MANSION/MEERA MANSION_SITE PIC5.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  meeraSite2: {
    src: "/images/projects/meera-mansion/site-02.jpg",
    mediaKind: "photo",
    altKey: "meeraSite2",
    visualClass: "sitePhoto",
    project: "meera",
    source: "assets/MEERA MANSION/MEERA MANSION_SITE PIC7.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  meeraSite3: {
    src: "/images/projects/meera-mansion/site-03.jpg",
    mediaKind: "photo",
    altKey: "meeraSite3",
    visualClass: "sitePhoto",
    project: "meera",
    source: "assets/MEERA MANSION/MEERA MANSION_SITE PIC1.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  meeraSite4: {
    src: "/images/projects/meera-mansion/site-04.jpg",
    mediaKind: "photo",
    altKey: "meeraSite4",
    visualClass: "sitePhoto",
    project: "meera",
    source: "assets/MEERA MANSION/MEERA MANSION_SITE PIC8.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },

  // ——— Mithila Torana ———
  mithilaExt1: {
    src: "/images/projects/mithila-torana/exterior-01.jpg",
    mediaKind: "render",
    altKey: "mithilaExt1",
    visualClass: "archViz",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_EXT RENDER1.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  mithilaExt2: {
    src: "/images/projects/mithila-torana/exterior-02.jpg",
    mediaKind: "render",
    altKey: "mithilaExt2",
    visualClass: "archViz",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_EXT RENDER5.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  mithilaInt1: {
    src: "/images/projects/mithila-torana/interior-01.jpg",
    mediaKind: "render",
    altKey: "mithilaInt1",
    visualClass: "intViz",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_INT RENDER4.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  mithilaInt2: {
    src: "/images/projects/mithila-torana/interior-02.jpg",
    mediaKind: "render",
    altKey: "mithilaInt2",
    visualClass: "intViz",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_INT RENDER5.jpg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  mithilaSite1: {
    src: "/images/projects/mithila-torana/site-01.jpg",
    mediaKind: "photo",
    altKey: "mithilaSite1",
    visualClass: "sitePhoto",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_SITE EXT 2.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  mithilaSite2: {
    src: "/images/projects/mithila-torana/site-02.jpg",
    mediaKind: "photo",
    altKey: "mithilaSite2",
    visualClass: "sitePhoto",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_SITE INT 3.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  mithilaSite3: {
    src: "/images/projects/mithila-torana/site-03.jpg",
    mediaKind: "photo",
    altKey: "mithilaSite3",
    visualClass: "sitePhoto",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_SITE EXT 1.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  mithilaSite4: {
    src: "/images/projects/mithila-torana/site-04.jpg",
    mediaKind: "photo",
    altKey: "mithilaSite4",
    visualClass: "sitePhoto",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_SITE EXT 5.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
  mithilaPlan: {
    src: "/images/projects/mithila-torana/floor-plan.png",
    mediaKind: "drawing",
    altKey: "mithilaPlan",
    visualClass: "drawing",
    project: "mithila",
    source: "assets/MITHILA TORANA/MITHILA TORANA_FLOOR PLAN.pdf",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },

  // ——— Studio ———
  architectPortrait: {
    src: "/images/studio/anurag-aman.jpg",
    mediaKind: "photo",
    altKey: "architectPortrait",
    visualClass: "portrait",
    project: "studio",
    source: "assets/ANURAG AMAN_PROFILE.jpeg",
    license: CLIENT,
    credit: "Kalakaar Design Studios",
    placeholder: false,
    aiGenerated: false,
  },
} as const satisfies Record<string, MediaItem>;

export type MediaKey = keyof typeof media;
