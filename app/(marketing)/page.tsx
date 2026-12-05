import type { Metadata } from "next";
import { LandingPage } from "@/components/landing";

const siteUrl = "https://gardavolt.tech";

const faqs = [
	{
		question: "How do ESP32 nodes communicate with GardaVolt?",
		answer:
			"The frontend integrates with GardaVolt services through REST APIs and Socket.IO events. The repository does not define the firmware-to-broker topology, so MQTT configuration depends on the deployed backend and device firmware.",
	},
	{
		question: "Will wall switches keep working during an internet outage?",
		answer:
			"Physical switch behavior is determined by the installed wiring and firmware and is not specified by this frontend. Confirm and test the local override and outage behavior during commissioning.",
	},
	{
		question: "Can I use multiple buildings and custom floor names?",
		answer:
			"Yes. Building records include their own floor names, and device and controller records are scoped to a building. Floor names can be site-specific rather than limited to numbered floors.",
	},
	{
		question: "Which user roles are available?",
		answer:
			"The application defines SUPER_ADMIN, BUILDING_ADMIN, and OPERATOR roles, with different access to building and user administration.",
	},
];

export const metadata: Metadata = {
	title: "GardaVolt | Smart Building Operations",
	description:
		"Manage building floors, ESP32 controller nodes, lighting devices, schedules, and energy telemetry with GardaVolt.",
	keywords: [
		"GardaVolt",
		"building management",
		"ESP32 controller",
		"lighting control",
		"building energy telemetry",
	],
	alternates: {
		canonical: siteUrl,
	},
	openGraph: {
		type: "website",
		url: siteUrl,
		title: "GardaVolt | Smart Building Operations",
		description:
			"Building-scoped operations for ESP32 nodes, lighting devices, schedules, and energy telemetry.",
		siteName: "GardaVolt",
	},
	twitter: {
		card: "summary",
		title: "GardaVolt | Smart Building Operations",
		description:
			"Building-scoped operations for ESP32 nodes, lighting devices, schedules, and energy telemetry.",
	},
	robots: {
		index: true,
		follow: true,
	},
};

const structuredData = {
	"@context": "https://schema.org",
	"@graph": [
		{
			"@type": "SoftwareApplication",
			name: "GardaVolt Smart Building Management System",
			applicationCategory: "BusinessApplication",
			operatingSystem: "Web",
			url: siteUrl,
			description:
				"Building-scoped operations for ESP32 controller nodes, lighting devices, schedules, and energy telemetry.",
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
			<LandingPage faqs={faqs} />
		</>
	);
}
