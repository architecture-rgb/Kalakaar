"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import {
  projectStageValues,
  projectTypeValues,
} from "@/content/consultation";
import { buttonClasses } from "@/components/ui/button-classes";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { submitEnquiry, type SubmitPhase } from "@/lib/submission";
import { QuoteRotation } from "./quote-rotation";
import {
  ENQUIRY_FIELD_ORDER,
  validateEnquiry,
  type EnquiryValues,
} from "@/lib/enquiry-validation";

type Status = "idle" | "working" | "success" | "error";

type Values = EnquiryValues;

const EMPTY: Values = {
  name: "",
  phone: "",
  email: "",
  project_type: "",
  project_location: "",
  project_area: "",
  project_stage: "",
  message: "",
};

const inputClasses =
  "w-full border border-control-border bg-input-background px-4 py-3 text-base text-charcoal placeholder:text-foreground-muted transition-colors duration-200 focus:border-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring";

function Field({
  id,
  label,
  required,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-2 block text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-charcoal/60"
      >
        {label}
        {required && (
          <span className="ml-2 font-medium normal-case tracking-normal text-accent-ink">
            *
          </span>
        )}
      </label>
      {children}
      {hint && !error && (
        <p className="mt-1.5 text-xs leading-relaxed text-charcoal/50">{hint}</p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-accent-ink">
          {error}
        </p>
      )}
    </div>
  );
}

/**
 * Consultation enquiry form — the only client component on the page.
 * Posts to the Django API (`POST /api/v1/consultations/`); shows
 * inline validation, a submitting state and success/error panels.
 * The request stays "received" — the studio confirms separately.
 */
