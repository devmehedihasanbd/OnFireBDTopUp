import type { Metadata, Viewport } from "next";
import { Bree_Serif, Hind_Siliguri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

/* Section titles on the reference (OFFER, Free Fire, FLASH SALE) are
 * set in Bree Serif. */
const breeSerif = Bree_Serif({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bree-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "On Fire — Free Fire Diamond Top-Up Bangladesh",
  description:
    "On Fire (onfirebdtopup.com) — বাংলাদেশের গেমারদের জন্য দ্রুত ও নিরাপদ Free Fire ডায়মন্ড টপ-আপ। শুধু UID দিন, পাসওয়ার্ড লাগবে না। bKash, Nagad ও Rocket-এ পেমেন্ট।",
  metadataBase: new URL("https://onfirebdtopup.com"),
  icons: {
    icon: "/icon.svg",
    shortcut: "/favicon.ico",
    apple: "/icon.svg",
  },
  alternates: {
    canonical: "https://onfirebdtopup.com",
  },
  openGraph: {
    title: "On Fire — Free Fire Diamond Top-Up",
    description:
      "দ্রুত ও নিরাপদ Free Fire ডায়মন্ড টপ-আপ। শুধু UID দিন — পাসওয়ার্ড কখনো লাগবে না।",
    url: "https://onfirebdtopup.com",
    siteName: "On Fire",
    type: "website",
  },
  appleWebApp: {
    capable: true,
    title: "On Fire",
    statusBarStyle: "black-translucent",
  },
  formatDetection: {
    telephone: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Pinch-zoom disabled: the page must never zoom out and show an
  // empty strip on the side (user request, 2026-12-01 — like the
  // reference site's locked mobile behaviour).
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#763aec",
};

// NOTE: this root layout intentionally renders NO storefront chrome.
// Storefront chrome (header, footer) lives in app/(store)/layout.tsx
// so the admin panel (/admin/*) stays visually isolated.
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="bn" className={`${hindSiliguri.variable} ${plusJakartaSans.variable} ${breeSerif.variable}`}>
      <body className="bg-[#f8fafc] text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
