import type { ReactNode } from "react";
import type { FloorFilter } from "@/lib";

export interface FloorStatusFiltersProps {
	query: string;
	setQuery: (value: string) => void;
	floor: FloorFilter;
	setFloor: (value: FloorFilter) => void;
	floors: string[];
	status: string;
	setStatus: (value: string) => void;
	search: string;
	statuses: { value: string; label: string }[];
	children?: ReactNode;
}
