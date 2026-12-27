import type { MetadataRoute } from "next";

/** What phones show when the site is added to the home screen: the app name, icon and colours. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Town Port",
    short_name: "Town Port",
    description: "Local ads, jobs and skilled people near you.",
    id: "/",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#23399a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
