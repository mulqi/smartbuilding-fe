import type { AdminAccount, BuildingRecord, UserRecord } from "@/types";
import { apiClient, ApiClientError } from "./apiClient";

const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK !== "false";

let mockAccount: AdminAccount = {
  id: "demo-operator",
  name: "Mulqi Khautsar",
  email: "admin@gardavolt.id",
  role: "OPERATOR",
  isActive: true,
  buildingId: null,
};

export interface AuthResponse {
  token: string;
  user: UserRecord;
}

export async function loginRequest(
  email: string,
  password: string,
): Promise<AuthResponse> {
  if (USE_MOCK) {
    if (
      email.trim().toLowerCase() !== "admin@gardavolt.id" ||
      !password
    ) {
      throw new ApiClientError("Invalid email or password.", 401);
    }
    return { token: "gardavolt-demo-session", user: mockAccount };
  }
  return apiClient.post<AuthResponse>("/auth/login", { email, password });
}

export async function getCurrentAccount(): Promise<AdminAccount> {
  if (USE_MOCK) return mockAccount;
  const [profile, buildings] = await Promise.all([
    apiClient.get<AdminAccount>("/auth/me"),
    apiClient.get<BuildingRecord[]>("/buildings"),
  ]);
  return {
    ...profile,
    building:
      buildings.find((building) => building.id === profile.buildingId) ??
      profile.building,
  };
}

export async function logoutRequest(): Promise<void> {
  if (USE_MOCK) return;
  await apiClient.post<{ loggedOut: boolean }>("/auth/logout");
}

export async function updateCurrentProfile(input: {
  name?: string;
  email?: string;
}): Promise<AdminAccount> {
  if (USE_MOCK) {
    mockAccount = { ...mockAccount, ...input };
    return mockAccount;
  }
  return apiClient.patch<AdminAccount>("/users/me", input);
}

export async function updateCurrentPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<void> {
  if (USE_MOCK) return;
  await apiClient.patch<{ passwordUpdated: boolean }>("/users/me/password", input);
}
