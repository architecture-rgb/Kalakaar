"use client";

import { useEffect, useRef, useState } from "react";
import type {
  CSSProperties,
  KeyboardEvent,
  MouseEvent,
  PointerEvent,
} from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import type { MediaItem } from "@/content/media";

const CHIP =
  "absolute px-2 py-1 text-[0.6rem] font-semibold uppercase leading-tight tracking-[0.14em] bg-media-chip text-charcoal";

/**
 * Design study — two views of the same project resolve into each
 * other (currently: Mithila Torana architectural visualisation ↔
 * site photograph).
 *
 * - Scroll-scrubbed: as the figure travels into the viewport a wipe edge
 *   progressively reveals the `reveal` image (base → half reveal).
 * - Draggable divider (pointer events, mouse + touch) lets the visitor
 *   compare both states; keyboard arrows adjust it too. Once the visitor
 *   takes control, scroll no longer moves the wipe.
 * - No-JS / reduced-motion: a static 50/50 compare split, both images
 *   visible immediately with their classification chips.
 * - No animation loop: scroll is read on demand via a throttled rAF;
 *   wipe position lives in a CSS custom property.
 */
export function DesignStudy({
  base,
  reveal,
  baseAlt,
  revealAlt,
  sizes,
  className = "",
  compareLabel,
}: {
  base: MediaItem;
  reveal: MediaItem;
  baseAlt: string;
  revealAlt: string;
  sizes: string;
  className?: string;
  /** Slider aria-label; defaults to the Mithila render↔photo wording. */
  compareLabel?: string;
}) {
  const tLabels = useTranslations("home.labels");
  const tStudy = useTranslations("home.work.study");
  // Classification chips come from each image's manifest visualClass so
  // renders/photos are never mislabeled; "portrait" has no chip label.
  const chipFor = (m: MediaItem) =>
    m.visualClass && m.visualClass !== "portrait"
      ? tLabels(m.visualClass as "archViz" | "intViz" | "projectPhoto" | "sitePhoto" | "drawing")
      : null;
  const baseChip = chipFor(base);
  const revealChip = chipFor(reveal);
  const frameRef = useRef<HTMLDivElement>(null);
  const gripRef = useRef<HTMLSpanElement>(null);
  const wipeRef = useRef(0.5);
  const interactiveRef = useRef(false);
  const userControlledRef = useRef(false);
  const draggingRef = useRef(false);
  const suppressClickRef = useRef(false);
  const [interactive, setInteractive] = useState(false);

  const applyWipe = (value: number) => {
    const clamped = Math.min(1, Math.max(0, value));
    wipeRef.current = clamped;
    frameRef.current?.style.setProperty("--study-wipe", clamped.toFixed(4));
    gripRef.current?.setAttribute(
      "aria-valuenow",
      String(Math.round(clamped * 100)),
    );
  };

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduceMotion || !("IntersectionObserver" in window)) {
      applyWipe(0.5);
      return;
    }

    interactiveRef.current = true;
    const readyRaf = requestAnimationFrame(() => setInteractive(true));

    let raf = 0;
    const update = () => {
      raf = 0;
      if (userControlledRef.current || draggingRef.current) return;
      const rect = frame.getBoundingClientRect();
      const vh = window.innerHeight;
      // Wipe runs 0 → 0.5 while the figure's top travels from 90% to 45%
      // of the viewport height, then holds for the visitor to drag.
      const progress = Math.min(
        1,
        Math.max(0, (vh * 0.9 - rect.top) / (vh * 0.45)),
      );
      applyWipe(progress * 0.5);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(readyRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const wipeFromClientX = (clientX: number) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    applyWipe((clientX - rect.left) / rect.width);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!interactiveRef.current) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    draggingRef.current = true;
    suppressClickRef.current = false;
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || !interactiveRef.current) return;
    suppressClickRef.current = true;
    userControlledRef.current = true;
    wipeFromClientX(event.clientX);
  };

  const endDrag = () => {
    draggingRef.current = false;
  };

  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    // The study sits inside the project link — a drag must not navigate.
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
    }
  };

  const onKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
    if (!interactiveRef.current) return;
    const step = event.shiftKey ? 0.1 : 0.04;
    let value = wipeRef.current;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      value -= step;
    } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      value += step;
    } else if (event.key === "Home") {
      value = 0;
    } else if (event.key === "End") {
      value = 1;
    } else {
      return;
    }
    event.preventDefault();
    userControlledRef.current = true;
    applyWipe(value);
  };

  return (
    <figure className={className} data-design-study>
      <div
        ref={frameRef}
        className="media-figure-image relative aspect-[16/10] w-full touch-pan-y select-none overflow-hidden bg-stone/25"
        style={{ "--study-wipe": "0.5" } as CSSProperties}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
      >
        {/* Base layer — fully rendered beneath the wipe; visible on
            the right of the divider. */}
        <div className="absolute inset-0">
          <Image
            src={base.src}
            alt={baseAlt}
            fill
            sizes={sizes}
            draggable={false}
            className="object-cover"
            style={{ objectFit: "cover", objectPosition: "center" }}
          />
          {baseChip && (
            <span className={`${CHIP} right-2.5 top-2.5`}>{baseChip}</span>
          )}
        </div>

        {/* Reveal layer — revealed left→right by --study-wipe; visible
            on the left of the divider. */}
        <div
          className="absolute inset-0"
          style={{
            clipPath:
              "inset(0 calc((1 - var(--study-wipe, 0.5)) * 100%) 0 0)",
          }}
        >
          <Image
            src={reveal.src}
            alt={revealAlt}
            fill
            sizes={sizes}
            draggable={false}
            className="object-cover"
            style={{ objectFit: "cover", objectPosition: "center" }}
          />
          {revealChip && (
            <span className={`${CHIP} left-2.5 top-2.5 max-lg:left-16`}>{revealChip}</span>
          )}
        </div>

        {/* Wipe edge + drag/keyboard handle. */}
        <div
          aria-hidden="true"
          className="absolute inset-y-0 w-px -translate-x-1/2 bg-terracotta"
          style={{ left: "calc(var(--study-wipe, 0.5) * 100%)" }}
        />
        <span
          ref={gripRef}
          role="slider"
          tabIndex={interactive ? 0 : -1}
          aria-label={compareLabel ?? tStudy("compare")}
          aria-orientation="horizontal"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={50}
          onKeyDown={onKeyDown}
          className={`absolute top-1/2 z-10 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize items-center justify-center rounded-full border-2 border-paper bg-terracotta shadow-[0_6px_16px_-6px_rgb(41_41_35/0.6)] ${
            interactive ? "" : "hidden"
          }`}
          style={{ left: "calc(var(--study-wipe, 0.5) * 100%)" }}
        >
          <span aria-hidden="true" className="block h-px w-4 bg-paper" />
        </span>
      </div>
      {interactive && (
        <p className="mt-2 text-[0.7rem] uppercase tracking-[0.18em] text-charcoal/55">
          {tStudy("hint")}
        </p>
      )}
    </figure>
  );
}
