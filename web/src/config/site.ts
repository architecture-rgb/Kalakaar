/**
 * Central site/business configuration.
 *
 * Values that still need real client data live in docs/CLIENT-DATA.md.
 * Nothing here may contain invented business facts (registrations,
 * awards, testimonials, budgets, timelines).
 */
export const siteConfig = {
  name: "Kalakaar Design Studios",
  architect: {
    name: "Ar. Anurag Aman",
    // COA registration number: pending client data — do not invent.
    coaRegistration: null,
  },
  contact: {
    // Client-approved primary studio number, published as a tel: link.
    phone: "+918239146691",
    phoneDisplay: "+91 82391 46691",
    // Client-approved studio email, published as a mailto: link.
    email: "architecture@kalakaardesignstudios.com",
    emailDisplay: "architecture@kalakaardesignstudios.com",
    // The client-approved WhatsApp number is only linked when configured.
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? null,
    whatsappMessage: process.env.NEXT_PUBLIC_WHATSAPP_MESSAGE ?? null,
  },
  studio: {
    // Client-approved full studio address. Single source of truth —
    // components render these lines; do not duplicate in messages.
    addressLines: [
      "382, Ar. Anurag Aman",
      "Benta - Ayachi Nagar Rd",
      "Darbhanga, Bihar 846003",
      "India",
    ],
    address:
      "382, Ar. Anurag Aman, Benta - Ayachi Nagar Rd, Darbhanga, Bihar 846003, India",
    // Google Maps resolves this query to Benta - Ayachi Nagar Rd,
    // Laheriasarai, Darbhanga (verified via Geocoding API).
  },
  api: {
    baseUrl:
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
  },
} as const;
