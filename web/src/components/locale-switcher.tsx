"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LocaleSwitcher({
  variant = "inline",
  onSelect,
}: {
  variant?: "inline" | "panel";
  onSelect?: () => void;
}) {
  const locale = useLocale();
  const t = useTranslations("language");
  const pathname = usePathname();
  const router = useRouter();
  const labels = {
    en: t("en"),
    hi: t("hi"),
    "hi-Deva": t("hiDeva"),
  };

  return (
    <div
      className={
        variant === "panel"
          ? "flex min-w-32 flex-col gap-1 text-sm"
          : "flex items-center gap-1 text-sm"
      }
      role="group"
      aria-label={t("label")}
    >
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => {
            router.replace(
              `${pathname}${window.location.search}${window.location.hash}`,
              { locale: l },
            );
            onSelect?.();
          }}
          aria-current={l === locale ? "true" : undefined}
          className={`rounded px-2 py-1 transition-colors ${
            variant === "panel"
              ? "flex min-h-11 items-center justify-between px-3 text-left"
              : ""
          } ${
            l === locale
              ? "bg-action text-action-foreground"
              : "text-charcoal hover:bg-charcoal/10"
          }`}
        >
          {labels[l]}
        </button>
      ))}
    </div>
  );
}
