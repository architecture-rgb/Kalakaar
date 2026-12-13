"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { trackWhatsAppClick } from "@/lib/api";
import type { Locale } from "@/types/api";
import { buttonClasses, type ButtonVariant } from "./ui/button-classes";

/** Allowed CTA contexts — mirrored by ClickCtaType in the Django API. */
export type WhatsAppCta =
  | "general"
  | "project"
  | "service"
  | "consultation"
  | "contact";

/**
 * WhatsApp CTA. Reads the number only from siteConfig — never hardcode it.
 * When NEXT_PUBLIC_WHATSAPP_NUMBER is unset, renders a clearly marked demo
 * state instead of a fake functional link (and never tracks a click).
 *
 * With a real number: builds a localized contextual wa.me message, fires a
 * best-effort click event to the API (never blocks navigation), and opens
 * WhatsApp in a new tab. `detail` carries the localized project/service
 * name used inside the message text.
 */
export function WhatsAppButton({
  variant = "secondary",
  className = "",
  label,
  cta = "general",
  detail,
  projectSlug,
  serviceId,
}: {
  variant?: ButtonVariant;
  className?: string;
  /** Optional label override; defaults to the shared whatsapp.cta string. */
  label?: string;
  /** CTA context — drives both the message and the tracked event type. */
  cta?: WhatsAppCta;
  /** Localized project/service name interpolated into the message. */
  detail?: string;
  /** Project slug for click analytics (project CTAs only). */
  projectSlug?: string;
  /** Service identifier for click analytics (service CTAs only). */
  serviceId?: string;
}) {
  const t = useTranslations("whatsapp");
  const locale = useLocale();
  const pathname = usePathname();
  const text = label ?? t("cta");
  const number = siteConfig.contact.whatsappNumber;
  const envMessage = siteConfig.contact.whatsappMessage;

  if (!number) {
    return (
      <span
        className={`${buttonClasses(variant)} cursor-not-allowed opacity-70`}
        aria-disabled="true"
        title={t("demoNote")}
      >
        {text}
        <span className="rounded-full border border-current/40 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider">
          Demo
        </span>
      </span>
    );
  }

  // NEXT_PUBLIC_WHATSAPP_MESSAGE remains a global override; otherwise a
  // localized contextual message is generated per CTA.
  const contextual =
    cta === "project" && detail
      ? t("messages.project", { name: detail })
      : cta === "service" && detail
        ? t("messages.service", { name: detail })
        : cta === "consultation"
          ? t("messages.consultation")
          : cta === "contact"
            ? t("messages.contact")
            : t("messages.general");
  const message = envMessage ?? contextual;

  const href = `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackWhatsAppClick({
          page_path: pathname,
          locale: locale as Locale,
          cta_type: cta,
          project_slug: projectSlug,
          service_id: serviceId,
        })
      }
      className={buttonClasses(variant, className)}
    >
      {text}
    </a>
  );
}
