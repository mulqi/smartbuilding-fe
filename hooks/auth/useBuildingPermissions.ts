"use client";

import { buildingPermissions } from "@/lib";
import { useAuthStore, useBuildingStore } from "@/store";

export function useBuildingPermissions() {
	const account = useAuthStore((state) => state.adminUser);
	const activeId = useBuildingStore((state) => state.buildingId);
	return buildingPermissions(account, activeId);
}
