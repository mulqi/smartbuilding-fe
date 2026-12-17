import type { Metadata } from "next";
import { marketingFaqs, siteUrl, publicPages, marketingFeatures } from "./marketing-data";

export function pageMetadata(path: keyof typeof publicPages): Metadata {
	const { title, description } = publicPages[path];
	const images = [
		{
			url: "/images/overview/building.webp",
			width: 1600,
			height: 900,
			alt: "Ilustrasi gedung kantor GardaVolt",
		},
	];
	return {
		title,
		description,
		alternates: { canonical: path },
		openGraph: {
			title,
			description,
			siteName: "GardaVolt BMS",
			locale: "id_ID",
			type: "website",
			url: path,
			images,
		},
		twitter: { card: "summary_large_image", title, description, images },
	};
}

export type JsonLd = Record<string, unknown>;

export function organizationSchema(): JsonLd {
	return {
		"@context": "https://schema.org",
		"@type": "Organization",
		"@id": `${siteUrl}/#organization`,
		name: "GardaVolt",
		alternateName: ["Garda Volt", "GardaVolt BMS"],
		url: siteUrl,
	};
}

export function softwareApplicationSchema(): JsonLd {
	return {
		"@context": "https://schema.org",
		"@type": "SoftwareApplication",
		name: "GardaVolt BMS",
		applicationCategory: "BusinessApplication",
		operatingSystem: "Web",
		featureList: marketingFeatures.map((item) => item.title),
		publisher: { "@id": siteUrl + "/#organization" },
		url: siteUrl,
		description: publicPages["/"].description,
	};
}

export function faqPageSchema(): JsonLd {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: marketingFaqs.map(({ question, answer }) => ({
			"@type": "Question",
			name: question,
			acceptedAnswer: { "@type": "Answer", text: answer },
		})),
	};
}

export function serializeJsonLd(data: JsonLd): string {
	return JSON.stringify(data).replace(/</g, "\\u003c");
}
