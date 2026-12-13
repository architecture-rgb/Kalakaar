"use client";

import { useTranslations } from "next-intl";
import { useTheme, type ThemePreference } from "./theme-provider";

function ThemeIcon({ theme }: { theme: ThemePreference }) {
  if (theme === "light") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
        <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 2.5v2m0 15v2m9.5-9.5h-2m-15 0h-2m16.22-6.72-1.42 1.42M6.7 17.3l-1.42 1.42m13.44 0-1.42-1.42M6.7 6.7 5.28 5.28"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  if (theme === "dark") {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
        <path
          d="M20.2 15.1A8.3 8.3 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-5 w-5">
      <rect x="3.5" y="4.5" width="17" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M3.5 11.5h17M12 4.5v7" stroke="currentColor" strokeWidth="1.5" />
      <path d="M9 21h6m-3-2.5V21" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5" />
    </svg>
  );
}

function isThemePreference(value: string): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

export function ThemeSwitcher({ showLabel = false }: { showLabel?: boolean }) {
  const t = useTranslations("theme");
  const { theme, setTheme } = useTheme();
  const controlLabel = t("control", { theme: t(theme) });

  return (
    <label
      title={controlLabel}
      className={`relative inline-flex min-h-10 shrink-0 items-center rounded-full border border-control-border bg-background text-foreground focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-focus-ring ${
        showLabel ? "gap-3 px-3" : "w-10 justify-center"
      }`}
    >
      {showLabel && (
        <span className="text-sm font-medium">{t("label")}</span>
      )}
      <span className="pointer-events-none" aria-hidden="true">
        <ThemeIcon theme={theme} />
      </span>
      <select
        aria-label={controlLabel}
        value={theme}
        onChange={(event) => {
          if (isThemePreference(event.currentTarget.value)) {
            setTheme(event.currentTarget.value);
          }
        }}
        className={
          showLabel
            ? "min-h-10 min-w-24 cursor-pointer bg-transparent py-2 pl-1 pr-3 text-sm focus-visible:outline-none"
            : "absolute inset-0 h-full w-full cursor-pointer appearance-none opacity-0 focus-visible:outline-none"
        }
      >
        <option value="light">{t("light")}</option>
        <option value="dark">{t("dark")}</option>
        <option value="system">{t("system")}</option>
      </select>
    </label>
  );
}
