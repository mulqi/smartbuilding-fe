import type { Locale } from "@/lib";
import type { ReactNode } from "react";

export interface OverviewSectionProps {
	locale: Locale;
	label: "condition" | "history" | "location" | "quick" | "guide" | "development";
	title: string;
	action?: ReactNode;
	children: ReactNode;
}
