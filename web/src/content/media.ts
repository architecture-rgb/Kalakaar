/**
 * Central media manifest — the single place image references live.
 *
 * Every file in `web/public/images/tmp/` is TEMPORARY placeholder imagery
 * sourced from Wikimedia Commons under the licences recorded below. None of
 * it is Kalakaar work; it exists only until the client supplies real
 * project photography, sketches and renders. Replacing imagery is a
 * one-folder operation: drop approved files into `web/public/images/`
 * (or overwrite these paths) and update this manifest.
 *
 * Provenance for every asset is also recorded in docs/CLIENT-DATA.md.
 */

export type MediaKind = "photo" | "render" | "sketch" | "drawing";

export interface MediaItem {
  /** Path under /public — served by Next.js image optimization. */
  src: string;
  mediaKind: MediaKind;
  /** Key under `home.media` in messages/*.json holding alt text (en + hi). */
  altKey: string;
  /** Provenance: where the file came from. */
  source: string;
  /** Licence under which the temporary file is used. */
  license: string;
  /** Original creator/photographer where known. */
  credit: string;
  /** True while the file is placeholder imagery, not Kalakaar work. */
  placeholder: true;
  /** AI-generated assets must carry the blueprint §5 disclosure. */
  aiGenerated: boolean;
}

export const media = {
  hero: {
    src: "/images/tmp/hero-mysore-brick.jpg",
    mediaKind: "photo",
    altKey: "hero",
    source:
      "Wikimedia Commons — File:Modern residential architecture with curved design and exposed brick in Mysore, India.jpg",
    license: "CC BY 2.0",
    credit: "Evan Lovely",
    placeholder: true,
    aiGenerated: false,
  },
  workKerala: {
    src: "/images/tmp/work-kerala-house.jpg",
    mediaKind: "photo",
    altKey: "workKerala",
    source: "Wikimedia Commons — File:Modern house in kerala.jpg",
    license: "CC BY-SA 4.0",
    credit: "Kottakkalnet",
    placeholder: true,
    aiGenerated: false,
  },
  workBaithurahma: {
    src: "/images/tmp/work-baithurahma.jpg",
    mediaKind: "photo",
    altKey: "workBaithurahma",
    source: "Wikimedia Commons — File:Baithurahma - House Project.jpg",
    license: "CC BY-SA 4.0",
    credit: "Msp7com",
    placeholder: true,
    aiGenerated: false,
  },
  workKeralaVillage: {
    src: "/images/tmp/work-kerala-village.jpg",
    mediaKind: "photo",
    altKey: "workKeralaVillage",
    source: "Wikimedia Commons — File:A Typical House in Kerala.JPG",
    license: "CC BY-SA 3.0",
    credit: "Rameshng",
    placeholder: true,
    aiGenerated: false,
  },
  workHillside: {
    src: "/images/tmp/work-hillside.jpg",
    mediaKind: "photo",
    altKey: "workHillside",
    source: "Wikimedia Commons — File:Beautiful Houses Mountainside.jpg",
    license: "CC BY-SA 3.0",
    credit: "Pdpics",
    placeholder: true,
    aiGenerated: false,
  },
  philosophySeagram: {
    src: "/images/tmp/philosophy-seagram-plan.png",
    mediaKind: "drawing",
    altKey: "philosophySeagram",
    source: "Wikimedia Commons — File:Seagram Building Floor Plan.png",
    license: "CC BY-SA 4.0",
    credit: "Ludwig Mies van der Rohe",
    placeholder: true,
    aiGenerated: false,
  },
  philosophyToowoomba: {
    src: "/images/tmp/philosophy-toowoomba-drawing.jpg",
    mediaKind: "drawing",
    altKey: "philosophyToowoomba",
    source:
      "Wikimedia Commons — File:Architectural drawing of the Public Offices, Toowoomba, 1887.jpg",
    license: "CC BY 4.0",
    credit: "Unknown author",
    placeholder: true,
    aiGenerated: false,
  },
  architectSketch: {
    src: "/images/tmp/architect-sketch.jpg",
    mediaKind: "sketch",
    altKey: "architectSketch",
    source:
      "Wikimedia Commons — File:EFTA00002676 - Simple pencil sketch of a two-story building with columns and palm trees (South Elevation)",
    license: "Public domain",
    credit: "Federal Bureau of Investigation (released file)",
    placeholder: true,
    aiGenerated: false,
  },
  turnkeyIitMandi: {
    src: "/images/tmp/turnkey-iit-mandi.jpg",
    mediaKind: "photo",
    altKey: "turnkeyIitMandi",
    source:
      "Wikimedia Commons — File:IIT Mandi South Campus under construction Dec 2012 DSC 0923e.jpg",
    license: "CC BY-SA 4.0",
    credit: "Tagooty",
    placeholder: true,
    aiGenerated: false,
  },
  turnkeyKolkata: {
    src: "/images/tmp/turnkey-kolkata.jpg",
    mediaKind: "photo",
    altKey: "turnkeyKolkata",
    source: "Wikimedia Commons — File:A Building construction in Kolkata 2.jpg",
    license: "CC BY-SA 4.0",
    credit: "Sumasa",
    placeholder: true,
    aiGenerated: false,
  },
} as const satisfies Record<string, MediaItem>;

export type MediaKey = keyof typeof media;
