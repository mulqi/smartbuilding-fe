import type { ReactNode } from "react";
import { organizationSchema, serializeJsonLd, softwareApplicationSchema } from "@/lib";

export const metadata = {
	title: { default: "GardaVolt | IoT Building Management System", template: "%s | GardaVolt" },
	description: "GardaVolt (Garda Volt) is an IoT Building Management System with ESP32 nodes and a web dashboard for lighting control and facility monitoring.",
	metadataBase: new URL("https://gardavolt.tech"),
};

export default function MarketingLayout({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen overflow-x-hidden bg-[#06090E] text-slate-50 antialiased">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema()) }} />
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(softwareApplicationSchema()) }} />
			{children}
		</div>
	);
}
