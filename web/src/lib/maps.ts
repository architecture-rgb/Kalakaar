import { siteConfig } from "@/config/site";

/**
 * Google Maps URLs for the studio location. Built from the single
 * approved address in `siteConfig.studio` — no coordinates are
 * hard-coded (Google resolves the address query; verified via the
 * Geocoding API during implementation).
 *
 * Street View is intentionally absent: the Street View metadata API
 * returned ZERO_RESULTS for this address, so no Street View control
 * is rendered anywhere.
 */

const encodedAddress = encodeURIComponent(siteConfig.studio.address);

/** Opens the place in Google Maps (new tab). */
export const mapsPlaceUrl = `https://www.google.com/maps/search/?api=1&query=${encodedAddress}`;

/** Google Maps directions URL. Pass "lat,lng" as origin for
 *  turn-by-turn from the visitor; omit for directions to the studio. */
export function mapsDirectionsUrl(origin?: string): string {
  const base = `https://www.google.com/maps/dir/?api=1&destination=${encodedAddress}`;
  return origin ? `${base}&origin=${encodeURIComponent(origin)}` : base;
}

/** Google Maps Embed API iframe URL (place mode). */
export function mapsEmbedUrl(apiKey: string): string {
  return `https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodedAddress}`;
}
