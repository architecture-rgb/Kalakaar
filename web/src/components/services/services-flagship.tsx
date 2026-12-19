import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { flagshipFigures } from "@/content/services";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { MediaFigure } from "@/components/media-figure";

/**
 * Flagship — Turnkey Solutions. The strongest treatment on the page:
 * charcoal band, staggered documentary site photography. No timelines,
 * statistics or execution guarantees are claimed.
 */
export async function ServicesFlagship() {
  const t = await getTranslations("services.flagship");
  const tMedia = await getTranslations("home.media");
  const tTurnkey = await getTranslations("home.services.items.turnkey");

  return (
    <section
      aria-labelledby="services-flagship-heading"
      className="bg-inverse-surface py-20 text-inverse-foreground md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:col-span-5">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
              {t("eyebrow")}
            </p>
            <h2
              id="services-flagship-heading"
              className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl"
            >
              {t("title")}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-inverse-foreground/80">
              {t("body")}
            </p>
            <ul className="mt-9 flex max-w-xl flex-col gap-4">
              {(["oneTeam", "accountability", "coordination"] as const).map(
                (key) => (
                  <li
                    key={key}
                    className="flex gap-4 text-sm leading-relaxed text-inverse-foreground/75"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] h-px w-6 shrink-0 bg-terracotta"
                    />
                    {t(`points.${key}`)}
                  </li>
                ),
              )}
            </ul>
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <WhatsAppButton
                variant="inverse"
                label={t("ctaWhatsApp")}
                cta="service"
                detail={tTurnkey("name")}
                serviceId="turnkey"
              />
              <Link
                href="/projects"
                className="inline-flex items-center gap-2 border border-inverse-foreground/40 px-6 py-3 text-sm font-medium text-inverse-foreground transition-colors duration-200 hover:border-inverse-foreground hover:bg-inverse-foreground/10"
              >
                {t("projectsLink")}
              </Link>
            </div>
          </div>

          <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-7">
            {flagshipFigures.map((fig, i) => {
              const item = media[fig.media];
              // Portrait site photos crop into an editorial frame so a
              // single figure cannot dominate the band (see needs rows).
              const portrait = item.aspect < 0.85;
              return (
                <MediaFigure
                  key={item.src}
                  media={item}
                  alt={tMedia(item.altKey)}
                  sizes="(max-width: 640px) 100vw, 35vw"
                  imgClassName={`w-full ${fig.offset} ${portrait ? "aspect-[4/3]" : ""}`}
                  fit={portrait ? "cover" : "natural"}
                  caption={t(`captions.${fig.captionKey}`)}
                  dark
                  revealDelay={(i % 4) + 1}
                />
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
