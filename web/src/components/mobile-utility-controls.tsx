"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useTheme } from "./theme-provider";
import { LocaleSwitcher } from "./locale-switcher";
import { ThemeIcons } from "./theme-switcher";

type UtilityPanel = "language" | "theme";

function Chevron({ expanded }: { expanded: boolean }) {
  return (
    <svg
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className={`h-2.5 w-2.5 transition-transform duration-150 ${
        expanded ? "rotate-180" : ""
      }`}
    >
      <path
        d="m4 2.5 3.5 3.5L4 9.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.25"
      />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="h-3 w-3"
    >
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.4" />
      <path
        d="M3.8 12h16.4M12 3.5c2.1 2.3 3.1 5.1 3.1 8.5s-1 6.2-3.1 8.5c-2.1-2.3-3.1-5.1-3.1-8.5s1-6.2 3.1-8.5Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function MobileUtilityControls() {
  const [openPanel, setOpenPanel] = useState<UtilityPanel | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const languageTriggerRef = useRef<HTMLButtonElement>(null);
  const themeTriggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const language = useTranslations("language");
  const themeText = useTranslations("theme");
  const { theme, setTheme } = useTheme();

  const closePanel = () => setOpenPanel(null);
  const togglePanel = (panel: UtilityPanel) =>
    setOpenPanel((current) => (current === panel ? null : panel));

  useEffect(() => {
    if (!openPanel) return;

    panelRef.current
      ?.querySelector<HTMLButtonElement>("button")
      ?.focus({ preventScroll: true });

    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpenPanel(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      setOpenPanel(null);
      const trigger =
        openPanel === "language"
          ? languageTriggerRef.current
          : themeTriggerRef.current;
      trigger?.focus();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openPanel]);

  return (
    <div
      ref={rootRef}
      className="mobile-utility-controls flex flex-col gap-2"
    >
      <div className="relative">
        <button
          ref={languageTriggerRef}
          type="button"
          aria-label={language("label")}
          aria-expanded={openPanel === "language"}
          aria-controls="mobile-language-options"
          onClick={() => togglePanel("language")}
          className="flex h-11 w-6 items-center justify-center gap-0 rounded-r-sm border border-l-0 border-control-border bg-background/95 text-foreground backdrop-blur-sm transition-colors hover:bg-background-secondary focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <GlobeIcon />
          <Chevron expanded={openPanel === "language"} />
        </button>
        {openPanel === "language" && (
          <div
            ref={panelRef}
            id="mobile-language-options"
            className="mobile-utility-panel absolute left-full top-0 ml-2 rounded-sm border border-control-border bg-surface-elevated p-1 text-foreground"
          >
            <LocaleSwitcher
              variant="panel"
              onSelect={() => {
                closePanel();
                languageTriggerRef.current?.focus();
              }}
            />
          </div>
        )}
      </div>

      <div className="relative">
        <button
          ref={themeTriggerRef}
          type="button"
          aria-label={themeText("label")}
          aria-expanded={openPanel === "theme"}
          aria-controls="mobile-theme-options"
          onClick={() => togglePanel("theme")}
          className="flex h-11 w-6 items-center justify-center gap-0 rounded-r-sm border border-l-0 border-control-border bg-background/95 text-foreground backdrop-blur-sm transition-colors hover:bg-background-secondary focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
        >
          <ThemeIcons />
          <Chevron expanded={openPanel === "theme"} />
        </button>
        {openPanel === "theme" && (
          <div
            ref={panelRef}
            id="mobile-theme-options"
            role="group"
            aria-label={themeText("label")}
            className="mobile-utility-panel absolute left-full top-0 ml-2 flex min-w-28 flex-col gap-1 rounded-sm border border-control-border bg-surface-elevated p-1 text-sm text-foreground"
          >
            {(["light", "dark"] as const).map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={theme === option}
                onClick={() => {
                  setTheme(option);
                  closePanel();
                  themeTriggerRef.current?.focus();
                }}
                className={`flex min-h-11 items-center justify-between rounded px-3 text-left transition-colors ${
                  theme === option
                    ? "bg-action text-action-foreground"
                    : "hover:bg-background-secondary"
                }`}
              >
                {themeText(option)}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
