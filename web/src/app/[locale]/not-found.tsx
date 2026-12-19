import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <section className="section-backdrop-scrim mx-auto flex max-w-3xl flex-col gap-6 px-5 py-16 md:px-8 md:py-24">
      <h1 className="font-display text-4xl font-medium tracking-tight md:text-5xl">
        {t("title")}
      </h1>
      <p className="text-lg leading-relaxed text-charcoal/75">{t("body")}</p>
      <Link href="/" className="text-sm font-medium underline underline-offset-4">
        ← {t("home")}
      </Link>
    </section>
  );
}
