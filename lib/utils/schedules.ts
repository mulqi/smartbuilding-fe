import type { ScheduleDay } from "@/types";

export const SCHEDULE_DAYS: ScheduleDay[] = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const zones: Record<string, string> = {
	"Asia/Jakarta": "WIB",
	"Asia/Pontianak": "WIB",
	"Asia/Makassar": "WITA",
	"Asia/Jayapura": "WIT",
};
export function scheduleTimezone(zone = "Asia/Jakarta") {
	return zones[zone] ?? zone;
}
