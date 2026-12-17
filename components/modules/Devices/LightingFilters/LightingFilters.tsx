import { Search } from "lucide-react";
import { PanelCard, Select } from "@/components/core";
import { ALL_FLOORS, LIGHT_STATUSES, interpolate } from "@/lib";
import type { LightingFiltersProps } from "./LightingFilters.interface";

export function LightingFilters({ controls: c }: LightingFiltersProps) {
	const { lightingPage: t } = c.t;
	return (
		<PanelCard padding="sm" className="flex flex-wrap items-center gap-2 rounded-xl">
			<label className="flex h-9 w-full items-center gap-2 rounded-md border border-border-subtle bg-bg-primary px-3 text-text-secondary focus-within:border-overview-accent lg:mr-auto lg:max-w-sm">
				<Search size={16} strokeWidth={1.75} />
				<input
					type="search"
					value={c.query}
					onChange={(e) => c.setQuery(e.target.value)}
					placeholder={t.search}
					aria-label={t.search}
					className="min-w-0 flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted"
				/>
			</label>
			<Select
				aria-label={c.t.topbar.selectedFloor}
				value={c.floor}
				onChange={c.setFloor}
				options={[
					{ value: ALL_FLOORS, label: c.t.floors.all },
					...c.floors.map((value) => ({ value, label: value })),
				]}
				className="h-9 max-w-44 bg-bg-surface text-xs"
			/>
			<Select
				aria-label={t.statuses}
				value={c.status}
				onChange={c.setStatus}
				options={[
					{ value: "all", label: t.statuses },
					...LIGHT_STATUSES.map((value) => ({ value, label: t[value] })),
				]}
				className="h-9 max-w-48 bg-bg-surface text-xs"
			/>
			<output className="rounded-md bg-bg-elevated px-2 py-2 font-telemetry text-xs">
				{interpolate(t.count, { count: c.results.length })}
			</output>
		</PanelCard>
	);
}
