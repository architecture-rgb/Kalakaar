import { getTranslations } from "next-intl/server";
import { Container } from "./ui/container";
import { SectionHeading } from "./ui/section-heading";

export async function PlaceholderPage() {
  const t = await getTranslations("placeholder");

  return (
    <Container className="py-16 md:py-24">
      <SectionHeading title={t("title")} description={t("body")} />
    </Container>
  );
}
