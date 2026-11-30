/* ------------------------------------------------------------------ */
/*  Homepage banner slider — slides come from the Banner table         */
/*  (managed in /admin/banners). When no active banner exists, the     */
/*  built-in original fire-theme slides below are shown, so the home   */
/*  never looks empty.                                                 */
/* ------------------------------------------------------------------ */

import type { PrismaClient } from "@prisma/client";

export interface BannerSlide {
  id: string;
  /** Image data-URL or https URL; "" = built-in fire-theme design. */
  image: string;
  title: string;
  subtitle: string;
  /** Optional CTA target ("/#packs", "/topup/..." or full URL). */
  link: string;
}

/** Built-in slides — original On Fire copy, never the reference site's. */
export const DEFAULT_BANNERS: BannerSlide[] = [
  {
    id: "default-welcome",
    image: "",
    title: "On Fire-এ স্বাগতম",
    subtitle:
      "Free Fire ডায়মন্ড টপ-আপ — শুধু UID দিন, পাসওয়ার্ড কখনো লাগবে না।",
    link: "#packs",
  },
  {
    id: "default-level-up",
    image: "",
    title: "Level Up Pass",
    subtitle: "৬–৩০ লেভেল — ডায়মন্ড + টিকিট, মাত্র ৳৩৮ থেকে।",
    link: "/#cat-pass",
  },
  {
    id: "default-first-time",
    image: "",
    title: "প্রথমবারের বিশেষ অফার",
    subtitle: "৩০৫০ ডায়মন্ড মাত্র ৳১,০৯৯ — একটি UID দিয়ে মাত্র একবার।",
    link: "/topup/first-time-offer-3050-diamonds",
  },
];

/** Active admin banners, in order — or the built-in slides when none. */
export async function getBannerSlides(
  db: PrismaClient | null
): Promise<BannerSlide[]> {
  if (!db) return DEFAULT_BANNERS;
  try {
    const rows = await db.banner.findMany({
      where: { active: true },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: { id: true, image: true, title: true, subtitle: true, link: true },
    });
    if (rows.length === 0) return DEFAULT_BANNERS;
    return rows.map((r) => ({
      id: r.id,
      image: r.image,
      title: r.title,
      subtitle: r.subtitle ?? "",
      link: r.link ?? "",
    }));
  } catch {
    return DEFAULT_BANNERS;
  }
}
