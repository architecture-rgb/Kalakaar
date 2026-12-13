import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { siteConfig } from "@/config/site";

export default async function HomePage({
  params,
}: PageProps<"/[locale]">) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  setRequestLocale(locale);
  const t = await getTranslations("home");
  const tSite = await getTranslations("site");

  return (
    <section className="mx-auto flex max-w-6xl flex-col gap-10 px-5 py-16 md:px-8 md:py-24">
      <p className="text-sm font-medium uppercase tracking-[0.2em] text-charcoal/60">
        {tSite("architect")}
      </p>
      <h1 className="max-w-3xl font-display text-5xl font-medium leading-[1.05] tracking-tight md:text-7xl">
        {t("heading")}
      </h1>
      <p className="max-w-xl text-lg leading-relaxed text-charcoal/75">
        {t("subheading")}
      </p>
      <div className="flex flex-wrap gap-4">
        <Link
          href="/projects"
          className="rounded-full bg-charcoal px-6 py-3 text-sm font-medium text-paper transition-colors hover:bg-charcoal/85"
        >
          {t("ctaProjects")}
        </Link>
        <Link
          href="/contact"
          className="rounded-full border border-charcoal/30 px-6 py-3 text-sm font-medium text-charcoal transition-colors hover:border-charcoal"
        >
          {t("ctaContact")}
        </Link>
      </div>
      {siteConfig.contact.whatsappNumber && (
        <p className="text-sm text-charcoal/60">
          WhatsApp: {siteConfig.contact.whatsappNumber}
        </p>
      )}
    </section>
  );
}
