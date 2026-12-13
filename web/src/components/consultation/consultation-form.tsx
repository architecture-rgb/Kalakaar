"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import {
  projectStageValues,
  projectTypeValues,
} from "@/content/consultation";
import { buttonClasses } from "@/components/ui/button-classes";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { submitEnquiry, type SubmitPhase } from "@/lib/submission";

type Status = "idle" | "working" | "success" | "error";

type Values = {
  name: string;
  phone: string;
  email: string;
  project_type: string;
  project_location: string;
  project_area: string;
  project_stage: string;
  message: string;
};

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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^[+()\-.\s\d]{7,20}$/;

const inputClasses =
  "w-full border border-charcoal/25 bg-transparent px-4 py-3 text-base text-charcoal placeholder:text-charcoal/40 transition-colors duration-200 focus:border-charcoal focus:outline-none";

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
  const locale = useLocale();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Values, string>>>({});
  const [status, setStatus] = useState<Status>("idle");
  const [phase, setPhase] = useState<SubmitPhase>("connecting");
  const [formError, setFormError] = useState("");
  // True only when the outcome is genuinely uncertain (deadline hit,
  // retries exhausted, lost response) — drives the apology panel with
  // direct contact options. Validation errors keep the inline path.
  const [unavailable, setUnavailable] = useState(false);
  // Idempotency key for the current logical submission. Kept in memory
  // only (never localStorage/sessionStorage) and bound to the payload
  // fingerprint — an identical retry reuses it, an edited enquiry gets a
  // fresh one. Cleared on confirmed success.
  const requestKeyRef = useRef<{ id: string; fingerprint: string } | null>(
    null,
  );

  const set = (key: keyof Values) => (value: string) =>
    setValues((v) => ({ ...v, [key]: value }));

  function validate(): boolean {
    const next: Partial<Record<keyof Values, string>> = {};
    if (values.name.trim().length < 2) next.name = t("errors.nameShort");
    const phone = values.phone.trim();
    if (!phone) next.phone = t("errors.required");
    else if (!PHONE_RE.test(phone) || phone.replace(/\D/g, "").length < 7)
      next.phone = t("errors.phoneInvalid");
    if (!values.project_type) next.project_type = t("errors.required");
    if (values.email.trim() && !EMAIL_RE.test(values.email.trim()))
      next.email = t("errors.emailInvalid");
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function submit() {
    if (status === "working") return;
    setFormError("");
    setUnavailable(false);
    if (!validate()) return;

    const honeypot =
      (document.getElementById("website") as HTMLInputElement | null)
        ?.value ?? "";

    const payload = {
      name: values.name.trim(),
      phone: values.phone.trim(),
      email: values.email.trim(),
      project_type: values.project_type,
      project_location: values.project_location.trim(),
      project_area: values.project_area.trim(),
      project_stage: values.project_stage,
      message: values.message.trim(),
      locale,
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

    setStatus("working");
    setPhase("connecting");
    const result = await submitEnquiry({
      apiBaseUrl: siteConfig.api.baseUrl,
      payload,
      clientRequestId,
      onPhase: setPhase,
    });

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
        if (field in values) next[field as keyof Values] = t("errors.checkField");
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
        className="border border-charcoal/20 bg-[#e6dcc9] p-8 md:p-12"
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
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-8">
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

      {unavailable && (
        <div
          role="alert"
          className="border border-charcoal/20 bg-[#e6dcc9] p-6 md:p-8"
        >
          <h3 className="font-display text-2xl font-medium leading-tight text-charcoal md:text-3xl">
            {t("errors.unavailableTitle")}
          </h3>
          <p className="mt-3 max-w-xl text-base leading-relaxed text-charcoal/75">
            {t("errors.unavailable")}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <WhatsAppButton
              cta="consultation"
              label={t("errors.unavailableWhatsApp")}
            />
            <a
              href={`tel:${siteConfig.contact.phone}`}
              className={buttonClasses("secondary")}
            >
              {t("errors.unavailablePhone", {
                phone: siteConfig.contact.phoneDisplay,
              })}
            </a>
          </div>
        </div>
      )}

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

      {formError && (
        <p role="alert" className="text-sm font-medium text-accent-ink">
          {formError}
        </p>
      )}

      {status === "working" && (
        <p role="status" className="text-sm text-charcoal/70">
          {t(`status.${phase}`)}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-5 border-t border-charcoal/15 pt-8">
        <button
          type="submit"
          disabled={status === "working"}
          className={buttonClasses("primary", "disabled:cursor-not-allowed disabled:opacity-60")}
        >
          {status === "working" ? t("submitting") : t("submit")}
        </button>
        {status === "error" && (
          <button
            type="button"
            onClick={() => void submit()}
            className={buttonClasses("secondary")}
          >
            {t("retry")}
          </button>
        )}
        <p className="max-w-sm text-xs leading-relaxed text-charcoal/55">
          {t("privacyNote")}
        </p>
      </div>
    </form>
  );
}
