import type {
  BackendBuilding,
  BuildingInput,
  BuildingOverview,
  BuildingRecord,
} from "@/types";
import { apiClient } from "../../http/client";

export function getBuildingPhotos(id: string, cover: boolean) {
  return apiClient.get<Record<string, string>>(
    `/buildings/${encodeURIComponent(id)}/photos${cover ? "?cover=1" : ""}`,
  );
}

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

export async function getAdminBuildings(): Promise<BuildingRecord[]> {
  return apiClient.get<BuildingRecord[]>("/buildings");
}

export async function createBuilding(
  input: BuildingInput,
): Promise<BuildingRecord> {
  return apiClient.post<BuildingRecord>("/buildings", input);
}

export async function updateBuilding(
  buildingId: string,
  input: Partial<BuildingInput>,
): Promise<BuildingRecord> {
  return apiClient.patch<BuildingRecord>(
    `/buildings/${encodeURIComponent(buildingId)}`,
    input,
  );
}

export async function deleteBuilding(buildingId: string): Promise<void> {
  await apiClient.delete<{ id: string }>(
    `/buildings/${encodeURIComponent(buildingId)}`,
  );
}
