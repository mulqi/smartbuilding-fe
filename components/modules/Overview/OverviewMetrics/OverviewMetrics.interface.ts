import type { Locale } from "@/lib";
import type { BuildingMetrics } from "@/hooks";

export interface OverviewMetricsProps {
	locale: Locale;
	metrics: BuildingMetrics;
}
