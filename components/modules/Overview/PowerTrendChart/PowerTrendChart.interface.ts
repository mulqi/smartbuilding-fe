import type { BuildingMetrics } from "@/hooks";
import type { Locale } from "@/lib";

export interface PowerTrendChartProps extends Pick<BuildingMetrics, "building"> {
	locale: Locale;
}
