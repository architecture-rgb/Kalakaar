import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { media } from "@/content/media";
import { projects, type ProjectId } from "@/content/projects";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { MediaFigure } from "@/components/media-figure";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/whatsapp-button";

/** Type / location / status rows shared by every index entry. */
function MetaList({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="mt-6 flex flex-col gap-2 text-sm">
      {rows.map((row, i) => (
        <div
          key={row.label}
          className={`flex justify-between gap-4 ${
            i === 0 ? "border-t border-charcoal/10 pt-3" : ""
          }`}
        >
          <dt className="uppercase tracking-[0.14em] text-charcoal/50">
            {row.label}
          </dt>
          <dd className="text-right text-charcoal/80">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Underlined "View project →" affordance — the whole entry is the link. */
function ViewProject({ label }: { label: string }) {
  return (
    <span className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-charcoal underline decoration-charcoal/30 underline-offset-4 transition-colors group-hover:decoration-charcoal">
      {label}
      <span
        aria-hidden="true"
        className="motion-safe:transition-transform duration-200 motion-safe:group-hover:translate-x-1"
      >
        →
      </span>
    </span>
  );
}

/**
 * Projects index — a curated editorial index, not a card grid.
 *
 * - Intro: one H1, description and a scope note beside it.
 * - Three deliberately different compositions: Aranya is a wide
 *   poster entry, Meera is the richest two-image feature (it has the
 *   strongest documented coverage), Mithila is text-led with its
 *   render framed and explicitly labelled as a visualisation.
 * - Closing enquiry block routes to consultation and WhatsApp.
 * All copy and media come from the existing content layer; only
 * published, verified project facts are shown.
 */
export async function ProjectIndex() {
  const t = await getTranslations("projects.index");
  const tAranya = await getTranslations("projects.aranya");
  const tMeera = await getTranslations("projects.meera");
  const tMithila = await getTranslations("projects.mithila");
  const tMedia = await getTranslations("home.media");
  const projectT = {
    aranya: tAranya,
    meera: tMeera,
    mithila: tMithila,
  } as const;

  const metaRows = (id: ProjectId) => {
    const pt = projectT[id];
    return [
      { label: t("categoryLabel"), value: pt("category") },
      { label: t("locationLabel"), value: pt("location") },
      { label: t("statusLabel"), value: pt("status") },
    ];
  };

  const aranya = projects.find((p) => p.id === "aranya")!;
  const meera = projects.find((p) => p.id === "meera")!;
  const mithila = projects.find((p) => p.id === "mithila")!;

  return (
    <>
      {/* A — editorial introduction */}
      <section className="section-backdrop-scrim pb-16 pt-14 md:pb-24 md:pt-20">
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <SectionHeading
                eyebrow={t("eyebrow")}
                title={<span>{t("title")}</span>}
                level={1}
              />
            </div>
            <div
              data-reveal
              data-reveal-delay="1"
              className="lg:col-span-5 lg:pb-3"
            >
              <p className="max-w-xl text-base leading-relaxed text-charcoal/75 md:text-lg">
                {t("description")}
              </p>
              <p className="mt-6 max-w-xl border-l-2 border-terracotta/70 pl-5 text-sm leading-relaxed text-charcoal/65">
                {t("scopeNote")}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* B — selected projects */}
      <section aria-label={t("eyebrow")} className="section-backdrop-scrim pb-24 md:pb-32">
        <Container>
          <div className="flex flex-col gap-24 md:gap-32">
            {/* Aranya — poster entry: category line, wide lead
                photograph, oversized title, meta column below. */}
            <article
              data-reveal
              className="border-t border-charcoal/15 pt-10 md:pt-14"
            >
              <Link
                href={`/projects/${aranya.slug}`}
                className="group grid gap-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-10"
              >
                <div className="flex items-baseline justify-between gap-6 lg:col-span-12">
                  <p className="font-display text-lg font-medium text-accent-ink">
                    01
                  </p>
                  <p className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/55">
                    {projectT.aranya("category")}
                  </p>
                </div>
                <div className="lg:col-span-12">
                  <MediaFigure
                    media={media.aranyaExt2}
                    alt={tMedia(media.aranyaExt2.altKey)}
                    sizes="(max-width: 1024px) 100vw, 92vw"
                    priority
                    imgClassName="aspect-[16/10] w-full"
                    imageReveal
                    hoverScale
                  />
                </div>
                <div className="lg:col-span-7">
                  <h2 className="font-display text-4xl font-medium leading-tight tracking-tight text-charcoal transition-colors duration-200 group-hover:text-terracotta md:text-6xl">
                    {projectT.aranya("name")}
                  </h2>
                  <p className="mt-5 max-w-xl text-base leading-relaxed text-charcoal/75">
                    {projectT.aranya("description")}
                  </p>
                </div>
                <div className="lg:col-span-4 lg:col-start-9">
                  <MetaList rows={metaRows("aranya")} />
                  <ViewProject label={t("viewProject")} />
                </div>
              </Link>
            </article>

            {/* Meera — feature entry: quiet meta column beside a
                two-image composition (exterior + interior detail). */}
            <article
              data-reveal
              data-reveal-delay="1"
              className="border-t border-charcoal/15 pt-10 md:pt-14"
            >
              <Link
                href={`/projects/${meera.slug}`}
                className="group grid gap-10 lg:grid-cols-12 lg:gap-x-12"
              >
                <div className="lg:col-span-4 lg:row-start-1">
                  <p className="font-display text-lg font-medium text-accent-ink">
                    02
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-charcoal transition-colors duration-200 group-hover:text-terracotta md:text-4xl">
                    {projectT.meera("name")}
                  </h2>
                </div>
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-8 lg:col-span-8 lg:col-start-5 lg:row-span-2">
                  <MediaFigure
                    media={media.meeraExt1}
                    alt={tMedia(media.meeraExt1.altKey)}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 58vw, 46vw"
                    imgClassName="w-full"
                    fit="natural"
                    imageReveal
                    hoverScale
                    className="sm:w-[62%]"
                  />
                  <MediaFigure
                    media={media.meeraInt1}
                    alt={tMedia(media.meeraInt1.altKey)}
                    sizes="(max-width: 640px) 0vw, (max-width: 1024px) 28vw, 24vw"
                    imgClassName="w-full"
                    fit="natural"
                    imageReveal
                    imageRevealDelay={2}
                    hoverScale
                    className="hidden sm:block sm:w-[34%] lg:mt-14"
                  />
                </div>
                <div className="lg:col-span-4 lg:row-start-2">
                  <p className="max-w-sm text-sm leading-relaxed text-charcoal/75">
                    {projectT.meera("description")}
                  </p>
                  <MetaList rows={metaRows("meera")} />
                  <ViewProject label={t("viewProject")} />
                </div>
              </Link>
            </article>

            {/* Mithila — visualisation entry: framed render beside a
                text-led column; the viz classification is stated in
                words, not just the image badge. */}
            <article
              data-reveal
              data-reveal-delay="2"
              className="border-t border-charcoal/15 pt-10 md:pt-14"
            >
              <Link
                href={`/projects/${mithila.slug}`}
                className="group grid gap-10 lg:grid-cols-12 lg:gap-x-12"
              >
                <div className="lg:col-span-6 lg:col-start-7 lg:row-start-1">
                  <p className="font-display text-lg font-medium text-accent-ink">
                    03
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-medium leading-tight text-charcoal transition-colors duration-200 group-hover:text-terracotta md:text-4xl">
                    {projectT.mithila("name")}
                  </h2>
                </div>
                <div className="lg:col-span-5 lg:row-start-1 lg:row-span-2">
                  <MediaFigure
                    media={media.mithilaExt1}
                    alt={tMedia(media.mithilaExt1.altKey)}
                    sizes="(max-width: 1024px) 100vw, 40vw"
                    imgClassName="w-full border border-border"
                    fit="natural"
                    imageReveal
                    hoverScale
                  />
                  <p className="mt-3 max-w-sm text-xs leading-relaxed text-charcoal/60">
                    {t("vizNote")}
                  </p>
                </div>
                <div className="lg:col-span-6 lg:col-start-7 lg:row-start-2">
                  <p className="max-w-md text-sm leading-relaxed text-charcoal/75">
                    {projectT.mithila("description")}
                  </p>
                  <MetaList rows={metaRows("mithila")} />
                  <ViewProject label={t("viewProject")} />
                </div>
              </Link>
            </article>
          </div>
        </Container>
      </section>

      {/* C — closing enquiry */}
      <section
        aria-labelledby="projects-index-closing"
        className="bg-inverse-surface py-20 text-inverse-foreground md:py-28"
      >
        <Container>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end lg:gap-16">
            <div className="lg:col-span-8" data-reveal>
              <p className="text-[0.7rem] font-semibold uppercase tracking-[0.24em] text-inverse-foreground-secondary">
                {t("closing.eyebrow")}
              </p>
              <h2
                id="projects-index-closing"
                className="mt-5 font-display text-4xl font-medium leading-tight tracking-tight md:text-5xl"
              >
                {t("closing.title")}
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-inverse-foreground-secondary">
                {t("closing.body")}
              </p>
            </div>
            <div
              data-reveal
              data-reveal-delay="2"
              className="flex flex-wrap items-center gap-4 lg:col-span-4"
            >
              <ButtonLink href="/consultation" variant="primary">
                {t("closing.ctaProject")}
              </ButtonLink>
              <WhatsAppButton
                variant="inverse"
                label={t("closing.ctaWhatsApp")}
              />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
