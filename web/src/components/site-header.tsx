"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { Wordmark } from "./wordmark";
import { LocaleSwitcher } from "./locale-switcher";
import { WhatsAppButton } from "./whatsapp-button";
import { MobileNav } from "./mobile-nav";

const navItems = [
  { key: "home", href: "/" },
  { key: "projects", href: "/projects" },
  { key: "studio", href: "/studio" },
  { key: "services", href: "/services" },
  { key: "consultation", href: "/consultation" },
  { key: "contact", href: "/contact" },
] as const;

export function SiteHeader() {
  const t = useTranslations("navigation");
  const tHeader = useTranslations("header");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="group sticky top-0 z-40 border-b border-charcoal/10 bg-paper/90 backdrop-blur-md transition-[border-color] duration-300 data-[scrolled]:border-charcoal/25"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[scrolled]:h-14 md:px-8">
        <Link
          href="/"
          aria-label="Kalakaar Design Studios — home"
          className="shrink-0"
        >
          <Wordmark />
        </Link>

        <nav
          aria-label={tHeader("primaryNav")}
          className="hidden items-center gap-6 lg:flex"
        >
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-1 text-sm font-medium transition-colors duration-200 ${
                  active ? "text-charcoal" : "text-charcoal/70 hover:text-charcoal"
                }`}
              >
                {t(item.key)}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px bg-accent-ink transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          <div className="hidden lg:block">
            <WhatsAppButton variant="secondary" className="px-4 py-2 text-xs" />
          </div>
          <MobileNav key={pathname} />
        </div>
      </div>
    </header>
  );
}
