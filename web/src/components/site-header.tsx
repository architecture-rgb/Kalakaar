import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { LocaleSwitcher } from "./locale-switcher";
import { MobileNav } from "./mobile-nav";

const navItems = [
  { key: "home", href: "/" },
  { key: "projects", href: "/projects" },
  { key: "studio", href: "/studio" },
  { key: "contact", href: "/contact" },
] as const;

export async function SiteHeader() {
  const t = await getTranslations("navigation");
  const waNumber = siteConfig.contact.whatsappNumber;

  return (
    <header className="sticky top-0 z-40 border-b border-charcoal/15 bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 md:px-8">
        <Link
          href="/"
          className="font-display text-2xl font-semibold tracking-tight text-charcoal"
        >
          Kalakaar
          <span className="ml-2 hidden text-xs font-sans font-medium uppercase tracking-widest text-charcoal/60 sm:inline">
            Design Studios
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => (
            <Link
              key={item.key}
              href={item.href}
              className="text-sm font-medium text-charcoal/80 transition-colors hover:text-charcoal"
            >
              {t(item.key)}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <LocaleSwitcher />
          {waNumber && (
            <a
              href={`https://wa.me/${waNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden rounded-full bg-charcoal px-4 py-2 text-sm font-medium text-paper transition-colors hover:bg-charcoal/85 md:inline-block"
            >
              WhatsApp
            </a>
          )}
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
