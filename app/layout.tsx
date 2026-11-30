import type { Metadata, Viewport } from "next";
import { Hind_Siliguri } from "next/font/google";
import "./globals.css";

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const metadata: Metadata = {
  title: "On Fire — Free Fire Diamond Top-Up Bangladesh",
  description:
    "On Fire (onfirebdtopup.com) — বাংলাদেশের গেমারদের জন্য দ্রুত ও নিরাপদ Free Fire ডায়মন্ড টপ-আপ। শুধু UID দিন, পাসওয়ার্ড লাগবে না। bKash, Nagad ও Rocket-এ পেমেন্ট।",
  metadataBase: new URL("https://onfirebdtopup.com"),
  icons: {
    icon: "/icon.svg",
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
  viewportFit: "cover",
  themeColor: "#0c0a09",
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
    <html lang="bn" className={hindSiliguri.variable}>
      <body className="bg-[#0c0a09] text-stone-100 antialiased">
        {children}
      </body>
    </html>
  );
}
