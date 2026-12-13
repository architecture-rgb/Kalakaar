"use client";

import { useTranslations } from "next-intl";
import { siteConfig } from "@/config/site";
import { buttonClasses, type ButtonVariant } from "./ui/button-classes";

/**
 * WhatsApp CTA. Reads the number only from siteConfig — never hardcode it.
 * When NEXT_PUBLIC_WHATSAPP_NUMBER is unset, renders a clearly marked demo
 * state instead of a fake functional link.
 */
export function WhatsAppButton({
  variant = "secondary",
  className = "",
  label,
}: {
  variant?: ButtonVariant;
  className?: string;
  /** Optional label override; defaults to the shared whatsapp.cta string. */
  label?: string;
}) {
  const t = useTranslations("whatsapp");
  const text = label ?? t("cta");
  const number = siteConfig.contact.whatsappNumber;
  const message = siteConfig.contact.whatsappMessage;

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

  const href = `https://wa.me/${number}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={buttonClasses(variant, className)}
    >
      {text}
    </a>
  );
}
