"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

export function LocaleSwitcher() {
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
      className="flex items-center gap-1 text-sm"
      role="group"
      aria-label={t("label")}
    >
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() =>
            router.replace(
              `${pathname}${window.location.search}${window.location.hash}`,
              { locale: l },
            )
          }
          aria-current={l === locale ? "true" : undefined}
          className={`rounded px-2 py-1 transition-colors ${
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
