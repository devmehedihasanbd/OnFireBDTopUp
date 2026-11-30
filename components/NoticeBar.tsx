import { getSettings } from "@/lib/settings";
import NoticeBarClient from "./NoticeBarClient";

/**
 * Notice bar under the header — STATIC, like the reference (no
 * sliding ticker). The admin sets the sentences in /admin/settings
 * (one per line); they are shown in white on a navy bar with a violet
 * "Notice" pill and a close (✕) button that hides it for the session.
 * (The reference's marquee rule is overridden to `animation: none` by
 * its own later stylesheet — the live reference notice is static.)
 */
export default async function NoticeBar() {
  const settings = await getSettings();
  const items = settings.noticeItems;
  if (items.length === 0) return null;
  return <NoticeBarClient items={items} />;
}
