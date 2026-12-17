import { Search } from "lucide-react";
import { PanelCard } from "../../Display";
import { Select } from "../Select";
import { ALL_FLOORS, TRANSLATIONS } from "@/lib";
import { useUiStore } from "@/store";
import type { FloorStatusFiltersProps } from "./FloorStatusFilters.interface";

export function FloorStatusFilters(c: FloorStatusFiltersProps) {
	const t = TRANSLATIONS[useUiStore((s) => s.locale)];
	return (
		<PanelCard padding="sm" className="flex flex-wrap items-center gap-2 rounded-xl">
			<label className="flex h-9 w-full items-center gap-2 rounded-md border border-border-subtle bg-bg-primary px-3 text-text-secondary focus-within:border-overview-accent lg:flex-1">
				<Search size={16} strokeWidth={1.75} />
				<input
					type="search"
					value={c.query}
					onChange={(e) => c.setQuery(e.target.value)}
					placeholder={c.search}
					aria-label={c.search}
					className="min-w-0 flex-1 bg-transparent text-sm text-text-primary placeholder:text-text-muted"
				/>
			</label>
			<Select
				aria-label={t.topbar.selectedFloor}
				value={c.floor}
				onChange={c.setFloor}
				options={[
					{ value: ALL_FLOORS, label: t.floors.all },
					...c.floors.map((value) => ({ value, label: value })),
				]}
				className="h-9 max-w-44 bg-bg-surface text-xs"
			/>
			<Select
				aria-label={t.lightingPage.statuses}
				value={c.status}
				onChange={c.setStatus}
				options={[{ value: "all", label: t.lightingPage.statuses }, ...c.statuses]}
				className="h-9 max-w-48 bg-bg-surface text-xs"
			/>
			{c.children}
		</PanelCard>
	);
}
