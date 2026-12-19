import type { Metadata } from "next";
import {
  Manrope,
  Noto_Sans_Devanagari,
  Noto_Serif_Devanagari,
  Space_Grotesk,
} from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Script from "next/script";
import { localeToLanguageTag, routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RevealObserver } from "@/components/reveal-observer";
import { ScrollBackground } from "@/components/scroll-background";
import { ThemeProvider } from "@/components/theme-provider";
import { THEME_OVERRIDE_STYLE_ID, THEME_STORAGE_KEY } from "@/lib/theme";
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

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari", "latin"],
  weight: ["400", "500", "600", "700"],
  preload: false,
});

// Editorial serif for hi-Deva display text — variable weight, latin
// subset keeps project names and English terms on-brand.
const serifDeva = Noto_Serif_Devanagari({
  variable: "--font-serif-deva",
  subsets: ["devanagari", "latin"],
  preload: false,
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
          url: "/LightModeFavicon.png",
          type: "image/png",
          media: "(prefers-color-scheme: light)",
        },
        {
          url: "/DarkModeFavicon.png",
          type: "image/png",
          media: "(prefers-color-scheme: dark)",
        },
      ],
    },
    openGraph: {
      siteName: t("name"),
      type: "website",
      locale: locale === "en" ? "en_IN" : "hi_IN",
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

  const htmlLang = localeToLanguageTag(locale);

  return (
    <html
      lang={htmlLang}
      data-scroll-behavior="smooth"
      className={`${grotesk.variable} ${manrope.variable} ${
        locale === "hi-Deva"
          ? `${devanagari.variable} ${serifDeva.variable}`
          : ""
      } h-full antialiased`}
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
      </head>
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <ThemeProvider>
          <NextIntlClientProvider>
            <ScrollBackground />
            <RevealObserver />
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <SiteFooter />
          </NextIntlClientProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
