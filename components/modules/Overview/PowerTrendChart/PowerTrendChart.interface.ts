import type { Locale } from "@/lib";
import type { PowerTrendPoint, TrendRange } from "@/types";

export interface PowerTrendChartProps {
	locale: Locale;
	timezone?: string;
	samples: readonly PowerTrendPoint[];
	range: TrendRange;
	setRange: (range: TrendRange) => void;
	end: number;
	failed: boolean;
	loading: boolean;
}
