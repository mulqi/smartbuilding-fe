import type {
  BuildingInput,
  BuildingRecord,
  UserCreateInput,
  UserRecord,
  UserUpdateInput,
} from "@/types";
import { apiClient } from "./apiClient";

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

export async function getUsers(): Promise<UserRecord[]> {
  return apiClient.get<UserRecord[]>("/users");
}

export async function createUser(input: UserCreateInput): Promise<UserRecord> {
  return apiClient.post<UserRecord>("/users", input);
}

export async function updateUser(
  userId: string,
  input: UserUpdateInput,
): Promise<UserRecord> {
  return apiClient.patch<UserRecord>(
    `/users/${encodeURIComponent(userId)}`,
    input,
  );
}

export async function deleteUser(userId: string): Promise<void> {
  await apiClient.delete<{ id: string }>(`/users/${encodeURIComponent(userId)}`);
}
