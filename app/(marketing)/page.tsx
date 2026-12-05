import type { Metadata } from "next";
import { BentoArchitecture } from "@/components/landing/BentoArchitecture";
import { DomainStrip } from "@/components/landing/DomainStrip";
import { FeaturesGrid } from "@/components/landing/FeaturesGrid";
import { Footer } from "@/components/landing/Footer";
import { HeroSection } from "@/components/landing/HeroSection";
import { Navbar } from "@/components/landing/Navbar";
import { TechnicalFaq } from "@/components/landing/TechnicalFaq";

const siteUrl = "https://gardavolt.tech";

export const metadata: Metadata = {
	title:
		"GardaVolt | IoT Building Management System (BMS) & Smart Energy Automation",
	description:
		"Enterprise IoT Building Management System powered by ESP32 controller nodes and real-time MQTT telemetry. Automate multi-floor lighting, power outlets, cron schedules, and hourly energy analytics.",
	keywords: [
		"IoT Building Management System",
		"Smart Building BMS",
		"ESP32 Building Automation",
		"MQTT Energy Monitoring",
		"Industrial IoT Relay Controller",
		"Smart Facility Management",
		"Sistem Manajemen Gedung IoT",
		"GardaVolt",
	],
	alternates: {
		canonical: siteUrl,
	},
	openGraph: {
		type: "website",
		url: siteUrl,
		title: "GardaVolt | IoT Building Management System",
		description:
			"ESP32 building automation, relay control, schedules, and hourly energy telemetry.",
		siteName: "GardaVolt",
		images: [
			{
				url: `${siteUrl}/images/og-image.png`,
				width: 1200,
				height: 630,
				alt: "GardaVolt IoT Building Management System",
			},
		],
	},
	twitter: {
		card: "summary_large_image",
		title: "GardaVolt | IoT Building Management System",
		description:
			"ESP32 building automation, relay control, schedules, and hourly energy telemetry.",
		images: [`${siteUrl}/images/og-image.png`],
	},
	robots: {
		index: true,
		follow: true,
	},
};

const faqs = [
	{
		question: "How do ESP32 nodes integrate with GardaVolt?",
		answer:
			"Devices are registered against a controller node with a hardware UID, floor, room zone, relay channel, and rated wattage. The frontend sends control operations through the service layer and renders realtime device and node events through Socket.IO. The firmware-to-broker topology is deployment-specific.",
	},
	{
		question: "How do physical wall switches behave during internet outages?",
		answer:
			"The repository exposes source-aware activity records and realtime state reconciliation, but it does not implement or verify a specific wall-switch firmware failsafe. Local switch behavior must be confirmed against the installed ESP32 firmware and wiring.",
	},
	{
		question: "Can one console manage many buildings and custom floors?",
		answer:
			"Yes. Buildings include their own floor-name arrays and timezone, while devices and controller nodes are scoped to a building and floor string. Common names include Basement, Lobby, Rooftop, and Floor 1.",
	},
	{
		question: "How is hourly energy telemetry logged?",
		answer:
			"The telemetry API provides hourly records with recorded hour, average wattage, energy in Wh, and converted kWh. Activity logs include state, source, note, timestamp, and a reference to the affected device.",
	},
];

const structuredData = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "SoftwareApplication",
			name: "GardaVolt IoT Building Management System",
			applicationCategory: "BusinessApplication",
			operatingSystem: "Web",
			url: siteUrl,
			description:
				"ESP32 building automation for multi-floor lighting, power outlets, schedules, node status, and hourly energy telemetry.",
		},
		{
			"@type": "FAQPage",
			mainEntity: faqs.map(({ question, answer }) => ({
				"@type": "Question",
				name: question,
				acceptedAnswer: {
					"@type": "Answer",
					text: answer,
				},
			})),
		},
	],
};

export default function MarketingHomePage() {
	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
				}}
			/>
			<Navbar />
			<main>
				<HeroSection />
				<FeaturesGrid />
				<DomainStrip />
				<BentoArchitecture />
				<TechnicalFaq />
			</main>
			<Footer />
		</>
	);
}
