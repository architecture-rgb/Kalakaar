import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { localeAlternates } from "@/lib/seo";
import { Hero } from "@/components/home/hero";
import { SelectedWork } from "@/components/home/selected-work";
import { Interiors } from "@/components/home/interiors";
import { DesignExecution } from "@/components/home/design-execution";
import { Philosophy } from "@/components/home/philosophy";
import { Services } from "@/components/home/services";
import { Architect } from "@/components/home/architect";
import { Turnkey } from "@/components/home/turnkey";
import { ClosingCta } from "@/components/home/closing-cta";
import { ProcessReveal } from "@/components/home/process-reveal";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return { alternates: localeAlternates(locale, "") };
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
      <SelectedWork />
      <Interiors />
      <DesignExecution />
      <Philosophy />
      <Services />
      <Architect />
      <Turnkey />
      {/* Disabled until a verified sketch/render/built triplet of one
          project exists — see docs/CLIENT-DATA.md. */}
      <ProcessReveal />
      <ClosingCta />
    </>
  );
}
