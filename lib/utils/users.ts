import type { AdminAccount, UserRecord, UserRole } from "@/types";

export const USER_ROLES = ["SUPER_ADMIN", "BUILDING_ADMIN", "OPERATOR"] as const;
export const roleKey = {
	SUPER_ADMIN: "superAdmin",
	BUILDING_ADMIN: "buildingAdmin",
	OPERATOR: "operator",
} as const satisfies Record<UserRole, string>;

export function canManageUser(actor: AdminAccount, user: UserRecord) {
	return (
		actor.id !== user.id &&
		(actor.role === "SUPER_ADMIN" ||
			(actor.role === "BUILDING_ADMIN" &&
				user.role === "OPERATOR" &&
				!!actor.buildingId &&
				user.buildingId === actor.buildingId))
	);
}
