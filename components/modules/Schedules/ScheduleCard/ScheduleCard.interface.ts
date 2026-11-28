import type { ScheduleRule } from "@/types";

export interface ScheduleCardProps {
  schedule: ScheduleRule;
  onEdit: (schedule: ScheduleRule) => void;
  onDelete: (scheduleId: string) => void;
  onToggle: (scheduleId: string, enabled: boolean) => void;
}
