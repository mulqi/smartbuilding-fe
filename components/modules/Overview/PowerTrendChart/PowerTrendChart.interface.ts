import type { Locale } from "@/lib";
import type { TelemetryPoint, TrendRange } from "@/types";

export interface PowerTrendChartProps {
	locale: Locale;
	timezone?: string;
	samples: readonly TelemetryPoint[];
	range: TrendRange;
	setRange: (range: TrendRange) => void;
	end: number;
	failed: boolean;
	loading: boolean;
}