export function ConsultationForm() {
  const t = useTranslations("consultation.form");
  const [values, setValues] = useState<Values>(EMPTY);
  const valuesRef = useRef(values);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [phase, setPhase] = useState<SubmitPhase>("connecting");
  const [formError, setFormError] = useState("");
  // Form-level review warning shown only after an invalid submit
  // attempt; cleared once every problem is corrected or a valid
  // submission starts. Server-side (400) messages use formError.
  const [reviewWarning, setReviewWarning] = useState(false);
  // True only when the outcome is genuinely uncertain (deadline hit,
  // retries exhausted, lost response) — drives the apology panel with
  // direct contact options. Validation errors keep the inline path.
  const [unavailable, setUnavailable] = useState(false);
  const submissionInFlightRef = useRef(false);
  // Idempotency key for the current logical submission. Kept in memory
  // only (never localStorage/sessionStorage) and bound to the payload
  // fingerprint — an identical retry reuses it, an edited enquiry gets a
  // fresh one. Cleared on confirmed success.
  const requestKeyRef = useRef<{ id: string; fingerprint: string } | null>(
    null,
  );

  const set = (key: keyof Values) => (value: string) => {
    const nextValues = { ...valuesRef.current, [key]: value };
    valuesRef.current = nextValues;
    setValues(nextValues);
    // Clear the review warning (and stale field errors) as soon as the
    // whole form validates again — no submit attempt needed.
    if (
      reviewWarning &&
      Object.keys(validateEnquiry(nextValues)).length === 0
    ) {
      setReviewWarning(false);
      setErrors({});
    }
  };

  function validate(valuesToValidate = valuesRef.current): boolean {
    const result = validateEnquiry(valuesToValidate);
    const next: Partial<Record<keyof Values, string>> = {};
    for (const [field, kind] of Object.entries(result)) {
      next[field as keyof Values] = t(`errors.${kind}`);
    }
    setErrors(next);
    if (Object.keys(result).length === 0) return true;
    setReviewWarning(true);
    const firstInvalid = ENQUIRY_FIELD_ORDER.find((f) => result[f]);
    if (firstInvalid) document.getElementById(firstInvalid)?.focus();
    return false;
  }

  async function submit() {
    if (submissionInFlightRef.current || status === "working") return;
    setFormError("");
    setReviewWarning(false);
    setUnavailable(false);
    const currentValues = valuesRef.current;
    if (!validate(currentValues)) return;

    const honeypot =
      (document.getElementById("website") as HTMLInputElement | null)
        ?.value ?? "";

    const payload = {
      name: currentValues.name.trim(),
      phone: currentValues.phone.trim(),
      email: currentValues.email.trim(),
      project_type: currentValues.project_type,
      project_location: currentValues.project_location.trim(),
      project_area: currentValues.project_area.trim(),
      project_stage: currentValues.project_stage,
      message: currentValues.message.trim(),
      locale: "en",
      website: honeypot,
    };
    const fingerprint = JSON.stringify(payload);
    if (
      !requestKeyRef.current ||
      requestKeyRef.current.fingerprint !== fingerprint
    ) {
      requestKeyRef.current = {
        id: crypto.randomUUID(),
        fingerprint,
      };
    }
    const clientRequestId = requestKeyRef.current.id;

    submissionInFlightRef.current = true;
    setStatus("working");
    setPhase("connecting");
    const result = await submitEnquiry({
      apiBaseUrl: siteConfig.api.baseUrl,
      payload,
      clientRequestId,
      onPhase: setPhase,
    });
    submissionInFlightRef.current = false;

    if (result.kind === "success") {
      // Only a persisted receipt earns the confirmation; the key is
      // released so any future enquiry starts fresh.
      requestKeyRef.current = null;
      setStatus("success");
      return;
    }
    if (result.kind === "validation") {
      const next: Partial<Record<keyof Values, string>> = {};
      for (const field of result.fields) {
        if (field in currentValues) {
          next[field as keyof Values] = t("errors.checkField");
        }
      }
      setErrors(next);
      setFormError(t("errors.reviewFields"));
    } else {
      // Unavailable / retries exhausted: honest apology with direct
      // contact options. The idempotency key is retained so the Retry
      // button resubmits the identical request safely — no duplicate.
      setUnavailable(true);
    }
    setStatus("error");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void submit();
  }

  if (status === "success") {
    return (
      <div
        role="status"
        className="border border-charcoal/20 bg-background-secondary p-8 md:p-12"
      >
        <p className="text-xs font-medium uppercase tracking-[0.25em] text-charcoal/60">
          {t("success.eyebrow")}
        </p>
        <h3 className="mt-4 font-display text-3xl font-medium leading-tight text-charcoal md:text-4xl">
          {t("success.title")}
        </h3>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-charcoal/75">
          {t("success.body")}
        </p>
        <div className="mt-8">
          <Link href="/projects" className={buttonClasses("secondary")}>
            {t("success.cta")}
          </Link>
        </div>
      </div>
    );
  }

  const describedBy = (key: keyof Values) =>
    errors[key] ? `${key}-error` : undefined;

  return (
    <form onSubmit={onSubmit} noValidate>
      {/* Honeypot — hidden from users and assistive tech; bots fill it. */}
      <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          id="website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(16rem,0.85fr)] lg:items-start lg:gap-8">
        <fieldset
          disabled={status === "working" || unavailable}
          className="min-w-0 space-y-8 border-0 p-0"
        >
        <legend className="sr-only">{t("waiting.formLegend")}</legend>
        <div className="grid gap-8 sm:grid-cols-2">
        <Field
          id="name"
          label={t("fields.name.label")}
          required
          error={errors.name}
        >
          <input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            maxLength={120}
            value={values.name}
            onChange={(e) => set("name")(e.target.value)}
            aria-invalid={!!errors.name}
            aria-describedby={describedBy("name")}
            className={inputClasses}
          />
        </Field>

        <Field
          id="phone"
          label={t("fields.phone.label")}
          required
          error={errors.phone}
          hint={t("fields.phone.hint")}
        >
          <input
            id="phone"
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            maxLength={32}
            value={values.phone}
            onChange={(e) => set("phone")(e.target.value)}
            aria-invalid={!!errors.phone}
            aria-describedby={describedBy("phone")}
            className={inputClasses}
          />
        </Field>
      </div>

      <Field
        id="project_type"
        label={t("fields.projectType.label")}
        required
        error={errors.project_type}
      >
        <select
          id="project_type"
          name="project_type"
          required
          value={values.project_type}
          onChange={(e) => set("project_type")(e.target.value)}
          aria-invalid={!!errors.project_type}
          aria-describedby={describedBy("project_type")}
          className={inputClasses}
        >
          <option value="" disabled>
            {t("fields.projectType.placeholder")}
          </option>
          {projectTypeValues.map((v) => (
            <option key={v} value={v}>
              {t(`projectTypes.${v}`)}
            </option>
          ))}
        </select>
      </Field>

      <div className="grid gap-8 sm:grid-cols-2">
        <Field id="email" label={t("fields.email.label")} error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            value={values.email}
            onChange={(e) => set("email")(e.target.value)}
            aria-invalid={!!errors.email}
            aria-describedby={describedBy("email")}
            className={inputClasses}
          />
        </Field>

        <Field id="project_location" label={t("fields.location.label")}>
          <input
            id="project_location"
            name="project_location"
            type="text"
            autoComplete="address-level2"
            maxLength={120}
            value={values.project_location}
            onChange={(e) => set("project_location")(e.target.value)}
            className={inputClasses}
          />
        </Field>
      </div>

      <div className="grid gap-8 sm:grid-cols-2">
        <div className="max-lg:pl-16">
        <Field id="project_area" label={t("fields.area.label")}>
          <input
            id="project_area"
            name="project_area"
            type="text"
            maxLength={60}
            value={values.project_area}
            onChange={(e) => set("project_area")(e.target.value)}
            className={inputClasses}
          />
        </Field>
        </div>

        <Field id="project_stage" label={t("fields.stage.label")}>
          <select
            id="project_stage"
            name="project_stage"
            value={values.project_stage}
            onChange={(e) => set("project_stage")(e.target.value)}
            className={inputClasses}
          >
            <option value="">{t("fields.stage.placeholder")}</option>
            {projectStageValues.map((v) => (
              <option key={v} value={v}>
                {t(`stages.${v}`)}
              </option>
            ))}
          </select>
        </Field>
      </div>

      <div className="max-lg:pl-16">
      <Field
        id="message"
        label={t("fields.message.label")}
        hint={t("fields.message.hint")}
      >
        <textarea
          id="message"
          name="message"
          rows={5}
          maxLength={2000}
          value={values.message}
          onChange={(e) => set("message")(e.target.value)}
          className={`${inputClasses} resize-y`}
        />
      </Field>
      </div>

      {(reviewWarning || formError) && (
        <div
          role="alert"
          className="border border-accent-ink/30 bg-background-secondary p-4"
        >
          {reviewWarning && (
            <p className="text-sm font-semibold text-accent-ink">
              {t("errors.reviewTitle")}
            </p>
          )}
          {reviewWarning && (
            <p
              className={`text-sm leading-relaxed text-accent-ink ${
                formError ? "mt-2" : "mt-1"
              }`}
            >
              {t("errors.reviewBody")}
            </p>
          )}
          {formError && (
            <p
              className={`text-sm leading-relaxed text-accent-ink ${
                reviewWarning ? "mt-2" : ""
              }`}
            >
              {formError}
            </p>
          )}
        </div>
      )}

        <div className="flex flex-wrap items-center gap-5 border-t border-charcoal/15 pt-8">
          <button
            type="submit"
            disabled={status === "working"}
            aria-busy={status === "working"}
            className={buttonClasses("primary", "disabled:cursor-not-allowed disabled:opacity-60")}
          >
            {status === "working" ? t("submitting") : t("submit")}
          </button>
          <p className="max-w-sm text-xs leading-relaxed text-charcoal/55">
            {t("privacyNote")}
          </p>
        </div>
        </fieldset>

        {status === "working" && (
          <aside
            aria-labelledby="consultation-waiting-title"
            className="min-w-0 border border-border bg-background-secondary p-6 md:p-8"
          >
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-foreground-muted">
              {t("waiting.eyebrow")}
            </p>
            <h3
              id="consultation-waiting-title"
              className="mt-2 font-display text-3xl font-medium text-foreground"
            >
              {t("waiting.title")}
            </h3>
            <p
              role="status"
              aria-live="polite"
              className="mt-3 text-xs leading-relaxed text-foreground-muted"
            >
              {t(`status.${phase}`)}
            </p>
            <div className="mt-7 border-t border-border pt-6">
              <QuoteRotation />
            </div>
          </aside>
        )}

        {unavailable && (
          <aside
            role="alert"
            className="min-w-0 border border-border bg-background-secondary p-6 md:p-8"
          >
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-foreground-muted">
              {t("waiting.eyebrow")}
            </p>
            <h3 className="mt-2 font-display text-2xl font-medium leading-tight text-foreground md:text-3xl">
              {t("errors.unavailableTitle")}
            </h3>
            <p className="mt-3 text-sm leading-relaxed text-foreground-secondary">
              {t("errors.unavailable")}
            </p>
            <p className="mt-6 text-sm font-semibold text-foreground">
              {t("errors.unavailableTalk")}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              {siteConfig.contact.whatsappNumber && (
                <WhatsAppButton
                  cta="consultation"
                  label={t("errors.unavailableWhatsApp")}
                />
              )}
              <a
                href={`tel:${siteConfig.contact.phone}`}
                className={buttonClasses("secondary")}
              >
                {t("errors.unavailablePhone", {
                  phone: siteConfig.contact.phoneDisplay,
                })}
              </a>
            </div>
            <button
              type="button"
              onClick={() => void submit()}
              className={`${buttonClasses("secondary")} mt-5`}
            >
              {t("retry")}
            </button>
          </aside>
        )}
      </div>
    </form>
  );
}
