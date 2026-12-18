export type UserRole = "SUPER_ADMIN" | "BUILDING_ADMIN" | "OPERATOR";

export interface BuildingRecord {
  id: string;
  code: string;
  name: string;
  address: string | null;
  timezone: string;
  floors: string[];
  updatedAt?: string;
  _count?: { nodes: number; devices: number };
}

export interface AdminAccount {
  id: string;
  name: string;
  username: string;
  email?: string;
  role: UserRole;
  isActive: boolean;
  buildingId: string | null;
  building?: Pick<
    BuildingRecord,
    "id" | "code" | "name" | "address" | "floors"
  > | null;
}

export interface UserRecord extends AdminAccount {
  lastLoginAt?: string | null;
}

export interface UserCreateInput {
  name: string;
  username: string;
  password: string;
  role: UserRole;
  buildingId: string | null;
}

export interface UserUpdateInput {
  name?: string;
  username?: string;
  password?: string;
  role?: UserRole;
  isActive?: boolean;
  buildingId?: string | null;
}

export interface BuildingInput {
  photos?: { floor: string; filename?: string; data: string | null }[];
  removedFloors?: string[];
  expectedUpdatedAt?: string;
  code: string;
  name: string;
  address: string | null;
  timezone: string;
  floors: string[];
}
