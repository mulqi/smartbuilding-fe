import type { BuildingMetrics } from "@/hooks";
import type { Locale } from "@/lib";

export interface FloorPowerChartProps extends Pick<BuildingMetrics, "floors" | "total"> {
	locale: Locale;
}
