import { siteConfig } from "@/config/site";

/**
 * JSON-LD entity data for the studio — single source of truth is
 * `siteConfig` plus wording already published on the site. No ratings,
 * hours, coordinates or credentials are emitted because none are
 * verified (see docs/SEO-AI-DISCOVERABILITY-PHASE-A.md §4). `sameAs`
 * carries only the official profiles published in `siteConfig.social`.
 *
 * `logo` uses KICON.jpeg — the square client-supplied brand icon already
 * in `web/public/` (1600×1600). The wide header wordmarks are not square
 * and are not suitable for schema `logo`.
 */

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

const ORGANIZATION_ID = `${siteUrl}/#organization`;
const FOUNDER_ID = `${siteUrl}/#founder`;

/**
 * PostalAddress derived from `siteConfig.studio.addressLines`, whose
 * format is fixed: street lines…, "Locality, Region PIN", "Country".
 * Falls back to the full address string if the shape ever changes.
 */
function postalAddress() {
  const lines = siteConfig.studio.addressLines;
  const streetAddress = lines.slice(0, -2).join(", ");
  const localityLine = lines[lines.length - 2] ?? "";
  const [addressLocality, regionAndPostal] = localityLine
    .split(",")
    .map((part) => part.trim());
  const [addressRegion, postalCode] = (regionAndPostal ?? "").split(/\s+/);

  if (!addressLocality || !addressRegion || !postalCode) {
    return {
      "@type": "PostalAddress",
      streetAddress: siteConfig.studio.address,
      addressCountry: "IN",
    };
  }

  return {
    "@type": "PostalAddress",
    streetAddress,
    addressLocality,
    addressRegion,
    postalCode,
    addressCountry: "IN",
  };
}

/**
 * Site-wide @graph: one LocalBusiness (the organization) plus its
 * founder as a Person. Emitted once from the locale layout — nested
 * layouts/pages must not add their own organization blocks.
 */
export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        "@id": ORGANIZATION_ID,
        name: siteConfig.name,
        url: siteUrl,
        logo: `${siteUrl}/KICON.jpeg`,
        image: `${siteUrl}/images/projects/aranya-courtyard/exterior-02.jpg`,
        telephone: siteConfig.contact.phone,
        email: siteConfig.contact.email,
        address: postalAddress(),
        // "works on residential projects across India" — approved copy.
        areaServed: { "@type": "Country", name: "India" },
        // The six services described on /services.
        knowsAbout: [
          "Architecture",
          "Interior design",
          "Turnkey projects",
          "3D visualisation",
          "Renovation",
          "Consultancy",
        ],
        founder: { "@id": FOUNDER_ID },
        sameAs: siteConfig.social.organization.map((link) => link.href),
      },
      {
        "@type": "Person",
        "@id": FOUNDER_ID,
        name: siteConfig.architect.name,
        // Verbatim role wording already published on /studio.
        jobTitle: "Founder & Principal Architect",
        worksFor: { "@id": ORGANIZATION_ID },
        sameAs: siteConfig.social.founder.map((link) => link.href),
      },
    ],
  };
}
