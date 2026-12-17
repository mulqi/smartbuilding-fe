import type { BuildingDevice, ScheduleRule } from "@/types";

export interface ScheduleDialogProps {
	schedule: ScheduleRule | null;
	devices: BuildingDevice[];
	onClose: () => void;
	onSave: (schedule: Omit<ScheduleRule, "id">) => Promise<boolean>;
}
