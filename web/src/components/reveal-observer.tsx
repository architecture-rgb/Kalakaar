"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";

const REVEAL_SELECTOR =
  "[data-reveal]:not([data-revealed]), [data-image-reveal]:not([data-revealed]), [data-image-mask-reveal]:not([data-revealed])";
const REVEAL_TARGET_SELECTOR =
  "[data-reveal], [data-image-reveal], [data-image-mask-reveal]";

/**
 * Single shared IntersectionObserver for text and image reveals.
 *
 * - Reveals each element once, then unobserves it.
 * - A MutationObserver picks up elements that stream in after hydration
 *   (PPR holes, client-only sections) or appear on client navigation.
 * - Re-scans on route/locale change; the effect cleanup disconnects
 *   both observers.
 * - Reduced-motion users and browsers without IntersectionObserver get
 *   everything revealed immediately.
 */
export function RevealObserver() {
  const pathname = usePathname();
  const locale = useLocale();

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const canObserve =
      "IntersectionObserver" in window && "MutationObserver" in window;

    const revealAll = (scope: ParentNode) => {
      scope
        .querySelectorAll(REVEAL_TARGET_SELECTOR)
        .forEach((el) => el.setAttribute("data-revealed", ""));
    };

    if (reduceMotion || !canObserve) {
      revealAll(document);
      return;
    }

    let observer: IntersectionObserver;
    try {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.setAttribute("data-revealed", "");
              observer.unobserve(entry.target);
            }
          }
        },
        { rootMargin: "0px 0px -8% 0px", threshold: 0.15 },
      );
    } catch (error) {
      revealAll(document);
      console.error("Could not initialize the reveal observer.", error);
      return;
    }

    const observeUnrevealed = (scope: ParentNode) => {
      scope.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        observer.observe(el);
      });
    };

    const observeAddedElement = (element: Element) => {
      if (!element.matches(REVEAL_SELECTOR)) return;
      observer.observe(element);
    };

    let mutations: MutationObserver;
    try {
      mutations = new MutationObserver((records) => {
        for (const record of records) {
          record.addedNodes.forEach((node) => {
            if (!(node instanceof Element)) return;
            observeAddedElement(node);
            observeUnrevealed(node);
          });
        }
      });
    } catch (error) {
      observer.disconnect();
      revealAll(document);
      console.error("Could not initialize the reveal mutation observer.", error);
      return;
    }

    observeUnrevealed(document);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname, locale]);

  return null;
}
