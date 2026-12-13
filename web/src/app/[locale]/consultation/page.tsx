import { setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { PlaceholderPage } from "@/components/placeholder-page";

export default async function ConsultationPage({
  params,
}: PageProps<"/[locale]/consultation">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  return <PlaceholderPage />;
}
