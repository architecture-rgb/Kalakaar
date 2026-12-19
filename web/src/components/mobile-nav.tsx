"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Wordmark } from "./wordmark";
import { WhatsAppButton } from "./whatsapp-button";
import { LocaleSwitcher } from "./locale-switcher";
import { useTheme } from "./theme-provider";

const navItems = [
  { key: "home", href: "/" },
  { key: "projects", href: "/projects" },
  { key: "studio", href: "/studio" },
  { key: "services", href: "/services" },
  { key: "consultation", href: "/consultation" },
  { key: "contact", href: "/contact" },
] as const;

const utilityLabelClass =
  "text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-charcoal/60";

const themeOptionClass = (active: boolean) =>
  `flex min-h-11 items-center justify-between rounded px-3 text-left text-sm transition-colors ${
    active
      ? "bg-action text-action-foreground"
      : "text-charcoal hover:bg-charcoal/10"
  }`;

export function MobileNav() {
  const [open, setOpen] = useState(false);
  const t = useTranslations("navigation");
  const tHeader = useTranslations("header");
  const tSite = useTranslations("site");
  const tLanguage = useTranslations("language");
  const tTheme = useTranslations("theme");
  const { theme, setTheme } = useTheme();
  const pathname = usePathname();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Escape closes; focus is managed; body scroll locked while open.
  // The header remounts this component on route change (key={pathname}),
  // which resets `open` without an effect.
  useEffect(() => {
    if (!open) return;

    const trigger = menuButtonRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        trigger?.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={menuButtonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? tHeader("closeMenu") : tHeader("openMenu")}
        onClick={() => setOpen((v) => !v)}
        className="rounded p-2 text-charcoal transition-colors hover:bg-charcoal/10"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.5}
          className="h-6 w-6"
          aria-hidden="true"
        >
          {open ? (
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          ) : (
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          )}
        </svg>
      </button>

      {/* The dialog is portalled to <body>: the sticky header uses
          backdrop-filter, which makes it the containing block for
          position:fixed descendants — an in-header overlay would be
          trapped inside the ~64px header box instead of covering the
          viewport. */}
      {open &&
        createPortal(
          <div
            id="mobile-nav"
            role="dialog"
            aria-modal="true"
            aria-label={tHeader("mobileNav")}
            className="fixed inset-0 z-50 flex flex-col bg-paper backdrop-blur-md"
          >
          <div className="flex h-16 shrink-0 items-center justify-between px-6">
            <Wordmark />
            <button
              ref={closeRef}
              type="button"
              onClick={() => setOpen(false)}
              aria-label={tHeader("closeMenu")}
              className="rounded p-2 text-charcoal transition-colors hover:bg-charcoal/10"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={1.5}
                className="h-6 w-6"
                aria-hidden="true"
              >
                <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
              </svg>
            </button>
          </div>

          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <p className="px-6 pt-2 text-sm text-charcoal/60">
              {tSite("tagline")}
            </p>

            <nav
              aria-label={tHeader("mobileNav")}
              className="flex flex-col gap-1 px-6 py-8"
            >
              <ul className="flex flex-col gap-1">
                {navItems.map((item) => {
                  const active =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className={`block border-b border-charcoal/10 py-4 font-display text-4xl font-medium tracking-tight transition-colors ${
                          active ? "text-accent-ink" : "text-charcoal hover:text-accent-ink"
                        }`}
                      >
                        {t(item.key)}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="flex flex-col gap-8 border-t border-charcoal/10 px-6 py-8">
              <div>
                <p className={utilityLabelClass}>{tLanguage("label")}</p>
                <div className="mt-2">
                  <LocaleSwitcher
                    variant="panel"
                    onSelect={() => setOpen(false)}
                  />
                </div>
              </div>

              <div role="group" aria-label={tTheme("appearanceLabel")}>
                <p className={utilityLabelClass}>{tTheme("appearanceLabel")}</p>
                <div className="mt-2 flex flex-col gap-1">
                  {(["light", "dark"] as const).map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-pressed={theme === option}
                      onClick={() => setTheme(option)}
                      className={themeOptionClass(theme === option)}
                    >
                      {tTheme(option)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-col gap-4 border-t border-charcoal/10 px-6 py-6">
            <WhatsAppButton variant="primary" className="w-full" />
          </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
