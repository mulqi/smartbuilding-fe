import type { UserRecord } from "@/types";

export interface AuthResponse {
  token: string;
  user: UserRecord;
}

export interface ResetPasswordInput {
  username: string;
  recoveryPin: string;
  newPassword: string;
  confirmPassword: string;
}
