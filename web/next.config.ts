import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  // Retired locales: send every old Hindi URL to its English equivalent.
  // These run before the next-intl middleware, so /hi/* never reaches it.
  async redirects() {
    return [
      { source: "/hi", destination: "/en", permanent: true },
      { source: "/hi/:path*", destination: "/en/:path*", permanent: true },
      { source: "/hi-Deva", destination: "/en", permanent: true },
      {
        source: "/hi-Deva/:path*",
        destination: "/en/:path*",
        permanent: true,
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default withNextIntl(nextConfig);
