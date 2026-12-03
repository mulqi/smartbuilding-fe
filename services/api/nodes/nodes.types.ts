import type { ControllerNode } from "@/types";

export type { ControllerNode };

export interface CreateNodeInput {
  buildingId: string;
  hardwareUid: string;
  name: string;
  floor: string;
  totalPorts: number;
}
