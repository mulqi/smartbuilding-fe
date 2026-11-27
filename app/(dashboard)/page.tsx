"use client";

import { useFilteredDevices, useBuildingMetrics } from "@/hooks";
import {
	CctvPreviewCard,
	DeviceGrid,
	MetricCounter,
	PageHeader,
	PanelCard,
	ZoneMasterControl,
} from "@/components";
import { TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";

export default function OverviewPage() {
	const metrics = useBuildingMetrics();
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale];
	const overviewDevices = useFilteredDevices().filter(
		(device) => device.category !== "cctv",
	);
	const cameras = useFilteredDevices("cctv");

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
					detail={t.overview.activeLightsDetail}
				/>
				<MetricCounter
					label={t.overview.totalPower}
					value={metrics.totalWattage.toLocaleString(
						locale === "id" ? "id-ID" : "en-US",
					)}
					suffix="W"
					detail={t.overview.totalPowerDetail}
				/>
				<MetricCounter
					label={t.overview.onlineNodes}
					value={metrics.onlineNodes}
					detail={t.overview.onlineNodesDetail}
				/>
				<MetricCounter
					label={t.overview.activeSubsystems}
					value={metrics.activeSubsystems}
					detail={t.overview.activeSubsystemsDetail}
				/>
			</section>
			<section className="space-y-4">
				<div>
					<h2 className="text-sm font-medium uppercase tracking-wider text-text-secondary">
						{t.overview.lightingControls}
					</h2>
					<p className="mt-1 text-xs text-text-muted">
						{t.overview.lightingControlsDetail}
					</p>
				</div>
				<ZoneMasterControl />
				<DeviceGrid devices={overviewDevices} />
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
