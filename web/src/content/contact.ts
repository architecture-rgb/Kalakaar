/**
 * Contact page content structure — image pick for the hero.
 * Copy lives in messages/{en,hi}.json under `contact.*`.
 * Verified contact facts (phone, address) live in
 * `config/site.ts` and the message files — see docs/CLIENT-DATA.md.
 */

import { type MediaKey } from "./media";

/** Hero image — the approved architect portrait (personal contact page). */
export const contactHeroImage: MediaKey = "architectPortrait";
