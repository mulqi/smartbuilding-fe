import type { AdminAccount, UserRecord, UserRole } from "@/types";

export const USER_ROLES = ["SUPER_ADMIN", "BUILDING_ADMIN", "OPERATOR"] as const;
export const roleKey = {
	SUPER_ADMIN: "superAdmin",
	BUILDING_ADMIN: "buildingAdmin",
	OPERATOR: "operator",
} as const satisfies Record<UserRole, string>;

export function canManageUser(actor: AdminAccount, user: UserRecord) {
	const { allBuildings, manageUsers } = buildingPermissions(actor, user.buildingId);
	return actor.id !== user.id && manageUsers && (allBuildings || user.role === "OPERATOR");
}

export function buildingPermissions(account: AdminAccount | null, activeId: string | null) {
	const allBuildings = account?.role === "SUPER_ADMIN";
	const assignedAdmin =
		account?.role === "BUILDING_ADMIN" && !!activeId && account.buildingId === activeId;
	const administer = allBuildings || assignedAdmin;
	return {
		allBuildings,
		isOperator: account?.role === "OPERATOR",
		manageBuilding: administer,
		manageUsers: administer,
		manageDevices: administer && !!activeId,
	};
}
