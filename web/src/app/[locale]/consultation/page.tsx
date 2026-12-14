import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/seo";
import { ConsultationHero } from "@/components/consultation/consultation-hero";
import { ConsultationEnquiry } from "@/components/consultation/consultation-enquiry";
import { ConsultationNext } from "@/components/consultation/consultation-next";
import { ConsultationStudio } from "@/components/consultation/consultation-studio";
import { ConsultationClosing } from "@/components/consultation/consultation-closing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/consultation">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "consultation.meta" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates(locale, "/consultation"),
  };
}

export default async function ConsultationPage({
  params,
}: PageProps<"/[locale]/consultation">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <>
      <ConsultationHero />
      <ConsultationEnquiry />
      <ConsultationNext />
      <ConsultationStudio />
      <ConsultationClosing />
    </>
  );
}
