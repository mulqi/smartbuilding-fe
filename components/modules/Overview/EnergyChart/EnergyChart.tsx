"use client";

import "./EnergyChart.css";
import { TRANSLATIONS } from "@/lib";
import { FloorPowerChart } from "../FloorPowerChart";
import { OverviewSection } from "../OverviewSection";
import { PowerTrendChart } from "../PowerTrendChart";
import type { EnergyChartProps } from "./EnergyChart.interface";

export function EnergyChart({ locale, metrics }: EnergyChartProps) {
	return (
		<OverviewSection
			locale={locale}
			label="history"
			title={TRANSLATIONS[locale].ringkasan.usage}
		>
			<div className="grid grid-cols-12 gap-4">
				<PowerTrendChart locale={locale} building={metrics.building} />
				<FloorPowerChart locale={locale} floors={metrics.floors} total={metrics.total} />
			</div>
		</OverviewSection>
	);
}
