"use client";

import "./EnergyChart.css";
import { usePowerTrend } from "@/hooks";
import { TRANSLATIONS } from "@/lib";
import { FloorPowerChart } from "../FloorPowerChart";
import { OverviewSection } from "../OverviewSection";
import { PowerTrendChart } from "../PowerTrendChart";
import type { EnergyChartProps } from "./EnergyChart.interface";

export function EnergyChart({ locale, metrics }: EnergyChartProps) {
	const trend = usePowerTrend();
	return (
		<OverviewSection
			locale={locale}
			label="history"
			title={TRANSLATIONS[locale].ringkasan.usage}
		>
			<div className="grid grid-cols-12 gap-4 [--powerW:var(--overview-line)] [--currentA:#7772ee]">
				<PowerTrendChart locale={locale} {...trend} timezone={metrics.building?.timezone} />
				<FloorPowerChart locale={locale} floors={metrics.floors} total={metrics.total} />
			</div>
		</OverviewSection>
	);
}
