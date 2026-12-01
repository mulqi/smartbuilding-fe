import type {
  AdminAccount,
  UserCreateInput,
  UserRecord,
  UserUpdateInput,
} from "@/types";
import { apiClient } from "../../http/client";
import { USE_MOCK } from "../../http/config";
import type { SetRecoveryPinInput } from "./users.types";
import { updateMockAccount } from "../auth/mockAccount";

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

export async function updateCurrentProfile(input: {
  name?: string;
  username?: string;
}): Promise<AdminAccount> {
  if (USE_MOCK) return updateMockAccount(input);
  return apiClient.patch<AdminAccount>("/users/me", input);
}

export async function verifyCurrentPassword(
  currentPassword: string,
): Promise<boolean> {
  if (USE_MOCK) return currentPassword.length > 0;
  const result = await apiClient.post<{ valid: boolean }>(
    "/users/me/verify-password",
    { currentPassword },
  );
  return result.valid === true;
}

export async function updateCurrentPassword(input: {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}): Promise<void> {
  if (USE_MOCK) return;
  await apiClient.patch<{ passwordUpdated: boolean }>("/users/me/password", input);
}

export async function setRecoveryPin(input: SetRecoveryPinInput): Promise<void> {
  if (USE_MOCK) return;
  await apiClient.post<{ recoveryPinUpdated: boolean }>(
    "/users/me/recovery-pin",
    input,
  );
}
