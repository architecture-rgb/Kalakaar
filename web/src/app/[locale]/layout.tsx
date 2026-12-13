import type { Metadata } from "next";
import { Cormorant_Garamond, Manrope, Noto_Sans_Devanagari } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Script from "next/script";
import { localeToLanguageTag, routing } from "@/i18n/routing";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RevealObserver } from "@/components/reveal-observer";
import { ThemeProvider } from "@/components/theme-provider";
import "../globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const devanagari = Noto_Sans_Devanagari({
  variable: "--font-devanagari",
  subsets: ["devanagari"],
  weight: ["400", "500", "600", "700"],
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
      data-theme="system"
      suppressHydrationWarning
      className={`${cormorant.variable} ${manrope.variable} ${
        locale === "hi-Deva" ? devanagari.variable : ""
      } h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background font-sans text-foreground">
        <Script id="theme-init" strategy="beforeInteractive">
          {`try {
  var savedTheme = window.localStorage.getItem("kalakaar-theme");
  document.documentElement.dataset.theme =
    savedTheme === "light" || savedTheme === "dark" ? savedTheme : "system";
} catch (error) {
  console.error("Could not read the saved theme preference.", error);
  document.documentElement.dataset.theme = "system";
}`}
        </Script>
        <ThemeProvider>
          <NextIntlClientProvider>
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
