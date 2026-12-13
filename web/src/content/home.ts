/**
 * Homepage content structure — keys into messages/{en,hi}.json.
 * All user-facing strings live in the message files; this file only
 * defines ordering and which entries exist.
 */

export const projectIds = ["aranya", "meera", "mithila"] as const;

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

/**
 * Signature "sketch → render → built" sequence.
 *
 * Still disabled: no verified SKETCH of a project exists (only renders
 * and site photographs). `ProcessReveal` remains a reusable, opt-in
 * component — enable only with a verified same-project triplet.
 */
export const processRevealEnabled = false;
