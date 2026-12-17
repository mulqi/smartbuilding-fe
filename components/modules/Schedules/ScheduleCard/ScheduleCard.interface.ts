import type { ScheduleRule } from "@/types";
export interface ScheduleCardProps {
	schedule: ScheduleRule;
	name: string;
	target: string;
	onAction: (kind: "edit" | "toggle" | "delete") => void;
}
