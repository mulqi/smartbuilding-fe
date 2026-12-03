import type { BackendDevice, SystemCategory } from "@/types";

export type { BackendDevice };

export interface DeviceCreateInput {
  buildingId: string;
  nodeId: string;
  channel: number;
  name: string;
  roomZone: string;
  floor: string;
  category: SystemCategory;
  ratedWatt: number;
}

export interface DeviceUpdateInput {
  name?: string;
  roomZone?: string;
  floor?: string;
  category?: SystemCategory;
  ratedWatt?: number;
}
