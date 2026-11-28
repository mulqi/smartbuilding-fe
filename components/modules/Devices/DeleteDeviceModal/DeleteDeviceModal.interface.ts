import type { BuildingDevice } from "@/types";

export interface DeleteDeviceModalProps {
  device: BuildingDevice | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (deviceId: string) => void;
}
