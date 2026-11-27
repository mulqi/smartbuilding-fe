"use client";

import {
	useBuildingMetrics,
	useFilteredDevices,
	useReconciliationTimestamp,
} from "@/hooks";
import {
	CctvPreviewCard,
	DeviceGrid,
	MetricCounter,
	PageHeader,
	PanelCard,
	ZoneMasterControl,
} from "@/components";
import { Cpu, Layers, Lightbulb, Zap } from "lucide-react";
import {
	FLOORS,
	getFloorLabel,
	groupDevicesByFloor,
	interpolate,
	TRANSLATIONS,
} from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";
import type { BuildingDevice } from "@/types";

export default function OverviewPage() {
	const metrics = useBuildingMetrics();
	const selectedFloor = useBuildingStore((state) => state.selectedFloor);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const overviewDevices = useFilteredDevices().filter(
		(device): device is Exclude<BuildingDevice, { category: "cctv" }> =>
			device.category !== "cctv",
	);
	const cameras = useFilteredDevices("cctv");
	const reconciliationTimestamp = useReconciliationTimestamp();
	const floorGroups: [number, typeof overviewDevices][] =
		selectedFloor === "All Floors"
			? groupDevicesByFloor(overviewDevices)
			: [[Number(selectedFloor.replace("Floor ", "")), overviewDevices]];

	return (
		<>
			<PageHeader title={t.overview.title} subtitle={t.overview.subtitle} />
			<section
				aria-label={t.overview.title}
				className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
			>
				<MetricCounter
					label={t.overview.activeLights}
					value={metrics.activeLights}
					icon={Lightbulb}
					detail={t.overview.activeLightsDetail}
				/>
				<MetricCounter
					label={t.overview.totalPower}
					icon={Zap}
					value={metrics.totalWattage.toLocaleString(
						locale === "id" ? "id-ID" : "en-US",
					)}
					suffix="W"
					detail={t.overview.totalPowerDetail}
				/>
				<MetricCounter
					label={t.overview.onlineNodes}
					value={metrics.onlineNodes}
					icon={Cpu}
					detail={t.overview.onlineNodesDetail}
				/>
				<MetricCounter
					label={t.overview.activeSubsystems}
					value={metrics.activeSubsystems}
					icon={Layers}
					detail={t.overview.activeSubsystemsDetail}
				/>
			</section>
			<section className="space-y-4">
				<div>
					<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
						<h2 className="text-sm font-medium uppercase tracking-wider text-text-secondary">
							{t.overview.lightingControls}
						</h2>
						<p className="font-mono text-xs text-[var(--text-muted)]">
							{reconciliationTimestamp}
						</p>
					</div>
					<p className="mt-1 text-xs text-text-muted">
						{t.overview.lightingControlsDetail}
					</p>
				</div>
				<ZoneMasterControl />
				{floorGroups.length ? (
					floorGroups.map(([floor, floorDevices]) => (
						<section key={floor}>
							<div className="mb-3 flex items-center justify-between border-b border-[var(--border-subtle)] pb-2">
								<h3 className="text-xs font-mono uppercase tracking-wider text-[var(--text-secondary)]">
									{getFloorLabel(FLOORS[floor] ?? FLOORS[0], t)}
								</h3>
								<span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
									{interpolate(t.floorSections.nodeCount, {
										count: floorDevices.filter(
											(device) => device.category === "lighting",
										).length,
									})}
								</span>
							</div>
							<DeviceGrid devices={floorDevices} />
						</section>
					))
				) : (
					<DeviceGrid devices={overviewDevices} />
				)}
			</section>
			<section className="space-y-4">
				<div className="flex items-end justify-between gap-4">
					<div>
						<h2 className="text-sm font-medium uppercase tracking-wider text-text-secondary">
							{t.overview.securityMonitoring}
						</h2>
						<p className="mt-1 text-xs text-text-muted">
							{t.overview.cameraPreview}
						</p>
					</div>
					<span className="font-telemetry text-[10px] text-text-muted">
						{cameras.length.toString().padStart(2, "0")} {t.overview.cameras}
					</span>
				</div>
				{cameras.length ? (
					<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
						{cameras.map(
							(camera) =>
								camera.category === "cctv" && (
									<CctvPreviewCard key={camera.id} device={camera} />
								),
						)}
					</div>
				) : (
					<PanelCard>
						<p className="text-sm text-text-muted">{t.overview.noCameras}</p>
					</PanelCard>
				)}
			</section>
		</>
	);
}
