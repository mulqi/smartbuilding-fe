import type { BuildingDevice } from "@/types";

export interface DeviceGridProps {
  devices: BuildingDevice[];
  compact?: boolean;
  emptyMessage?: string;
}
