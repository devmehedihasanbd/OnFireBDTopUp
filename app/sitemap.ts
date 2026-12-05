import type { MetadataRoute } from "next";

/* Serves /sitemap.xml. Public pages only — no /admin/ or /api/ entries,
 * and no auth-gated pages (/account, /orders, /transactions, /add-funds,
 * /login, /register). Base URL is the live Vercel deployment — the custom
 * domain onfirebdtopup.com is NOT bought yet, so it is not used here
 * (and no canonical/OG URLs elsewhere were changed). */
const BASE_URL = "https://onfirebdtopup.vercel.app";

const PATHS = [
  "/",
  "/topup/uid-top-up",
  "/topup/level-up-pass",
  "/topup/weekly-monthly",
  "/topup/weekly-lite",
  "/topup/ff-like",
  "/topup/first-time-offer",
  "/topup/ai-premium-pack",
  "/topup/best-deals",
  "/track",
  "/page/contact-us",
  "/page/terms-and-conditions",
  "/page/return-and-refund-policy",
  "/page/tutorials",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PATHS.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: new Date(),
    changeFrequency: path === "/" ? "daily" : "weekly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
