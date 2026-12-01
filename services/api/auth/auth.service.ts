import type { AdminAccount, BuildingRecord } from "@/types";
import type { AuthResponse, ResetPasswordInput } from "./auth.types";
import { apiClient, ApiClientError } from "../../http/client";
import { USE_MOCK } from "../../http/config";
import { getMockAccount, updateMockAccount } from "./mockAccount";

export async function loginRequest(
  username: string,
  password: string,
): Promise<AuthResponse> {
  if (USE_MOCK) {
    if (!username.trim() || !password) {
      throw new ApiClientError("Enter your username and password.", 401);
    }
    updateMockAccount({ username: username.trim() });
    return {
      token: "gardavolt-demo-session",
      user: { ...getMockAccount(), username: username.trim() },
    };
  }
  return apiClient.post<AuthResponse>("/auth/login", { username, password });
}

export async function getCurrentAccount(): Promise<AdminAccount> {
  if (USE_MOCK) return getMockAccount();
  const [profile, buildings] = await Promise.all([
    apiClient.get<AdminAccount>("/auth/me"),
    apiClient.get<BuildingRecord[]>("/buildings"),
  ]);
  return {
    ...profile,
    username: profile.username || profile.email || "",
    building:
      buildings.find((building) => building.id === profile.buildingId) ??
      profile.building,
  };
}

export async function logoutRequest(): Promise<void> {
  if (USE_MOCK) return;
  await apiClient.post<{ loggedOut: boolean }>("/auth/logout");
}

export async function resetPassword(
  input: ResetPasswordInput,
): Promise<void> {
  if (USE_MOCK) return;
  await apiClient.post<{ passwordReset: boolean }>("/auth/reset-password", input);
}
