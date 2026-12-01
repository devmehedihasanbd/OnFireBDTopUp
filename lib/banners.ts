/* ------------------------------------------------------------------ */
/*  Homepage banner slider — slides come from the Banner table         */
/*  (managed in /admin/banners). When no active banner exists, the     */
/*  built-in slides below are shown, so the home never looks empty.    */
/*                                                                     */
/*  Exactly TWO default slides, like the reference slider — the        */
/*  owner's own banner artwork from his first store, embedded as       */
/*  data URIs (lib/images/banner-*.ts) so they ship with the code.     */
/*  Slide 1 links to the packs; slide 2 is the Telegram-channel       */
/*  banner — it has NO link until the owner adds his own Telegram      */
/*  channel in /admin (the reference's own channel link is never       */
/*  used). Replace both from /admin/banners when he gives new ones.    */
/* ------------------------------------------------------------------ */

import type { PrismaClient } from "@prisma/client";
import { BANNER_1_IMAGE } from "./images/banner-1";
import { BANNER_2_IMAGE } from "./images/banner-2";

export interface BannerSlide {
  id: string;
  /** Image data-URL or https URL; "" = built-in text-card design. */
  image: string;
  title: string;
  subtitle: string;
  /** Optional CTA target ("/#topup", "/topup/..." or full URL). */
  link: string;
}

/** Built-in slides — the owner's own banner artwork. */
export const DEFAULT_BANNERS: BannerSlide[] = [
  {
    id: "default-welcome",
    image: BANNER_1_IMAGE,
    title: "On Fire-এ স্বাগতম",
    subtitle:
      "Free Fire ডায়মন্ড টপ-আপ — শুধু UID দিন, পাসওয়ার্ড কখনো লাগবে না।",
    link: "/#topup",
  },
  {
    id: "default-gift",
    image: BANNER_2_IMAGE,
    title: "Free Gift — সকল অফার",
    subtitle: "সকল অফার সম্পর্কে জানতে আমাদের চ্যানেলে জয়েন করুন।",
    link: "",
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
