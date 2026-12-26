"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { Link, usePathname } from "@/i18n/navigation";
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
  const [headerHidden, setHeaderHidden] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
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

  // Mobile/tablet auto-hide: the header slides away on downward scroll
  // (past a small threshold) and returns on upward scroll or near the
  // top. Desktop (>= lg) is untouched — the transform is gated to
  // max-width: 1023.98px in globals.css and this state is forced off
  // at desktop widths. The header is never hidden while the mobile
  // menu overlay is open, while one of its controls has focus, or on
  // overscroll/negative scrollY (iOS rubber-banding).
  useEffect(() => {
    const DESKTOP_MIN_WIDTH = 1024;
    const TOP_ZONE = 96;
    const DEADZONE = 8;

    let lastY = window.scrollY;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      const y = window.scrollY;
      const header = headerRef.current;
      const menuOpen = document.getElementById("mobile-nav") !== null;
      const focusInside = header?.contains(document.activeElement) ?? false;

      if (
        window.innerWidth >= DESKTOP_MIN_WIDTH ||
        y <= TOP_ZONE ||
        y < 0 ||
        menuOpen ||
        focusInside
      ) {
        setHeaderHidden(false);
      } else {
        const delta = y - lastY;
        if (delta > DEADZONE) setHeaderHidden(true);
        else if (delta < -DEADZONE) setHeaderHidden(false);
      }
      lastY = y;
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <header
      ref={headerRef}
      data-scrolled={scrolled || undefined}
      data-header-hidden={headerHidden || undefined}
      inert={headerHidden}
      aria-hidden={headerHidden || undefined}
      className="site-header group sticky top-0 z-40 border-b border-charcoal/10 bg-navigation-background/90 backdrop-blur-md data-[scrolled]:border-charcoal/25"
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
          <div className="hidden xl:block">
            <WhatsAppButton variant="secondary" className="px-4 py-2 text-xs" />
          </div>
          <div className="lg:hidden">
            <ThemeSwitcher />
          </div>
          <MobileNav key={pathname} />
        </div>
      </Container>
    </header>
  );
}
