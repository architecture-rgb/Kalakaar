import type { Metadata } from "next";
import { Manrope, Space_Grotesk } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Script from "next/script";
import { routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MobileThemeToggle } from "@/components/theme-switcher";
import { RevealObserver } from "@/components/reveal-observer";
import { ScrollBackground } from "@/components/scroll-background";
import { ThemeProvider } from "@/components/theme-provider";
import { THEME_OVERRIDE_STYLE_ID, THEME_STORAGE_KEY } from "@/lib/theme";
import { organizationJsonLd } from "@/lib/structured-data";
import "../globals.css";

const grotesk = Space_Grotesk({
  variable: "--font-grotesk",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "site" });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: t("name"),
      template: `%s — ${t("name")}`,
    },
    description: t("tagline"),
    icons: {
      icon: [
        {
          url: "/favicon.ico",
          sizes: "16x16 32x32 48x48",
          type: "image/x-icon",
        },
        {
          url: "/kalakaar-favicon-192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          url: "/kalakaar-favicon.png",
          sizes: "1254x1254",
          type: "image/png",
        },
      ],
      apple: [
        {
          url: "/kalakaar-favicon-180.png",
          sizes: "180x180",
          type: "image/png",
        },
      ],
    },
    openGraph: {
      siteName: t("name"),
      type: "website",
      locale: "en_IN",
      images: ["/images/projects/aranya-courtyard/exterior-02.jpg"],
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  // Escape "<" so the JSON can never break out of the script element.
  const jsonLd = JSON.stringify(organizationJsonLd()).replace(/</g, "\\u003c");

  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${grotesk.variable} ${manrope.variable} h-full antialiased`}
    >
      <head>
        <style id="theme-override">
          {":root:not([data-theme]):not([data-theme]) {}"}
        </style>
        <Script id="theme-init" strategy="beforeInteractive">
          {`try {
  var savedTheme = window.localStorage.getItem("${THEME_STORAGE_KEY}");
  if (savedTheme === "light" || savedTheme === "dark") {
    var targetSheet = document.getElementById("${THEME_OVERRIDE_STYLE_ID}").sheet;
    var targetRule = targetSheet.cssRules[0];
    function findThemeRule(rules) {
      for (var i = 0; i < rules.length; i++) {
        var rule = rules[i];
        var palette = savedTheme === "light" ? "default" : "dark";
        if (rule.style && rule.style.getPropertyValue("--theme-palette").trim() === palette) {
          return rule;
        }
        if (rule.cssRules) {
          var nested = findThemeRule(rule.cssRules);
          if (nested) return nested;
        }
      }
      return null;
    }
    var sourceRule = null;
    for (var i = 0; i < document.styleSheets.length && !sourceRule; i++) {
      var sheet = document.styleSheets[i];
      if (sheet.href && new URL(sheet.href, location.href).origin !== location.origin) continue;
      sourceRule = findThemeRule(sheet.cssRules);
    }
    if (sourceRule && targetRule.style) {
      targetRule.style.cssText = sourceRule.style.cssText;
      targetRule.style.setProperty("color-scheme", savedTheme);
    } else {
      console.error("Could not apply the saved theme before paint.");
    }
  }
} catch (error) {
  console.error("Could not apply the saved theme before paint.", error);
}`}
        </Script>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
      </head>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <ThemeProvider>
          <NextIntlClientProvider>
            <ScrollBackground />
            <RevealObserver />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
            <MobileThemeToggle />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
