import type {
  BackendBuilding,
  BuildingInput,
  BuildingOverview,
  BuildingRecord,
} from "@/types";
import { ApiClientError, apiClient, http } from "../../http/client";

export async function getBuildingPhotos(id: string, cover: boolean, signal: AbortSignal) {
  const base = `/buildings/${encodeURIComponent(id)}/photos`;
  const { data: { data: paths } } = await http.get<{ data: Record<string, string> }>(base, {
    params: cover ? { cover: 1 } : undefined,
    signal,
  });
  const photos = await Promise.all(Object.entries(paths).map(async ([floor, path]) => {
    // Only send credentials to the expected building photo endpoint.
    if (!path.startsWith(base + "/") || !/^[a-f0-9-]{36}\.webp$/.test(path.slice(base.length + 1))) {
      throw new Error("Invalid building photo path");
    }
    try {
      const response = await http.get<Blob>(path, {
        responseType: "blob",
        headers: { Accept: "image/webp" },
        signal,
      });
      if (response.data.type !== "image/webp") throw new Error("Invalid building photo");
      return [floor, response.data] as const;
    } catch (error) {
      if (error instanceof ApiClientError && error.status === 404) return null;
      throw error;
    }
  }));
  return Object.fromEntries(photos.filter((entry) => entry !== null));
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
