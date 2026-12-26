import { getTranslations } from "next-intl/server";
import { interiorFigures } from "@/content/services";
import { ServiceDiscipline } from "./service-discipline";

/**
 * Interior Design — primary discipline. Interior photographs and
 * interior visualisations shown side by side, each labelled so
 * renders are never mistaken for built interiors.
 */
export async function ServicesInteriors() {
  const t = await getTranslations("services.interiors");

  const captions = Object.fromEntries(
    interiorFigures.map((fig) => [
      fig.captionKey,
      t(`captions.${fig.captionKey}`),
    ]),
  );

  return (
    <ServiceDiscipline
      sectionId="services-interiors-heading"
      eyebrow={`${t("index")} — ${t("eyebrow")}`}
      title={t("title")}
      body={t("body")}
      bodySecondary={t("bodySecondary")}
      figures={interiorFigures}
      captions={captions}
      sectionClassName="section-glass-scrim border-y border-charcoal/10 bg-background-secondary py-20 md:py-28"
    />
  );
}
