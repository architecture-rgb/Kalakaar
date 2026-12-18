import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { MediaFigure } from "@/components/media-figure";

/**
 * Turnkey execution — charcoal band with authentic site photography.
 * No statistics, timelines or execution guarantees are claimed; both
 * featured projects are ongoing, which the copy reflects.
 */
export async function Turnkey() {
  const t = await getTranslations("home.turnkey");
  const tMedia = await getTranslations("home.media");
  const tTurnkey = await getTranslations("home.services.items.turnkey");

  return (
    <section
      aria-labelledby="turnkey-heading"
      className="bg-inverse-surface py-20 text-inverse-foreground md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-inverse-foreground/60">
              {t("eyebrow")}
            </p>
            <h2
              id="turnkey-heading"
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
                  <li key={key} className="flex gap-4 text-sm leading-relaxed text-inverse-foreground/75">
                    <span
                      aria-hidden="true"
                      className="mt-[0.6em] h-px w-6 shrink-0 bg-terracotta"
                    />
                    {t(`points.${key}`)}
                  </li>
                ),
              )}
            </ul>
            <div className="mt-10">
              <WhatsAppButton
                variant="inverse"
                label={t("cta")}
                cta="service"
                detail={tTurnkey("name")}
                serviceId="turnkey"
              />
            </div>
          </div>

          <div
            data-reveal
            data-reveal-delay="1"
            className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-6"
          >
            <MediaFigure
              media={media.meeraSite1}
              alt={tMedia(media.meeraSite1.altKey)}
              sizes="(max-width: 640px) 100vw, 30vw"
              imgClassName="w-full"
              fit="natural"
              caption={tMedia("siteCaption")}
              dark
            />
            <MediaFigure
              media={media.mithilaSiteExt5}
              alt={tMedia(media.mithilaSiteExt5.altKey)}
              sizes="(max-width: 640px) 100vw, 30vw"
              imgClassName="w-full translate-y-8 sm:translate-y-14"
              fit="natural"
              caption={tMedia("siteCaption")}
              dark
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
