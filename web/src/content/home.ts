/**
 * Homepage content structure — keys into messages/{en,hi}.json.
 * All user-facing strings live in the message files; this file only
 * defines ordering and which entries exist.
 */

export const serviceIds = [
  "architecture",
  "interior",
  "turnkey",
  "visualization",
  "renovation",
  "consultancy",
] as const;

/** The service that receives the strongest visual emphasis. */
export const featuredServiceId = "turnkey";

export const workIds = [
  "courtyard",
  "stepwell",
  "kerala",
  "kandalama",
] as const;

/**
 * Signature "sketch → render → built" sequence.
 *
 * DISABLED: no verified set of three images exists showing the same
 * Kalakaar project at sketch, render and built stages. `ProcessReveal`
 * is kept as a reusable, opt-in component; re-enable only when the
 * client supplies verified triplets (see docs/CLIENT-DATA.md).
 */
export const processRevealEnabled = false;
