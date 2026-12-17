import type { Locale } from "@/lib";
import type { BuildingMetrics } from "@/hooks";

export interface BuildingAreasProps {
	locale: Locale;
	metrics: BuildingMetrics;
}
