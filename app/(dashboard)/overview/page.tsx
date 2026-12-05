"use client";

import Link from "next/link";
import { useState } from "react";
import {
	useBuildingMetrics,
	useFilteredDevices,
	useReconciliationTimestamp,
} from "@/hooks";
import {
	AddDeviceModal,
	Button,
	CctvPreviewCard,
	DashboardSkeleton,
	DeviceGrid,
	MetricCounter,
	PageHeader,
	PanelCard,
	ZoneMasterControl,
} from "@/components";
import { Cpu, Layers, Plus, Power, Zap } from "lucide-react";
import {
	ALL_FLOORS,
	groupDevicesByFloor,
	interpolate,
	TRANSLATIONS,
} from "@/lib";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { BuildingDevice, SystemCategory } from "@/types";

const EMPTY_FLOORS: string[] = [];

export default function OverviewPage() {
	const [addDeviceOpen, setAddDeviceOpen] = useState(false);
	const dashboardReady = useBuildingStore((state) => state.dashboardReady);
	const metrics = useBuildingMetrics();
	const selectedFloor = useBuildingStore((state) => state.selectedFloor);
	const buildingFloors = useBuildingStore(
		(state) => state.building?.floors ?? EMPTY_FLOORS,
	);
	const locale = useUiStore((state) => state.locale);
	const role = useAuthStore((state) => state.adminUser?.role);
	const t = TRANSLATIONS[locale];
	const overviewDevices = useFilteredDevices().filter(
		(device): device is Exclude<BuildingDevice, { category: "cctv" }> =>
			device.category !== "cctv",
	);
	const cameras = useFilteredDevices("cctv");
	const reconciliationTimestamp = useReconciliationTimestamp();
	const openComingSoonModal = useUiStore((state) => state.openComingSoonModal);
	const floorGroups: [string, typeof overviewDevices][] =
		selectedFloor === ALL_FLOORS
			? groupDevicesByFloor(overviewDevices, buildingFloors)
			: [[selectedFloor, overviewDevices]];

	if (!dashboardReady) return <DashboardSkeleton />;

	return (
		<>
			<PageHeader title={t.overview.title} subtitle={t.overview.subtitle} />
			<section
				aria-label={t.overview.title}
				className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4"
			>
				<MetricCounter
					label={t.overview.activeDevices}
					value={metrics.activeDevices}
					icon={Power}
					detail={t.overview.activeDevicesDetail}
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
					value={metrics.connectedDevices}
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
				<div className="flex flex-wrap items-start justify-between gap-3">
					<div className="min-w-0 flex-1">
						<div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
							<h2 className="text-sm font-medium uppercase tracking-wider text-text-secondary">
								{t.overview.systemsOverview}
							</h2>
							<p className="font-mono text-xs text-text-muted">
								{reconciliationTimestamp}
							</p>
						</div>
						<p className="mt-1 text-xs text-text-muted">
							{t.overview.systemsOverviewDetail}
						</p>
					</div>
					{role !== "OPERATOR" && (
						<Button
							type="button"
							variant="primary"
							size="sm"
							onClick={() => setAddDeviceOpen(true)}
							className="shrink-0"
						>
							<Plus size={15} className="h-4 w-4" strokeWidth={1.75} />
							{t.addDevice.addButton}
						</Button>
					)}
				</div>
				<div
					role="group"
					aria-label={t.overview.systemsOverview}
					className="grid grid-cols-2 gap-3 xl:grid-cols-4"
				>
					{(
						[
							{ category: "lighting", active: true },
							{ category: "hvac", active: false },
							{ category: "cctv", active: false },
							{ category: "access", active: false },
						] satisfies { category: SystemCategory; active: boolean }[]
					).map(({ category, active }) => {
						const status = active
							? t.overview.systemActive
							: t.overview.systemPhaseTwo;
						const cardContent = (
							<>
								<span className="truncate text-xs font-medium text-text-primary">
									{t.systems[category]}
								</span>
								<span className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-text-secondary">
									<span
										aria-hidden="true"
										className={`h-2 w-2 shrink-0 rounded-full ${
											active ? "bg-signal-emerald/85" : "bg-signal-amber/85"
										}`}
									/>
									{status}
								</span>
							</>
						);
						const className =
							"flex min-w-0 flex-col gap-2 rounded-md border border-border-subtle bg-bg-surface p-3 text-left transition-colors hover:border-border-subtle";

						return active ? (
							<Link
								key={category}
								href="/lighting"
								aria-label={`${t.systems[category]}: ${status}`}
								className={className}
							>
								{cardContent}
							</Link>
						) : (
							<button
								key={category}
								type="button"
								aria-label={`${t.systems[category]}: ${status}`}
								onClick={() =>
									openComingSoonModal({
										title: t.systems[category],
										category,
										note: t.comingSoon.notes[category],
									})
								}
								className={className}
							>
								{cardContent}
							</button>
						);
					})}
				</div>
				<ZoneMasterControl scope="devices" />
				{floorGroups.length ? (
					floorGroups.map(([floor, floorDevices]) => (
						<section key={floor}>
							<div className="mb-3 flex items-center justify-between border-b border-border-subtle pb-2">
								<h3 className="text-xs font-mono uppercase tracking-wider text-text-secondary">
									{floor}
								</h3>
								<span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
									{interpolate(t.floorSections.deviceCount, {
										count: floorDevices.length,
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
			<AddDeviceModal
				open={addDeviceOpen}
				onClose={() => setAddDeviceOpen(false)}
			/>
		</>
	);
}
