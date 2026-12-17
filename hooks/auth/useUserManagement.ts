"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { canManageUser, TRANSLATIONS } from "@/lib";
import { useDebouncedValue } from "../common";
import { createUser, deleteUser, getUsers, updateUser } from "@/services/api/users";
import { getAdminBuildings } from "@/services/api/buildings";
import { useAuthStore, useBuildingStore, useUiStore } from "@/store";
import type { BuildingRecord, UserCreateInput, UserRecord, UserUpdateInput } from "@/types";

function isUserCreateInput(input: UserCreateInput | UserUpdateInput): input is UserCreateInput {
	return (
		typeof input.name === "string" &&
		typeof input.username === "string" &&
		typeof input.password === "string" &&
		typeof input.role === "string" &&
		"buildingId" in input
	);
}

export function useUserManagement() {
	const router = useRouter();
	const account = useAuthStore((state) => state.adminUser);
	const hasHydrated = useAuthStore((state) => state.hasHydrated);
	const dashboardReady = useBuildingStore((state) => state.dashboardReady);
	const locale = useUiStore((state) => state.locale);
	const t = TRANSLATIONS[locale].usersPage;
	const setAvailableBuildings = useBuildingStore((state) => state.setAvailableBuildings);
	const activeBuildingId = useBuildingStore((state) => state.buildingId);
	const [users, setUsers] = useState<UserRecord[]>([]);
	const [buildings, setBuildings] = useState<BuildingRecord[]>([]);
	const [selected, setSelected] = useState<UserRecord | null>(null);
	const [dialogOpen, setDialogOpen] = useState(false);
	const [pending, setPending] = useState<{
		user: UserRecord;
		action: "delete" | "activate" | "deactivate";
	} | null>(null);
	const [role, setRole] = useState("all");
	const [failed, setFailed] = useState(false);
	const [loading, setLoading] = useState(true);
	const [buildingFilter, setBuildingFilter] = useState<string | null>(null);
	const [searchQuery, setSearchQuery] = useState("");
	const debouncedSearchQuery = useDebouncedValue(searchQuery);
	const effectiveBuildingFilter =
		account?.role === "BUILDING_ADMIN"
			? account.buildingId
			: (buildingFilter ?? activeBuildingId ?? "__all__");

	const load = useCallback(async () => {
		try {
			const [nextUsers, nextBuildings] = await Promise.all([getUsers(), getAdminBuildings()]);
			setFailed(false);
			setUsers(
				nextUsers.map((user) => ({
					...user,
					building:
						nextBuildings.find((building) => building.id === user.buildingId) ?? user.building,
				})),
			);
			setBuildings(nextBuildings);
			setAvailableBuildings(nextBuildings);
		} catch (error) {
			setFailed(true);
			toast.error(error instanceof Error ? error.message : t.loadError);
		} finally {
			setLoading(false);
		}
	}, [setAvailableBuildings, t.loadError]);
	const scoped = useMemo(
		() =>
			users.filter(
				(user) =>
					effectiveBuildingFilter === "__all__" ||
					user.buildingId === effectiveBuildingFilter ||
					(account?.role === "SUPER_ADMIN" && user.role === "SUPER_ADMIN"),
			),
		[users, effectiveBuildingFilter, account?.role],
	);
	const query = debouncedSearchQuery.trim().toLowerCase();
	const filteredUsers = scoped.filter(
		(user) =>
			(role === "all" || user.role === role) &&
			[user.name, user.username, user.email].join(" ").toLowerCase().includes(query),
	);
	const building = buildings.find((item) => item.id === effectiveBuildingFilter);
	const scope = building?.code ?? t.allBuildings;
	useEffect(() => {
		if (!hasHydrated) return;
		if (account?.role !== "SUPER_ADMIN" && account?.role !== "BUILDING_ADMIN") {
			router.replace("/overview");
			return;
		}
		const timeout = window.setTimeout(() => void load(), 0);
		return () => window.clearTimeout(timeout);
	}, [account?.role, hasHydrated, load, router]);

	const save = async (input: UserCreateInput | UserUpdateInput) => {
		if (selected) {
			if (!account || !canManageUser(account, selected)) throw new Error(t.error);
			await updateUser(selected.id, input);
		} else {
			if (!isUserCreateInput(input)) {
				throw new Error(t.passwordRequired);
			}
			await createUser(input);
		}
		await load();

		toast.success(t.saved);
	};

	async function confirm() {
		if (!pending || !account || !canManageUser(account, pending.user)) return;
		const { user, action } = pending;
		try {
			if (action === "delete") {
				await deleteUser(user.id);
				setUsers((items) => items.filter((item) => item.id !== user.id));
				toast.success(t.deleted);
			} else {
				const isActive = action === "activate";
				await updateUser(user.id, { isActive });
				setUsers((items) =>
					items.map((item) => (item.id === user.id ? { ...item, isActive } : item)),
				);
				toast.success(t.saved);
			}
		} catch (error) {
			toast.error(error instanceof Error ? error.message : t.error);
		}
	}
	function edit(user: UserRecord | null) {
		setSelected(user);
		setDialogOpen(true);
	}
	const ready =
		hasHydrated &&
		dashboardReady &&
		!loading &&
		(account?.role === "SUPER_ADMIN" || account?.role === "BUILDING_ADMIN");
	return {
		ready,
		t,
		account,
		buildings,
		scope,
		scoped,
		filteredUsers,
		assignedBuildingId:
			account?.role === "SUPER_ADMIN" ? (building?.id ?? null) : (account?.buildingId ?? null),
		buildingId: effectiveBuildingFilter ?? "",
		setBuildingFilter,
		role,
		setRole,
		searchQuery,
		setSearchQuery,
		edit,
		selected,
		dialogOpen,
		close: () => setDialogOpen(false),
		pending,
		setPending,
		confirm,
		save,
		failed,
		load,
	};
}
export type UserManagement = ReturnType<typeof useUserManagement>;
