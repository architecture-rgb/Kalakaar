import { Suspense } from "react";
import { io } from "next/cache";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { siteConfig } from "@/config/site";
import { mapsPlaceUrl } from "@/lib/maps";
import { Container } from "./ui/container";
import { SocialIconLinks } from "./social-links";
import { Wordmark } from "./wordmark";
import { WhatsAppButton } from "./whatsapp-button";

async function CopyrightYear() {
  await io();
  return <>{new Date().getFullYear()}</>;
}

const exploreLinks = [
  { key: "home", href: "/" },
  { key: "projects", href: "/projects" },
  { key: "studio", href: "/studio" },
  { key: "services", href: "/services" },
  { key: "consultation", href: "/consultation" },
  { key: "contact", href: "/contact" },
] as const;

export async function SiteFooter() {
  const t = await getTranslations("navigation");
  const tFooter = await getTranslations("footer");
  const tSite = await getTranslations("site");

  return (
    <footer className="bg-inverse-surface text-inverse-foreground">
      <Container className="py-16 md:py-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div className="flex flex-col gap-5">
            <Wordmark dark />
            <p className="max-w-sm font-display text-2xl font-medium leading-snug text-inverse-foreground/90">
              {tFooter("tagline")}
            </p>
            <div className="pt-2">
              <WhatsAppButton variant="inverse" />
            </div>
            <nav aria-label={tFooter("profiles")} className="pt-6">
              <h2 className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
                {tFooter("profiles")}
              </h2>
              <SocialIconLinks
                links={[
                  ...siteConfig.social.organization,
                  ...siteConfig.social.founder,
                ]}
                tone="inverse"
              />
            </nav>
          </div>

          <nav aria-label={tFooter("explore")}>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
              {tFooter("explore")}
            </h2>
            <ul className="flex flex-col gap-2.5">
              {exploreLinks.map((item) => (
                <li key={item.key}>
                  <Link
                    href={item.href}
                    className="text-sm text-inverse-foreground/80 transition-colors hover:text-inverse-foreground max-md:inline-flex max-md:min-h-11 max-md:items-center"
                  >
                    {t(item.key)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-4 text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
              {tFooter("visit")}
            </h2>
            <address className="flex flex-col gap-1 text-sm not-italic text-inverse-foreground/80">
              <span>{siteConfig.architect.name}</span>
              <a
                href={mapsPlaceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-fit transition-colors hover:text-inverse-foreground max-md:flex max-md:min-h-11 max-md:flex-col max-md:justify-center"
              >
                {siteConfig.studio.addressLines.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </a>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="w-fit break-all transition-colors hover:text-inverse-foreground max-md:inline-flex max-md:min-h-11 max-md:items-center"
              >
                {siteConfig.contact.emailDisplay}
              </a>
              <span className="text-inverse-foreground/60">{tFooter("serving")}</span>
            </address>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-inverse-foreground/15 pt-6 text-xs text-inverse-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <Suspense fallback={null}>
              <CopyrightYear />
            </Suspense>{" "}
            {siteConfig.name} · {siteConfig.architect.name} — {tFooter("rights")}
          </p>
          <p>{tSite("nameHi")}</p>
        </div>
      </Container>
    </footer>
  );
}
