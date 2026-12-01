import type {
  UserCreateInput,
  UserRecord,
  UserUpdateInput,
} from "@/types";

export type { UserCreateInput, UserRecord, UserUpdateInput };

export interface SetRecoveryPinInput {
  currentPassword: string;
  recoveryPin: string;
}
