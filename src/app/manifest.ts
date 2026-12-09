import type { MetadataRoute } from "next";

/** Makes ImpexSphere installable as an app on phones and desktops. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "ImpexSphere",
    short_name: "ImpexSphere",
    description: "India's verified spice & commodity marketplace.",
    start_url: "/?source=app",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#050a17",
    theme_color: "#050a17",
    categories: ["business", "shopping"],
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Marketplace", url: "/marketplace" },
      { name: "Messages", url: "/messages" },
      { name: "Post a buying request", url: "/rfq#post" },
    ],
  };
}
