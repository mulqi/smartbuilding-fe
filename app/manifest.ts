import { publicPages } from "@/lib/seo";
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: "GardaVolt BMS | Gedung Pintar",
		short_name: "GardaVolt",
		description: publicPages["/"].description,
		lang: "id",
		start_url: "/",
		display: "standalone",
		background_color: "#f8fafc",
		theme_color: "#f8fafc",
		icons: [
			{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
			{ src: "/icon-192.png", sizes: "192x192", type: "image/png" },
			{ src: "/icon-512.png", sizes: "512x512", type: "image/png" },
		],
	};
}
