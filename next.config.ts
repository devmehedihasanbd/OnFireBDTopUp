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
  /* Security headers (QA Round 2, Fix Round 1 item 16). Deliberately no
   * Content-Security-Policy in this round: the inline-script/style
   * inventory has not been checked yet, and a wrong CSP could break the
   * storefront. CSP is a follow-up once that inventory is done. */
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
        ],
      },
    ];
  },
  /* All images are local (public/images or embedded data URIs in
   * lib/images/*) — no remote image hosts are used. */
};

export default nextConfig;
