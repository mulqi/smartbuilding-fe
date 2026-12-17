import type { Locale } from "@/lib";
import type { BuildingMetrics } from "@/hooks";

export interface EnergyChartProps {
	locale: Locale;
	metrics: BuildingMetrics;
}
