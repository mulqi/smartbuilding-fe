import { marketingFaqs } from "./marketing-data";

const siteUrl = "https://gardavolt.tech";

export type JsonLd = Record<string, unknown>;

export function organizationSchema(): JsonLd {
	return { "@context": "https://schema.org", "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "GardaVolt", alternateName: ["Garda Volt", "GardaVolt BMS"], url: siteUrl };
}

export function softwareApplicationSchema(): JsonLd {
	return { "@context": "https://schema.org", "@type": "SoftwareApplication", name: "GardaVolt BMS", applicationCategory: "BusinessApplication", operatingSystem: "Web, Firmware ESP32", url: siteUrl, description: "Sistem Manajemen Gedung IoT dengan node perangkat keras ESP32 dan dashboard web untuk kendali pencahayaan serta pemantauan fasilitas." };
}

export function faqPageSchema(): JsonLd {
	return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: marketingFaqs.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
}

export function serializeJsonLd(data: JsonLd): string {
	return JSON.stringify(data).replace(/</g, "\\u003c");
}
