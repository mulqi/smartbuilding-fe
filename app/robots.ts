import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
	return {
		rules: {
			userAgent: "*",
			allow: "/",
			disallow: [
				"/overview/",
				"/nodes/",
				"/devices/",
				"/schedules/",
				"/buildings/",
				"/users/",
				"/login",
			],
		},
		sitemap: "https://gardavolt.tech/sitemap.xml",
	};
}
