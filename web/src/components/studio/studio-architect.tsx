import { getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { media } from "@/content/media";
import { Container } from "@/components/ui/container";
import { MediaFigure } from "@/components/media-figure";
import { SocialLinks } from "@/components/social-links";

/**
 * The Architect — portrait plus only client-verified facts
 * (name, designation, education, base). No invented biography,
 * awards or experience claims.
 */
export async function StudioArchitect() {
  const t = await getTranslations("studio.architect");
  const tMedia = await getTranslations("home.media");

  return (
    <section
      aria-labelledby="studio-architect-heading"
      className="section-glass-scrim border-b border-charcoal/10 bg-background-secondary py-20 md:py-28"
    >
      <Container>
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-20">
          <div data-reveal className="lg:col-span-4">
            <MediaFigure
              media={media.architectPortrait}
              alt={tMedia(media.architectPortrait.altKey)}
              sizes="(max-width: 1024px) 100vw, 33vw"
              imgClassName="aspect-[4/5] w-full border border-charcoal/15"
              objectPosition="center 25%"
              caption={t("imageCaption")}
              imageReveal
            />
          </div>

          <div
            data-reveal
            data-reveal-delay="1"
            className="flex flex-col justify-center lg:col-span-7 lg:col-start-6"
          >
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-charcoal/60">
              {t("eyebrow")}
            </p>
            <h2
              id="studio-architect-heading"
              className="mt-4 font-display text-4xl font-medium leading-tight tracking-tight text-charcoal md:text-5xl"
            >
              {t("name")}
            </h2>
            <p className="mt-2 text-sm font-medium uppercase tracking-[0.18em] text-charcoal/60">
              {t("role")}
            </p>

            <p className="mt-7 max-w-xl font-display text-xl font-medium leading-snug text-charcoal md:text-2xl">
              {t("bio")}
            </p>

            <dl className="mt-10 grid max-w-xl gap-x-10 gap-y-5 border-t border-charcoal/15 pt-6 sm:grid-cols-3">
              {(["education", "basedIn", "practice"] as const).map((key) => (
                <div key={key}>
                  <dt className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                    {t(`facts.${key}.label`)}
                  </dt>
                  <dd className="mt-1.5 text-sm leading-relaxed text-charcoal/80">
                    {key === "basedIn"
                      ? siteConfig.studio.address
                      : t(`facts.${key}.value`)}
                  </dd>
                </div>
              ))}
            </dl>

            <nav aria-label={t("profiles")} className="mt-8 max-w-xl">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                {t("profiles")}
              </p>
              <SocialLinks
                links={siteConfig.social.founder}
                className="mt-3"
              />
            </nav>

            <div className="mt-10 max-w-xl border-l-2 border-terracotta/60 pl-5">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-charcoal/50">
                {t("perspectiveLabel")}
              </p>
              <p className="mt-2 text-base leading-relaxed text-charcoal/75">
                {t("perspective")}
              </p>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
