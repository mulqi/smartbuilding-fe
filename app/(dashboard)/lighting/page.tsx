"use client";

import { Info } from "lucide-react";
import {
	DashboardSkeleton,
	FloorDeviceGrid,
	LightingFilters,
	PageHeader,
	ZoneMasterControl,
} from "@/components";
import { useLightingControls, useReconciliationTimestamp } from "@/hooks";
import { useBuildingStore } from "@/store";

export default function LightingPage() {
	const ready = useBuildingStore((s) => s.dashboardReady);
	const controls = useLightingControls();
	const timestamp = useReconciliationTimestamp();
	const { t, building } = controls;
	if (!ready) return <DashboardSkeleton />;
	return (
		<>
			<PageHeader
				eyebrow={[t.ringkasan.operations, building?.code].filter(Boolean).join(" / ")}
				title={t.lightingPage.title}
				subtitle={t.lightingPage.subtitle}
			/>
			<section aria-label={t.zones.title} className="space-y-3">
				<ZoneMasterControl controls={controls} />
				<LightingFilters controls={controls} />
			</section>
			<FloorDeviceGrid devices={controls.results} />
			<aside className="flex items-center gap-2 rounded-lg border border-overview-accent/30 bg-overview-accent/5 p-3 text-xs text-overview-accent">
				<Info size={16} strokeWidth={1.75} className="shrink-0" />
				<span>{t.lightingPage.guide}</span>
				<span className="ml-auto font-telemetry">{timestamp}</span>
			</aside>
		</>
	);
}
