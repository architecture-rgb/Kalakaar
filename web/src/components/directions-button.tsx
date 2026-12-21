"use client";

import type { MouseEvent } from "react";
import { mapsDirectionsUrl } from "@/lib/maps";
import { buttonClasses, type ButtonVariant } from "./ui/button-classes";

/**
 * Get Directions CTA. Requests browser geolocation only inside the
 * click handler — never on page load. When permission is granted the
 * directions URL includes the visitor's position as origin; on denial,
 * timeout or missing geolocation support it falls back to directions
 * to the studio without an origin. Location is used transiently and
 * never stored.
 */
export function DirectionsButton({
  label,
  variant = "secondary",
  className = "",
}: {
  label: string;
  variant?: ButtonVariant;
  className?: string;
}) {
  const open = (origin?: string) => {
    window.open(mapsDirectionsUrl(origin), "_blank", "noopener,noreferrer");
  };

  const onClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    if (!("geolocation" in navigator)) {
      open();
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) =>
        open(`${position.coords.latitude},${position.coords.longitude}`),
      () => open(),
      { timeout: 8000, maximumAge: 300_000 },
    );
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={buttonClasses(variant, className)}
    >
      {label}
    </button>
  );
}
