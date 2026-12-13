"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { useTranslations } from "next-intl";

const HOLD_MS = 3000;
const TRANSITION_MS = 450;

type QuoteMotion = "still" | "leaving" | "entering";

function subscribeToReducedMotion(onChange: () => void) {
  const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
  preference.addEventListener("change", onChange);
  return () => preference.removeEventListener("change", onChange);
}

function getReducedMotionPreference() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function QuoteRotation() {
  const t = useTranslations("consultation.form.waiting");
  const quotes = useMemo(
    () =>
      Array.from({ length: 12 }, (_, index) =>
        t(`quotes.${index + 1}`),
      ),
    [t],
  );
  const quoteRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const [quoteIndex, setQuoteIndex] = useState(0);
  const [motion, setMotion] = useState<QuoteMotion>("still");
  const prefersReducedMotion = useSyncExternalStore(
    subscribeToReducedMotion,
    getReducedMotionPreference,
    () => false,
  );

  useEffect(() => {
    const element = quoteRef.current;
    if (!element || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
        if (!entry.isIntersecting) setMotion("still");
      },
      { threshold: 0.2 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    if (prefersReducedMotion) {
      const resetTimer = setTimeout(() => setMotion("still"), 0);
      return () => clearTimeout(resetTimer);
    }

    let holdTimer: ReturnType<typeof setTimeout>;
    let leaveTimer: ReturnType<typeof setTimeout>;
    let enterTimer: ReturnType<typeof setTimeout>;

    const scheduleNextQuote = () => {
      holdTimer = setTimeout(() => {
        setMotion("leaving");
        leaveTimer = setTimeout(() => {
          setQuoteIndex((current) => (current + 1) % quotes.length);
          setMotion("entering");
          enterTimer = setTimeout(() => {
            scheduleNextQuote();
          }, TRANSITION_MS);
        }, TRANSITION_MS);
      }, HOLD_MS);
    };

    scheduleNextQuote();

    return () => {
      clearTimeout(holdTimer);
      clearTimeout(leaveTimer);
      clearTimeout(enterTimer);
    };
  }, [isVisible, prefersReducedMotion, quotes.length]);

  return (
    <div
      ref={quoteRef}
      className="min-h-36 overflow-hidden border-l border-accent pl-5 md:pl-6"
      aria-live="off"
    >
      <p
        key={quoteIndex}
        className={`consultation-quote consultation-quote--${isVisible && !prefersReducedMotion ? motion : "still"} font-display text-2xl leading-snug text-foreground md:text-[1.7rem]`}
      >
        “{quotes[quoteIndex]}”
      </p>
    </div>
  );
}
