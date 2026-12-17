"use client";

import {
	CameraSummary,
	DashboardSkeleton,
	EnergyChart,
	OverviewControls,
	OverviewMetrics,
	PageHeader,
} from "@/components";
import { TRANSLATIONS } from "@/lib";
import { useBuildingStore, useUiStore } from "@/store";

export default function OverviewPage() {
	const dashboardReady = useBuildingStore((state) => state.dashboardReady);
	const locale = useUiStore((state) => state.locale);
	const { title, subtitle } = TRANSLATIONS[locale].overview;

	if (!dashboardReady) return <DashboardSkeleton />;

	return (
		<>
			<PageHeader title={title} subtitle={subtitle} />
			<OverviewMetrics locale={locale} />
			<EnergyChart locale={locale} />
			<OverviewControls locale={locale} />
			<CameraSummary locale={locale} />
		</>
	);
}
