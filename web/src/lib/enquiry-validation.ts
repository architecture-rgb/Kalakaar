/**
 * Client-side validation for the consultation enquiry form.
 *
 * Pure and framework-free so it can be unit-tested with node:test.
 * Returns error *keys* (not translated strings) — the component maps
 * them to localized messages. Field order matches the visual order in
 * consultation-form.tsx and is used to focus the first invalid field.
 */

export interface EnquiryValues {
  name: string;
  phone: string;
  email: string;
  project_type: string;
  project_location: string;
  project_area: string;
  project_stage: string;
  message: string;
}

export type EnquiryErrorKind =
  | "required"
  | "nameShort"
  | "phoneInvalid"
  | "emailInvalid";

export const ENQUIRY_FIELD_ORDER = [
  "name",
  "phone",
  "project_type",
  "email",
  "project_location",
  "project_area",
  "project_stage",
  "message",
] as const satisfies readonly (keyof EnquiryValues)[];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\-.\s\d]{7,20}$/;

export function validateEnquiry(
  values: EnquiryValues,
): Partial<Record<keyof EnquiryValues, EnquiryErrorKind>> {
  const errors: Partial<Record<keyof EnquiryValues, EnquiryErrorKind>> = {};
  if (values.name.trim().length < 2) errors.name = "nameShort";
  const phone = values.phone.trim();
  if (!phone) errors.phone = "required";
  else if (!PHONE_RE.test(phone) || phone.replace(/\D/g, "").length < 7)
    errors.phone = "phoneInvalid";
  if (!values.project_type) errors.project_type = "required";
  if (values.email.trim() && !EMAIL_RE.test(values.email.trim()))
    errors.email = "emailInvalid";
  return errors;
}
