"use client";

import { useTranslations } from "next-intl";
import { useTheme } from "./theme-provider";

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
      onClick={() => setTheme(nextTheme)}
      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded border border-control-border bg-background text-foreground transition-colors hover:bg-background-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
    >
      <ThemeIcons />
    </button>
  );
}

/**
 * Floating theme toggle for screens below the lg breakpoint, where the
 * navbar controls (including the desktop ThemeSwitcher) are hidden.
 * Fixed to the bottom-left of the viewport so it stays reachable while
 * scrolling and independent of the mobile nav drawer. Hidden at lg+
 * where the navbar toggle takes over — never both at once.
 */
export function MobileThemeToggle() {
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
      onClick={() => setTheme(nextTheme)}
      className="fixed bottom-[calc(1.25rem+env(safe-area-inset-bottom))] left-5 z-40 flex h-12 w-12 items-center justify-center rounded-full border border-control-border bg-background/90 text-foreground shadow-sm backdrop-blur transition-colors hover:bg-background-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring lg:hidden"
    >
      <ThemeIcons />
    </button>
  );
}
