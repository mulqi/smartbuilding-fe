import { FloorStatusFilters } from "@/components/core";
import { LIGHT_STATUSES, interpolate } from "@/lib";
import type { LightingFiltersProps } from "./LightingFilters.interface";

export function LightingFilters({ controls: c }: LightingFiltersProps) {
	const t = c.t.lightingPage;
	return (
		<FloorStatusFilters
			{...c}
			search={t.search}
			statuses={LIGHT_STATUSES.map((value) => ({ value, label: t[value] }))}
		>
			<output className="rounded-md bg-bg-elevated px-2 py-2 font-telemetry text-xs">
				{interpolate(t.count, { count: c.results.length })}
			</output>
		</FloorStatusFilters>
	);
}
