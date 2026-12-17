"use client";

import {
	DashboardSkeleton,
	FloorDeviceGrid,
	PageHeader,
	ZoneMasterControl,
} from "@/components";
import { useFilteredDevices, useReconciliationTimestamp } from "@/hooks";
import { TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";

export default function LightingPage() {
	const dashboardReady = useBuildingStore((state) => state.dashboardReady);
	const devices = useFilteredDevices("lighting");
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const reconciliationTimestamp = useReconciliationTimestamp();

	if (!dashboardReady) return <DashboardSkeleton />;

	return (
		<>
			<PageHeader
				title={t.lightingPage.title}
				subtitle={t.lightingPage.subtitle}
			/>
			<ZoneMasterControl scope="lights" />
			<section className="space-y-4">
				<div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
					<div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
						<h2 className="text-sm font-medium uppercase tracking-wider text-text-secondary">
							{t.lightingPage.nodes}
						</h2>
						<p className="font-mono text-xs text-text-muted">
							{reconciliationTimestamp}
						</p>
					</div>
					<span className="font-telemetry text-[10px] text-text-muted">
						{devices.length.toString().padStart(2, "0")}{" "}
						{t.lightingPage.devices}
					</span>
				</div>
				<FloorDeviceGrid devices={devices} countLabel={t.floorSections.nodeCount} />
			</section>
		</>
	);
}
