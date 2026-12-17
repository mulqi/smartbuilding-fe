"use client";

import type { OverviewMetricsProps } from "./OverviewMetrics.interface";
import { Cpu, Layers, Power, Zap } from "lucide-react";
import { useBuildingMetrics } from "@/hooks";
import { formatReading, TRANSLATIONS } from "@/lib";
import { MetricCounter } from "@/components/core";

export function OverviewMetrics({ locale }: OverviewMetricsProps) {
	const metrics = useBuildingMetrics();
	const t = TRANSLATIONS[locale];
	return (
		<section
			aria-label={t.overview.title}
			className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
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
				value={formatReading(metrics.totalWattage, locale)}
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
	);
}
