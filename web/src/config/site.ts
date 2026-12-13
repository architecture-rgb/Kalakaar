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
    // WhatsApp number comes from env; no email contact option anywhere.
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? null,
    whatsappMessage: process.env.NEXT_PUBLIC_WHATSAPP_MESSAGE ?? null,
  },
  api: {
    baseUrl:
      process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1",
  },
} as const;
