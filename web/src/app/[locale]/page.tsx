import { getTranslations, setRequestLocale } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/whatsapp-button";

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
    <Container className="flex flex-col gap-10 py-16 md:py-28">
      <p className="text-xs font-medium uppercase tracking-[0.25em] text-charcoal/60">
        {tSite("architect")}
      </p>
      <h1 className="max-w-3xl font-display text-5xl font-medium leading-[1.05] tracking-tight md:text-7xl">
        {t("heading")}
      </h1>
      <p className="max-w-xl text-lg leading-relaxed text-charcoal/75">
        {t("subheading")}
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <ButtonLink href="/projects">{t("ctaProjects")}</ButtonLink>
        <ButtonLink href="/contact" variant="secondary">
          {t("ctaContact")}
        </ButtonLink>
        <WhatsAppButton variant="secondary" />
      </div>
    </Container>
  );
}
