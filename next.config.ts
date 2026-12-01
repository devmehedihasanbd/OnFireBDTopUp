import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  /* All images are local (public/images or embedded data URIs in
   * lib/images/*) — no remote image hosts are used. */
};

export default nextConfig;
