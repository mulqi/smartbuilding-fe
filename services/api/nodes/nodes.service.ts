import type { ControllerNode } from "@/types";
import { apiClient } from "../../http/client";
import type { CreateNodeInput } from "./nodes.types";

export async function getControllerNodes(
  buildingId: string,
): Promise<ControllerNode[]> {
  return apiClient.get<ControllerNode[]>(
    `/nodes?buildingId=${encodeURIComponent(buildingId)}`,
  );
}

export async function createControllerNode(
  input: CreateNodeInput,
): Promise<ControllerNode> {
  return apiClient.post<ControllerNode>("/nodes", input);
}

export async function deleteControllerNode(nodeId: string): Promise<void> {
  await apiClient.delete<unknown>(`/nodes/${encodeURIComponent(nodeId)}`);
}
