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
  /* Security headers (QA Round 2, Fix Round 1 item 16 + Fix Round 2).
   * Content-Security-Policy added after checking the inline
   * script/style inventory: the site loads NO external hosts at all —
   * no external fonts, CDNs, analytics or image hosts (all images are
   * local files or embedded data URIs; `next.config.ts` has no
   * remotePatterns; no external src/href/fetch in app/, components/
   * or lib/). Next.js still needs 'unsafe-inline' for script-src and
   * style-src (RSC payload + inline runtime/styles), so the CSP keeps
   * that allowance and locks everything else down to 'self'. If an
   * external host is ever added, add it explicitly here — never '*'. */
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
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline'",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data:",
              "font-src 'self' data:",
              "connect-src 'self'",
              "frame-ancestors 'none'",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self'",
            ].join("; "),
          },
        ],
      },
    ];
  },
  /* All images are local (public/images or embedded data URIs in
   * lib/images/*) — no remote image hosts are used. */
};

export default nextConfig;
