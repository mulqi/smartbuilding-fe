import type { ControllerNode } from "@/types";
import { apiClient } from "../../http/client";

export async function getControllerNodes(
  buildingId: string,
): Promise<ControllerNode[]> {
  return apiClient.get<ControllerNode[]>(
    `/nodes?buildingId=${encodeURIComponent(buildingId)}`,
  );
}

export async function createControllerNode(input: {
  buildingId: string;
  hardwareUid: string;
  name: string;
  floorNumber: number;
}): Promise<ControllerNode> {
  return apiClient.post<ControllerNode>("/nodes", input);
}

export async function deleteControllerNode(nodeId: string): Promise<void> {
  await apiClient.delete<unknown>(`/nodes/${encodeURIComponent(nodeId)}`);
}
