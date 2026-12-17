"use client";

import {
	BuildingAreas,
	DashboardSkeleton,
	EnergyChart,
	MonitoringGuide,
	OverviewControls,
	OverviewMetrics,
	SubsystemCards,
} from "@/components";
import { useBuildingMetrics } from "@/hooks";
import { useBuildingStore, useUiStore } from "@/store";

export default function OverviewPage() {
	const ready = useBuildingStore((state) => state.dashboardReady);
	const locale = useUiStore((state) => state.locale);
	const metrics = useBuildingMetrics();
	if (!ready) return <DashboardSkeleton />;

	return (
		<>
			<OverviewMetrics locale={locale} metrics={metrics} />
			<EnergyChart locale={locale} metrics={metrics} />
			<BuildingAreas locale={locale} metrics={metrics} />
			<OverviewControls locale={locale} metrics={metrics} />
			<MonitoringGuide locale={locale} />
			<SubsystemCards locale={locale} />
		</>
	);
}
