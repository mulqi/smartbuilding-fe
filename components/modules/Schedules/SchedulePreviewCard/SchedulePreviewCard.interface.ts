import type { ScheduleDay } from "@/types";

export interface SchedulePreviewCardProps {
  category: "hvac" | "access";
  onTime: string;
  offTime: string;
  days: ScheduleDay[];
  onSelect: () => void;
}
