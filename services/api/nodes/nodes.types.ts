import type { ControllerNode } from "@/types";

export type { ControllerNode };

export interface CreateNodeInput {
  buildingId: string;
  hardwareUid: string;
  name: string;
  floorNumber: number;
}
