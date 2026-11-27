"use client";

import { DeviceGrid, PageHeader, ZoneMasterControl } from "@/components";
import { useFilteredDevices } from "@/hooks";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";

export default function LightingPage() {
	const devices = useFilteredDevices("lighting");
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	return (
		<>
			<PageHeader
				title={t.lightingPage.title}
				subtitle={t.lightingPage.subtitle}
			/>
			<ZoneMasterControl />
			<section className="space-y-4">
				<div className="flex items-end justify-between">
					<h2 className="text-sm font-medium uppercase tracking-wider text-text-secondary">
						{t.lightingPage.nodes}
					</h2>
					<span className="font-telemetry text-[10px] text-text-muted">
						{devices.length.toString().padStart(2, "0")}{" "}
						{t.lightingPage.devices}
					</span>
				</div>
				<DeviceGrid devices={devices} />
			</section>
		</>
	);
}
