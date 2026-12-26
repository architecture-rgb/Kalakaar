import { getTranslations } from "next-intl/server";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";

/**
 * Design approach — the "dramatic" charcoal chapter. A typography-led
 * value statement ("a space should work for the people who use it"),
 * the idea → drawings → space sequence, and documentary site
 * photographs as evidence that design continues onto the site.
 * Geometric detail stays restrained: hairline rules and plus marks.
 */
export async function Approach() {
  const t = await getTranslations("home.approach");
  const tSteps = await getTranslations("home.philosophy");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="approach-heading"
      className="bg-inverse-surface py-14 text-inverse-foreground md:py-20"
    >
      <Container>
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div data-reveal className="lg:col-span-6">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-inverse-foreground-secondary">
              {t("eyebrow")}
            </p>
            <h2
              id="approach-heading"
              className="mt-5 font-display text-[clamp(2.1rem,4.2vw,3.6rem)] font-medium leading-[1.05] tracking-tight"
            >
              {t("title")}
            </h2>
            <p className="mt-7 max-w-lg text-base leading-relaxed text-inverse-foreground-secondary">
              {t("body")}
            </p>

            <dl className="mt-8 grid max-w-lg grid-cols-3 gap-6 border-t border-inverse-foreground/15 pt-6">
              {(["idea", "drawing", "space"] as const).map((key) => (
                <div key={key}>
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-inverse-foreground-secondary">
                    {tSteps(`steps.${key}.label`)}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-inverse-foreground/75">
                    {tSteps(`steps.${key}.text`)}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div
            data-reveal
            data-reveal-delay="1"
            className="relative lg:col-span-6"
          >
            <span
              aria-hidden="true"
              className="absolute -left-3 -top-3 hidden text-xl text-terracotta lg:block"
            >
              +
            </span>
            <div className="grid grid-cols-2 gap-4 sm:gap-6">
              {(
                [
                  media.mithilaSiteInt3,
                  media.meeraSite7,
                  media.mithilaSiteExt2,
                  media.meeraSite1,
                ] as const
              ).map((siteMedia, i) => (
                <MediaFigure
                  key={siteMedia.src}
                  media={siteMedia}
                  alt={tMedia(siteMedia.altKey)}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 45vw, 26vw"
                  imgClassName="aspect-[4/3] w-full border border-inverse-foreground/15"
                  fit="cover"
                  caption={tMedia("siteCaption")}
                  dark
                  maskReveal
                  maskRevealDelay={i + 1}
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
