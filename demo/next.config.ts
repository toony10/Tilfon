import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: {
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"] } },
  },
  redirects: async () => [{ source: "/", destination: "/en", permanent: false }],
};

export default config;
