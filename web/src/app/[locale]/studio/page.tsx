import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/seo";
import { StudioHero } from "@/components/studio/studio-hero";
import { StudioArchitect } from "@/components/studio/studio-architect";
import { StudioPhilosophy } from "@/components/studio/studio-philosophy";
import { StudioProcess } from "@/components/studio/studio-process";
import { StudioExecution } from "@/components/studio/studio-execution";
import { StudioClosing } from "@/components/studio/studio-closing";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/studio">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "studio.meta" });
  return {
    title: t("title"),
    description: t("description"),
    alternates: localeAlternates(locale, "/studio"),
  };
}

export default async function StudioPage({
  params,
}: PageProps<"/[locale]/studio">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);

  return (
    <>
      <StudioHero />
      <StudioArchitect />
      <StudioPhilosophy />
      <StudioProcess />
      <StudioExecution />
      <StudioClosing />
    </>
  );
}
