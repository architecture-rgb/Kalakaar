"use client";

import { useEffect, useRef } from "react";

const DESKTOP_SRC = "/sunlight_casting.mp4";
const MOBILE_SRC = "/Vertical_video.mp4";
const DESKTOP_POSTER = "/images/scroll-bg-desktop.jpg";
const MOBILE_POSTER = "/images/scroll-bg-mobile.jpg";
const MOBILE_QUERY = "(min-width: 768px)";
const SEEK_THRESHOLD_S = 0.05;

export function ScrollBackground() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const desktopQuery = window.matchMedia(MOBILE_QUERY);

    let rafId = 0;
    let sourceApplied = false;

    const applyScrollPosition = () => {
      if (video.readyState < 1 || !Number.isFinite(video.duration)) return;
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? window.scrollY / scrollable : 0;
      const target = Math.min(Math.max(progress, 0), 1) * video.duration;
      if (Math.abs(target - video.currentTime) > SEEK_THRESHOLD_S) {
        video.currentTime = target;
      }
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        applyScrollPosition();
      });
    };

    const syncSource = () => {
      if (motionQuery.matches) {
        video.removeAttribute("src");
        video.load();
        sourceApplied = false;
        return;
      }
      const nextSrc = desktopQuery.matches ? DESKTOP_SRC : MOBILE_SRC;
      if (video.getAttribute("src") !== nextSrc) {
        video.src = nextSrc;
        video.load();
        sourceApplied = false;
      }
      if (!sourceApplied) {
        video.addEventListener(
          "loadedmetadata",
          () => {
            sourceApplied = true;
            applyScrollPosition();
          },
          { once: true }
        );
      }
    };

    syncSource();
    motionQuery.addEventListener("change", syncSource);
    desktopQuery.addEventListener("change", syncSource);
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    applyScrollPosition();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      motionQuery.removeEventListener("change", syncSource);
      desktopQuery.removeEventListener("change", syncSource);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <picture>
        <source media={MOBILE_QUERY} srcSet={DESKTOP_POSTER} />
        <img
          src={MOBILE_POSTER}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      <video
        ref={videoRef}
        muted
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-[var(--theme-backdrop-scrim)]" />
      <div className="scroll-backdrop-wash absolute inset-0" />
    </div>
  );
}
