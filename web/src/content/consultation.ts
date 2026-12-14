/**
 * Consultation page content structure — image picks and the select
 * option values for the enquiry form. Copy lives in
 * messages/{en,hi}.json under `consultation.*`.
 *
 * Option values mirror the Django `ConsultationProjectType` /
 * `ConsultationStage` choices in api/apps/content/models.py — keep
 * both sides in sync.
 */

import { type MediaKey } from "./media";

/** Hero image — Aranya Courtyard House exterior photograph. */
export const consultationHeroImage: MediaKey = "aranyaExt1";

/** Portrait reused from the approved Studio page. */
export const consultationPortrait: MediaKey = "architectPortrait";

export const projectTypeValues = [
  "new_residential",
  "interior",
  "turnkey",
  "renovation",
  "visualization",
  "general",
  "other",
] as const;

export const projectStageValues = [
  "exploring",
  "planning",
  "design_available",
  "construction",
  "renovation",
  "unsure",
] as const;
