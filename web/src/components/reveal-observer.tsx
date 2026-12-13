"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";

const REVEAL_SELECTOR = "[data-reveal]:not([data-revealed])";

/**
 * Single shared IntersectionObserver for every [data-reveal] element.
 *
 * - Reveals each element once, then unobserves it.
 * - A MutationObserver picks up elements that stream in after hydration
 *   (PPR holes, client-only sections) or appear on client navigation.
 * - Re-scans on route/locale change; the effect cleanup disconnects
 *   both observers.
 * - Reduced-motion users and browsers without IntersectionObserver get
 *   everything revealed immediately (the CSS hidden state is already
 *   gated by the same conditions, so this is belt-and-braces).
 */
export function RevealObserver() {
  const pathname = usePathname();
  const locale = useLocale();

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const canObserve = "IntersectionObserver" in window;

    const revealAll = (scope: ParentNode) => {
      scope
        .querySelectorAll(REVEAL_SELECTOR)
        .forEach((el) => el.setAttribute("data-revealed", ""));
    };

    if (reduceMotion || !canObserve) {
      revealAll(document);
      return;
    }

    const observer = new IntersectionObserver(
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

    const observePending = (scope: ParentNode) => {
      scope.querySelectorAll(REVEAL_SELECTOR).forEach((el) => {
        observer.observe(el);
      });
    };

    observePending(document);

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        record.addedNodes.forEach((node) => {
          if (!(node instanceof Element)) return;
          if (node.matches(REVEAL_SELECTOR)) observer.observe(node);
          observePending(node);
        });
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, [pathname, locale]);

  return null;
}
