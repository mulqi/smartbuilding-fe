import type { ReactNode } from "react";
import { organizationSchema, serializeJsonLd, softwareApplicationSchema } from "@/lib";
import { MarketingRouteTransition } from "@/components/landing";

export const metadata = {
	title: { default: "GardaVolt | Sistem Manajemen Gedung IoT", template: "%s | GardaVolt" },
	description: "GardaVolt (Garda Volt) adalah sistem manajemen gedung IoT dengan node ESP32 dan dashboard web untuk kendali pencahayaan serta pemantauan fasilitas.",
	metadataBase: new URL("https://gardavolt.tech"),
};

export default function MarketingLayout({ children }: { children: ReactNode }) {
	return (
		<div className="min-h-screen overflow-x-hidden bg-[#06090E] text-slate-50 antialiased">
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(organizationSchema()) }} />
			<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(softwareApplicationSchema()) }} />
			<MarketingRouteTransition>{children}</MarketingRouteTransition>
		</div>
	);
}
