import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
	return {
		rules: {
			userAgent: "*",
			allow: "/",
			disallow: ["/overview", "/lighting", "/nodes", "/login"],
		},
		sitemap: "https://gardavolt.tech/sitemap.xml",
	};
}
