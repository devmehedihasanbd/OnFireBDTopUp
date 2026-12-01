import { getSettings } from "@/lib/settings";
import NoticeBarClient from "./NoticeBarClient";

/**
 * Notice bar under the header — a RIGHT-TO-LEFT scrolling ticker
 * (the owner's instruction): the admin sets the sentences in
 * /admin/settings (one per line); they slide one after another and
 * loop. Navy bar, violet "Notice" pill, white text, close (✕)
 * button that hides it for the session.
 */
export default async function NoticeBar() {
  const settings = await getSettings();
  const items = settings.noticeItems;
  if (items.length === 0) return null;
  return <NoticeBarClient items={items} />;
}
