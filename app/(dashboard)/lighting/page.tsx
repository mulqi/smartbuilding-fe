"use client";

import {
	DashboardSkeleton,
	DeviceGrid,
	PageHeader,
	ZoneMasterControl,
} from "@/components";
import { useFilteredDevices, useReconciliationTimestamp } from "@/hooks";
import {
	ALL_FLOORS,
	groupDevicesByFloor,
	interpolate,
	TRANSLATIONS,
} from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";

const EMPTY_FLOORS: string[] = [];

export default function LightingPage() {
	const dashboardReady = useBuildingStore((state) => state.dashboardReady);
	const devices = useFilteredDevices("lighting");
	const selectedFloor = useBuildingStore((state) => state.selectedFloor);
	const buildingFloors = useBuildingStore(
		(state) => state.building?.floors ?? EMPTY_FLOORS,
	);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const reconciliationTimestamp = useReconciliationTimestamp();
	const floorGroups: [string, typeof devices][] =
		selectedFloor === ALL_FLOORS
			? groupDevicesByFloor(devices, buildingFloors)
			: [[selectedFloor, devices]];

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
				{floorGroups.length ? (
					floorGroups.map(([floor, floorDevices]) => (
						<section key={floor}>
							<div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2">
								<h3 className="text-xs font-mono uppercase tracking-wider text-text-secondary">
									{floor}
								</h3>
								<span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
									{interpolate(t.floorSections.nodeCount, {
										count: floorDevices.length,
									})}
								</span>
							</div>
							<DeviceGrid devices={floorDevices} />
						</section>
					))
				) : (
					<DeviceGrid devices={devices} />
				)}
			</section>
		</>
	);
}
