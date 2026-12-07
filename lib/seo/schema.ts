import { marketingFaqs } from "./marketing-data";

const siteUrl = "https://gardavolt.tech";

export type JsonLd = Record<string, unknown>;

export function organizationSchema(): JsonLd {
	return { "@context": "https://schema.org", "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "GardaVolt", alternateName: ["Garda Volt", "GardaVolt BMS"], url: siteUrl };
}

export function softwareApplicationSchema(): JsonLd {
	return { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "GardaVolt BMS", applicationCategory: "BusinessApplication", operatingSystem: "Web, ESP32 Firmware", url: siteUrl, description: "IoT Building Management System with ESP32 hardware nodes and a web dashboard for lighting control and facility monitoring." };
}

export function faqPageSchema(): JsonLd {
	return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: marketingFaqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
}

export function serializeJsonLd(data: JsonLd): string {
	return JSON.stringify(data).replace(/</g, "\\u003c");
}
