import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { MediaFigure } from "@/components/media-figure";

/**
 * Turnkey execution — charcoal band with construction/site imagery.
 * No statistics, timelines or execution guarantees are claimed.
 */
export async function Turnkey() {
  const t = await getTranslations("home.turnkey");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="turnkey-heading"
      className="bg-charcoal py-20 text-paper md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-paper/60">
              {t("eyebrow")}
            </p>
            <h2
              id="turnkey-heading"
              className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl"
            >
              {t("title")}
            </h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-paper/80">
              {t("body")}
            </p>
            <ul className="mt-9 flex max-w-xl flex-col gap-4">
              {(["oneTeam", "accountability", "coordination"] as const).map(
                (key) => (
                  <li key={key} className="flex gap-4 text-sm leading-relaxed text-paper/75">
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
              />
            </div>
          </div>

          <div className="grid content-start gap-8 sm:grid-cols-2 lg:col-span-6">
            <MediaFigure
              media={media.turnkeyIitMandi}
              alt={tMedia(media.turnkeyIitMandi.altKey)}
              sizes="(max-width: 640px) 100vw, 30vw"
              imgClassName="aspect-[4/3] w-full"
              caption={tMedia("placeholderCaption")}
              dark
            />
            <MediaFigure
              media={media.turnkeyKolkata}
              alt={tMedia(media.turnkeyKolkata.altKey)}
              sizes="(max-width: 640px) 100vw, 30vw"
              imgClassName="aspect-[3/4] w-full translate-y-8 sm:translate-y-14"
              caption={tMedia("placeholderCaption")}
              dark
            />
          </div>
        </div>
      </Container>
    </section>
  );
}
