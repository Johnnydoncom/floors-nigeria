import type { MetadataRoute } from "next";
import { DEFAULT_DESCRIPTION, SITE_NAME, SITE_TAGLINE } from "@/lib/seo";

/**
 * The web app manifest: what makes the storefront installable as an app
 * (home screen on Android and iOS, the dock on desktop). Served at
 * /manifest.webmanifest and linked from every page by Next.js.
 *
 * Colours match the light page under the header, so the splash screen and
 * the app's first frame are the same colour. Icons are plated on that colour:
 * the "maskable" pair keeps the mark inside the circle Android crops to.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: `${SITE_NAME} — ${SITE_TAGLINE}`,
    short_name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    lang: "en-NG",
    dir: "ltr",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "portrait",
    background_color: "#FBFAF8",
    theme_color: "#121211",
    categories: ["shopping", "lifestyle", "business"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Long-press the app icon (Android) or right-click it (desktop).
    shortcuts: [
      {
        name: "Shop all flooring",
        short_name: "Shop",
        url: "/products",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Room Visualizer",
        short_name: "Visualizer",
        url: "/visualizer",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Find My Floor",
        short_name: "Find a floor",
        url: "/floor-finder",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
      {
        name: "Get a quote",
        short_name: "Quote",
        url: "/contact",
        icons: [{ src: "/icons/icon-96.png", sizes: "96x96", type: "image/png" }],
      },
    ],
  };
}
