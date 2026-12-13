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
}

export const media = {
  hero: {
    src: "/images/tmp/hero-iucaa.jpg",
    mediaKind: "photo",
    altKey: "hero",
    source:
      "Wikimedia Commons — File:Architecture of IUCAA 02.jpg (Inter-University Centre for Astronomy & Astrophysics, Pune)",
    license: "CC BY 4.0",
    credit: "DesiBoy101",
    placeholder: true,
  },
  workCourtyard: {
    src: "/images/tmp/work-courtyard.jpg",
    mediaKind: "photo",
    altKey: "workCourtyard",
    source: "Wikimedia Commons — File:Courtyard of Irish Museum of Modern Art (cropped).jpg",
    license: "CC BY-SA 2.0",
    credit: "William Murphy",
    placeholder: true,
  },
  workStepwell: {
    src: "/images/tmp/work-stepwell.jpg",
    mediaKind: "photo",
    altKey: "workStepwell",
    source:
      "Wikimedia Commons — File:Adalaj Stepwell-Adalaj Ahmedabad-Gujarat-O0A0201.jpg",
    license: "CC BY-SA 4.0",
    credit: "Shivajidesai29",
    placeholder: true,
  },
  workKerala: {
    src: "/images/tmp/work-kerala-house.jpg",
    mediaKind: "photo",
    altKey: "workKerala",
    source: "Wikimedia Commons — File:Modern house in kerala.jpg",
    license: "CC BY-SA 4.0",
    credit: "Kottakkalnet",
    placeholder: true,
  },
  workKandalama: {
    src: "/images/tmp/work-kandalama.jpg",
    mediaKind: "photo",
    altKey: "workKandalama",
    source:
      "Wikimedia Commons — File:Kandalama Hotel, Dambulla-Arch.GeoffreyBawa-SriLanka.jpg",
    license: "CC BY-SA 4.0",
    credit: "JanManu",
    placeholder: true,
  },
  philosophySeagram: {
    src: "/images/tmp/philosophy-seagram-plan.png",
    mediaKind: "drawing",
    altKey: "philosophySeagram",
    source: "Wikimedia Commons — File:Seagram Building Floor Plan.png",
    license: "CC BY-SA 4.0",
    credit: "Ludwig Mies van der Rohe",
    placeholder: true,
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
  },
  turnkeyKolkata: {
    src: "/images/tmp/turnkey-kolkata.jpg",
    mediaKind: "photo",
    altKey: "turnkeyKolkata",
    source: "Wikimedia Commons — File:A Building construction in Kolkata 2.jpg",
    license: "CC BY-SA 4.0",
    credit: "Sumasa",
    placeholder: true,
  },
} as const satisfies Record<string, MediaItem>;

export type MediaKey = keyof typeof media;
