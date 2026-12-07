import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
	return [
		{ url: "https://gardavolt.tech", lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
		{ url: "https://gardavolt.tech/features", lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
		{ url: "https://gardavolt.tech/architecture", lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
	];
}
