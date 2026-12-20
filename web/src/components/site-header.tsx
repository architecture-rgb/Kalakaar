"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link, usePathname } from "@/i18n/navigation";
import { LocaleSwitcher } from "./locale-switcher";
import { WhatsAppButton } from "./whatsapp-button";
import { MobileNav } from "./mobile-nav";
import { Container } from "./ui/container";
import { ThemeSwitcher } from "./theme-switcher";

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
  const tSite = useTranslations("site");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  // The choreographed homepage entrance (headline → eyebrow → brand →
  // nav → controls) applies only on the home route; other pages show
  // the header immediately.
  const isHome = pathname === "/";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled || undefined}
      className="group sticky top-0 z-40 border-b border-charcoal/10 bg-navigation-background/90 backdrop-blur-md transition-colors duration-300 data-[scrolled]:border-charcoal/25"
    >
      <Container className="flex h-[72px] items-center justify-between transition-[height] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[scrolled]:h-16 md:h-[80px] md:group-data-[scrolled]:h-[72px] lg:h-[88px] lg:group-data-[scrolled]:h-20">
        <Link
          href="/"
          aria-label={`${tSite("name")} — ${t("home")}`}
          className={`inline-flex shrink-0 ${isHome ? "home-enter home-enter-logo" : ""}`}
        >
          <Image
            src="/KICONF.png"
            alt="Kalakaar Design Studios"
            width={1080}
            height={530}
            className="theme-logo-light navbar-brand-logo"
          />
          <Image
            src="/KICON-dark.png"
            alt="Kalakaar Design Studios"
            width={1342}
            height={640}
            className="theme-logo-dark navbar-brand-logo"
          />
        </Link>

        <nav
          aria-label={tHeader("primaryNav")}
          className={`hidden items-center gap-4 lg:flex xl:gap-6 ${
            isHome ? "home-enter home-enter-nav" : ""
          }`}
        >
          {navItems.map((item) => {
            const active =
              item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group/nav relative py-1 text-sm font-medium motion-safe:transition-colors duration-200 ${
                  active ? "text-charcoal" : "text-charcoal/70 hover:text-charcoal"
                }`}
              >
                {t(item.key)}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-0 -bottom-0.5 h-px origin-left bg-accent-ink motion-safe:transition-transform duration-300 ${
                    active ? "scale-x-100" : "scale-x-0"
                  } group-hover/nav:scale-x-100`}
                />
              </Link>
            );
          })}
        </nav>

        <div
          className={`flex items-center gap-3 ${
            isHome ? "home-enter home-enter-controls" : ""
          }`}
        >
          <div className="hidden lg:block">
            <ThemeSwitcher />
          </div>
          <div className="hidden lg:block">
            <LocaleSwitcher />
          </div>
          <div className="hidden xl:block">
            <WhatsAppButton variant="secondary" className="px-4 py-2 text-xs" />
          </div>
          <MobileNav key={pathname} />
        </div>
      </Container>
    </header>
  );
}
