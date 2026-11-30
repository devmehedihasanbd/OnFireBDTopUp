import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "On Fire — Free Fire Diamond Top-Up",
    short_name: "On Fire",
    description:
      "বাংলাদেশের গেমারদের জন্য দ্রুত ও নিরাপদ Free Fire ডায়মন্ড টপ-আপ। শুধু UID দিন — পাসওয়ার্ড লাগবে না।",
    start_url: "/",
    display: "standalone",
    background_color: "#0c0a09",
    theme_color: "#0c0a09",
    lang: "bn",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
