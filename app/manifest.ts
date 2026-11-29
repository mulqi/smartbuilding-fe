import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "GardaVolt BMS",
    short_name: "GardaVolt",
    description: "Smart Building Management & Facility Control System",
    start_url: "/",
    display: "standalone",
    background_color: "#0F1115",
    theme_color: "#0F1115",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
