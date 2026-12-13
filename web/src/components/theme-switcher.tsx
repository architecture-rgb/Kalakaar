"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "./theme-provider";
import type { Theme } from "@/lib/theme";

export function ThemeIcons() {
  return (
    <>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="theme-icon-sun h-3 w-3"
      >
        <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.5" />
        <path
          d="M12 2.5v2m0 15v2m9.5-9.5h-2m-15 0h-2m16.22-6.72-1.42 1.42M6.7 17.3l-1.42 1.42m13.44 0-1.42-1.42M6.7 6.7 5.28 5.28"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="1.5"
        />
      </svg>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="theme-icon-moon h-3 w-3"
      >
        <path
          d="M20.2 15.1A8.3 8.3 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.5"
        />
      </svg>
    </>
  );
}

function getDeviceTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export function ThemeSwitcher() {
  const t = useTranslations("theme");
  const { theme, setTheme } = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";
  const controlLabel =
    theme === null
      ? t("toggleGeneric")
      : t("toggle", { theme: t(nextTheme) });

  return (
    <button
      type="button"
      title={controlLabel}
      aria-label={controlLabel}
      onClick={() =>
        setTheme(theme === null ? (getDeviceTheme() === "dark" ? "light" : "dark") : nextTheme)
      }
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-control-border bg-background text-foreground transition-colors hover:bg-background-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
    >
      <ThemeIcons />
    </button>
  );
}
