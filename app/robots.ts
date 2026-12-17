import { siteUrl } from "@/lib/seo";
import { DASHBOARD_ROUTES } from "@/lib/utils";
import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
	return {
		rules: {
			userAgent: "*",
			allow: "/",
			disallow: [...DASHBOARD_ROUTES, "/login"],
		},
		sitemap: siteUrl + "/sitemap.xml",
	};
}
