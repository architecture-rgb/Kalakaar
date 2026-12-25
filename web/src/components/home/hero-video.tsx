"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const VIDEO_SRC = "/videos/kalakaar-film.mp4";
const POSTER_SRC = "/videos/kalakaar-film-poster.jpg";

/**
 * Hero film — a silent 12-second Kalakaar film tracing Mithila Torana and
 * Aranya Courtyard House through design visualisation, then Meera Mansion —
 * plays once when the hero enters the viewport, pauses when it leaves, and
 * holds the final frame.
 *
 * - The video `src` is only attached on first intersection, so
 *   reduced-motion users and below-fold loads never download the MP4.
 * - Reduced-motion users get the completed-dusk poster only.
 * - A rejected play() leaves the poster in place; the video layer only
 *   fades in once playback actually starts.
 * - Decorative for AT: the frame carries role="img" + aria-label, the
 *   video itself is aria-hidden with no controls.
 */
export function HeroVideo({ alt, sizes }: { alt: string; sizes: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const endedRef = useRef(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video) return;
    if (
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      !("IntersectionObserver" in window)
    ) {
      return;
    }

    let srcAttached = false;
    const attachSrc = () => {
      if (srcAttached) return;
      srcAttached = true;
      video.src = VIDEO_SRC;
      video.load();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            attachSrc();
            if (!endedRef.current && video.paused) {
              video.play().catch(() => {
                /* autoplay rejected — poster stays visible */
              });
            }
          } else if (!video.paused) {
            video.pause();
          }
        }
      },
      { threshold: 0.2 },
    );
    observer.observe(wrap);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label={alt}
      className="media-figure-image relative aspect-[16/10] w-full max-sm:-ml-6 max-sm:w-[calc(100%+3rem)] overflow-hidden bg-stone/25"
    >
      <Image
        src={POSTER_SRC}
        alt=""
        fill
        sizes={sizes}
        className="object-cover"
      />
      <video
        ref={videoRef}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
          started ? "opacity-100" : "opacity-0"
        }`}
        muted
        playsInline
        preload="none"
        disablePictureInPicture
        aria-hidden="true"
        onPlaying={() => setStarted(true)}
        onEnded={() => {
          endedRef.current = true;
        }}
      />
    </div>
  );
}
