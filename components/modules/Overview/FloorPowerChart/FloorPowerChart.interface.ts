import type { Locale } from "@/lib";

import type { FloorPowerReading, PowerReading } from "@/types";

export interface FloorPowerChartProps {
	locale: Locale;
	floors: readonly FloorPowerReading[];
	total: PowerReading;
}
