import type {
  BuildingRecord,
  UserCreateInput,
  UserRecord,
  UserRole,
  UserUpdateInput,
} from "@/types";

export interface UserDialogProps {
  open: boolean;
  user: UserRecord | null;
  buildings: BuildingRecord[];
  actorRole: UserRole;
  assignedBuildingId: string | null;
  onClose: () => void;
  onSave: (input: UserCreateInput | UserUpdateInput) => Promise<void>;
}
