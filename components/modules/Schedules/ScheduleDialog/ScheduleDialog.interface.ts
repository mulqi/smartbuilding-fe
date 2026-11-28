import type { ScheduleRule, SwitchableDevice } from "@/types";

export interface ScheduleDialogProps {
  open: boolean;
  schedule: ScheduleRule | null;
  devices: SwitchableDevice[];
  onClose: () => void;
  onSave: (schedule: Omit<ScheduleRule, "id">) => void;
}
