import type { BackendBuilding, BuildingOverview } from "@/types";
import { apiClient } from "./apiClient";

export async function getBuildings(): Promise<BackendBuilding[]> {
  return apiClient.get<BackendBuilding[]>("/buildings");
}

export async function getBuildingOverview(
  buildingId: string,
): Promise<BuildingOverview> {
  return apiClient.get<BuildingOverview>(
    `/buildings/${encodeURIComponent(buildingId)}/overview`,
  );
}
