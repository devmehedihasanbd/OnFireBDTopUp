import type { MetadataRoute } from "next";

/* Serves /robots.txt. Storefront is crawlable; admin and API routes are
 * not. Base URL is the live Vercel deployment — the custom domain
 * onfirebdtopup.com is NOT bought yet, so it is not used here (and no
 * canonical/OG URLs elsewhere were changed). */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin/", "/api/"],
    },
    sitemap: "https://onfirebdtopup.vercel.app/sitemap.xml",
  };
}
