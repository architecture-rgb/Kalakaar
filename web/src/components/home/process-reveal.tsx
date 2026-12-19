"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import type { MediaItem } from "@/content/media";
import { processRevealEnabled } from "@/content/home";
import { Container } from "@/components/ui/container";

/**
 * Signature "sketch → render → built" scroll sequence.
 *
 * A tall scroll track with a sticky stage; a passive scroll listener
 * maps scroll progress to stage opacity — normal scrolling is never
 * intercepted (no scroll hijacking) and touch devices work unchanged.
 * `prefers-reduced-motion` skips the effect entirely and shows the
 * static three-image fallback instead.
 *
 * DISABLED by default (`processRevealEnabled` in src/content/home.ts`):
 * enable only with three verified images of the SAME project — sketch,
 * render and built photo. See docs/CLIENT-DATA.md.
 */
export function ProcessReveal({
  sketch,
  render,
  built,
  projectLabel,
}: {
  sketch?: MediaItem;
  render?: MediaItem;
  built?: MediaItem;
  /** Localized project name shown as the section label. */
  projectLabel?: string;
}) {
  const t = useTranslations("home.process");
  const tMedia = useTranslations("home.media");
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!processRevealEnabled) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const track = trackRef.current;
    const stage = stageRef.current;
    if (!track || !stage) return;

    const frames = Array.from(
      stage.querySelectorAll<HTMLElement>("[data-stage]"),
    );
    track.dataset.active = "true";
    let raf = 0;

    const update = () => {
      raf = 0;
      const rect = track.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      // Stage i owns [i/3, (i+1)/3) of the scroll with a crossfade band.
      // with a 15% crossfade band at each boundary.
      const band = 0.15;
      frames.forEach((frame, i) => {
        const start = i / 3;
        const end = (i + 1) / 3;
        let o = 1;
        if (progress < start - band) o = 0;
        else if (progress < start) o = (progress - (start - band)) / band;
        else if (progress > end) o = Math.max(0, 1 - (progress - end) / band);
        frame.style.opacity = String(o);
        frame.style.visibility = o <= 0.01 ? "hidden" : "visible";
        frame.style.pointerEvents = o > 0.5 ? "auto" : "none";
      });
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      delete track.dataset.active;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  if (!processRevealEnabled || !sketch || !render || !built || !projectLabel) {
    return null;
  }

  const stages = [
    { media: sketch, label: t("sketch") },
    { media: render, label: t("render") },
    { media: built, label: t("built") },
  ];

  const frame = (stage: (typeof stages)[number], i: number, large: boolean) => (
    <figure data-stage={i} className={large ? "process-frame absolute inset-0" : ""}>
      <div className={`relative w-full overflow-hidden bg-stone/25 ${large ? "h-[55vh] md:h-[65vh]" : "aspect-[4/3]"}`}>
        <Image
          src={stage.media.src}
          alt={tMedia(stage.media.altKey)}
          fill
          sizes={large ? "(max-width: 1024px) 100vw, 80vw" : "(max-width: 640px) 100vw, 30vw"}
          className={`object-cover${
            (stage.media.mediaKind === "photo" ||
              stage.media.mediaKind === "render") &&
            stage.media.visualClass !== "portrait"
              ? " project-imagery"
              : ""
          }`}
        />
        {stage.media.placeholder && (
          <span className="absolute bottom-2.5 left-2.5 max-w-[calc(100%-1.25rem)] bg-inverse-surface/85 px-2 py-1 text-[0.65rem] font-semibold uppercase leading-tight tracking-[0.12em] text-inverse-foreground">
            {tMedia("disclosure")}
          </span>
        )}
      </div>
      <figcaption className="mt-3 flex items-baseline justify-between text-[0.7rem] uppercase tracking-[0.18em] text-charcoal/60">
        <span>
          {String(i + 1).padStart(2, "0")} — {stage.label}
        </span>
        <span>{stage.media.mediaKind}</span>
      </figcaption>
    </figure>
  );

  return (
    <section aria-label={projectLabel} className="section-backdrop-scrim py-10 md:py-16">
      <Container>
        <p className="mb-6 text-xs font-medium uppercase tracking-[0.25em] text-charcoal/60">
          {t("eyebrow")} — {projectLabel}
        </p>

        {/* Scroll-driven stage (hidden for reduced motion via CSS) */}
        <div ref={trackRef} className="process-track relative h-[320vh]">
          <div ref={stageRef} className="sticky top-24">
            {stages.map((stage, i) => frame(stage, i, true))}
          </div>
        </div>

        {/* Static fallback: shown when reduced motion or JS disabled */}
        <ol className="process-fallback mt-10 grid gap-10 sm:grid-cols-3">
          {stages.map((stage, i) => (
            <li key={stage.label}>{frame(stage, i, false)}</li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
