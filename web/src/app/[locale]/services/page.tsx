import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/seo";
import { ServicesHero } from "@/components/services/services-hero";
import { ServicesFlagship } from "@/components/services/services-flagship";
import { ServicesArchitecture } from "@/components/services/services-architecture";
import { ServicesInteriors } from "@/components/services/services-interiors";
import { ServicesSupporting } from "@/components/services/services-supporting";
import { ServicesClosing } from "@/components/services/services-closing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/services">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "services.meta" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates(locale, "/services"),
  };
}

export default async function ServicesPage({
  params,
}: PageProps<"/[locale]/services">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <>
      <ServicesHero />
      <ServicesFlagship />
      <ServicesArchitecture />
      <ServicesInteriors />
      <ServicesSupporting />
      <ServicesClosing />
    </>
  );
}
