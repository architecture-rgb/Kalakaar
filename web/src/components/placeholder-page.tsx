import { getTranslations } from "next-intl/server";

export async function PlaceholderPage() {
  const t = await getTranslations("placeholder");

  return (
    <section className="mx-auto flex max-w-3xl flex-col gap-6 px-5 py-16 md:px-8 md:py-24">
      <h1 className="font-display text-4xl font-medium tracking-tight md:text-5xl">
        {t("title")}
      </h1>
      <p className="text-lg leading-relaxed text-charcoal/75">{t("body")}</p>
    </section>
  );
}
