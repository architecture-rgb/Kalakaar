/**
 * Shared API contract types.
 *
 * These mirror the DRF serializers in api/apps/content/serializers.py.
 * Keep both sides in sync; the contract is documented in docs/BLUEPRINT.md.
 */

export type Locale = "en" | "hi";

/** Localized text. `hi` is Hinglish written in Roman script (lang="hi-Latn"). */
export interface LocalizedText {
  en: string;
  hi: string;
}

export type MediaKind = "photo" | "render" | "sketch" | "drawing";

export type PublicationStatus = "draft" | "published" | "archived";

export interface MediaAsset {
  id: string;
  url: string;
  media_kind: MediaKind;
  /** Localized alt text, required for every image. */
  alt: LocalizedText;
  /** Where the asset came from (photographer, client, studio, generator...). */
  source: string;
  /** True only for AI-generated conceptual visualizations. */
  is_ai_generated: boolean;
  /** Usage rights note, e.g. "client supplied", "studio owned", "pending". */
  usage_rights: string;
}

export type ProjectStatus =
  | "concept"
  | "in_progress"
  | "completed"
  | "on_hold";

export type KalakaarRole =
  | "concept_design"
  | "design_development"
  | "execution"
  | "consultation";

export interface Project {
  id: string;
  slug: string;
  title: LocalizedText;
  summary: LocalizedText;
  /** e.g. "residential", "commercial" — validated server-side. */
  content_type: string;
  /** Free-form studio taxonomy until the client confirms categories. */
  category: string;
  project_status: ProjectStatus;
  kalakaar_role: KalakaarRole;
  location?: LocalizedText | null;
  featured: boolean;
  cover_image: MediaAsset | null;
  gallery: MediaAsset[];
  publication_status: PublicationStatus;
}

/** DRF default pagination envelope. */
export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface HealthResponse {
  status: "ok";
  service: string;
}

/** POST /api/v1/whatsapp/clicks/ — analytics event, not an enquiry. */
export interface WhatsAppClickPayload {
  /** Locale-stripped site path, e.g. "/consultation". Never a full URL. */
  page_path: string;
  locale: Locale;
  cta_type: "general" | "project" | "service" | "consultation" | "contact";
  project_slug?: string;
  service_id?: string;
}
