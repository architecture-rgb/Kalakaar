import type { Metadata } from "next";
import { setRequestLocale, getTranslations } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { localeAlternates, siteOpenGraph } from "@/lib/seo";
import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { Needs } from "@/components/home/needs";
import { Approach } from "@/components/home/approach";
import { Services } from "@/components/home/services";
import { Journey } from "@/components/home/journey";
import { Visit } from "@/components/home/visit";
import { ClosingCta } from "@/components/home/closing-cta";
import { ProcessReveal } from "@/components/home/process-reveal";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "home.meta" });
  const ts = await getTranslations({ locale, namespace: "site" });
  const alternates = localeAlternates(locale, "");
  const canonical =
    typeof alternates?.canonical === "string"
      ? alternates.canonical
      : undefined;
  return {
    title: t("title"),
    description: t("description"),
    alternates,
    openGraph: siteOpenGraph(ts("name"), ts("ogImageAlt"), canonical),
  };
}

export default async function HomePage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <>
      <Hero />
      {/* Remaining homepage sections share one gentle first-load fade;
          per-section scroll reveals inside are unchanged. */}
      <div className="home-rest">
        <SelectedWork />
        <Needs />
        <Approach />
        <Services />
        <Journey />
        {/* Disabled until a verified sketch/render/built triplet of one
            project exists — see docs/CLIENT-DATA.md. */}
        <ProcessReveal />
        <Visit />
        <ClosingCta />
      </div>
    </>
  );
}
