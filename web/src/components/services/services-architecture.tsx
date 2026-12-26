import { getTranslations } from "next-intl/server";
import { architectureFigures } from "@/content/services";
import { ServiceDiscipline } from "./service-discipline";

/**
 * Architecture — primary discipline. Exterior photographs and
 * architectural visualisations alongside real project drawings
 * (floor plan, elevation), each labelled by medium.
 */
export async function ServicesArchitecture() {
  const t = await getTranslations("services.architecture");

  const captions = Object.fromEntries(
    architectureFigures.map((fig) => [
      fig.captionKey,
      t(`captions.${fig.captionKey}`),
    ]),
  );

  return (
    <ServiceDiscipline
      sectionId="services-architecture-heading"
      eyebrow={`${t("index")} — ${t("eyebrow")}`}
      title={t("title")}
      body={t("body")}
      bodySecondary={t("bodySecondary")}
      figures={architectureFigures}
      captions={captions}
      sectionClassName="section-backdrop-scrim py-20 md:py-28"
    />
  );
}
