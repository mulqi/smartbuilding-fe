import type { Locale } from "@/lib";
import type { BuildingMetrics } from "@/hooks";

export interface OverviewControlsProps {
	locale: Locale;
	metrics: BuildingMetrics;
}
