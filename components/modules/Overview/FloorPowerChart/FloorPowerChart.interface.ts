import type { Locale } from "@/lib";

interface PowerReading {
	watts: number;
	estimated: boolean;
}

interface FloorReading extends PowerReading {
	name: string;
	zones: readonly string[];
	on: number;
	count: number;
}

export interface FloorPowerChartProps {
	locale: Locale;
	floors: readonly FloorReading[];
	total: PowerReading;
}
