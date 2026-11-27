import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Public pages fetch with cache: "no-store" (always fresh API data), so the
  // Cache Components / partial prerendering features are not used.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
