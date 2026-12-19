import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { ConsultationForm } from "./consultation-form";

/**
 * Enquiry section — "Tell us about your project." Hosts the client
 * form component; the section chrome stays server-rendered.
 */
export async function ConsultationEnquiry() {
  const t = await getTranslations("consultation.formSection");

  return (
    <section
      aria-labelledby="consultation-form-heading"
      className="section-backdrop-scrim py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div className="lg:col-span-4">
            <SectionHeading
              eyebrow={t("eyebrow")}
              title={
                <span id="consultation-form-heading">{t("title")}</span>
              }
              description={t("body")}
            />
          </div>
          <div
            data-reveal
            data-reveal-delay="1"
            className="lg:col-span-7 lg:col-start-6"
          >
            <ConsultationForm />
          </div>
        </div>
      </Container>
    </section>
  );
}
