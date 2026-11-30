import { getSettings } from "@/lib/settings";
import SupportFabClient from "./SupportFabClient";

/**
 * Floating support button, bottom-right (like the reference site's
 * expandable support button). Links to the Telegram group when
 * configured, otherwise to the contact page.
 */
export default async function SupportFab() {
  const settings = await getSettings();
  return (
    <SupportFabClient
      telegramUrl={settings.telegramUrl}
      contactHref="/page/contact-us"
    />
  );
}
