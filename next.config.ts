import type { NextConfig } from "next";

// Cache Components is off on purpose: almost every page reads the Supabase
// session cookie, so classic dynamic rendering keeps things simple for now.
const nextConfig: NextConfig = {
  turbopack: {
    root: import.meta.dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
