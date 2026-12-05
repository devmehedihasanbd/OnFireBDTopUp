import Link from "next/link";
import { getSettings } from "@/lib/settings";

/**
 * Footer — dark navy (#0A142F). The whole Contact & Support block
 * lives in the footer (not as a separate homepage section): the
 * channel buttons, then the STAY CONNECTED / OUR MOBILE APP /
 * SUPPORT CENTER panels, then the info-page links and copyright.
 * Telegram Group and Telegram Channel both point at the same
 * Telegram URL when one is set in /admin; until then the buttons
 * stay visible but disabled ("শীঘ্রই আসছে").
 */
export default async function Footer() {
  const settings = await getSettings();
  const telegramHref = settings.telegramUrl;
  const telegramExternal = Boolean(settings.telegramUrl);
  // Honesty rule (same as Reviews): hide the Support Center column
  // entirely until at least one support channel is configured —
  // otherwise it renders as an empty heading + empty list.
  const hasSupportChannel = Boolean(
    settings.supportHours || settings.contactEmail || settings.telegramUrl
  );

  return (
    <footer className="bg-[#0A142F] text-slate-300">
      {/* ---------- Contact & Support ---------- */}
      <section className="mx-auto max-w-6xl px-4 pt-10">
        <h2 className="text-xl font-black text-white">Contact &amp; Support</h2>
        <p className="mt-1 text-sm text-slate-400">
          Pick a channel — we will reply as fast as we can
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {telegramExternal ? (
            <>
              <a
                href={telegramHref}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#3f87d6] px-5 py-2.5 text-sm font-bold text-white shadow transition hover:brightness-110"
              >
                ✈ Telegram Group
              </a>
              <a
                href={telegramHref}
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#5aa1dc] px-5 py-2.5 text-sm font-bold text-white shadow transition hover:brightness-110"
              >
                📣 Telegram Channel
              </a>
            </>
          ) : (
            <>
              <span
                aria-disabled="true"
                className="cursor-not-allowed rounded-full bg-[#3f87d6] px-5 py-2.5 text-sm font-bold text-white opacity-60"
              >
                ✈ Telegram Group · শীঘ্রই আসছে
              </span>
              <span
                aria-disabled="true"
                className="cursor-not-allowed rounded-full bg-[#5aa1dc] px-5 py-2.5 text-sm font-bold text-white opacity-60"
              >
                📣 Telegram Channel · শীঘ্রই আসছে
              </span>
            </>
          )}
          {settings.contactEmail && (
            <a
              href={`mailto:${settings.contactEmail}`}
              className="rounded-full bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
            >
              ✉️ Email
            </a>
          )}
        </div>
      </section>

      {/* ---------- Three panels ---------- */}
      <section className="mx-auto grid max-w-6xl gap-6 px-4 py-8 md:grid-cols-3">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-white">
            Stay Connected
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Having any problem? Contact us in the Telegram Group and get a
            quick solution.
          </p>
          <div className="mt-3 flex gap-3 text-sm">
            {settings.telegramUrl && (
              <a
                href={settings.telegramUrl}
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-sky-400 hover:underline"
              >
                Telegram →
              </a>
            )}
            {settings.contactEmail && (
              <a
                href={`mailto:${settings.contactEmail}`}
                className="font-semibold text-sky-400 hover:underline"
              >
                Email →
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-black uppercase tracking-wider text-white">
            Our Mobile App
          </h3>
          <p className="mt-3 text-sm font-bold text-slate-200">
            Get it on — Install App
          </p>
          <p className="mt-1 text-sm leading-relaxed text-slate-400">
            Open your browser menu (⋮) and tap “Add to Home screen”.
          </p>
        </div>

        {hasSupportChannel && (
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-white">
              Support Center
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              {settings.supportHours && (
                <li className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">{settings.supportHours}</span>
                  <span className="text-slate-400">Telegram Support</span>
                </li>
              )}
              {settings.contactEmail && (
                <li className="flex items-center justify-between gap-2">
                  <span className="text-slate-400">Email</span>
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="break-all font-semibold text-sky-400 hover:underline"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              {settings.telegramUrl && (
                <li>
                  <a
                    href={settings.telegramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-sky-400 hover:underline"
                  >
                    Telegram Support →
                  </a>
                </li>
              )}
            </ul>
          </div>
        )}
      </section>

      {/* ---------- Bottom links + copyright ---------- */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm">
          <nav className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/page/tutorials" className="hover:text-white">
              Tutorial
            </Link>
            <Link href="/page/contact-us" className="hover:text-white">
              Contact Us
            </Link>
            <Link
              href="/page/terms-and-conditions"
              className="hover:text-white"
            >
              Terms And Conditions
            </Link>
            <Link
              href="/page/return-and-refund-policy"
              className="hover:text-white"
            >
              Return And Refund Policy
            </Link>
          </nav>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} {settings.storeName} | All Rights
            Reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
