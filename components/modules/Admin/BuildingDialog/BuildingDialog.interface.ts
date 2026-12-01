import type { BuildingInput, BuildingRecord } from "@/types";

export interface BuildingDialogProps {
  open: boolean;
  building: BuildingRecord | null;
  onClose: () => void;
  onSave: (input: BuildingInput) => Promise<void>;
}
