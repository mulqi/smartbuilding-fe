import type { BuildingDevice } from "@/types";

export interface AddDeviceModalProps {
  open: boolean;
  onClose: () => void;
  device?: BuildingDevice;
}
